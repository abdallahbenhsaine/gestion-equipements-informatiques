<?php

namespace App\Console\Commands;

use App\Models\Equipement;
use App\Models\Licence;
use App\Models\User;
use App\Notifications\GarantieExpireBientot;
use App\Notifications\LicenceExpireBientot;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Notification;

class VerifierAlertes extends Command
{
    /**
     * $signature : smiyt la commande → php artisan alertes:verifier
     */
    protected $signature = 'alertes:verifier';

    protected $description = 'Envoie les alertes de fin de garantie et d\'expiration des licences';

    /**
     * Les jours li kansifto fihom l'alerte (9bel l'expiration).
     * Ma-kansifto-ch kol nhar (bach ma n3emrouch les admins b les notifications),
     * ghir J-30, J-7 w J-1.
     */
    private const JOURS_ALERTE = [30, 7, 1];

    public function handle(): int
    {
        $admins = User::where('role', 'admin')->where('actif', true)->get();

        if ($admins->isEmpty()) {
            $this->warn('Aucun administrateur actif.');
            return self::SUCCESS;
        }

        $total = 0;

        foreach (self::JOURS_ALERTE as $jours) {
            // La date li katsali fiha mn b3d X jours (ex : lyoum + 30)
            $date = now()->addDays($jours)->toDateString();

            // ---------- Garanties ----------
            // Bla les équipements réformés (ma-b9ach kayhemmna)
            $equipements = Equipement::whereDate('date_fin_garantie', $date)
                ->where('etat', '!=', Equipement::REFORME)
                ->get();

            foreach ($equipements as $equipement) {
                Notification::send($admins, new GarantieExpireBientot($equipement, $jours));
                $total++;
            }

            // ---------- Licences ----------
            $licences = Licence::whereDate('date_expiration', $date)->get();

            foreach ($licences as $licence) {
                Notification::send($admins, new LicenceExpireBientot($licence, $jours));
                $total++;
            }
        }

        // info() : kay-affichi message f le terminal (b le vert)
        $this->info("{$total} alerte(s) envoyée(s).");

        return self::SUCCESS;
    }
}