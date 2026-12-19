<?php

namespace App\Notifications;

use App\Models\Panne;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Kat-tsifet l l'employé li déclara la panne mlli tt7el.
 */
class PanneResolue extends Notification
{
    use Queueable;

    public function __construct(public Panne $panne)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Votre panne a été résolue')
            ->greeting("Bonjour {$notifiable->prenom},")
            ->line("La panne « {$this->panne->titre} » a été résolue.")
            ->line("Équipement : {$this->panne->equipement->code_inventaire}")
            ->action('Voir le détail', config('app.url') . '/pannes/' . $this->panne->id)
            ->line('Merci de signaler tout nouveau problème.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'panne_resolue',
            'titre' => 'Panne résolue',
            'message' => "{$this->panne->titre} ({$this->panne->equipement->code_inventaire})",
            'panne_id' => $this->panne->id,
        ];
    }
}