<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ConversationController extends Controller
{
    public function index(Request $request)
    {
        $conversations = $request->user()
            ->conversations()
            ->with('lastMessage')
            ->latest()
            ->paginate(20);

        return response()->json($conversations, 200);
    }

    public function store(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
        ]);

        if ($validated->fails()) {
            return response()->json(['errors' => $validated->errors()], 422);
        }

        $conversation = Conversation::create([
            'user_id' => $request->user()->id,
            'title' => $request->title ?? 'New Conversation',
            'status' => 'active',
        ]);

        return response()->json([
            'message' => 'Conversation created successfully',
            'conversation' => $conversation,
        ], 201);
    }

    public function show(Request $request, Conversation $conversation)
    {
        if ($conversation->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $conversation->load('messages');

        return response()->json($conversation, 200);
    }

    public function update(Request $request, Conversation $conversation)
    {
        if ($conversation->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'status' => 'sometimes|in:active,archived,closed',
        ]);

        if ($validated->fails()) {
            return response()->json(['errors' => $validated->errors()], 422);
        }

        $conversation->update($validated->validated());

        return response()->json([
            'message' => 'Conversation updated successfully',
            'conversation' => $conversation,
        ], 200);
    }

    public function destroy(Request $request, Conversation $conversation)
    {
        if ($conversation->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $conversation->messages()->delete();
        $conversation->delete();

        return response()->json(['message' => 'Conversation deleted successfully'], 200);
    }

    public function archive(Request $request, Conversation $conversation)
    {
        if ($conversation->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $conversation->update(['status' => 'archived']);

        return response()->json([
            'message' => 'Conversation archived successfully',
            'conversation' => $conversation,
        ], 200);
    }
}
