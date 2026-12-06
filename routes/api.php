<?php

use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\CommentStreamController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\GithubController;
use App\Http\Controllers\Api\PortfolioController;
use App\Http\Controllers\PortfolioController as FirebasePortfolioController;
use Illuminate\Support\Facades\Route;

Route::get('/portfolio', [PortfolioController::class, 'index'])->name('api.portfolio.index');
Route::get('/github', [GithubController::class, 'show'])->name('api.github.show');
Route::get('/firebase/projects', [FirebasePortfolioController::class, 'index'])->name('api.firebase.projects.index');
Route::post('/firebase/projects', [FirebasePortfolioController::class, 'store'])->name('api.firebase.projects.store');

Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:contact')
    ->name('api.contact.store');

Route::get('/comments', [CommentController::class, 'index'])->name('api.comments.index');
Route::post('/comments', [CommentController::class, 'store'])
    ->middleware('throttle:comments')
    ->name('api.comments.store');
Route::get('/comments/stream', [CommentStreamController::class, 'stream'])->name('api.comments.stream');
