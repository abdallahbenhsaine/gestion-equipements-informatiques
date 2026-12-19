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
        Schema::create('localisations', function (Blueprint $table) {
            $table->id();
            $table->string('batiment', 100);             // ex : "Bâtiment A"
            $table->string('etage', 50)->nullable();     // string 7it y9der ykoun "RDC" ; nullable ila ma-kaynch étage
            $table->string('bureau', 100);               // ex : "Bureau 12", "Salle serveurs"
            $table->timestamps();

            // Index unique composé : ma-ykounch nefs (bâtiment + étage + bureau) jouj merrat
            $table->unique(['batiment', 'etage', 'bureau']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('localisations');
    }
};
