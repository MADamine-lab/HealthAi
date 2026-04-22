<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'title', 'content', 'source',
        'category', 'language', 'uploaded_by', 'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function embeddings()
    {
        return $this->hasMany(DocumentEmbedding::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}