<?php

use App\Http\Controllers\PortfolioPageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PortfolioPageController::class, 'index'])->name('portfolio.home');
