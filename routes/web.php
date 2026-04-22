<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('app');
});

// Fallback route for SPA - must be last
Route::fallback(function () {
    return view('app');
});

