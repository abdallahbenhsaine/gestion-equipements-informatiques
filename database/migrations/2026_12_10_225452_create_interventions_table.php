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
    Schema::create('interventions', function (Blueprint $table) {
        $table->id();
        // equipement_id direct : maintenance préventive ma-3endhach panne, walakin dima 3endha équipement
        $table->foreignId('equipement_id')->constrained('equipements')->cascadeOnDelete();
        // panne_id nullable : NULL = intervention préventive
        $table->foreignId('panne_id')->nullable()->constrained('pannes')->cascadeOnDelete();
        $table->foreignId('technicien_id')->constrained('users')->cascadeOnDelete();
        $table->enum('type', ['corrective', 'preventive'])->default('corrective');
        $table->text('diagnostic')->nullable();            // chno l9a le technicien
        $table->text('actions');                           // chno dar (obligatoire)
        $table->text('pieces_remplacees')->nullable();     // ex : "Disque SSD 512 Go"
        $table->decimal('cout', 10, 2)->default(0);        // coût → statistiques dyal maintenance
        $table->unsignedInteger('duree')->nullable();      // b les minutes ; unsigned = ma-ykounch négatif
        $table->dateTime('date_intervention');
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('interventions');
}
};
