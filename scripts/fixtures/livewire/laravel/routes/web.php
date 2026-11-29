<?php

use App\Livewire\QuantityEntry;
use Illuminate\Support\Facades\Route;
use Livewire\Livewire;

Livewire::component('quantity-entry', QuantityEntry::class);

Route::view('/', 'fixture', ['page' => 'home']);
Route::view('/other', 'fixture', ['page' => 'other']);
