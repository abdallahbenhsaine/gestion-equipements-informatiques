/*
 * Espace employé : les équipements li 3endo daba + signaler une panne
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import BadgeEtat from '../../components/BadgeEtat';
import DeclarerPanneModal from '../../components/DeclarerPanneModal';
import { formatDate } from '../../utils/constantes';

export default function MesEquipements() {
    const [affectations, setAffectations] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState(null);

    // L'équipement li ghadi ndéclariw 3lih (null = modale fermée)
    const [equipementPanne, setEquipementPanne] = useState(null);

    const charger = () => {
        setChargement(true);
        api.get('/mes-equipements')
            .then(({ data }) => setAffectations(data.data))
            .catch(() => setMessage({ type: 'danger', texte: 'Erreur lors du chargement.' }))
            .finally(() => setChargement(false));
    };

    useEffect(() => { charger(); }, []);

    // La liste dyal les équipements (l la modale)
    const equipements = affectations.map((a) => a.equipement).filter(Boolean);

    if (chargement) {
        return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
    }

    return (
        <div>
            <h4 className="mb-3"><i className="bi bi-laptop me-2" />Mes équipements</h4>

            {message && (
                <div className={`alert alert-${message.type} alert-dismissible py-2`}>
                    {message.texte}{' '}
                    {message.type === 'success' && <Link to="/pannes">Voir mes demandes</Link>}
                    <button className="btn-close" onClick={() => setMessage(null)} />
                </div>
            )}

            {affectations.length === 0 ? (
                <div className="card shadow-sm">
                    <div className="card-body text-center text-muted py-5">
                        <i className="bi bi-inbox fs-1 d-block mb-2" />
                        Aucun équipement ne vous est affecté.
                    </div>
                </div>
            ) : (
                // Grille de cartes : 3 f la ligne f l'écran kbir, 2 f le moyen, 1 f le téléphone
                <div className="row g-3">
                    {affectations.map((a) => {
                        const e = a.equipement;
                        return (
                            <div className="col-md-6 col-xl-4" key={a.id}>
                                <div className="card shadow-sm h-100">
                                    {e.photo_url ? (
                                        <img src={e.photo_url} alt="" className="card-img-top" style={{ height: 160, objectFit: 'cover' }} />
                                    ) : (
                                        <div className="bg-light d-flex align-items-center justify-content-center" style={{ height: 160 }}>
                                            <i className="bi bi-pc-display fs-1 text-muted" />
                                        </div>
                                    )}
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start">
                                            <h6 className="card-title mb-1">{e.designation}</h6>
                                            <BadgeEtat etat={e.etat} />
                                        </div>
                                        <code className="small">{e.code_inventaire}</code>
                                        <ul className="list-unstyled small text-muted mt-2 mb-0">
                                            <li><i className="bi bi-tag me-1" />{e.categorie?.nom ?? '-'}</li>
                                            <li><i className="bi bi-geo-alt me-1" />{e.localisation?.libelle ?? '-'}</li>
                                            <li><i className="bi bi-calendar me-1" />Depuis le {formatDate(a.date_affectation)}</li>
                                        </ul>
                                    </div>
                                    <div className="card-footer bg-white">
                                        <button
                                            className="btn btn-outline-danger btn-sm w-100"
                                            // Ma-n9edrouch ndéclariw panne jdida ila l'équipement déjà en panne
                                            disabled={e.etat === 'en_panne'}
                                            onClick={() => setEquipementPanne(e.id)}
                                        >
                                            <i className="bi bi-exclamation-triangle me-1" />
                                            {e.etat === 'en_panne' ? 'Panne en cours de traitement' : 'Signaler une panne'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <DeclarerPanneModal
                ouvert={equipementPanne !== null}
                onFermer={() => setEquipementPanne(null)}
                equipements={equipements}
                equipementInitial={equipementPanne}
                onSucces={(texte) => {
                    setEquipementPanne(null);
                    setMessage({ type: 'success', texte });
                    charger(); // l'état dyal l'équipement kaywelli "En panne"
                }}
            />
        </div>
    );
}