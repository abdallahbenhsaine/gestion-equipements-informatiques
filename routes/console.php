<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

use Illuminate\Support\Facades\Schedule;

// Kol nhar f 8h dyal sbe7 : vérification dyal les garanties w les licences
Schedule::command('alertes:verifier')->dailyAt('08:00');