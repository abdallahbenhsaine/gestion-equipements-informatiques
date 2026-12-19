/*
 * Fiche détaillée : infos + photo + QR code + affectation actuelle + historique (onglets)
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
// QRCodeSVG : kaykhle9 le QR code b SVG (net f ay taille, w kayt-imprima mzyan)
import { QRCodeSVG } from 'qrcode.react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import BadgeEtat from '../../components/BadgeEtat';
import { PRIORITES, STATUTS_PANNE, formatDate, formatPrix } from '../../utils/constantes';

export default function EquipementDetail() {
    const { id } = useParams();
    const location = useLocation();
    const { user } = useAuth();
    const estAdmin = user.role === 'admin';

    const [equipement, setEquipement] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [onglet, setOnglet] = useState('affectations'); // l'onglet actif dyal l'historique

    // Le message li jay men le formulaire (ex : "Équipement créé avec succès.")
    const [message, setMessage] = useState(
        location.state?.message ? { type: 'success', texte: location.state.message } : null
    );

    const charger = useCallback(() => {
        api.get(`/equipements/${id}`)
            .then(({ data }) => setEquipement(data.data))
            .catch(() => setMessage({ type: 'danger', texte: 'Équipement introuvable.' }))
            .finally(() => setChargement(false));
    }, [id]);

    useEffect(() => { charger(); }, [charger]);

    /*
     * Changer l'état (admin) : disponible / en_maintenance / reforme
     */
    const changerEtat = async (etat) => {
        if (etat === 'reforme' && !window.confirm('Réformer cet équipement ? Cette action est définitive.')) return;
        try {
            const { data } = await api.patch(`/equipements/${id}/etat`, { etat });
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
        }
    };

    if (chargement) {
        return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
    }

    if (!equipement) {
        return <div className="alert alert-danger">{message?.texte ?? 'Équipement introuvable.'}</div>;
    }

    const e = equipement;
    // Le lien li f le QR code : la fiche dyal l'équipement (scanner → y7el la page direct)
    const lienQr = `${window.location.origin}/equipements/${e.id}`;

    // Une ligne "label : valeur" dyal la fiche
    const Info = ({ label, children }) => (
        <div className="row py-2 border-bottom">
            <div className="col-5 text-muted">{label}</div>
            <div className="col-7">{children ?? '-'}</div>
        </div>
    );

    return (
        <div>
            {/* ===================== EN-TÊTE ===================== */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center">
                    <Link to="/equipements" className="btn btn-link text-decoration-none ps-0">
                        <i className="bi bi-arrow-left" /> Retour
                    </Link>
                    <h4 className="mb-0 ms-2">
                        {e.designation} <code className="fs-6 ms-2">{e.code_inventaire}</code>
                    </h4>
                    <span className="ms-3"><BadgeEtat etat={e.etat} /></span>
                </div>

                {estAdmin && e.etat !== 'reforme' && (
                    <div className="d-flex gap-2">
                        {/* Dropdown Bootstrap : changer l'état */}
                        <div className="dropdown">
                            <button className="btn btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown" disabled={e.etat === 'affecte'}>
                                Changer l'état
                            </button>
                            <ul className="dropdown-menu">
                                <li><button className="dropdown-item" onClick={() => changerEtat('disponible')}>Disponible</button></li>
                                <li><button className="dropdown-item" onClick={() => changerEtat('en_maintenance')}>En maintenance</button></li>
                                <li><hr className="dropdown-divider" /></li>
                                <li><button className="dropdown-item text-danger" onClick={() => changerEtat('reforme')}>Réformer</button></li>
                            </ul>
                        </div>
                        <Link to={`/equipements/${e.id}/modifier`} className="btn btn-primary">
                            <i className="bi bi-pencil me-1" />Modifier
                        </Link>
                    </div>
                )}
            </div>

            {message && (
                <div className={`alert alert-${message.type} alert-dismissible py-2`}>
                    {message.texte}
                    <button className="btn-close" onClick={() => setMessage(null)} />
                </div>
            )}

            <div className="row g-3">
                {/* ===================== INFOS ===================== */}
                <div className="col-lg-8">
                    <div className="card shadow-sm h-100">
                        <div className="card-header bg-white fw-semibold">Informations</div>
                        <div className="card-body">
                            <Info label="Numéro de série">{e.numero_serie}</Info>
                            <Info label="Catégorie">{e.categorie?.nom}</Info>
                            <Info label="Localisation">{e.localisation?.libelle}</Info>
                            <Info label="Fournisseur">{e.fournisseur?.raison_sociale}</Info>
                            <Info label="Caractéristiques">{e.caracteristiques}</Info>
                            <Info label="Date d'achat">{formatDate(e.date_achat)}</Info>
                            <Info label="Prix d'achat">{formatPrix(e.prix_achat)}</Info>
                            <Info label="Fin de garantie">
                                {formatDate(e.date_fin_garantie)}
                                {e.garantie_expiree && <span className="badge bg-danger ms-2">Expirée</span>}
                                {e.garantie_expire_bientot && <span className="badge bg-warning text-dark ms-2">Expire bientôt</span>}
                            </Info>
                            <Info label="Affecté à">
                                {e.affectation_active
                                    ? <>
                                        {e.affectation_active.user
                                            ? `${e.affectation_active.user.nom} ${e.affectation_active.user.prenom}`
                                            : e.affectation_active.service?.nom}
                                        <small className="text-muted ms-2">depuis le {formatDate(e.affectation_active.date_affectation)}</small>
                                    </>
                                    : 'Non affecté'}
                            </Info>
                        </div>
                    </div>
                </div>

                {/* ===================== PHOTO + QR CODE ===================== */}
                <div className="col-lg-4">
                    <div className="card shadow-sm mb-3">
                        <div className="card-body text-center">
                            {e.photo_url ? (
                                <img src={e.photo_url} alt={e.designation} className="img-fluid rounded" style={{ maxHeight: 220 }} />
                            ) : (
                                <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ height: 180 }}>
                                    <i className="bi bi-image fs-1 text-muted" />
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="card shadow-sm">
                        <div className="card-body text-center">
                            <QRCodeSVG value={lienQr} size={140} />
                            <div className="small text-muted mt-2">Scannez pour ouvrir la fiche</div>
                            {/* window.print() : l'impression dyal la page (n9dro nlss9o le QR 3la l'équipement) */}
                            <button className="btn btn-sm btn-outline-secondary mt-2" onClick={() => window.print()}>
                                <i className="bi bi-printer me-1" />Imprimer
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================== HISTORIQUE (onglets) ===================== */}
            <div className="card shadow-sm mt-3">
                <div className="card-header bg-white">
                    <ul className="nav nav-tabs card-header-tabs">
                        {[
                            ['affectations', 'Affectations', e.affectations?.length],
                            ['pannes', 'Pannes', e.pannes?.length],
                            ['interventions', 'Interventions', e.interventions?.length],
                        ].map(([cle, label, nombre]) => (
                            <li className="nav-item" key={cle}>
                                <button className={`nav-link ${onglet === cle ? 'active' : ''}`} onClick={() => setOnglet(cle)}>
                                    {label} <span className="badge bg-secondary ms-1">{nombre ?? 0}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="card-body">
                    {onglet === 'affectations' && (
                        <TableHistorique
                            vide="Aucune affectation."
                            entetes={['Bénéficiaire', 'Date affectation', 'Date retour', 'État au retour']}
                            lignes={(e.affectations ?? []).map((a) => [
                                a.user ? `${a.user.nom} ${a.user.prenom}` : a.service?.nom ?? '-',
                                formatDate(a.date_affectation),
                                a.date_retour ? formatDate(a.date_retour) : <span className="badge bg-primary">En cours</span>,
                                a.etat_retour ?? '-',
                            ])}
                        />
                    )}

                    {onglet === 'pannes' && (
                        <TableHistorique
                            vide="Aucune panne."
                            entetes={['Titre', 'Priorité', 'Statut', 'Déclarée le', 'Technicien']}
                            lignes={(e.pannes ?? []).map((p) => [
                                <Link to={`/pannes/${p.id}`}>{p.titre}</Link>,
                                <span className={`badge bg-${PRIORITES[p.priorite]?.couleur}`}>{PRIORITES[p.priorite]?.label}</span>,
                                <span className={`badge bg-${STATUTS_PANNE[p.statut]?.couleur}`}>{STATUTS_PANNE[p.statut]?.label}</span>,
                                formatDate(p.date_declaration, true),
                                p.technicien ? `${p.technicien.nom} ${p.technicien.prenom}` : '-',
                            ])}
                        />
                    )}

                    {onglet === 'interventions' && (
                        <TableHistorique
                            vide="Aucune intervention."
                            entetes={['Date', 'Type', 'Actions', 'Technicien', 'Coût']}
                            lignes={(e.interventions ?? []).map((i) => [
                                formatDate(i.date_intervention, true),
                                i.type === 'preventive' ? 'Préventive' : 'Corrective',
                                i.actions,
                                i.technicien ? `${i.technicien.nom} ${i.technicien.prenom}` : '-',
                                formatPrix(i.cout),
                            ])}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

/*
 * Petit tableau réutilisable l les 3 onglets
 * lignes : tableau dyal tableaux → [['cellule 1', 'cellule 2'], [...]]
 */
function TableHistorique({ entetes, lignes, vide }) {
    if (lignes.length === 0) return <p className="text-muted mb-0">{vide}</p>;

    return (
        <div className="table-responsive">
            <table className="table table-sm mb-0">
                <thead>
                    <tr>{entetes.map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                    {lignes.map((cellules, i) => (
                        <tr key={i}>
                            {cellules.map((c, j) => <td key={j}>{c}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}