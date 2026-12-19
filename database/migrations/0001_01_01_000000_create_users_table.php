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
        Schema::create('users', function (Blueprint $table) {
        $table->id();                                   // clé primaire BIGINT auto-incrément
        $table->string('nom', 100);                     // nom de famille
        $table->string('prenom', 100);                  // prénom (séparé 3la nom bach ntriyw/n9elbo b nom)
        $table->string('email')->unique();              // identifiant de connexion → unique : ma-ykounch 2 comptes b nefs l'email
        $table->string('telephone', 20)->nullable();    // optionnel ; string machi integer bach n7afdo 3la "0" w "+212"
        // enum = liste fermée dyal les valeurs → MySQL kayrefusi ay rôle akhor
        $table->enum('role', ['admin', 'technicien', 'employe'])->default('employe');
        $table->boolean('actif')->default(true);        // l'admin y9der ydésactivi compte bla ma ymes7o (n7afdo 3la l'historique)
        $table->timestamp('email_verified_at')->nullable();
        $table->string('password');                     // mot de passe haché (bcrypt), jamais en clair
        $table->rememberToken();
        $table->timestamps();                             // created_at + updated_at
});

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
