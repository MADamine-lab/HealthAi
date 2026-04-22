<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Active l'extension pgvector si PostgreSQL, sinon on stocke en JSON pour MySQL
        Schema::create('document_embeddings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained()->cascadeOnDelete();
            $table->text('chunk_text');
            $table->integer('chunk_index')->default(0);
            // Stockage JSON pour MySQL (pgvector pour PostgreSQL)
            $table->json('embedding')->nullable();
            $table->integer('token_count')->nullable();
            $table->timestamps();

            $table->index(['document_id', 'chunk_index']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('document_embeddings');
    }
};