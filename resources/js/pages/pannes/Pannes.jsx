/*
 * Liste des pannes :
 *   admin      → ga3 les pannes
 *   technicien → les pannes assignées lih
 *   employé    → les pannes li déclara
 * (le filtrage kaydar f l'API 3la 7sab le rôle)
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DeclarerPanneModal from '../../components/DeclarerPanneModal';
import Pagination from '../../components/Pagination';
import { PRIORITES, STATUTS_PANNE, formatDate } from '../../utils/constantes';

// Titre dyal la page 3la 7sab le rôle
const TITRES = { admin: 'Pannes', technicien: 'Mes interventions à traiter', employe: 'Mes demandes' };

export default function Pannes() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [pannes, setPannes] = useState([]);
    const [meta, setMeta] = useState(null);
    const [filtres, setFiltres] = useState({ statut: '', priorite: '', page: 1 });
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState(null);

    // Modale "Déclarer"
    const [modalOuverte, setModalOuverte] = useState(false);
    const [equipements, setEquipements] = useState([]);

    const charger = useCallback(async () => {
        setChargement(true);
        try {
            const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== ''));
            const { data } = await api.get('/pannes', { params });
            setPannes(data.data);
            setMeta(data.meta);
        } catch {
            setMessage({ type: 'danger', texte: 'Erreur lors du chargement.' });
        } finally {
            setChargement(false);
        }
    }, [filtres]);

    useEffect(() => { charger(); }, [charger]);

    /*
     * La liste dyal les équipements f la modale :
     *   employé       → ghir les équipements dyalo (/mes-equipements)
     *   admin / tech  → ga3 les équipements (sauf réformés)
     */
    const ouvrirDeclaration = async () => {
        setModalOuverte(true);
        try {
            if (user.role === 'employe') {
                const { data } = await api.get('/mes-equipements');
                setEquipements(data.data.map((a) => a.equipement).filter(Boolean));
            } else {
                const { data } = await api.get('/equipements', { params: { all: 1 } });
                setEquipements(data.data.filter((e) => e.etat !== 'reforme'));
            }
        } catch {
            setEquipements([]);
        }
    };

    const changerFiltre = (e) => setFiltres({ ...filtres, [e.target.name]: e.target.value, page: 1 });

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0"><i className="bi bi-exclamation-triangle me-2" />{TITRES[user.role]}</h4>
                <button className="btn btn-danger" onClick={ouvrirDeclaration}>
                    <i className="bi bi-plus-lg me-1" />Signaler une panne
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
                    {/* ===================== FILTRES ===================== */}
                    <div className="row g-2 mb-3">
                        <div className="col-md-3">
                            <select name="statut" className="form-select" value={filtres.statut} onChange={changerFiltre}>
                                <option value="">Tous les statuts</option>
                                {Object.entries(STATUTS_PANNE).map(([v, i]) => <option key={v} value={v}>{i.label}</option>)}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <select name="priorite" className="form-select" value={filtres.priorite} onChange={changerFiltre}>
                                <option value="">Toutes les priorités</option>
                                {Object.entries(PRIORITES).map(([v, i]) => <option key={v} value={v}>{i.label}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* ===================== TABLEAU ===================== */}
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Panne</th>
                                    <th>Équipement</th>
                                    <th>Priorité</th>
                                    <th>Statut</th>
                                    <th>Déclarée le</th>
                                    {user.role !== 'employe' && <th>Déclarant</th>}
                                    <th>Technicien</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chargement ? (
                                    <tr><td colSpan={7} className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></td></tr>
                                ) : pannes.length === 0 ? (
                                    <tr><td colSpan={7} className="text-center text-muted py-4">Aucune panne.</td></tr>
                                ) : (
                                    pannes.map((p) => (
                                        // Toute la ligne cliquable → la page de détail
                                        <tr key={p.id} role="button" onClick={() => navigate(`/pannes/${p.id}`)}>
                                            <td className="fw-semibold">{p.titre}</td>
                                            <td>
                                                {p.equipement?.designation}
                                                <div><code className="small">{p.equipement?.code_inventaire}</code></div>
                                            </td>
                                            <td><span className={`badge bg-${PRIORITES[p.priorite]?.couleur}`}>{p.priorite_libelle}</span></td>
                                            <td><span className={`badge bg-${STATUTS_PANNE[p.statut]?.couleur}`}>{p.statut_libelle}</span></td>
                                            <td>{formatDate(p.date_declaration, true)}</td>
                                            {user.role !== 'employe' && (
                                                <td>{p.declarant ? `${p.declarant.nom} ${p.declarant.prenom}` : '-'}</td>
                                            )}
                                            <td>
                                                {p.technicien
                                                    ? `${p.technicien.nom} ${p.technicien.prenom}`
                                                    : <span className="text-muted fst-italic">Non assignée</span>}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <Pagination meta={meta} onChange={(p) => setFiltres({ ...filtres, page: p })} />
                </div>
            </div>

            <DeclarerPanneModal
                ouvert={modalOuverte}
                onFermer={() => setModalOuverte(false)}
                equipements={equipements}
                onSucces={(texte) => {
                    setModalOuverte(false);
                    setMessage({ type: 'success', texte });
                    charger();
                }}
            />
        </div>
    );
}