import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import BadgeEtat from '../../components/BadgeEtat';
import Pagination from '../../components/Pagination';
import { ETATS } from '../../utils/constantes';
import telecharger from '../../utils/telecharger';

export default function EquipementsListe() {
    const { user } = useAuth();
    const estAdmin = user.role === 'admin'; // l'admin bo7do li kayzid / kaybeddel / kayms7

    const [equipements, setEquipements] = useState([]);
    const [meta, setMeta] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [message, setMessage] = useState(null);

    // Les filtres f objet wa7ed (bach nsifthom kamlin l l'API)
    const [filtres, setFiltres] = useState({
        search: '',
        etat: '',
        categorie_id: '',
        localisation_id: '',
        page: 1,
    });

    // Les listes dyal les <select> (catégories, localisations)
    const [categories, setCategories] = useState([]);
    const [localisations, setLocalisations] = useState([]);

    /*
     * Charger les catégories w les localisations merra wa7da.
     * ⚠️ Had les routes ghir l l'admin : le technicien kayjih 403 → kan-ignoriw l'erreur (les filtres kaykounou khawyin).
     * Promise.allSettled : kaysenna les 2 requêtes, 7ta ila wa7da fashlat.
     */
    useEffect(() => {
        Promise.allSettled([
            api.get('/categories', { params: { all: 1 } }),
            api.get('/localisations', { params: { all: 1 } }),
        ]).then(([cat, loc]) => {
            if (cat.status === 'fulfilled') setCategories(cat.value.data.data);
            if (loc.status === 'fulfilled') setLocalisations(loc.value.data.data);
        });
    }, []);

    const charger = useCallback(async () => {
        setChargement(true);
        try {
            // Nms7o les filtres khawyin (bach l'URL tkoun n9iya : ?etat=disponible bla &search=)
            const params = Object.fromEntries(Object.entries(filtres).filter(([, v]) => v !== ''));
            const { data } = await api.get('/equipements', { params });
            setEquipements(data.data);
            setMeta(data.meta);
        } catch {
            setMessage({ type: 'danger', texte: 'Erreur lors du chargement des équipements.' });
        } finally {
            setChargement(false);
        }
    }, [filtres]);

    // Debounce 400 ms (surtout l la recherche)
    useEffect(() => {
        const timer = setTimeout(charger, 400);
        return () => clearTimeout(timer);
    }, [charger]);

    // Tbdil f chi filtre → nrj3o l la page 1
    const changerFiltre = (e) => {
        setFiltres({ ...filtres, [e.target.name]: e.target.value, page: 1 });
    };

    const reinitialiser = () => {
        setFiltres({ search: '', etat: '', categorie_id: '', localisation_id: '', page: 1 });
    };

    const supprimer = async (equipement) => {
        if (!window.confirm(`Supprimer l'équipement ${equipement.code_inventaire} ?`)) return;
        try {
            const { data } = await api.delete(`/equipements/${equipement.id}`);
            setMessage({ type: 'success', texte: data.message });
            charger();
        } catch (err) {
            // err.message : le message li 7adarna f telecharger.js (m3a le code HTTP)
            setMessage({ type: 'danger', texte: err.message });
        }
    };

    /*
     * Export PDF / Excel b nefs les filtres li m-appliquiyin daba
     */
    const exporter = async (format) => {
        try {
            const { etat, categorie_id, localisation_id } = filtres;
            const params = Object.fromEntries(
                Object.entries({ etat, categorie_id, localisation_id }).filter(([, v]) => v !== '')
            );
            const date = new Date().toISOString().slice(0, 10); // "2026-12-18"
            await telecharger(
                `/exports/equipements/${format}`,
                params,
                `inventaire-${date}.${format === 'pdf' ? 'pdf' : 'xlsx'}`
            );
        } catch {
            setMessage({ type: 'danger', texte: "Erreur lors de l'export." });
        }
    };

    return (
        <div>
            {/* ===================== EN-TÊTE ===================== */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0"><i className="bi bi-pc-display me-2" />Équipements</h4>

                {estAdmin && (
                    <div className="d-flex gap-2">
                        <button className="btn btn-outline-danger" onClick={() => exporter('pdf')}>
                            <i className="bi bi-file-earmark-pdf me-1" />PDF
                        </button>
                        <button className="btn btn-outline-success" onClick={() => exporter('excel')}>
                            <i className="bi bi-file-earmark-excel me-1" />Excel
                        </button>
                        {/* Link : navigation bla rechargement dyal la page */}
                        <Link to="/equipements/nouveau" className="btn btn-primary">
                            <i className="bi bi-plus-lg me-1" />Ajouter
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

            <div className="card shadow-sm">
                <div className="card-body">
                    {/* ===================== FILTRES ===================== */}
                    <div className="row g-2 mb-3">
                        <div className="col-md-4">
                            <input
                                name="search"
                                className="form-control"
                                placeholder="Code, n° série, marque, modèle..."
                                value={filtres.search}
                                onChange={changerFiltre}
                            />
                        </div>
                        <div className="col-md-2">
                            <select name="etat" className="form-select" value={filtres.etat} onChange={changerFiltre}>
                                <option value="">Tous les états</option>
                                {/* Object.entries(ETATS) → [['disponible', {label...}], ...] */}
                                {Object.entries(ETATS).map(([valeur, info]) => (
                                    <option key={valeur} value={valeur}>{info.label}</option>
                                ))}
                            </select>
                        </div>
                        {categories.length > 0 && (
                            <div className="col-md-2">
                                <select name="categorie_id" className="form-select" value={filtres.categorie_id} onChange={changerFiltre}>
                                    <option value="">Toutes catégories</option>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
                                </select>
                            </div>
                        )}
                        {localisations.length > 0 && (
                            <div className="col-md-3">
                                <select name="localisation_id" className="form-select" value={filtres.localisation_id} onChange={changerFiltre}>
                                    <option value="">Toutes localisations</option>
                                    {localisations.map((l) => <option key={l.id} value={l.id}>{l.libelle}</option>)}
                                </select>
                            </div>
                        )}
                        <div className="col-md-1">
                            <button className="btn btn-outline-secondary w-100" title="Réinitialiser" onClick={reinitialiser}>
                                <i className="bi bi-x-lg" />
                            </button>
                        </div>
                    </div>

                    {/* ===================== TABLEAU ===================== */}
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th style={{ width: 60 }}>Photo</th>
                                    <th>Code</th>
                                    <th>Désignation</th>
                                    <th>Catégorie</th>
                                    <th>Localisation</th>
                                    <th>État</th>
                                    <th>Affecté à</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chargement ? (
                                    <tr><td colSpan={8} className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary" /></td></tr>
                                ) : equipements.length === 0 ? (
                                    <tr><td colSpan={8} className="text-center text-muted py-4">Aucun équipement trouvé.</td></tr>
                                ) : (
                                    equipements.map((e) => (
                                        <tr key={e.id}>
                                            <td>
                                                {e.photo_url ? (
                                                    <img src={e.photo_url} alt="" className="rounded" style={{ width: 45, height: 45, objectFit: 'cover' }} />
                                                ) : (
                                                    <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ width: 45, height: 45 }}>
                                                        <i className="bi bi-image text-muted" />
                                                    </div>
                                                )}
                                            </td>
                                            <td><code>{e.code_inventaire}</code></td>
                                            <td>
                                                <div className="fw-semibold">{e.designation}</div>
                                                <small className="text-muted">{e.numero_serie ?? ''}</small>
                                            </td>
                                            <td>{e.categorie?.nom ?? '-'}</td>
                                            <td>{e.localisation?.libelle ?? '-'}</td>
                                            <td><BadgeEtat etat={e.etat} /></td>
                                            <td>
                                                {e.affectation_active?.user
                                                    ? `${e.affectation_active.user.nom} ${e.affectation_active.user.prenom}`
                                                    : '-'}
                                            </td>
                                            <td className="text-end text-nowrap">
                                                <Link to={`/equipements/${e.id}`} className="btn btn-sm btn-outline-secondary me-1" title="Voir">
                                                    <i className="bi bi-eye" />
                                                </Link>
                                                {estAdmin && (
                                                    <>
                                                        <Link to={`/equipements/${e.id}/modifier`} className="btn btn-sm btn-outline-primary me-1" title="Modifier">
                                                            <i className="bi bi-pencil" />
                                                        </Link>
                                                        <button className="btn btn-sm btn-outline-danger" title="Supprimer" onClick={() => supprimer(e)}>
                                                            <i className="bi bi-trash" />
                                                        </button>
                                                    </>
                                                )}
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
        </div>
    );
}