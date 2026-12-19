<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // forceFill : 7it "role" w "actif" machi f $fillable dyal User
        $admin = new User();
        $admin->forceFill([
            'nom' => 'Admin',
            'prenom' => 'Système',
            'email' => 'admin@gei.ma',
            'password' => 'password',   // kayt-hacha automatiquement b cast "hashed"
            'role' => 'admin',
            'actif' => true,
        ])->save();
    }
}