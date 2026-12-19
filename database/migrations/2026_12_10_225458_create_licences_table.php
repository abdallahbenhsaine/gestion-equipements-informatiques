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
    Schema::create('licences', function (Blueprint $table) {
        $table->id();
        $table->string('logiciel', 150);                   // ex : "Microsoft Office 2024"
        $table->string('cle')->nullable();                 // clé d'activation
        $table->unsignedInteger('nb_postes')->default(1);  // 3adad les PC li y9dro yst3mlo la licence
        $table->date('date_expiration')->nullable();       // NULL = licence perpétuelle
        $table->foreignId('fournisseur_id')->nullable()->constrained('fournisseurs')->nullOnDelete();
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('licences');
}
};
