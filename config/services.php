<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],
    'openai' => [
        'key' => env('OPENAI_API_KEY'),
        'embedding_model' => env('OPENAI_EMBEDDING_MODEL', 'text-embedding-3-small'),
        'chat_model' => env('OPENAI_CHAT_MODEL', 'gpt-4o-mini'),
    ],
    
    'huggingface' => [
        'key' => env('HUGGINGFACE_API_KEY'),
        'base_url' => env('HUGGINGFACE_BASE_URL', 'https://router.huggingface.co/hf-inference'),
        'embedding_model' => env('HF_EMBEDDING_MODEL', 'BAAI/bge-small-en-v1.5'),
        'chat_model' => env('HF_CHAT_MODEL', 'mistralai/Mistral-7B-Instruct-v0.2'),
    ],
    
    'embeddings' => [
        'provider' => env('EMBEDDING_PROVIDER', 'huggingface'), // 'openai' ou 'huggingface'
    ],
    'groq' => [
    'key' => env('GROQ_API_KEY'),
    'base_url' => 'https://api.groq.com/openai/v1',
    'chat_model' => env('GROQ_CHAT_MODEL', 'llama-3.1-8b-instant'),
],

];
