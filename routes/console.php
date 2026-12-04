<?php

use App\Jobs\SnapshotTimeSavingsJob;
use App\Jobs\SendBuildSessionReminderJob;
use App\Models\BuildSession;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::job(new SnapshotTimeSavingsJob)->daily();

Schedule::call(function () {
    BuildSession::withoutGlobalScopes()
        ->where('status', 'scheduled')
        ->whereBetween('scheduled_at', [now()->addMinutes(25), now()->addMinutes(35)])
        ->each(fn($s) => SendBuildSessionReminderJob::dispatch($s->id));
})->everyFiveMinutes();
