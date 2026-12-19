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
    Schema::table('users', function (Blueprint $table) {
        // foreignId = BIGINT UNSIGNED (nefs type dyal id) ; nullable : admin y9der ma-ykounch f chi service
        // constrained('services') = clé étrangère → services.id
        // nullOnDelete : ila tms7 service, les users ma-ytms7ouch, service_id kayrje3 NULL
        $table->foreignId('service_id')->nullable()->after('role')
              ->constrained('services')->nullOnDelete();
    });
}

public function down(): void
{
    Schema::table('users', function (Blueprint $table) {
        $table->dropConstrainedForeignId('service_id'); // kayms7 la contrainte + la colonne
    });
}
};
