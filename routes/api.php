<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\MessageController;

Route::prefix('v1')->group(function () {
    // ──────────────────────────────────────────────
    //  Auth Routes (Public)
    // ──────────────────────────────────────────────
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    // ──────────────────────────────────────────────
    //  Protected Routes (Require Authentication)
    // ──────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        // Auth
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // User Profile
        Route::get('/users/profile', [UserController::class, 'profile']);
        Route::put('/users/profile', [UserController::class, 'updateProfile']);
        Route::post('/users/change-password', [UserController::class, 'changePassword']);

        // Documents
        Route::apiResource('documents', DocumentController::class);

        // Conversations
        Route::get('/conversations', [ConversationController::class, 'index']);
        Route::post('/conversations', [ConversationController::class, 'store']);
        Route::get('/conversations/{conversation}', [ConversationController::class, 'show']);
        Route::put('/conversations/{conversation}', [ConversationController::class, 'update']);
        Route::delete('/conversations/{conversation}', [ConversationController::class, 'destroy']);
        Route::post('/conversations/{conversation}/archive', [ConversationController::class, 'archive']);

        // Messages
        Route::get('/conversations/{conversation}/messages', [MessageController::class, 'index']);
        Route::post('/conversations/{conversation}/messages', [MessageController::class, 'store']);
        Route::get('/conversations/{conversation}/messages/{message}', [MessageController::class, 'show']);
        Route::delete('/conversations/{conversation}/messages/{message}', [MessageController::class, 'destroy']);
    });
});
