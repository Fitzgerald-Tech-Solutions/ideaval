<?php
namespace App\Jobs;

use App\Models\BuildSession;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class SendBuildSessionReminderJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public readonly int $sessionId) {}

    public function handle(): void
    {
        $session = BuildSession::withoutGlobalScopes()->with(['project', 'creator'])->findOrFail($this->sessionId);
        if ($session->status !== 'scheduled') return;

        $session->creator->notify(new \App\Notifications\BuildSessionReminder($session));
    }
}
