<?php

namespace App\Services;

use App\Models\DocumentEmbedding;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class RagService
{
    private const TOP_K        = 5;    // nombre de chunks récupérés
    private const CHUNK_SIZE   = 500;  // caractères par chunk
    private const CHUNK_OVERLAP = 50;  // chevauchement

    public function __construct(private OpenAIService $openai) {}

    // ──────────────────────────────────────────────
    //  INDEXATION
    // ──────────────────────────────────────────────

    /**
     * Découpe un document en chunks et génère leurs embeddings.
     */
    public function indexDocument(\App\Models\Document $document): void
    {
        // Supprimer les anciens embeddings
        $document->embeddings()->delete();

        $chunks = $this->chunkText($document->content);
        $totalChunks = count($chunks);
        
        foreach ($chunks as $index => $chunk) {
            try {
                $embedding = $this->openai->embed($chunk);
                
                DocumentEmbedding::create([
                    'document_id' => $document->id,
                    'chunk_text'  => $chunk,
                    'chunk_index' => $index,
                    'embedding'   => $embedding,
                    'token_count' => (int) (mb_strlen($chunk) / 4),
                ]);
                
                // Petit délai pour éviter le rate limiting avec HF gratuit
                if (config('services.embeddings.provider', 'huggingface') === 'huggingface') {
                    usleep(500000); // 0.5 secondes entre chaque requête
                }
                
            } catch (\Exception $e) {
                Log::error("Erreur lors de l'indexation du chunk {$index}", [
                    'document' => $document->id,
                    'error' => $e->getMessage()
                ]);
                // Continuer avec le chunk suivant
                continue;
            }
        }

        Log::info("Document indexé : {$document->title} ({$document->id}) — {$totalChunks} chunks");
    }

    // ──────────────────────────────────────────────
    //  RETRIEVAL
    // ──────────────────────────────────────────────

    /**
     * Retrouve les chunks les plus pertinents pour une question.
     */
    public function retrieve(string $question, int $topK = self::TOP_K): array
    {
        $cacheKey      = 'embed_' . md5($question);
        $questionEmbed = Cache::remember($cacheKey, 300, function () use ($question) {
            try {
                return $this->openai->embed($question);
            } catch (\Exception $e) {
                Log::error("Erreur embedding question", ['error' => $e->getMessage()]);
                throw $e;
            }
        });

        // Charger tous les embeddings (optimisable avec pgvector en prod)
        $embeddings = DocumentEmbedding::with('document:id,title,category,source')
            ->whereHas('document', fn ($q) => $q->where('is_active', true))
            ->get();
            
        if ($embeddings->isEmpty()) {
            Log::warning('Aucun embedding trouvé pour la recherche', ['question' => $question]);
            return [];
        }

        $scored = $embeddings
            ->map(function ($emb) use ($questionEmbed) {
                $similarity = !empty($emb->embedding) ? 
                    DocumentEmbedding::cosineSimilarity($questionEmbed, $emb->embedding) : 0;
                
                return [
                    'embedding'  => $emb,
                    'similarity' => $similarity,
                ];
            })
            ->sortByDesc('similarity')
            ->take($topK)
            ->values();

        return $scored->map(fn ($item) => [
            'chunk'      => $item['embedding']->chunk_text,
            'similarity' => round($item['similarity'], 4),
            'document'   => [
                'id'       => $item['embedding']->document->id,
                'title'    => $item['embedding']->document->title,
                'category' => $item['embedding']->document->category,
                'source'   => $item['embedding']->document->source,
            ],
        ])->toArray();
    }

    // ──────────────────────────────────────────────
    //  GÉNÉRATION
    // ──────────────────────────────────────────────

    /**
     * Pipeline RAG complet : retrieve → build prompt → generate.
     */
    public function answer(Conversation $conversation, string $userQuestion): array
    {
        // 1. Récupérer le contexte pertinent
        $retrievedChunks = $this->retrieve($userQuestion);

        // 2. Construire le contexte documentaire
        $context = collect($retrievedChunks)
            ->map(fn ($r) => "Source: {$r['document']['title']}\n{$r['chunk']}")
            ->join("\n\n---\n\n");

        // 3. Construire le prompt système
        $systemPrompt = $this->buildSystemPrompt($context);

        // 4. Historique de la conversation (5 derniers messages)
        $history = $conversation->messages()
            ->latest()
            ->take(10)
            ->get()
            ->reverse()
            ->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])
            ->toArray();

        // 5. Ajouter la question courante
        $history[] = ['role' => 'user', 'content' => $userQuestion];

        // 6. Appel LLM (reste sur OpenAI car gratuit HF est limité)
        $answer = $this->openai->chat($systemPrompt, $history, 1200);

        // 7. Sources uniques
        $sources = collect($retrievedChunks)
            ->pluck('document')
            ->unique('id')
            ->values()
            ->toArray();

        return [
            'answer'  => $answer,
            'sources' => $sources,
            'chunks'  => $retrievedChunks,
        ];
    }

    // ──────────────────────────────────────────────
    //  HELPERS
    // ──────────────────────────────────────────────

    private function buildSystemPrompt(string $context): string
    {
        return <<<PROMPT
Tu es HealthAI, un assistant médical intelligent et bienveillant.
Tu réponds en français, de manière claire, précise et empathique.

RÈGLES ABSOLUES :
- Rappelle TOUJOURS que tu ne remplaces pas un médecin.
- En cas d'urgence (douleur thoracique, AVC, etc.), dis d'appeler le 15 ou le 112 immédiatement.
- Ne pose pas de diagnostic ferme. Dis "il est possible que..." ou "cela pourrait indiquer...".
- Cite les sources documentaires utilisées quand tu réponds.
- Si tu ne sais pas, dis-le honnêtement.

CONTEXTE MÉDICAL (extraits de la base de connaissances) :
{$context}

Base ta réponse PRINCIPALEMENT sur ce contexte. Si le contexte est insuffisant, complète avec tes connaissances générales en le signalant.
PROMPT;
    }

    private function chunkText(string $text): array
    {
        $chunks = [];
        $length = mb_strlen($text);
        $start  = 0;

        while ($start < $length) {
            $end   = min($start + self::CHUNK_SIZE, $length);
            $chunk = mb_substr($text, $start, $end - $start);

            // Couper proprement à la fin d'une phrase si possible
            if ($end < $length) {
                $lastPeriod = mb_strrpos($chunk, '.');
                if ($lastPeriod !== false && $lastPeriod > self::CHUNK_SIZE * 0.6) {
                    $chunk = mb_substr($chunk, 0, $lastPeriod + 1);
                }
            }

            $chunks[] = trim($chunk);

            // Stop once we reached the end to avoid overlap underflow on short texts.
            if ($end >= $length) {
                break;
            }

            $nextStart = $end - self::CHUNK_OVERLAP;
            // Always advance at least one character to prevent infinite loops.
            $start = $nextStart > $start ? $nextStart : $start + 1;
        }

        return array_values(array_filter($chunks, fn ($c) => mb_strlen(trim($c)) > 20));
    }
}