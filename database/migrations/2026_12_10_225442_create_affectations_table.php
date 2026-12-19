<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('affectations', function (Blueprint $table) {
        $table->id();
        // cascadeOnDelete : ila tms7 l'équipement nhaa'iyan (force delete), l'historique dyalo kaytms7 m3ah
        $table->foreignId('equipement_id')->constrained('equipements')->cascadeOnDelete();
        // l'employé li khda l'matériel ; nullable 7it y9der yt'affecta l service kaml (ex : imprimante partagée)
        $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
        $table->foreignId('service_id')->nullable()->constrained('services')->nullOnDelete();
        $table->date('date_affectation');                  // obligatoire
        $table->date('date_retour')->nullable();           // NULL = l'affectation mazal en cours
        $table->string('etat_retour', 100)->nullable();    // ex : "Bon état", "Écran rayé"
        $table->text('observation')->nullable();
        $table->timestamps();

        // index composé : bach nl9aw b sor3a l'affectation en cours dyal chi équipement
        $table->index(['equipement_id', 'date_retour']);
    });
}

public function down(): void
{
    Schema::dropIfExists('affectations');
}
};
