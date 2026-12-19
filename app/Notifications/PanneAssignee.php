<?php

namespace App\Notifications;

use App\Models\Panne;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Kat-tsifet l le technicien mlli l'admin kay-assigni lih panne.
 */
class PanneAssignee extends Notification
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
            ->subject('Nouvelle intervention assignée')
            ->greeting("Bonjour {$notifiable->prenom},")
            ->line("La panne « {$this->panne->titre} » vous a été assignée.")
            ->line("Équipement : {$this->panne->equipement->code_inventaire}")
            ->line("Priorité : {$this->panne->priorite}")
            ->action('Traiter la panne', config('app.url') . '/pannes/' . $this->panne->id);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'panne_assignee',
            'titre' => 'Panne assignée',
            'message' => "{$this->panne->titre} ({$this->panne->equipement->code_inventaire})",
            'panne_id' => $this->panne->id,
            'priorite' => $this->panne->priorite,
        ];
    }
}