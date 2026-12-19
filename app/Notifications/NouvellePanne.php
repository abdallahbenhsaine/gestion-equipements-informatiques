<?php

namespace App\Notifications;

use App\Models\Panne;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Kat-tsifet l les admins mlli chi wa7ed y-déclari panne jdida.
 */
class NouvellePanne extends Notification
{
    use Queueable;

    // "public Panne $panne" f le constructeur : PHP kaykhle9 la propriété $this->panne bo7do
    public function __construct(public Panne $panne)
    {
    }

    /**
     * via() : les canaux dyal l'envoi
     * database → table notifications (la cloche f React)
     * mail     → email
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    /**
     * Le contenu dyal l'email.
     * $notifiable = l'utilisateur li ghadi ytsifet lih
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Nouvelle panne déclarée : ' . $this->panne->titre)
            ->greeting("Bonjour {$notifiable->prenom},")
            ->line("Une nouvelle panne a été déclarée par {$this->panne->declarant->nom_complet}.")
            ->line("Équipement : {$this->panne->equipement->code_inventaire}")
            ->line("Priorité : {$this->panne->priorite}")
            ->action('Voir la panne', config('app.url') . '/pannes/' . $this->panne->id)
            ->line('Pensez à assigner un technicien.');
    }

    /**
     * toArray() : les données li katkhba f la colonne "data" (JSON) dyal la table notifications.
     * React kay9ra had les champs bach y-affichi la notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'nouvelle_panne',
            'titre' => 'Nouvelle panne',
            'message' => "{$this->panne->titre} ({$this->panne->equipement->code_inventaire})",
            'panne_id' => $this->panne->id,
            'priorite' => $this->panne->priorite,
        ];
    }
}