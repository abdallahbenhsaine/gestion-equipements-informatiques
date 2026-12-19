<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/notifications
     * ?non_lues=1 → ghir li ma-t9rawch
     */
    public function index(Request $request)
    {
        $user = auth('api')->user();

        // notifications() / unreadNotifications() : relations kayjibhom le trait Notifiable
        $query = $request->boolean('non_lues')
            ? $user->unreadNotifications()
            : $user->notifications();

        $notifications = $query->latest()->paginate(15);

        // through() : kanbeddlo kol élément f la page (bla ma nkhesro infos dyal la pagination)
        $notifications->through(fn ($n) => [
            'id' => $n->id,                                   // UUID (machi nombre)
            'type' => $n->data['type'] ?? null,
            'titre' => $n->data['titre'] ?? '',
            'message' => $n->data['message'] ?? '',
            'data' => $n->data,                               // panne_id, equipement_id... (l les liens f React)
            'lue' => ! is_null($n->read_at),
            // diffForHumans() : "il y a 5 minutes" (b le français 7it APP_LOCALE=fr)
            'date' => $n->created_at->diffForHumans(),
        ]);

        // additional : nzido 3adad li ma-t9rawch (le badge rouge 3la la cloche)
        return response()->json(array_merge(
            $notifications->toArray(),
            ['non_lues' => $user->unreadNotifications()->count()]
        ));
    }

    /**
     * PATCH /api/notifications/{id}/lue
     */
    public function marquerLue(string $id)
    {
        // findOrFail dakhel notifications() dyal l'utilisateur :
        // ma-y9derch y-marqui notification dyal chi wa7ed akhor (404)
        $notification = auth('api')->user()->notifications()->findOrFail($id);

        $notification->markAsRead();   // kay3emmer read_at

        return response()->json(['message' => 'Notification marquée comme lue.']);
    }

    /**
     * PATCH /api/notifications/tout-lire
     */
    public function toutMarquerLues()
    {
        auth('api')->user()->unreadNotifications->markAsRead();

        return response()->json(['message' => 'Toutes les notifications ont été marquées comme lues.']);
    }

    /**
     * DELETE /api/notifications/{id}
     */
    public function destroy(string $id)
    {
        auth('api')->user()->notifications()->findOrFail($id)->delete();

        return response()->json(['message' => 'Notification supprimée.']);
    }
}