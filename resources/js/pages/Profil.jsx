/*
 * Mon profil : modifier mes informations + changer le mot de passe.
 * Disponible l ga3 les rôles.
 */

import React, { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROLES = { admin: 'Administrateur', technicien: 'Technicien', employe: 'Employé' };

export default function Profil() {
    // setUser : bach nbeddlo l'utilisateur f le Context (la navbar kat-affichi smiya jdida direct)
    const { user, setUser } = useAuth();

    // ---------- Informations ----------
    const [infos, setInfos] = useState({
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone ?? '',
    });
    const [erreursInfos, setErreursInfos] = useState({});
    const [messageInfos, setMessageInfos] = useState(null);
    const [envoiInfos, setEnvoiInfos] = useState(false);

    // ---------- Mot de passe ----------
    const MDP_VIDE = { mot_de_passe_actuel: '', password: '', password_confirmation: '' };
    const [mdp, setMdp] = useState(MDP_VIDE);
    const [erreursMdp, setErreursMdp] = useState({});
    const [messageMdp, setMessageMdp] = useState(null);
    const [envoiMdp, setEnvoiMdp] = useState(false);

    const enregistrerInfos = async (e) => {
        e.preventDefault();
        setEnvoiInfos(true);
        setErreursInfos({});
        setMessageInfos(null);
        try {
            const { data } = await api.put('/profil', infos);
            setUser(data.data); // mise à jour dyal l'utilisateur partout f l'application
            setMessageInfos({ type: 'success', texte: data.message });
        } catch (err) {
            if (err.response?.status === 422) setErreursInfos(err.response.data.errors ?? {});
            else setMessageInfos({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
        } finally {
            setEnvoiInfos(false);
        }
    };

    const changerMotDePasse = async (e) => {
        e.preventDefault();
        setEnvoiMdp(true);
        setErreursMdp({});
        setMessageMdp(null);
        try {
            const { data } = await api.put('/profil/mot-de-passe', mdp);
            setMdp(MDP_VIDE); // nkhwiw les champs (sécurité)
            setMessageMdp({ type: 'success', texte: data.message });
        } catch (err) {
            if (err.response?.status === 422) setErreursMdp(err.response.data.errors ?? {});
            else setMessageMdp({ type: 'danger', texte: err.response?.data?.message ?? 'Erreur.' });
        } finally {
            setEnvoiMdp(false);
        }
    };

    /*
     * champ() : un champ m3a label + erreur (fonction, machi composant → le focus ma-ytkhessrch)
     */
    const champ = (valeurs, setValeurs, erreurs, nom, label, type = 'text', extra = {}) => (
        <div className="mb-3">
            <label className="form-label">{label}</label>
            <input
                type={type}
                name={nom}
                className={`form-control ${erreurs[nom] ? 'is-invalid' : ''}`}
                value={valeurs[nom]}
                onChange={(e) => setValeurs({ ...valeurs, [nom]: e.target.value })}
                {...extra}
            />
            <div className="invalid-feedback">{erreurs[nom]?.[0]}</div>
        </div>
    );

    return (
        <div>
            <h4 className="mb-3"><i className="bi bi-person me-2" />Mon profil</h4>

            <div className="row g-3">
                {/* ===================== CARTE IDENTITÉ ===================== */}
                <div className="col-lg-4">
                    <div className="card shadow-sm text-center">
                        <div className="card-body py-4">
                            {/* Avatar : les initiales (ex : "AS") */}
                            <div
                                className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fs-3 fw-bold mb-3"
                                style={{ width: 80, height: 80 }}
                            >
                                {user.nom?.[0]}{user.prenom?.[0]}
                            </div>
                            <h5 className="mb-1">{user.nom} {user.prenom}</h5>
                            <span className="badge bg-primary">{ROLES[user.role]}</span>
                            <ul className="list-unstyled text-muted small mt-3 mb-0">
                                <li><i className="bi bi-envelope me-1" />{user.email}</li>
                                {user.service && <li><i className="bi bi-building me-1" />{user.service.nom}</li>}
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    {/* ===================== INFORMATIONS ===================== */}
                    <div className="card shadow-sm mb-3">
                        <div className="card-header bg-white fw-semibold">Mes informations</div>
                        <div className="card-body">
                            {messageInfos && <div className={`alert alert-${messageInfos.type} py-2`}>{messageInfos.texte}</div>}
                            <form onSubmit={enregistrerInfos} noValidate>
                                <div className="row">
                                    <div className="col-md-6">{champ(infos, setInfos, erreursInfos, 'nom', 'Nom')}</div>
                                    <div className="col-md-6">{champ(infos, setInfos, erreursInfos, 'prenom', 'Prénom')}</div>
                                    <div className="col-md-6">{champ(infos, setInfos, erreursInfos, 'email', 'Email', 'email')}</div>
                                    <div className="col-md-6">{champ(infos, setInfos, erreursInfos, 'telephone', 'Téléphone', 'tel')}</div>
                                </div>
                                <button type="submit" className="btn btn-primary" disabled={envoiInfos}>
                                    {envoiInfos && <span className="spinner-border spinner-border-sm me-2" />}Enregistrer
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* ===================== MOT DE PASSE ===================== */}
                    <div className="card shadow-sm">
                        <div className="card-header bg-white fw-semibold">Changer le mot de passe</div>
                        <div className="card-body">
                            {messageMdp && <div className={`alert alert-${messageMdp.type} py-2`}>{messageMdp.texte}</div>}
                            <form onSubmit={changerMotDePasse} noValidate>
                                {champ(mdp, setMdp, erreursMdp, 'mot_de_passe_actuel', 'Mot de passe actuel', 'password', { autoComplete: 'current-password' })}
                                <div className="row">
                                    <div className="col-md-6">
                                        {champ(mdp, setMdp, erreursMdp, 'password', 'Nouveau mot de passe', 'password', { autoComplete: 'new-password' })}
                                    </div>
                                    <div className="col-md-6">
                                        {/* "confirmed" f Laravel kay9aren password m3a password_confirmation */}
                                        {champ(mdp, setMdp, erreursMdp, 'password_confirmation', 'Confirmer', 'password', { autoComplete: 'new-password' })}
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-warning" disabled={envoiMdp}>
                                    {envoiMdp && <span className="spinner-border spinner-border-sm me-2" />}Modifier le mot de passe
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}