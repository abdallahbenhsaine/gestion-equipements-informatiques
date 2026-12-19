/*
 * Modale "Déclarer une panne" — réutilisée f la page Pannes w f Mes équipements.
 *
 * Props :
 *   ouvert              : true / false
 *   onFermer()          : sedd la modale
 *   onSucces(message)   : mn b3d la déclaration (la page kat-recharger la liste)
 *   equipements         : [{ id, code_inventaire, designation }] → la liste dyal le <select>
 *   equipementInitial   : l'id dyal l'équipement déjà mkhtar (ex : men "Mes équipements")
 */

import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import Modal from './Modal';
import { PRIORITES } from '../utils/constantes';

const FORM_VIDE = { equipement_id: '', titre: '', description: '', priorite: 'moyenne' };

export default function DeclarerPanneModal({ ouvert, onFermer, onSucces, equipements, equipementInitial }) {
    const [form, setForm] = useState(FORM_VIDE);
    const [erreurs, setErreurs] = useState({});
    const [erreurGenerale, setErreurGenerale] = useState('');
    const [envoi, setEnvoi] = useState(false);

    // Kol merra tt7el la modale : formulaire n9i (+ l'équipement initial ila kayn)
    useEffect(() => {
        if (ouvert) {
            setForm({ ...FORM_VIDE, equipement_id: equipementInitial ?? '' });
            setErreurs({});
            setErreurGenerale('');
        }
    }, [ouvert, equipementInitial]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const envoyer = async (e) => {
        e.preventDefault();
        setEnvoi(true);
        setErreurs({});
        setErreurGenerale('');
        try {
            const { data } = await api.post('/pannes', form);
            onSucces(data.message);
        } catch (err) {
            if (err.response?.status === 422) setErreurs(err.response.data.errors ?? {});
            // 403 (machi l'équipement dyalo) / 409 (panne déjà en cours)
            else setErreurGenerale(err.response?.data?.message ?? 'Erreur lors de la déclaration.');
        } finally {
            setEnvoi(false);
        }
    };

    return (
        <Modal
            ouvert={ouvert}
            titre="Signaler une panne"
            onFermer={onFermer}
            footer={
                <>
                    <button className="btn btn-secondary" onClick={onFermer}>Annuler</button>
                    <button type="submit" form="form-panne" className="btn btn-danger" disabled={envoi}>
                        {envoi && <span className="spinner-border spinner-border-sm me-2" />}
                        <i className="bi bi-exclamation-triangle me-1" />Déclarer
                    </button>
                </>
            }
        >
            {erreurGenerale && <div className="alert alert-danger py-2">{erreurGenerale}</div>}

            <form id="form-panne" onSubmit={envoyer} noValidate>
                <div className="mb-3">
                    <label className="form-label">Équipement <span className="text-danger">*</span></label>
                    <select
                        name="equipement_id"
                        className={`form-select ${erreurs.equipement_id ? 'is-invalid' : ''}`}
                        value={form.equipement_id}
                        onChange={handleChange}
                    >
                        <option value="">— Choisir —</option>
                        {equipements.map((e) => (
                            <option key={e.id} value={e.id}>{e.code_inventaire} — {e.designation}</option>
                        ))}
                    </select>
                    <div className="invalid-feedback">{erreurs.equipement_id?.[0]}</div>
                </div>

                <div className="mb-3">
                    <label className="form-label">Titre <span className="text-danger">*</span></label>
                    <input
                        name="titre"
                        className={`form-control ${erreurs.titre ? 'is-invalid' : ''}`}
                        placeholder="Ex : Le PC ne démarre plus"
                        value={form.titre}
                        onChange={handleChange}
                    />
                    <div className="invalid-feedback">{erreurs.titre?.[0]}</div>
                </div>

                <div className="mb-3">
                    <label className="form-label">Description <span className="text-danger">*</span></label>
                    <textarea
                        name="description"
                        rows={4}
                        className={`form-control ${erreurs.description ? 'is-invalid' : ''}`}
                        placeholder="Décrivez le problème : depuis quand, messages d'erreur..."
                        value={form.description}
                        onChange={handleChange}
                    />
                    <div className="invalid-feedback">{erreurs.description?.[0]}</div>
                </div>

                <div className="mb-1">
                    <label className="form-label">Priorité</label>
                    <select name="priorite" className="form-select" value={form.priorite} onChange={handleChange}>
                        {Object.entries(PRIORITES).map(([val, info]) => (
                            <option key={val} value={val}>{info.label}</option>
                        ))}
                    </select>
                </div>
            </form>
        </Modal>
    );
}