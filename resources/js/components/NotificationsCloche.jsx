/*
 * La cloche 🔔 f la navbar :
 *   - badge rouge b le nombre dyal les notifications non lues
 *   - clic → liste (dropdown)
 *   - clic 3la notification → marquée lue + ouverture dyal la page concernée
 *   - mise à jour automatique kol 60 secondes ("polling")
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// Les icônes 3la 7sab le type dyal la notification
const ICONES = {
    nouvelle_panne: 'bi-exclamation-triangle text-danger',
    panne_assignee: 'bi-wrench-adjustable text-warning',
    panne_resolue: 'bi-check-circle text-success',
    garantie: 'bi-shield-exclamation text-warning',
    licence: 'bi-key text-warning',
};

export default function NotificationsCloche() {
    const navigate = useNavigate();
    const [ouvert, setOuvert] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [nonLues, setNonLues] = useState(0);

    // useRef : référence l la div (bach n3erfo wach le clic kan barra menha)
    const refConteneur = useRef(null);

    const charger = useCallback(async () => {
        try {
            const { data } = await api.get('/notifications');
            setNotifications(data.data);
            setNonLues(data.non_lues);
        } catch {
            // Erreur réseau : ma-n-affichiw walou (la cloche ma-khassch tkhessr la page)
        }
    }, []);

    /*
     * Polling : nchargiw daba, mn b3d kol 60 s.
     * clearInterval f le "cleanup" : n7ebso le timer mlli le composant kaytkhebba (logout)
     */
    useEffect(() => {
        charger();
        const intervalle = setInterval(charger, 60000);
        return () => clearInterval(intervalle);
    }, [charger]);

    // Fermer la liste ila cliqua l'utilisateur barra menha
    useEffect(() => {
        const clicDehors = (e) => {
            if (refConteneur.current && !refConteneur.current.contains(e.target)) setOuvert(false);
        };
        document.addEventListener('mousedown', clicDehors);
        return () => document.removeEventListener('mousedown', clicDehors);
    }, []);

    /*
     * Clic 3la notification : marquer lue + n7elo la page dyalha
     */
    const ouvrirNotification = async (n) => {
        if (!n.lue) {
            await api.patch(`/notifications/${n.id}/lue`).catch(() => {});
        }
        setOuvert(false);
        charger();

        // Le lien 3la 7sab les données dyal la notification
        if (n.data.panne_id) navigate(`/pannes/${n.data.panne_id}`);
        else if (n.data.equipement_id) navigate(`/equipements/${n.data.equipement_id}`);
        else if (n.data.licence_id) navigate('/licences');
    };

    const toutLire = async () => {
        await api.patch('/notifications/tout-lire').catch(() => {});
        charger();
    };

    return (
        // position-relative : la liste kat-positionna par rapport l had la div
        <div className="position-relative me-3" ref={refConteneur}>
            <button className="btn btn-light position-relative" onClick={() => setOuvert(!ouvert)} title="Notifications">
                <i className="bi bi-bell fs-5" />
                {nonLues > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                        {/* Max "9+" bach le badge ma-ykberch */}
                        {nonLues > 9 ? '9+' : nonLues}
                    </span>
                )}
            </button>

            {ouvert && (
                <div className="card shadow position-absolute end-0 mt-2" style={{ width: 360, zIndex: 1050 }}>
                    <div className="card-header bg-white d-flex justify-content-between align-items-center">
                        <strong>Notifications</strong>
                        {nonLues > 0 && (
                            <button className="btn btn-link btn-sm p-0" onClick={toutLire}>Tout marquer comme lu</button>
                        )}
                    </div>

                    {/* overflow-auto + maxHeight : scroll ila kanu bzaf */}
                    <div className="list-group list-group-flush overflow-auto" style={{ maxHeight: 400 }}>
                        {notifications.length === 0 ? (
                            <div className="list-group-item text-muted text-center py-4">Aucune notification.</div>
                        ) : (
                            notifications.map((n) => (
                                <button
                                    key={n.id}
                                    className={`list-group-item list-group-item-action d-flex ${n.lue ? '' : 'bg-primary bg-opacity-10'}`}
                                    onClick={() => ouvrirNotification(n)}
                                >
                                    <i className={`bi ${ICONES[n.type] ?? 'bi-info-circle'} fs-5 me-3`} />
                                    <div className="text-start flex-grow-1">
                                        <div className={n.lue ? '' : 'fw-semibold'}>{n.titre}</div>
                                        <div className="small text-muted">{n.message}</div>
                                        <div className="small text-muted">{n.date}</div>
                                    </div>
                                    {/* Point bleu : non lue */}
                                    {!n.lue && <span className="bg-primary rounded-circle align-self-center ms-2" style={{ width: 8, height: 8 }} />}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}