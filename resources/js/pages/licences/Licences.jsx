/*
 * Gestion des licences logicielles :
 *   - liste + filtre (valides / expirent bientôt / expirées)
 *   - ajouter / modifier / supprimer (modale)
 *   - installations : installer / désinstaller la licence sur des équipements (modale)
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { formatDate } from '../../utils/constantes';

const FORM_VIDE = { logiciel: '', cle: '', nb_postes: 1, date_expiration: '', fournisseur_id: '' };

export default function Licences() {
    // ---------- Liste ----------
    const [licences, setLicences] = useState([]);
    const [meta, setMeta] = useState(null);
    const [filtres, setFiltres] = useState({ search: '', statut: '', page: 1 });
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState(null);

    // ---------- Formulaire ----------
    const [modalForm, setModalForm] = useState(false);
    const [licenceEnCours, setLicenceEnCours] = useState(null); // null = ajout
    const [form, setForm] = useState(FORM_VIDE);
    const [fournisseurs, setFournisseurs] = useState([]);
    const [erreurs, setErreurs] = useState({});
    const [envoi, setEnvoi] = useState(false);

    // ---------- Installations ----------
    const [licenceInstall, setLicenceInstall] = useState(null); // la licence (m3a equipements) ; null = fermée
    const [equipements, setEquipements] = useState([]);         // les équipements l le <select>
    const [equipementChoisi, setEquipementChoisi] = useState('');

    const charger = useCallback(async () => {
        setChargement(true);
        try {
            const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== ''));
            const { data } = await api.get('/licences', { params });
            setLicences(data.data);
            setMeta(data.meta);
        } catch {
            setMessage({ type: 'danger', texte: 'Erreur lors du chargement.' });
        } finally {
            setChargement(false);
        }
    }, [filtres]);

    // Debounce l la recherche
    useEffect(() => {
        const t = setTimeout(charger, 400);
        return () => clearTimeout(t);
    }, [charger]);

    // Les fournisseurs (l le formulaire) : merra wa7da
    useEffect(() => {
        api.get('/fournisseurs', { params: { all: 1 } }).then(({ data }) => setFournisseurs(data.data));
    }, []);

    useEffect(() => {
        if (!message) return;
        const t = setTimeout(() => setMessage(null), 4000);
        return () => clearTimeout(t);
    }, [message]);

    // ===================== FORMULAIRE =====================

    const ouvrirAjout = () => {
        setLicenceEnCours(null);
        setForm(FORM_VIDE);
        setErreurs({});
        setModalForm(true);
    };

    const ouvrirModification = (l) => {
        setLicenceEnCours(l);
        setForm({
            logiciel: l.logiciel,
            cle: l.cle ?? '',
            nb_postes: l.nb_postes,
            date_expiration: l.date_expiration ?? '',
            fournisseur_id: l.fournisseur_id ?? '',
        });
        setErreurs({});
        setModalForm(true);
    };

    const enregistrer = async (e) => {
        e.preventDefault();
        setEnvoi(true);
        setErreurs({});

        // Les champs khawyin → null (date d'expiration khawya = licence perpétuelle)
        const donnees = {
            ...form,
            date_expiration: form.date_expiration || null,
            fournisseur_id: form.fournisseur_id || null,
        };

        try {
            const { data } = licenceEnCours
                ? await api.put(`/licences/${licenceEnCours.id}`, donnees)
                : await api.post('/licences', donnees);
            setModalForm(false);
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            if (err.response?.status === 422) setErreurs(err.response.data.errors ?? {});
            else setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
        } finally {
            setEnvoi(false);
        }
    };

    const supprimer = async (l) => {
        if (!window.confirm(`Supprimer la licence « ${l.logiciel} » ? Ses installations seront aussi supprimées.`)) return;
        try {
            const { data } = await api.delete(`/licences/${l.id}`);
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
        }
    };

    // ===================== INSTALLATIONS =====================

    /*
     * Ouvrir la modale : nchargiw la licence kamla (m3a la liste dyal les équipements fin installée)
     * w ga3 les équipements (sauf réformés) l le <select>
     */
    const ouvrirInstallations = async (l) => {
        setEquipementChoisi('');
        const [lic, eq] = await Promise.all([
            api.get(`/licences/${l.id}`),
            api.get('/equipements', { params: { all: 1 } }),
        ]);
        setLicenceInstall(lic.data.data);
        setEquipements(eq.data.data.filter((e) => e.etat !== 'reforme'));
    };

    const installer = async () => {
        try {
            const { data } = await api.post(`/licences/${licenceInstall.id}/equipements`, { equipement_id: equipementChoisi });
            setLicenceInstall(data.data); // la licence mise à jour (b la nouvelle liste)
            setEquipementChoisi('');
            charger();
        } catch (err) {
            // 409 : déjà installée / plus de postes / expirée
            alert(err.response?.data?.message ?? 'Erreur.');
        }
    };

    const desinstaller = async (equipementId) => {
        if (!window.confirm('Désinstaller la licence de cet équipement ?')) return;
        try {
            const { data } = await api.delete(`/licences/${licenceInstall.id}/equipements/${equipementId}`);
            setLicenceInstall(data.data);
            charger();
        } catch (err) {
            alert(err.response?.data?.message ?? 'Erreur.');
        }
    };

    // Les équipements li mazal ma-fihomch la licence (bach ma-n-affichiwch li déjà installée fihom)
    const idsInstalles = (licenceInstall?.equipements ?? []).map((e) => e.id);
    const equipementsDispo = equipements.filter((e) => !idsInstalles.includes(e.id));

    // ===================== AFFICHAGE =====================

    // Badge dyal la validité
    const badgeValidite = (l) => {
        if (l.perpetuelle) return <span className="badge bg-success">Perpétuelle</span>;
        if (l.expiree) return <span className="badge bg-danger">Expirée</span>;
        if (l.expire_bientot) return <span className="badge bg-warning text-dark">Expire bientôt</span>;
        return <span className="badge bg-success">Valide</span>;
    };

    const changerFiltre = (e) => setFiltres({ ...filtres, [e.target.name]: e.target.value, page: 1 });
    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0"><i className="bi bi-key me-2" />Licences</h4>
                <button className="btn btn-primary" onClick={ouvrirAjout}><i className="bi bi-plus-lg me-1" />Ajouter</button>
            </div>

            {message && (
                <div className={`alert alert-${message.type} alert-dismissible py-2`}>
                    {message.texte}
                    <button className="btn-close" onClick={() => setMessage(null)} />
                </div>
            )}

            <div className="card shadow-sm">
                <div className="card-body">
                    {/* ===================== FILTRES ===================== */}
                    <div className="row g-2 mb-3">
                        <div className="col-md-4">
                            <input name="search" className="form-control" placeholder="Rechercher un logiciel..." value={filtres.search} onChange={changerFiltre} />
                        </div>
                        <div className="col-md-3">
                            <select name="statut" className="form-select" value={filtres.statut} onChange={changerFiltre}>
                                <option value="">Toutes</option>
                                <option value="valide">Valides</option>
                                <option value="bientot">Expirent dans 30 jours</option>
                                <option value="expiree">Expirées</option>
                            </select>
                        </div>
                    </div>

                    {/* ===================== TABLEAU ===================== */}
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Logiciel</th>
                                    <th>Clé</th>
                                    <th style={{ width: 200 }}>Postes utilisés</th>
                                    <th>Expiration</th>
                                    <th>Fournisseur</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chargement ? (
                                    <tr><td colSpan={6} className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></td></tr>
                                ) : licences.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center text-muted py-4">Aucune licence.</td></tr>
                                ) : (
                                    licences.map((l) => {
                                        // Pourcentage dyal les postes utilisés (l la barre de progression)
                                        const pourcentage = Math.round((l.postes_utilises / l.nb_postes) * 100);
                                        return (
                                            <tr key={l.id}>
                                                <td className="fw-semibold">{l.logiciel}</td>
                                                <td><code className="small">{l.cle ?? '-'}</code></td>
                                                <td>
                                                    <div className="small mb-1">{l.postes_utilises} / {l.nb_postes}</div>
                                                    <div className="progress" style={{ height: 6 }}>
                                                        {/* Rouge ila sala (100 %), orange ila > 80 % */}
                                                        <div
                                                            className={`progress-bar ${pourcentage >= 100 ? 'bg-danger' : pourcentage > 80 ? 'bg-warning' : 'bg-success'}`}
                                                            style={{ width: `${Math.min(pourcentage, 100)}%` }}
                                                        />
                                                    </div>
                                                </td>
                                                <td>
                                                    {badgeValidite(l)}
                                                    {l.date_expiration && <div className="small text-muted">{formatDate(l.date_expiration)}</div>}
                                                </td>
                                                <td>{l.fournisseur?.raison_sociale ?? '-'}</td>
                                                <td className="text-end text-nowrap">
                                                    <button className="btn btn-sm btn-outline-secondary me-1" title="Installations" onClick={() => ouvrirInstallations(l)}>
                                                        <i className="bi bi-pc-display" />
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-primary me-1" title="Modifier" onClick={() => ouvrirModification(l)}>
                                                        <i className="bi bi-pencil" />
                                                    </button>
                                                    <button className="btn btn-sm btn-outline-danger" title="Supprimer" onClick={() => supprimer(l)}>
                                                        <i className="bi bi-trash" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination meta={meta} onChange={(p) => setFiltres({ ...filtres, page: p })} />
                </div>
            </div>

            {/* ===================== MODALE : FORMULAIRE ===================== */}
            <Modal
                ouvert={modalForm}
                titre={licenceEnCours ? 'Modifier la licence' : 'Nouvelle licence'}
                onFermer={() => setModalForm(false)}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setModalForm(false)}>Annuler</button>
                        <button type="submit" form="form-licence" className="btn btn-primary" disabled={envoi}>
                            {envoi && <span className="spinner-border spinner-border-sm me-2" />}Enregistrer
                        </button>
                    </>
                }
            >
                <form id="form-licence" onSubmit={enregistrer} noValidate>
                    <div className="mb-3">
                        <label className="form-label">Logiciel <span className="text-danger">*</span></label>
                        <input name="logiciel" className={`form-control ${erreurs.logiciel ? 'is-invalid' : ''}`} placeholder="Ex : Microsoft Office 2024" value={form.logiciel} onChange={change} />
                        <div className="invalid-feedback">{erreurs.logiciel?.[0]}</div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Clé d'activation</label>
                        <input name="cle" className="form-control" value={form.cle} onChange={change} />
                    </div>
                    <div className="row g-3 mb-3">
                        <div className="col-6">
                            <label className="form-label">Nombre de postes <span className="text-danger">*</span></label>
                            <input type="number" min="1" name="nb_postes" className={`form-control ${erreurs.nb_postes ? 'is-invalid' : ''}`} value={form.nb_postes} onChange={change} />
                            <div className="invalid-feedback">{erreurs.nb_postes?.[0]}</div>
                        </div>
                        <div className="col-6">
                            <label className="form-label">Date d'expiration</label>
                            <input type="date" name="date_expiration" className={`form-control ${erreurs.date_expiration ? 'is-invalid' : ''}`} value={form.date_expiration} onChange={change} />
                            <small className="text-muted">Vide = perpétuelle</small>
                        </div>
                    </div>
                    <div className="mb-1">
                        <label className="form-label">Fournisseur</label>
                        <select name="fournisseur_id" className="form-select" value={form.fournisseur_id} onChange={change}>
                            <option value="">— Aucun —</option>
                            {fournisseurs.map((f) => <option key={f.id} value={f.id}>{f.raison_sociale}</option>)}
                        </select>
                    </div>
                </form>
            </Modal>

            {/* ===================== MODALE : INSTALLATIONS ===================== */}
            <Modal
                ouvert={Boolean(licenceInstall)}
                titre={`Installations — ${licenceInstall?.logiciel ?? ''}`}
                onFermer={() => setLicenceInstall(null)}
                taille="modal-lg"
            >
                {licenceInstall && (
                    <>
                        <p className="mb-3">
                            Postes utilisés : <strong>{licenceInstall.postes_utilises} / {licenceInstall.nb_postes}</strong>
                            {licenceInstall.postes_disponibles === 0 && <span className="badge bg-danger ms-2">Complet</span>}
                        </p>

                        {/* Installer sur un nouvel équipement */}
                        <div className="input-group mb-3">
                            <select
                                className="form-select"
                                value={equipementChoisi}
                                onChange={(e) => setEquipementChoisi(e.target.value)}
                                disabled={licenceInstall.postes_disponibles === 0 || licenceInstall.expiree}
                            >
                                <option value="">— Choisir un équipement —</option>
                                {equipementsDispo.map((e) => (
                                    <option key={e.id} value={e.id}>{e.code_inventaire} — {e.designation}</option>
                                ))}
                            </select>
                            <button className="btn btn-primary" onClick={installer} disabled={!equipementChoisi}>
                                <i className="bi bi-download me-1" />Installer
                            </button>
                        </div>
                        {licenceInstall.expiree && <div className="alert alert-danger py-2 small">Licence expirée : installation impossible.</div>}

                        {/* La liste dyal les installations */}
                        {licenceInstall.equipements?.length ? (
                            <table className="table table-sm align-middle mb-0">
                                <thead>
                                    <tr><th>Équipement</th><th>Installée le</th><th /></tr>
                                </thead>
                                <tbody>
                                    {licenceInstall.equipements.map((e) => (
                                        <tr key={e.id}>
                                            <td>
                                                <Link to={`/equipements/${e.id}`}>{e.designation}</Link>
                                                <code className="small ms-2">{e.code_inventaire}</code>
                                            </td>
                                            <td>{formatDate(e.date_installation)}</td>
                                            <td className="text-end">
                                                <button className="btn btn-sm btn-outline-danger" onClick={() => desinstaller(e.id)}>
                                                    <i className="bi bi-x-lg" /> Désinstaller
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p className="text-muted mb-0">Cette licence n'est installée sur aucun équipement.</p>
                        )}
                    </>
                )}
            </Modal>
        </div>
    );
}