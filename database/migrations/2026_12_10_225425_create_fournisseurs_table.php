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
    Schema::create('fournisseurs', function (Blueprint $table) {
        $table->id();
        $table->string('raison_sociale', 150);          // nom officiel dyal la société
        $table->string('contact', 100)->nullable();     // smiya dyal l'interlocuteur
        $table->string('telephone', 20)->nullable();
        $table->string('email')->nullable();
        $table->string('adresse')->nullable();
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('fournisseurs');
}
};
