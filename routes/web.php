<?php

use App\Http\Controllers\PortfolioController;
use App\Http\Controllers\PortfolioPageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PortfolioPageController::class, 'index'])->name('portfolio.home');
Route::get('/whatsapp', [PortfolioPageController::class, 'whatsapp'])->name('portfolio.whatsapp');
Route::get('/firebase/projects', [PortfolioController::class, 'index'])->name('firebase.projects.index');
