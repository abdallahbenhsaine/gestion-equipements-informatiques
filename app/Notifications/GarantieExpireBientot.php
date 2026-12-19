<?php

namespace App\Notifications;

use App\Models\Equipement;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Alerte l les admins : la garantie dyal équipement ghadi tsali.
 */
class GarantieExpireBientot extends Notification
{
    use Queueable;

    // $jours : ch7al ba9i (30, 7 wla 1)
    public function __construct(public Equipement $equipement, public int $jours)
    {
    }

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $e = $this->equipement;

        return (new MailMessage)
            ->subject("Garantie : expiration dans {$this->jours} jour(s)")
            ->greeting("Bonjour {$notifiable->prenom},")
            ->line("La garantie de l'équipement {$e->code_inventaire} ({$e->marque} {$e->modele}) expire le {$e->date_fin_garantie->format('d/m/Y')}.")
            ->action("Voir l'équipement", config('app.url') . '/equipements/' . $e->id);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'garantie',
            'titre' => "Garantie : J-{$this->jours}",
            'message' => "{$this->equipement->code_inventaire} — expire le {$this->equipement->date_fin_garantie->format('d/m/Y')}",
            'equipement_id' => $this->equipement->id,
        ];
    }
}