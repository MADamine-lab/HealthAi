<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Services\RagService;
use App\Services\OpenAiService;

class MessageController extends Controller
{
    public function __construct(
        private RagService $ragService,
        private OpenAiService $openaiService
    ) {}

    public function index(Request $request, Conversation $conversation)
    {
        if ($conversation->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $messages = $conversation->messages()
            ->latest()
            ->paginate(50);

        return response()->json($messages, 200);
    }

    public function store(Request $request, Conversation $conversation)
    {
        if ($conversation->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = Validator::make($request->all(), [
            'content' => 'required|string',
            'role' => 'sometimes|in:user,assistant',
        ]);

        if ($validated->fails()) {
            return response()->json(['errors' => $validated->errors()], 422);
        }

        // Create user message
        $userMessage = Message::create([
            'conversation_id' => $conversation->id,
            'role' => 'user',
            'content' => $request->content,
        ]);

        // Generate AI response
        $aiContent = $this->generateAIResponse($conversation, $request->content);

        // Create assistant message
        $assistantMessage = Message::create([
            'conversation_id' => $conversation->id,
            'role' => 'assistant',
            'content' => $aiContent,
        ]);

        // Update conversation title if it's the first message
        if ($conversation->messages()->count() === 2) {
            $title = substr($request->content, 0, 50) . (strlen($request->content) > 50 ? '...' : '');
            $conversation->update(['title' => $title]);
        }

        return response()->json([
            'message' => 'Message processed successfully',
            'userMessage' => $userMessage,
            'assistantMessage' => $assistantMessage,
        ], 201);
    }

    private function generateAIResponse(Conversation $conversation, string $userQuestion): string
    {
        try {
            // Build conversation history
            $messages = $conversation->messages()
                ->latest()
                ->take(10)
                ->get()
                ->reverse()
                ->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])
                ->toArray();
            
            // Add the new question
            $messages[] = ['role' => 'user', 'content' => $userQuestion];
            
            // System prompt for health AI
            $systemPrompt = <<<PROMPT
Tu es HealthAI, un assistant médical intelligent et bienveillant.
- Réponds aux questions de santé de manière utile et professionnelle.
- Fournis des conseils basés sur les bonnes pratiques de santé.
- Rappelle toujours que tu n'es pas un médecin et que les utilisateurs doivent consulter un professionnel pour les problèmes graves.
- Sois empathique et rassurant.
PROMPT;
            
            // Try to get AI response
            $response = $this->openaiService->chat($systemPrompt, $messages, 1200);
            return $response ?: 'Je n\'ai pas pu générer une réponse appropriée. Veuillez réessayer.';
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('AI response generation failed: ' . $e->getMessage());

            // Retourner le message technique s'il est deja user-friendly, sinon fallback neutre.
            $message = $e->getMessage();

            if (!empty($message) && mb_strlen($message) <= 220) {
                return 'Je rencontre des difficultes pour traiter votre demande. ' . $message;
            }

            return 'Je rencontre des difficultes pour traiter votre demande. Le service d\'IA est temporairement indisponible. Veuillez reessayer dans quelques instants.';
        }
    }

    public function show(Request $request, Conversation $conversation, Message $message)
    {
        if ($conversation->user_id !== $request->user()->id || $message->conversation_id !== $conversation->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($message, 200);
    }

    public function destroy(Request $request, Conversation $conversation, Message $message)
    {
        if ($conversation->user_id !== $request->user()->id || $message->conversation_id !== $conversation->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $message->delete();

        return response()->json(['message' => 'Message deleted successfully'], 200);
    }
}
