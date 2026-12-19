/*
 * Liste des interventions (admin : toutes ; technicien : les siennes)
 * + ajout d'une maintenance préventive (bla panne)
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { formatDate, formatPrix } from '../../utils/constantes';
import telecharger from '../../utils/telecharger';

const FORM_VIDE = { equipement_id: '', technicien_id: '', diagnostic: '', actions: '', pieces_remplacees: '', cout: '', duree: '' };

export default function Interventions() {
    const { user } = useAuth();
    const estAdmin = user.role === 'admin';

    const [interventions, setInterventions] = useState([]);
    const [meta, setMeta] = useState(null);
    const [filtres, setFiltres] = useState({ type: '', page: 1 });
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState(null);

    // Modale préventive
    const [modalOuverte, setModalOuverte] = useState(false);
    const [form, setForm] = useState(FORM_VIDE);
    const [equipements, setEquipements] = useState([]);
    const [techniciens, setTechniciens] = useState([]);
    const [erreurs, setErreurs] = useState({});
    const [envoi, setEnvoi] = useState(false);

    // Export (admin) : la période
    const debutMois = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
    const [periode, setPeriode] = useState({ date_debut: debutMois, date_fin: new Date().toISOString().slice(0, 10) });

    const charger = useCallback(async () => {
        setChargement(true);
        try {
            const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== ''));
            const { data } = await api.get('/interventions', { params });
            setInterventions(data.data);
            setMeta(data.meta);
        } catch {
            setMessage({ type: 'danger', texte: 'Erreur lors du chargement.' });
        } finally {
            setChargement(false);
        }
    }, [filtres]);

    useEffect(() => { charger(); }, [charger]);

    const ouvrirModal = async () => {
        setForm(FORM_VIDE);
        setErreurs({});
        setModalOuverte(true);

        const { data } = await api.get('/equipements', { params: { all: 1 } });
        setEquipements(data.data.filter((e) => e.etat !== 'reforme'));

        // L'admin y9der y-choisir le technicien ; le technicien = howa raso (l'API kat-gérer)
        if (estAdmin) {
            const res = await api.get('/users', { params: { role: 'technicien', actif: 1, all: 1 } });
            setTechniciens(res.data.data);
        }
    };

    const enregistrer = async (e) => {
        e.preventDefault();
        setEnvoi(true);
        setErreurs({});
        try {
            const { data } = await api.post('/interventions', {
                ...form,
                type: 'preventive',
                technicien_id: form.technicien_id || null,
                cout: form.cout || null,
                duree: form.duree || null,
            });
            setModalOuverte(false);
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            if (err.response?.status === 422) setErreurs(err.response.data.errors ?? {});
            else setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
        } finally {
            setEnvoi(false);
        }
    };

    const exporter = async (format) => {
        try {
            await telecharger(
                `/exports/interventions/${format}`,
                periode,
                `interventions-${periode.date_debut}-${periode.date_fin}.${format === 'pdf' ? 'pdf' : 'xlsx'}`
            );
        } catch (err) {
            setMessage({ type: 'danger', texte: err.message });
        }
    };

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0"><i className="bi bi-wrench-adjustable me-2" />Interventions</h4>
                <button className="btn btn-primary" onClick={ouvrirModal}>
                    <i className="bi bi-calendar-check me-1" />Maintenance préventive
                </button>
            </div>

            {message && (
                <div className={`alert alert-${message.type} alert-dismissible py-2`}>
                    {message.texte}
                    <button className="btn-close" onClick={() => setMessage(null)} />
                </div>
            )}

            {/* ===================== RAPPORT (admin) ===================== */}
            {estAdmin && (
                <div className="card shadow-sm mb-3">
                    <div className="card-body d-flex flex-wrap align-items-end gap-2">
                        <div>
                            <label className="form-label small mb-1">Du</label>
                            <input type="date" className="form-control form-control-sm" value={periode.date_debut} onChange={(e) => setPeriode({ ...periode, date_debut: e.target.value })} />
                        </div>
                        <div>
                            <label className="form-label small mb-1">Au</label>
                            <input type="date" className="form-control form-control-sm" value={periode.date_fin} onChange={(e) => setPeriode({ ...periode, date_fin: e.target.value })} />
                        </div>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => exporter('pdf')}><i className="bi bi-file-earmark-pdf me-1" />Rapport PDF</button>
                        <button className="btn btn-sm btn-outline-success" onClick={() => exporter('excel')}><i className="bi bi-file-earmark-excel me-1" />Excel</button>
                    </div>
                </div>
            )}

            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="btn-group mb-3">
                        {[['', 'Toutes'], ['corrective', 'Correctives'], ['preventive', 'Préventives']].map(([val, label]) => (
                            <button
                                key={label}
                                className={`btn btn-sm ${filtres.type === val ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFiltres({ type: val, page: 1 })}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Date</th>
                                    <th>Équipement</th>
                                    <th>Type</th>
                                    <th>Actions réalisées</th>
                                    <th>Technicien</th>
                                    <th>Durée</th>
                                    <th>Coût</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chargement ? (
                                    <tr><td colSpan={7} className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></td></tr>
                                ) : interventions.length === 0 ? (
                                    <tr><td colSpan={7} className="text-center text-muted py-4">Aucune intervention.</td></tr>
                                ) : (
                                    interventions.map((i) => (
                                        <tr key={i.id}>
                                            <td className="text-nowrap">{formatDate(i.date_intervention, true)}</td>
                                            <td>
                                                <Link to={`/equipements/${i.equipement_id}`} className="text-decoration-none">{i.equipement?.designation}</Link>
                                                <div><code className="small">{i.equipement?.code_inventaire}</code></div>
                                            </td>
                                            <td>
                                                <span className={`badge ${i.type === 'preventive' ? 'bg-info' : 'bg-warning text-dark'}`}>{i.type_libelle}</span>
                                                {i.panne_id && <div><Link to={`/pannes/${i.panne_id}`} className="small">Voir la panne</Link></div>}
                                            </td>
                                            <td style={{ maxWidth: 300 }}>{i.actions}</td>
                                            <td>{i.technicien ? `${i.technicien.nom} ${i.technicien.prenom}` : '-'}</td>
                                            <td className="text-nowrap">{i.duree_libelle ?? '-'}</td>
                                            <td className="text-nowrap">{formatPrix(i.cout)}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination meta={meta} onChange={(p) => setFiltres({ ...filtres, page: p })} />
                </div>
            </div>

            {/* ===================== MODALE : PRÉVENTIVE ===================== */}
            <Modal
                ouvert={modalOuverte}
                titre="Maintenance préventive"
                onFermer={() => setModalOuverte(false)}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setModalOuverte(false)}>Annuler</button>
                        <button type="submit" form="form-preventive" className="btn btn-primary" disabled={envoi}>
                            {envoi && <span className="spinner-border spinner-border-sm me-2" />}Enregistrer
                        </button>
                    </>
                }
            >
                <form id="form-preventive" onSubmit={enregistrer} noValidate>
                    <div className="mb-3">
                        <label className="form-label">Équipement <span className="text-danger">*</span></label>
                        <select name="equipement_id" className={`form-select ${erreurs.equipement_id ? 'is-invalid' : ''}`} value={form.equipement_id} onChange={change}>
                            <option value="">— Choisir —</option>
                            {equipements.map((e) => <option key={e.id} value={e.id}>{e.code_inventaire} — {e.designation}</option>)}
                        </select>
                        <div className="invalid-feedback">{erreurs.equipement_id?.[0]}</div>
                    </div>

                    {estAdmin && (
                        <div className="mb-3">
                            <label className="form-label">Technicien</label>
                            <select name="technicien_id" className={`form-select ${erreurs.technicien_id ? 'is-invalid' : ''}`} value={form.technicien_id} onChange={change}>
                                <option value="">— Moi-même —</option>
                                {techniciens.map((t) => <option key={t.id} value={t.id}>{t.nom} {t.prenom}</option>)}
                            </select>
                            <div className="invalid-feedback">{erreurs.technicien_id?.[0]}</div>
                        </div>
                    )}

                    <div className="mb-3">
                        <label className="form-label">Diagnostic</label>
                        <textarea name="diagnostic" rows={2} className="form-control" value={form.diagnostic} onChange={change} />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Actions réalisées <span className="text-danger">*</span></label>
                        <textarea name="actions" rows={3} className={`form-control ${erreurs.actions ? 'is-invalid' : ''}`} placeholder="Ex : Nettoyage, mise à jour du système..." value={form.actions} onChange={change} />
                        <div className="invalid-feedback">{erreurs.actions?.[0]}</div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Pièces remplacées</label>
                        <input name="pieces_remplacees" className="form-control" value={form.pieces_remplacees} onChange={change} />
                    </div>
                    <div className="row g-3">
                        <div className="col-6">
                            <label className="form-label">Coût (DH)</label>
                            <input type="number" min="0" step="0.01" name="cout" className="form-control" value={form.cout} onChange={change} />
                        </div>
                        <div className="col-6">
                            <label className="form-label">Durée (minutes)</label>
                            <input type="number" min="1" name="duree" className="form-control" value={form.duree} onChange={change} />
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
}