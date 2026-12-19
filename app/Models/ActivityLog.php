<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    // Laravel kaydir "activity_logs" bo7do men "ActivityLog", walakin n7eddoha bach ykoun wad7
    protected $table = 'activity_logs';

    protected $fillable = ['user_id', 'action', 'modele', 'modele_id', 'adresse_ip'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}