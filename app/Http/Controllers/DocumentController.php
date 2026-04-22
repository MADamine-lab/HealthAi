<?php

namespace App\Http\Controllers;

use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use App\Services\RagService;

class DocumentController extends Controller
{
    public function __construct(private RagService $ragService) {}

    private const ALLOWED_CATEGORIES = [
        'general',
        'cardiology',
        'neurology',
        'pediatrics',
        'oncology',
        'nutrition',
        'pharmacology',
    ];

    public function index(Request $request)
    {
        $query = Document::where('is_active', true);

        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%$search%")
                  ->orWhere('content', 'like', "%$search%");
            });
        }

        $documents = $query->paginate(15);

        return response()->json($documents, 200);
    }

    public function store(Request $request)
    {
        $validated = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'source' => 'sometimes|string|max:255',
            'category' => ['required', Rule::in(self::ALLOWED_CATEGORIES)],
            'language' => 'sometimes|string|max:10',
        ]);

        if ($validated->fails()) {
            return response()->json(['errors' => $validated->errors()], 422);
        }

        $document = Document::create([
            ...$validated->validated(),
            'uploaded_by' => $request->user()->id,
            'is_active' => true,
            'language' => $request->language ?? 'en',
        ]);

        // Index the document with embeddings
        try {
            $this->ragService->indexDocument($document);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Failed to index document: ' . $e->getMessage());
        }

        return response()->json([
            'message' => 'Document created successfully',
            'document' => $document,
        ], 201);
    }

    public function show(Document $document)
    {
        if (!$document->is_active) {
            return response()->json(['message' => 'Document not found'], 404);
        }

        return response()->json($document, 200);
    }

    public function update(Request $request, Document $document)
    {
        $validated = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'content' => 'sometimes|string',
            'category' => ['sometimes', Rule::in(self::ALLOWED_CATEGORIES)],
            'is_active' => 'sometimes|boolean',
        ]);

        if ($validated->fails()) {
            return response()->json(['errors' => $validated->errors()], 422);
        }

        $document->update($validated->validated());

        // Re-index if content changed
        if ($request->has('content')) {
            try {
                $this->ragService->indexDocument($document);
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error('Failed to re-index document: ' . $e->getMessage());
            }
        }

        return response()->json([
            'message' => 'Document updated successfully',
            'document' => $document,
        ], 200);
    }

    public function destroy(Document $document)
    {
        $document->update(['is_active' => false]);

        return response()->json(['message' => 'Document deleted successfully'], 200);
    }
}
