<?php

use Illuminate\Support\Facades\Route;

// Ay URL (sauf api w storage) katrje3 app.blade.php, w React Router kay-affichi la page s7i7a
Route::view('/{any?}', 'app')->where('any', '^(?!api|storage).*$');