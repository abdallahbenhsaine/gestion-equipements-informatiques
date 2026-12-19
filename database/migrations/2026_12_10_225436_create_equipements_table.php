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
    Schema::create('equipements', function (Blueprint $table) {
        $table->id();
        $table->string('code_inventaire', 50)->unique();   // code interne (ex : "INV-2026-0001"), kaytketeb 3la l'étiquette / QR code
        $table->string('numero_serie', 100)->nullable()->unique(); // S/N dyal le fabricant ; unique walakin nullable (ba3d l'matériel ma-3endouch)
        $table->string('marque', 100);                     // ex : "Dell", "HP"
        $table->string('modele', 100);                     // ex : "Latitude 5440"
        $table->text('caracteristiques')->nullable();      // CPU, RAM, disque... texte libre
        $table->date('date_achat')->nullable();            // date seulement (bla heure)
        // decimal(10,2) : 8 chiffres 9bel la virgule + 2 mn b3d → montants exacts (float kaydir erreurs d'arrondi)
        $table->decimal('prix_achat', 10, 2)->nullable();
        $table->date('date_fin_garantie')->nullable();     // bach nsifto alerte 9bel ma tsali la garantie
        $table->enum('etat', ['disponible', 'affecte', 'en_panne', 'en_maintenance', 'reforme'])
              ->default('disponible');                     // équipement jdid = disponible
        $table->string('photo')->nullable();               // chemin dyal l'image f storage, machi l'image raso

        // restrictOnDelete : ma-t9derch tms7 catégorie ila kanu fiha équipements (protection)
        $table->foreignId('categorie_id')->constrained('categories')->restrictOnDelete();
        // nullOnDelete : ila tms7 fournisseur / localisation, l'équipement kayb9a
        $table->foreignId('fournisseur_id')->nullable()->constrained('fournisseurs')->nullOnDelete();
        $table->foreignId('localisation_id')->nullable()->constrained('localisations')->nullOnDelete();

        $table->timestamps();
        $table->softDeletes();   // colonne deleted_at : "suppression logique", l'équipement kaytkhebba bla ma ytms7 men la base (n7afdo 3la l'historique)

        $table->index('etat');   // index : les filtres b l'état ghadi ykounou sri3in
    });
}

public function down(): void
{
    Schema::dropIfExists('equipements');
}
};
