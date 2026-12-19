<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    /**
     * GET /api/activity-logs
     * Filtres : ?modele=Equipement  ?action=suppression  ?user_id=1  ?date=2026-12-18  ?per_page=
     */
    public function index(Request $request)
    {
        $query = ActivityLog::query()->with('user:id,nom,prenom');

        $query->when($request->modele, fn ($q, $v) => $q->where('modele', $v));
        $query->when($request->action, fn ($q, $v) => $q->where('action', $v));
        $query->when($request->user_id, fn ($q, $v) => $q->where('user_id', $v));
        // whereDate : ghir le jour (bla l'heure)
        $query->when($request->date, fn ($q, $v) => $q->whereDate('created_at', $v));

        $logs = $query->latest()->paginate(min($request->integer('per_page', 20), 100));

        $logs->through(fn ($log) => [
            'id' => $log->id,
            'utilisateur' => $log->user ? "{$log->user->nom} {$log->user->prenom}" : 'Système',
            'action' => $log->action,
            'modele' => $log->modele,
            'modele_id' => $log->modele_id,
            'adresse_ip' => $log->adresse_ip,
            'date' => $log->created_at->format('d/m/Y H:i'),
        ]);

        return response()->json($logs);
    }
}