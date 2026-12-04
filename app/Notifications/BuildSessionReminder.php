<?php
namespace App\Notifications;

use App\Models\BuildSession;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class BuildSessionReminder extends Notification
{
    use Queueable;

    public function __construct(public readonly BuildSession $session) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Build Session Starting Soon: ' . $this->session->title)
            ->line('Your build session "' . $this->session->title . '" starts in 30 minutes.')
            ->line('Project: ' . $this->session->project->name)
            ->action('View Session', url('/projects/' . $this->session->project->slug . '/sessions/' . $this->session->id));
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'       => 'build_session_reminder',
            'session_id' => $this->session->id,
            'title'      => $this->session->title,
            'project'    => $this->session->project->name,
        ];
    }
}
