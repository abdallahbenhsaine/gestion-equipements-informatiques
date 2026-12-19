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
    Schema::create('pannes', function (Blueprint $table) {
        $table->id();
        $table->foreignId('equipement_id')->constrained('equipements')->cascadeOnDelete();
        // 2 clés étrangères vers nefs table "users" → khass smiyat wad7in (declarant / technicien)
        $table->foreignId('declarant_id')->constrained('users')->cascadeOnDelete(); // chkoun déclara la panne
        $table->foreignId('technicien_id')->nullable()->constrained('users')->nullOnDelete(); // NULL 7ta yaffectih l'admin
        $table->string('titre', 150);                      // résumé court : "PC ma-kaycharjich"
        $table->text('description');                       // détails dyal la panne
        $table->enum('priorite', ['basse', 'moyenne', 'haute', 'urgente'])->default('moyenne');
        $table->enum('statut', ['ouverte', 'en_cours', 'resolue', 'cloturee'])->default('ouverte');
        $table->dateTime('date_declaration');              // dateTime : n7tajo l'heure bach n7sbo le délai de résolution
        $table->dateTime('date_resolution')->nullable();   // kat3mer mlli statut = resolue
        $table->timestamps();

        $table->index(['statut', 'priorite']);             // filtres l'dashboard w la liste dyal les demandes
    });
}

public function down(): void
{
    Schema::dropIfExists('pannes');
}
};
