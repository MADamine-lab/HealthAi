<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class OpenAIService
{
    private ?string $apiKey;
    private string $baseUrl = 'https://api.openai.com/v1';
    private string $provider;
    private ?string $hfApiKey;
    private string $hfModel;
    private string $hfBaseUrl;
    private ?string $groqApiKey;
    private string $groqBaseUrl;
    private string $groqChatModel;

    public function __construct()
    {
        $this->apiKey    = config('services.openai.key');
        $this->provider  = config('services.embeddings.provider', 'huggingface');
        $this->hfApiKey  = config('services.huggingface.key');
        $this->hfBaseUrl = 'https://api-inference.huggingface.co';
        $this->hfModel   = config('services.huggingface.embedding_model', 'BAAI/bge-small-en-v1.5');

        // Groq — gratuit, rapide, compatible OpenAI
        $this->groqApiKey    = config('services.groq.key');
        $this->groqBaseUrl   = config('services.groq.base_url', 'https://api.groq.com/openai/v1');
        $this->groqChatModel = config('services.groq.chat_model', 'llama-3.1-8b-instant');
    }

    // ──────────────────────────────────────────────
    //  ERROR HANDLING
    // ──────────────────────────────────────────────

    private function buildProviderErrorMessage(string $providerLabel, int $status, string $body): string
    {
        $bodyLower = mb_strtolower($body);

        if (
            $providerLabel === 'Groq'
            && (
                str_contains($bodyLower, 'model_decommissioned')
                || str_contains($bodyLower, 'decommissioned')
            )
        ) {
            return 'Le modele Groq configure n\'est plus disponible. Mettez a jour GROQ_CHAT_MODEL (ex: llama-3.1-8b-instant).';
        }

        if ($status === 401 || $status === 403) {
            return "Acces refuse par {$providerLabel}. Verifiez la cle API et ses permissions.";
        }
        if ($status === 429) {
            return "Limite de requetes {$providerLabel} atteinte. Reessayez dans quelques instants.";
        }
        if ($status === 503) {
            return "Service {$providerLabel} temporairement indisponible. Reessayez dans 1 a 2 minutes.";
        }
        if ($status >= 500) {
            return "Service {$providerLabel} indisponible temporairement. Reessayez plus tard.";
        }
        return "Erreur {$providerLabel} (HTTP {$status}).";
    }

    // ──────────────────────────────────────────────
    //  EMBEDDINGS
    // ──────────────────────────────────────────────

    public function embed(string $text): array
    {
        if ($this->provider === 'openai') {
            return $this->embedOpenAI($text);
        }
        return $this->embedHuggingFace($text);
    }

    private function embedOpenAI(string $text): array
    {
        if (empty($this->apiKey)) {
            throw new \RuntimeException('OPENAI_API_KEY manquante.');
        }

        $response = Http::withToken($this->apiKey)
            ->timeout(30)
            ->post("{$this->baseUrl}/embeddings", [
                'model' => config('services.openai.embedding_model', 'text-embedding-3-small'),
                'input' => $this->truncate($text, 8000),
            ]);

        if ($response->failed()) {
            $status = $response->status();
            $body   = $response->body();
            Log::error('OpenAI embedding error', ['status' => $status, 'body' => $body]);
            throw new \RuntimeException($this->buildProviderErrorMessage('OpenAI', $status, $body));
        }

        return $response->json('data.0.embedding');
    }

    private function embedHuggingFace(string $text): array
    {
        if (empty($this->hfApiKey)) {
            throw new \RuntimeException('HUGGINGFACE_API_KEY manquante.');
        }

        $modelPath     = ltrim($this->hfModel, '/');
        $truncatedText = $this->truncate($text, 2000);

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->hfApiKey,
                'Content-Type'  => 'application/json',
                'Accept'        => 'application/json',
            ])->timeout(30)
              ->post("{$this->hfBaseUrl}/models/{$modelPath}", [
                  'inputs'  => $truncatedText,
                  'options' => ['wait_for_model' => true],
              ]);

            if ($response->failed()) {
                $status = $response->status();
                $body   = $response->body();
                Log::error('HuggingFace embedding error', [
                    'status' => $status,
                    'body'   => $body,
                    'model'  => $this->hfModel,
                ]);
                throw new \RuntimeException($this->buildProviderErrorMessage('HuggingFace', $status, $body));
            }

            $embedding = $response->json();

            if (!is_array($embedding) || empty($embedding)) {
                throw new \RuntimeException('Format d\'embedding invalide');
            }

            return $embedding;

        } catch (\Illuminate\Http\Client\ConnectionException $e) {
            Log::error('HuggingFace connection error', ['error' => $e->getMessage()]);
            throw new \RuntimeException('Impossible de contacter l\'API HuggingFace.');
        }
    }

    // ──────────────────────────────────────────────
    //  CHAT — priorité : Groq > OpenAI > erreur
    // ──────────────────────────────────────────────

    public function chat(string $systemPrompt, array $messages, int $maxTokens = 1000): string
    {
        // 1. Groq (gratuit, rapide, compatible OpenAI)
        if (!empty($this->groqApiKey)) {
            return $this->chatGroq($systemPrompt, $messages, $maxTokens);
        }

        // 2. OpenAI (payant)
        if (!empty($this->apiKey)) {
            return $this->chatOpenAI($systemPrompt, $messages, $maxTokens);
        }

        throw new \RuntimeException('Aucune clé API configurée (GROQ_API_KEY ou OPENAI_API_KEY manquante).');
    }

    /**
     * Chat via Groq API (gratuit, modèles Llama3/Mixtral, format OpenAI)
     * Inscription : https://console.groq.com
     */
    private function chatGroq(string $systemPrompt, array $messages, int $maxTokens): string
    {
        $formatted = array_map(fn ($m) => [
            'role'    => $m['role'],
            'content' => $m['content'],
        ], $messages);

        $response = Http::withToken($this->groqApiKey)
            ->timeout(60)
            ->post("{$this->groqBaseUrl}/chat/completions", [
                'model'       => $this->groqChatModel,
                'messages'    => array_merge(
                    [['role' => 'system', 'content' => $systemPrompt]],
                    $formatted
                ),
                'max_tokens'  => $maxTokens,
                'temperature' => 0.3,
            ]);

        if ($response->failed()) {
            $status = $response->status();
            $body   = $response->body();
            Log::error('Groq chat error', [
                'status' => $status,
                'body'   => $body,
                'model'  => $this->groqChatModel,
            ]);
            throw new \RuntimeException($this->buildProviderErrorMessage('Groq', $status, $body));
        }

        return $response->json('choices.0.message.content') ?? '';
    }

    /**
     * Chat via OpenAI API
     */
    private function chatOpenAI(string $systemPrompt, array $messages, int $maxTokens): string
    {
        $formatted = array_map(fn ($m) => [
            'role'    => $m['role'],
            'content' => $m['content'],
        ], $messages);

        $response = Http::withToken($this->apiKey)
            ->timeout(60)
            ->post("{$this->baseUrl}/chat/completions", [
                'model'       => config('services.openai.chat_model', 'gpt-4o-mini'),
                'messages'    => array_merge(
                    [['role' => 'system', 'content' => $systemPrompt]],
                    $formatted
                ),
                'max_tokens'  => $maxTokens,
                'temperature' => 0.3,
            ]);

        if ($response->failed()) {
            $status = $response->status();
            $body   = $response->body();
            Log::error('OpenAI chat error', ['status' => $status, 'body' => $body]);
            throw new \RuntimeException($this->buildProviderErrorMessage('OpenAI', $status, $body));
        }

        return $response->json('choices.0.message.content') ?? '';
    }

    // ──────────────────────────────────────────────
    //  HELPERS
    // ──────────────────────────────────────────────

    private function truncate(string $text, int $maxChars): string
    {
        return mb_strlen($text) > $maxChars
            ? mb_substr($text, 0, $maxChars)
            : $text;
    }
}