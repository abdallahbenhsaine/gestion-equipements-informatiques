/*
 * Détail d'une panne + les actions selon le rôle :
 *   admin      → assigner un technicien, ajouter intervention, résoudre, clôturer
 *   technicien → ajouter intervention, résoudre (ghir pannes dyalo)
 *   employé    → consultation
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import { PRIORITES, STATUTS_PANNE, formatDate, formatPrix } from '../../utils/constantes';

const FORM_INTERVENTION = { diagnostic: '', actions: '', pieces_remplacees: '', cout: '', duree: '' };

export default function PanneDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const estAdmin = user.role === 'admin';
    const estTech = user.role === 'technicien';

    const [panne, setPanne] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState(null);

    // Assignation (admin)
    const [techniciens, setTechniciens] = useState([]);
    const [technicienChoisi, setTechnicienChoisi] = useState('');

    // Modale intervention
    const [modalIntervention, setModalIntervention] = useState(false);
    const [formI, setFormI] = useState(FORM_INTERVENTION);
    const [erreurs, setErreurs] = useState({});
    const [envoi, setEnvoi] = useState(false);

    const charger = useCallback(() => {
        api.get(`/pannes/${id}`)
            .then(({ data }) => setPanne(data.data))
            .catch((err) => setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Panne introuvable.' }))
            .finally(() => setChargement(false));
    }, [id]);

    useEffect(() => { charger(); }, [charger]);

    // L'admin : la liste dyal les techniciens actifs (l l'assignation)
    useEffect(() => {
        if (!estAdmin) return;
        api.get('/users', { params: { role: 'technicien', actif: 1, all: 1 } })
            .then(({ data }) => setTechniciens(data.data));
    }, [estAdmin]);

    /*
     * Petite fonction générique : kat-exécuti l'action, kat-affichi le message, kat-recharger
     */
    const action = async (requete) => {
        try {
            const { data } = await requete();
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            const erreurs422 = err.response?.data?.errors;
            // 422 : n-affichiw l'erreur lowla ; sinon le message (403, 409...)
            const texte = erreurs422 ? Object.values(erreurs422)[0][0] : err.response?.data?.message ?? 'Erreur.';
            setMessage({ type: 'danger', texte });
        }
    };

    const assigner = () => {
        if (!technicienChoisi) return;
        action(() => api.patch(`/pannes/${id}/assigner`, { technicien_id: technicienChoisi }));
    };

    const changerStatut = (statut) => {
        const confirmation = statut === 'resolue' ? 'Marquer cette panne comme résolue ?' : 'Clôturer définitivement cette panne ?';
        if (!window.confirm(confirmation)) return;
        action(() => api.patch(`/pannes/${id}/statut`, { statut }));
    };

    const ajouterIntervention = async (e) => {
        e.preventDefault();
        setEnvoi(true);
        setErreurs({});
        try {
            const { data } = await api.post('/interventions', {
                ...formI,
                type: 'corrective',
                panne_id: id,
                // Champs khawyin → null (bach Laravel ma-y-validich "" k nombre)
                cout: formI.cout || null,
                duree: formI.duree || null,
            });
            setModalIntervention(false);
            setFormI(FORM_INTERVENTION);
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            if (err.response?.status === 422) setErreurs(err.response.data.errors ?? {});
            else {
                setModalIntervention(false);
                setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
            }
        } finally {
            setEnvoi(false);
        }
    };

    if (chargement) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;
    if (!panne) return <div className="alert alert-danger">{message?.texte}</div>;

    const p = panne;
    // Wach l'utilisateur y9der ykhdem 3la had la panne (intervention / résoudre)
    const peutTraiter = p.statut === 'en_cours' && (estAdmin || (estTech && p.technicien_id === user.id));

    const Info = ({ label, children }) => (
        <div className="row py-2 border-bottom">
            <div className="col-5 text-muted">{label}</div>
            <div className="col-7">{children ?? '-'}</div>
        </div>
    );

    const changeI = (e) => setFormI({ ...formI, [e.target.name]: e.target.value });

    return (
        <div>
            {/* ===================== EN-TÊTE ===================== */}
            <div className="d-flex align-items-center flex-wrap gap-2 mb-3">
                <Link to="/pannes" className="btn btn-link text-decoration-none ps-0"><i className="bi bi-arrow-left" /> Retour</Link>
                <h4 className="mb-0">{p.titre}</h4>
                <span className={`badge bg-${PRIORITES[p.priorite]?.couleur}`}>{p.priorite_libelle}</span>
                <span className={`badge bg-${STATUTS_PANNE[p.statut]?.couleur}`}>{p.statut_libelle}</span>

                <div className="ms-auto d-flex gap-2">
                    {peutTraiter && (
                        <>
                            <button className="btn btn-outline-primary" onClick={() => { setErreurs({}); setModalIntervention(true); }}>
                                <i className="bi bi-wrench-adjustable me-1" />Ajouter une intervention
                            </button>
                            <button className="btn btn-success" onClick={() => changerStatut('resolue')}>
                                <i className="bi bi-check2-circle me-1" />Marquer résolue
                            </button>
                        </>
                    )}
                    {estAdmin && p.statut === 'resolue' && (
                        <button className="btn btn-secondary" onClick={() => changerStatut('cloturee')}>
                            <i className="bi bi-lock me-1" />Clôturer
                        </button>
                    )}
                </div>
            </div>

            {message && (
                <div className={`alert alert-${message.type} alert-dismissible py-2`}>
                    {message.texte}
                    <button className="btn-close" onClick={() => setMessage(null)} />
                </div>
            )}

            <div className="row g-3">
                {/* ===================== INFOS ===================== */}
                <div className="col-lg-7">
                    <div className="card shadow-sm h-100">
                        <div className="card-header bg-white fw-semibold">Détails</div>
                        <div className="card-body">
                            <Info label="Équipement">
                                {/* L'employé ma-3endouch accès l la fiche équipement → texte bla lien */}
                                {user.role === 'employe'
                                    ? p.equipement?.designation
                                    : <Link to={`/equipements/${p.equipement_id}`}>{p.equipement?.designation}</Link>}
                                <code className="small ms-2">{p.equipement?.code_inventaire}</code>
                            </Info>
                            <Info label="Localisation">{p.equipement?.localisation?.libelle}</Info>
                            <Info label="Déclarée par">{p.declarant && `${p.declarant.nom} ${p.declarant.prenom}`}</Info>
                            <Info label="Déclarée le">{formatDate(p.date_declaration, true)}</Info>
                            <Info label="Technicien">{p.technicien ? `${p.technicien.nom} ${p.technicien.prenom}` : 'Non assignée'}</Info>
                            <Info label="Résolue le">{p.date_resolution ? formatDate(p.date_resolution, true) : '-'}</Info>
                            {p.delai_heures !== null && <Info label="Délai de résolution">{p.delai_heures} h</Info>}
                            <div className="pt-3">
                                <div className="text-muted mb-1">Description</div>
                                {/* pre-wrap : n7afdo 3la les retours à la ligne li kteb l'employé */}
                                <div style={{ whiteSpace: 'pre-wrap' }}>{p.description}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ===================== ASSIGNATION (admin) ===================== */}
                <div className="col-lg-5">
                    {estAdmin && ['ouverte', 'en_cours'].includes(p.statut) && (
                        <div className="card shadow-sm mb-3">
                            <div className="card-header bg-white fw-semibold">
                                {p.technicien ? 'Réassigner' : 'Assigner un technicien'}
                            </div>
                            <div className="card-body">
                                <div className="input-group">
                                    <select className="form-select" value={technicienChoisi} onChange={(e) => setTechnicienChoisi(e.target.value)}>
                                        <option value="">— Choisir un technicien —</option>
                                        {techniciens.map((t) => <option key={t.id} value={t.id}>{t.nom} {t.prenom}</option>)}
                                    </select>
                                    <button className="btn btn-primary" onClick={assigner} disabled={!technicienChoisi}>Assigner</button>
                                </div>
                                {techniciens.length === 0 && <small className="text-muted">Aucun technicien actif.</small>}
                            </div>
                        </div>
                    )}

                    {/* Étapes dyal le suivi (timeline simple) */}
                    <div className="card shadow-sm">
                        <div className="card-header bg-white fw-semibold">Suivi</div>
                        <ul className="list-group list-group-flush">
                            {Object.entries(STATUTS_PANNE).map(([statut, info], index) => {
                                // L'index dyal le statut actuel → les étapes 9bel howa "fait"
                                const actuel = Object.keys(STATUTS_PANNE).indexOf(p.statut);
                                const fait = index <= actuel;
                                return (
                                    <li key={statut} className="list-group-item d-flex align-items-center">
                                        <i className={`bi ${fait ? 'bi-check-circle-fill text-success' : 'bi-circle text-muted'} me-2`} />
                                        <span className={fait ? '' : 'text-muted'}>{info.label}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </div>

            {/* ===================== INTERVENTIONS ===================== */}
            <div className="card shadow-sm mt-3">
                <div className="card-header bg-white fw-semibold">
                    Interventions <span className="badge bg-secondary ms-1">{p.interventions?.length ?? 0}</span>
                </div>
                <div className="card-body">
                    {!p.interventions?.length ? (
                        <p className="text-muted mb-0">Aucune intervention pour le moment.</p>
                    ) : (
                        p.interventions.map((i) => (
                            <div key={i.id} className="border rounded p-3 mb-2">
                                <div className="d-flex justify-content-between">
                                    <strong>{i.technicien ? `${i.technicien.nom} ${i.technicien.prenom}` : '-'}</strong>
                                    <small className="text-muted">{formatDate(i.date_intervention, true)}</small>
                                </div>
                                {i.diagnostic && <div className="mt-2"><span className="text-muted">Diagnostic : </span>{i.diagnostic}</div>}
                                <div><span className="text-muted">Actions : </span>{i.actions}</div>
                                {i.pieces_remplacees && <div><span className="text-muted">Pièces : </span>{i.pieces_remplacees}</div>}
                                <div className="small text-muted mt-1">
                                    {i.duree_libelle && <span className="me-3"><i className="bi bi-clock me-1" />{i.duree_libelle}</span>}
                                    <span><i className="bi bi-cash me-1" />{formatPrix(i.cout)}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* ===================== MODALE : INTERVENTION ===================== */}
            <Modal
                ouvert={modalIntervention}
                titre="Nouvelle intervention"
                onFermer={() => setModalIntervention(false)}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setModalIntervention(false)}>Annuler</button>
                        <button type="submit" form="form-intervention" className="btn btn-primary" disabled={envoi}>
                            {envoi && <span className="spinner-border spinner-border-sm me-2" />}Enregistrer
                        </button>
                    </>
                }
            >
                <form id="form-intervention" onSubmit={ajouterIntervention} noValidate>
                    <div className="mb-3">
                        <label className="form-label">Diagnostic</label>
                        <textarea name="diagnostic" rows={2} className="form-control" placeholder="Qu'avez-vous constaté ?" value={formI.diagnostic} onChange={changeI} />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Actions réalisées <span className="text-danger">*</span></label>
                        <textarea name="actions" rows={3} className={`form-control ${erreurs.actions ? 'is-invalid' : ''}`} value={formI.actions} onChange={changeI} />
                        <div className="invalid-feedback">{erreurs.actions?.[0]}</div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Pièces remplacées</label>
                        <input name="pieces_remplacees" className="form-control" placeholder="Ex : RAM DDR5 8 Go" value={formI.pieces_remplacees} onChange={changeI} />
                    </div>
                    <div className="row g-3">
                        <div className="col-6">
                            <label className="form-label">Coût (DH)</label>
                            <input type="number" min="0" step="0.01" name="cout" className={`form-control ${erreurs.cout ? 'is-invalid' : ''}`} value={formI.cout} onChange={changeI} />
                            <div className="invalid-feedback">{erreurs.cout?.[0]}</div>
                        </div>
                        <div className="col-6">
                            <label className="form-label">Durée (minutes)</label>
                            <input type="number" min="1" name="duree" className={`form-control ${erreurs.duree ? 'is-invalid' : ''}`} value={formI.duree} onChange={changeI} />
                            <div className="invalid-feedback">{erreurs.duree?.[0]}</div>
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
}