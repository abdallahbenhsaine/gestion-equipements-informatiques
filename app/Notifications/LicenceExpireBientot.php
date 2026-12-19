<?php

namespace App\Notifications;

use App\Models\Licence;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Alerte l les admins : licence ghadi tsali.
 */
class LicenceExpireBientot extends Notification
{
    use Queueable;

    public function __construct(public Licence $licence, public int $jours)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("Licence : expiration dans {$this->jours} jour(s)")
            ->greeting("Bonjour {$notifiable->prenom},")
            ->line("La licence « {$this->licence->logiciel} » expire le {$this->licence->date_expiration->format('d/m/Y')}.")
            ->action('Voir la licence', config('app.url') . '/licences/' . $this->licence->id)
            ->line('Pensez à la renouveler.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'licence',
            'titre' => "Licence : J-{$this->jours}",
            'message' => "{$this->licence->logiciel} — expire le {$this->licence->date_expiration->format('d/m/Y')}",
            'licence_id' => $this->licence->id,
        ];
    }
}