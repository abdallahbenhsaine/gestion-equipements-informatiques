/*
 * Journal d'activité (admin) : qui a créé / modifié / supprimé quoi, et quand.
 */

import React, { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import Pagination from '../components/Pagination';

// Les modèles li 3endhom le trait LogsActivity (l le filtre)
const MODELES = ['Equipement', 'Affectation', 'Panne', 'Intervention', 'Licence', 'User', 'Categorie', 'Service', 'Localisation', 'Fournisseur'];

const ACTIONS = {
    creation: { label: 'Création', couleur: 'success', icone: 'bi-plus-circle' },
    modification: { label: 'Modification', couleur: 'primary', icone: 'bi-pencil' },
    suppression: { label: 'Suppression', couleur: 'danger', icone: 'bi-trash' },
};

export default function Journal() {
    const [logs, setLogs] = useState([]);
    const [meta, setMeta] = useState(null);
    const [filtres, setFiltres] = useState({ modele: '', action: '', date: '', page: 1 });
    const [chargement, setChargement] = useState(true);

    const charger = useCallback(async () => {
        setChargement(true);
        try {
            const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== ''));
            const { data } = await api.get('/activity-logs', { params });
            setLogs(data.data);
            /*
             * Had la route kat-rje3 le paginator direct (machi Resource),
             * donc current_page, last_page, total... kaynin f la racine dyal la réponse
             * → n3tiwha l <Pagination> k "meta"
             */
            setMeta(data);
        } finally {
            setChargement(false);
        }
    }, [filtres]);

    useEffect(() => { charger(); }, [charger]);

    const changerFiltre = (e) => setFiltres({ ...filtres, [e.target.name]: e.target.value, page: 1 });

    return (
        <div>
            <h4 className="mb-3"><i className="bi bi-journal-text me-2" />Journal d'activité</h4>

            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="row g-2 mb-3">
                        <div className="col-md-3">
                            <select name="modele" className="form-select" value={filtres.modele} onChange={changerFiltre}>
                                <option value="">Tous les éléments</option>
                                {MODELES.map((m) => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <select name="action" className="form-select" value={filtres.action} onChange={changerFiltre}>
                                <option value="">Toutes les actions</option>
                                {Object.entries(ACTIONS).map(([v, i]) => <option key={v} value={v}>{i.label}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <input type="date" name="date" className="form-control" value={filtres.date} onChange={changerFiltre} />
                        </div>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Date</th>
                                    <th>Utilisateur</th>
                                    <th>Action</th>
                                    <th>Élément</th>
                                    <th>Adresse IP</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chargement ? (
                                    <tr><td colSpan={5} className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></td></tr>
                                ) : logs.length === 0 ? (
                                    <tr><td colSpan={5} className="text-center text-muted py-4">Aucune activité.</td></tr>
                                ) : (
                                    logs.map((log) => {
                                        const a = ACTIONS[log.action] ?? { label: log.action, couleur: 'secondary', icone: 'bi-dot' };
                                        return (
                                            <tr key={log.id}>
                                                <td className="text-nowrap">{log.date}</td>
                                                <td>{log.utilisateur}</td>
                                                <td>
                                                    <span className={`badge bg-${a.couleur}`}>
                                                        <i className={`bi ${a.icone} me-1`} />{a.label}
                                                    </span>
                                                </td>
                                                <td>{log.modele} <span className="text-muted">#{log.modele_id}</span></td>
                                                <td><code className="small">{log.adresse_ip ?? '-'}</code></td>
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
        </div>
    );
}