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
    Schema::create('equipement_licence', function (Blueprint $table) {
        $table->id();
        $table->foreignId('equipement_id')->constrained('equipements')->cascadeOnDelete();
        $table->foreignId('licence_id')->constrained('licences')->cascadeOnDelete();
        $table->date('date_installation')->nullable();     // colonne supplémentaire f le pivot
        $table->timestamps();

        // ma-n-installiwch nefs la licence 2 merrat 3la nefs l'équipement
        $table->unique(['equipement_id', 'licence_id']);
    });
}

public function down(): void
{
    Schema::dropIfExists('equipement_licence');
}
};
