/*
 * Composant CRUD réutilisable.
 *
 * Props :
 *   titre     : "Catégories"
 *   icone     : "bi-tags"
 *   endpoint  : "/categories"  (la route dyal l'API)
 *   colonnes  : [{ cle: 'nom', label: 'Nom', render: (item) => ... }]
 *   champs    : les champs dyal le formulaire :
 *       { nom, label, type, requis, placeholder, defaut, aide, options, masquerEnModification }
 *       type : 'text' (par défaut) | 'textarea' | 'email' | 'tel' | 'password' | 'select' | 'checkbox'
 *       options (select) : [{ value: 'admin', label: 'Administrateur' }]
 *       defaut : la valeur initiale f l'ajout (ex : 'employe', true)
 *       aide : petit texte gris ta7t le champ
 */

import React, { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from './Modal';
import Pagination from './Pagination';

export default function CrudReferentiel({ titre, icone, endpoint, colonnes, champs }) {
    // ---------- Liste ----------
    const [items, setItems] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [recherche, setRecherche] = useState('');
    const [chargement, setChargement] = useState(true);

    // ---------- Formulaire (modale) ----------
    const [modalOuverte, setModalOuverte] = useState(false);
    const [itemEnCours, setItemEnCours] = useState(null); // null = ajout ; objet = modification
    const [form, setForm] = useState({});
    const [erreurs, setErreurs] = useState({});
    const [enregistrement, setEnregistrement] = useState(false);

    // ---------- Message ----------
    const [message, setMessage] = useState(null); // { type: 'success' | 'danger', texte }

    const charger = useCallback(async () => {
        setChargement(true);
        try {
            const { data } = await api.get(endpoint, { params: { page, search: recherche || undefined } });
            setItems(data.data);
            setMeta(data.meta);
        } catch {
            setMessage({ type: 'danger', texte: 'Erreur lors du chargement des données.' });
        } finally {
            setChargement(false);
        }
    }, [endpoint, page, recherche]);

    // Debounce 400 ms : ma-nsifto requête f kol 7arf
    useEffect(() => {
        const timer = setTimeout(charger, 400);
        return () => clearTimeout(timer);
    }, [charger]);

    // Le message kaytkhebba mn b3d 4 secondes
    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(null), 4000);
        return () => clearTimeout(timer);
    }, [message]);

    /*
     * Formulaire initial dyal l'ajout :
     * defaut ila kayn ; sinon false l les cases à cocher, '' l le reste
     */
    const formVide = () =>
        Object.fromEntries(
            champs.map((c) => [c.nom, c.defaut ?? (c.type === 'checkbox' ? false : '')])
        );

    const ouvrirAjout = () => {
        setItemEnCours(null);
        setForm(formVide());
        setErreurs({});
        setModalOuverte(true);
    };

    const ouvrirModification = (item) => {
        setItemEnCours(item);
        setForm(
            Object.fromEntries(
                champs.map((c) => {
                    // Le mot de passe ma-kayrje3ch men l'API → khawi (= ma-ytbeddelch)
                    if (c.type === 'password') return [c.nom, ''];
                    if (c.type === 'checkbox') return [c.nom, Boolean(item[c.nom])];
                    return [c.nom, item[c.nom] ?? ''];
                })
            )
        );
        setErreurs({});
        setModalOuverte(true);
    };

    /*
     * Case à cocher → e.target.checked (true/false)
     * Le reste      → e.target.value (texte)
     */
    const handleChange = (e) => {
        const { name, type, checked, value } = e.target;
        setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    };

    const enregistrer = async (e) => {
        e.preventDefault();
        setEnregistrement(true);
        setErreurs({});

        try {
            const { data } = itemEnCours
                ? await api.put(`${endpoint}/${itemEnCours.id}`, form)
                : await api.post(endpoint, form);

            setModalOuverte(false);
            setMessage({ type: 'success', texte: data.message ?? 'Enregistré avec succès.' });
            charger();
        } catch (err) {
            if (err.response?.status === 422) {
                setErreurs(err.response.data.errors ?? {});
            } else {
                // Ex : 409 "Vous ne pouvez pas désactiver votre propre compte"
                setModalOuverte(false);
                setMessage({ type: 'danger', texte: err.response?.data?.message ?? "Erreur lors de l'enregistrement." });
            }
        } finally {
            setEnregistrement(false);
        }
    };

    const supprimer = async (item) => {
        if (!window.confirm('Voulez-vous vraiment supprimer cet élément ?')) return;

        try {
            const { data } = await api.delete(`${endpoint}/${item.id}`);
            setMessage({ type: 'success', texte: data.message ?? 'Supprimé avec succès.' });
            if (items.length === 1 && page > 1) setPage(page - 1);
            else charger();
        } catch (err) {
            setMessage({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur lors de la suppression.' });
        }
    };

    /*
     * Affichage d'un champ selon son type
     */
    const renderChamp = (champ) => {
        const classeErreur = erreurs[champ.nom] ? 'is-invalid' : '';

        // ---- Case à cocher (ex : compte actif) ----
        if (champ.type === 'checkbox') {
            return (
                <div className="form-check form-switch">
                    <input
                        type="checkbox"
                        id={`champ-${champ.nom}`}
                        name={champ.nom}
                        className={`form-check-input ${classeErreur}`}
                        checked={Boolean(form[champ.nom])}
                        onChange={handleChange}
                    />
                    <label className="form-check-label" htmlFor={`champ-${champ.nom}`}>{champ.label}</label>
                    <div className="invalid-feedback">{erreurs[champ.nom]?.[0]}</div>
                </div>
            );
        }

        return (
            <>
                <label className="form-label">
                    {champ.label}
                    {/* Le mot de passe obligatoire ghir f l'ajout */}
                    {champ.requis && !(champ.type === 'password' && itemEnCours) && (
                        <span className="text-danger"> *</span>
                    )}
                </label>

                {champ.type === 'textarea' ? (
                    <textarea
                        name={champ.nom}
                        rows={3}
                        className={`form-control ${classeErreur}`}
                        value={form[champ.nom] ?? ''}
                        onChange={handleChange}
                    />
                ) : champ.type === 'select' ? (
                    <select
                        name={champ.nom}
                        className={`form-select ${classeErreur}`}
                        value={form[champ.nom] ?? ''}
                        onChange={handleChange}
                    >
                        <option value="">— Choisir —</option>
                        {(champ.options ?? []).map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                ) : (
                    <input
                        type={champ.type ?? 'text'}
                        name={champ.nom}
                        placeholder={champ.placeholder}
                        // autoComplete="new-password" : le navigateur ma-y3emmerch le mot de passe bo7do
                        autoComplete={champ.type === 'password' ? 'new-password' : undefined}
                        className={`form-control ${classeErreur}`}
                        value={form[champ.nom] ?? ''}
                        onChange={handleChange}
                    />
                )}

                <div className="invalid-feedback">{erreurs[champ.nom]?.[0]}</div>

                {/* Texte d'aide (ex : "Laisser vide pour ne pas changer") */}
                {champ.aide && (champ.type !== 'password' || itemEnCours) && (
                    <small className="text-muted">{champ.aide}</small>
                )}
            </>
        );
    };

    return (
        <div>
            {/* ===================== EN-TÊTE ===================== */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0"><i className={`bi ${icone} me-2`} />{titre}</h4>
                <button className="btn btn-primary" onClick={ouvrirAjout}>
                    <i className="bi bi-plus-lg me-1" />Ajouter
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
                    {/* ===================== RECHERCHE ===================== */}
                    <div className="input-group mb-3" style={{ maxWidth: 350 }}>
                        <span className="input-group-text"><i className="bi bi-search" /></span>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Rechercher..."
                            value={recherche}
                            onChange={(e) => { setRecherche(e.target.value); setPage(1); }}
                        />
                    </div>

                    {/* ===================== TABLEAU ===================== */}
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    {colonnes.map((col) => <th key={col.cle}>{col.label}</th>)}
                                    <th className="text-end" style={{ width: 120 }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chargement ? (
                                    <tr>
                                        <td colSpan={colonnes.length + 1} className="text-center py-4">
                                            <div className="spinner-border spinner-border-sm text-primary" />
                                        </td>
                                    </tr>
                                ) : items.length === 0 ? (
                                    <tr>
                                        <td colSpan={colonnes.length + 1} className="text-center text-muted py-4">
                                            Aucun élément trouvé.
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item) => (
                                        <tr key={item.id}>
                                            {colonnes.map((col) => (
                                                <td key={col.cle}>{col.render ? col.render(item) : item[col.cle] ?? '-'}</td>
                                            ))}
                                            <td className="text-end text-nowrap">
                                                <button className="btn btn-sm btn-outline-primary me-1" title="Modifier" onClick={() => ouvrirModification(item)}>
                                                    <i className="bi bi-pencil" />
                                                </button>
                                                <button className="btn btn-sm btn-outline-danger" title="Supprimer" onClick={() => supprimer(item)}>
                                                    <i className="bi bi-trash" />
                                                </button>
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

            {/* ===================== MODALE ===================== */}
            <Modal
                ouvert={modalOuverte}
                titre={itemEnCours ? 'Modifier' : 'Ajouter'}
                onFermer={() => setModalOuverte(false)}
                footer={
                    <>
                        <button className="btn btn-secondary" onClick={() => setModalOuverte(false)}>Annuler</button>
                        <button type="submit" form="form-crud" className="btn btn-primary" disabled={enregistrement}>
                            {enregistrement && <span className="spinner-border spinner-border-sm me-2" />}
                            Enregistrer
                        </button>
                    </>
                }
            >
                <form id="form-crud" onSubmit={enregistrer} noValidate>
                    {champs.map((champ) => (
                        <div className="mb-3" key={champ.nom}>{renderChamp(champ)}</div>
                    ))}
                </form>
            </Modal>
        </div>
    );
}