/*
 * Gestion des affectations :
 *   - liste (filtre : en cours / terminées)
 *   - affecter un équipement disponible l employé / service
 *   - restituer
 *   - télécharger la fiche de remise (PDF)
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { formatDate } from '../../utils/constantes';
import telecharger from '../../utils/telecharger';

// La date dyal lyoum f le format dyal <input type="date"> : "2026-12-19"
const aujourdhui = () => new Date().toISOString().slice(0, 10);

const FORM_AFFECTATION = { equipement_id: '', user_id: '', service_id: '', date_affectation: '', observation: '' };
const FORM_RESTITUTION = { date_retour: '', etat_retour: '', en_panne: false, observation: '' };

export default function Affectations() {
    // ---------- Liste ----------
    const [affectations, setAffectations] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [filtre, setFiltre] = useState('1'); // '1' = en cours, '0' = terminées, '' = toutes
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState(null);

    // ---------- Listes dyal les <select> ----------
    const [equipementsDispo, setEquipementsDispo] = useState([]);
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [services, setServices] = useState([]);

    // ---------- Modale "Affecter" ----------
    const [modalAffecter, setModalAffecter] = useState(false);
    const [formA, setFormA] = useState(FORM_AFFECTATION);

    // ---------- Modale "Restituer" ----------
    const [aRestituer, setARestituer] = useState(null); // l'affectation li kat-restitua (null = fermée)
    const [formR, setFormR] = useState(FORM_RESTITUTION);

    // Partagés bin les 2 modales
    const [erreurs, setErreurs] = useState({});
    const [enregistrement, setEnregistrement] = useState(false);

    const charger = useCallback(async () => {
        setChargement(true);
        try {
            const { data } = await api.get('/affectations', {
                params: { page, en_cours: filtre === '' ? undefined : filtre },
            });
            setAffectations(data.data);
            setMeta(data.meta);
        } catch {
            setMessage({ type: 'danger', texte: 'Erreur lors du chargement.' });
        } finally {
            setChargement(false);
        }
    }, [page, filtre]);

    useEffect(() => { charger(); }, [charger]);

    // Message kaytkhebba mn b3d 4 s
    useEffect(() => {
        if (!message) return;
        const t = setTimeout(() => setMessage(null), 4000);
        return () => clearTimeout(t);
    }, [message]);

    /*
     * Ouvrir la modale "Affecter" : kanjibo ghir les équipements DISPONIBLES,
     * les utilisateurs ACTIFS w les services.
     */
    const ouvrirAffecter = async () => {
        setFormA({ ...FORM_AFFECTATION, date_affectation: aujourdhui() });
        setErreurs({});
        setModalAffecter(true);

        const [eq, us, se] = await Promise.all([
            api.get('/equipements', { params: { etat: 'disponible', all: 1 } }),
            api.get('/users', { params: { actif: 1, all: 1 } }),
            api.get('/services', { params: { all: 1 } }),
        ]);
        setEquipementsDispo(eq.data.data);
        setUtilisateurs(us.data.data);
        setServices(se.data.data);
    };

    const affecter = async (e) => {
        e.preventDefault();
        setEnregistrement(true);
        setErreurs({});
        try {
            const { data } = await api.post('/affectations', formA);
            setModalAffecter(false);
            setMessage({ type: 'success', texte: data.message });
            setFiltre('1');
            setPage(1);
            charger();
        } catch (err) {
            if (err.response?.status === 422) setErreurs(err.response.data.errors ?? {});
            else {
                // 409 : l'équipement ma-b9ach disponible
                setModalAffecter(false);
                setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
            }
        } finally {
            setEnregistrement(false);
        }
    };

    const ouvrirRestituer = (affectation) => {
        setARestituer(affectation);
        setFormR({ ...FORM_RESTITUTION, date_retour: aujourdhui() });
        setErreurs({});
    };

    const restituer = async (e) => {
        e.preventDefault();
        setEnregistrement(true);
        setErreurs({});
        try {
            const { data } = await api.post(`/affectations/${aRestituer.id}/restituer`, formR);
            setARestituer(null);
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            if (err.response?.status === 422) setErreurs(err.response.data.errors ?? {});
            else {
                setARestituer(null);
                setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
            }
        } finally {
            setEnregistrement(false);
        }
    };

    const telechargerFiche = async (a) => {
        try {
            await telecharger(`/exports/affectations/${a.id}/fiche`, {}, `fiche-remise-${a.id}.pdf`);
        } catch (err) {
            setMessage({ type: 'danger', texte: err.message });
        }
    };

    // Champ <select> générique (m3a l'erreur)
    const select = (nom, label, options, valeur, onChange, requis = false) => (
        <div className="mb-3">
            <label className="form-label">{label}{requis && <span className="text-danger"> *</span>}</label>
            <select name={nom} className={`form-select ${erreurs[nom] ? 'is-invalid' : ''}`} value={valeur} onChange={onChange}>
                <option value="">— Choisir —</option>
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <div className="invalid-feedback">{erreurs[nom]?.[0]}</div>
        </div>
    );

    const changeA = (e) => setFormA({ ...formA, [e.target.name]: e.target.value });
    const changeR = (e) => {
        const { name, type, checked, value } = e.target;
        setFormR({ ...formR, [name]: type === 'checkbox' ? checked : value });
    };

    return (
        <div>
            {/* ===================== EN-TÊTE ===================== */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0"><i className="bi bi-arrow-left-right me-2" />Affectations</h4>
                <button className="btn btn-primary" onClick={ouvrirAffecter}>
                    <i className="bi bi-plus-lg me-1" />Nouvelle affectation
                </button>
            </div>

            {message && (
                <div className={`alert alert-${message.type} alert-dismissible py-2`}>
                    {message.texte}
                    <button className="btn-close" onClick={() => setMessage(null)} />
                </div>
            )}

            <div className="card shadow-sm">
                <div className="card-body">
                    {/* ===================== FILTRE (boutons) ===================== */}
                    <div className="btn-group mb-3">
                        {[['1', 'En cours'], ['0', 'Terminées'], ['', 'Toutes']].map(([val, label]) => (
                            <button
                                key={label}
                                className={`btn btn-sm ${filtre === val ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => { setFiltre(val); setPage(1); }}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {/* ===================== TABLEAU ===================== */}
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Équipement</th>
                                    <th>Bénéficiaire</th>
                                    <th>Date affectation</th>
                                    <th>Date retour</th>
                                    <th>Observation</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chargement ? (
                                    <tr><td colSpan={6} className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></td></tr>
                                ) : affectations.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center text-muted py-4">Aucune affectation.</td></tr>
                                ) : (
                                    affectations.map((a) => (
                                        <tr key={a.id}>
                                            <td>
                                                <Link to={`/equipements/${a.equipement?.id}`} className="fw-semibold text-decoration-none">
                                                    {a.equipement?.designation}
                                                </Link>
                                                <div><code className="small">{a.equipement?.code_inventaire}</code></div>
                                            </td>
                                            <td>
                                                {a.user ? `${a.user.nom} ${a.user.prenom}` : '-'}
                                                {a.service && <div className="small text-muted">{a.service.nom}</div>}
                                            </td>
                                            <td>{formatDate(a.date_affectation)}</td>
                                            <td>
                                                {a.en_cours
                                                    ? <span className="badge bg-primary">En cours</span>
                                                    : <>{formatDate(a.date_retour)}{a.etat_retour && <div className="small text-muted">{a.etat_retour}</div>}</>}
                                            </td>
                                            <td className="small text-muted" style={{ maxWidth: 250 }}>{a.observation ?? '-'}</td>
                                            <td className="text-end text-nowrap">
                                                <button className="btn btn-sm btn-outline-danger me-1" title="Fiche de remise (PDF)" onClick={() => telechargerFiche(a)}>
                                                    <i className="bi bi-file-earmark-pdf" />
                                                </button>
                                                {a.en_cours && (
                                                    <button className="btn btn-sm btn-outline-success" onClick={() => ouvrirRestituer(a)}>
                                                        <i className="bi bi-box-arrow-in-left me-1" />Restituer
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination meta={meta} onChange={setPage} />
                </div>
            </div>

            {/* ===================== MODALE : AFFECTER ===================== */}
            <Modal
                ouvert={modalAffecter}
                titre="Nouvelle affectation"
                onFermer={() => setModalAffecter(false)}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setModalAffecter(false)}>Annuler</button>
                        <button type="submit" form="form-affecter" className="btn btn-primary" disabled={enregistrement}>
                            {enregistrement && <span className="spinner-border spinner-border-sm me-2" />}Affecter
                        </button>
                    </>
                }
            >
                <form id="form-affecter" onSubmit={affecter} noValidate>
                    {select(
                        'equipement_id',
                        'Équipement (disponible)',
                        equipementsDispo.map((e) => ({ value: e.id, label: `${e.code_inventaire} — ${e.designation}` })),
                        formA.equipement_id,
                        changeA,
                        true
                    )}
                    {equipementsDispo.length === 0 && (
                        <div className="alert alert-warning py-2 small">Aucun équipement disponible.</div>
                    )}

                    {select(
                        'user_id',
                        'Employé',
                        utilisateurs.map((u) => ({ value: u.id, label: `${u.nom} ${u.prenom}${u.service ? ' — ' + u.service.nom : ''}` })),
                        formA.user_id,
                        changeA
                    )}
                    {select(
                        'service_id',
                        'Service (pour un équipement partagé)',
                        services.map((s) => ({ value: s.id, label: s.nom })),
                        formA.service_id,
                        changeA
                    )}
                    <small className="text-muted d-block mb-3">Choisissez au moins un employé ou un service.</small>

                    <div className="mb-3">
                        <label className="form-label">Date d'affectation</label>
                        <input
                            type="date"
                            name="date_affectation"
                            max={aujourdhui()}
                            className={`form-control ${erreurs.date_affectation ? 'is-invalid' : ''}`}
                            value={formA.date_affectation}
                            onChange={changeA}
                        />
                        <div className="invalid-feedback">{erreurs.date_affectation?.[0]}</div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Observation</label>
                        <textarea name="observation" rows={2} className="form-control" placeholder="Ex : remis avec chargeur et sacoche" value={formA.observation} onChange={changeA} />
                    </div>
                </form>
            </Modal>

            {/* ===================== MODALE : RESTITUER ===================== */}
            <Modal
                ouvert={Boolean(aRestituer)}
                titre="Restitution"
                onFermer={() => setARestituer(null)}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setARestituer(null)}>Annuler</button>
                        <button type="submit" form="form-restituer" className="btn btn-success" disabled={enregistrement}>
                            {enregistrement && <span className="spinner-border spinner-border-sm me-2" />}Valider la restitution
                        </button>
                    </>
                }
            >
                {aRestituer && (
                    <form id="form-restituer" onSubmit={restituer} noValidate>
                        <p className="mb-3">
                            <strong>{aRestituer.equipement?.designation}</strong> ({aRestituer.equipement?.code_inventaire})<br />
                            <small className="text-muted">
                                Affecté à {aRestituer.user ? `${aRestituer.user.nom} ${aRestituer.user.prenom}` : aRestituer.service?.nom} depuis le {formatDate(aRestituer.date_affectation)}
                            </small>
                        </p>

                        <div className="mb-3">
                            <label className="form-label">Date de retour</label>
                            <input
                                type="date"
                                name="date_retour"
                                min={aRestituer.date_affectation}
                                max={aujourdhui()}
                                className={`form-control ${erreurs.date_retour ? 'is-invalid' : ''}`}
                                value={formR.date_retour}
                                onChange={changeR}
                            />
                            <div className="invalid-feedback">{erreurs.date_retour?.[0]}</div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">État au retour</label>
                            <input name="etat_retour" className="form-control" placeholder="Ex : Bon état, écran rayé..." value={formR.etat_retour} onChange={changeR} />
                        </div>

                        <div className="form-check form-switch mb-3">
                            <input type="checkbox" id="en_panne" name="en_panne" className="form-check-input" checked={formR.en_panne} onChange={changeR} />
                            <label className="form-check-label text-danger" htmlFor="en_panne">
                                L'équipement est revenu en panne
                            </label>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Observation</label>
                            <textarea name="observation" rows={2} className="form-control" value={formR.observation} onChange={changeR} />
                        </div>
                    </form>
                )}
            </Modal>
        </div>
    );
}