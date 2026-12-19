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
    Schema::create('activity_logs', function (Blueprint $table) {
        $table->id();
        // nullOnDelete : ila tms7 l'utilisateur, le journal kayb9a (traçabilité)
        $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
        $table->string('action', 50);                      // "creation", "modification", "suppression"
        $table->string('modele', 100);                     // ex : "Equipement"
        $table->unsignedBigInteger('modele_id')->nullable(); // id dyal l'élément concerné
        $table->string('adresse_ip', 45)->nullable();      // 45 caractères = taille max dyal IPv6
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('activity_logs');
}
};
