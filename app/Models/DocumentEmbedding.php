<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DocumentEmbedding extends Model
{
    protected $fillable = [
        'document_id', 'chunk_text',
        'chunk_index', 'embedding', 'token_count',
    ];

    protected $casts = [
        'embedding' => 'array',
    ];

    public function document()
    {
        return $this->belongsTo(Document::class);
    }

    /**
     * Calcul de similarité cosinus avec un vecteur de requête.
     */
    public static function cosineSimilarity(array $a, array $b): float
    {
        $dot = 0.0;
        $normA = 0.0;
        $normB = 0.0;

        foreach ($a as $i => $val) {
            $dot   += $val * ($b[$i] ?? 0);
            $normA += $val * $val;
            $normB += ($b[$i] ?? 0) * ($b[$i] ?? 0);
        }

        $denom = sqrt($normA) * sqrt($normB);
        return $denom > 0 ? $dot / $denom : 0.0;
    }
}