import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/*
 * La page d'accueil dyal kol rôle mn b3d le login
 */
export const pageAccueil = (role) => (role === 'employe' ? '/mes-equipements' : '/dashboard');

export default function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Les champs dyal le formulaire (la valeur kayna f le state)
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // erreur : message général ; erreursChamps : les erreurs 422 dyal kol champ
    const [erreur, setErreur] = useState('');
    const [erreursChamps, setErreursChamps] = useState({});

    // envoi : true pendant la requête → le bouton désactivé (ma-ytsifetch 2 merrat)
    const [envoi, setEnvoi] = useState(false);

    // Déjà connecté → ma-n-affichiwch le login
    if (user) {
        return <Navigate to={pageAccueil(user.role)} replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault(); // kaymna3 le rechargement dyal la page
        setErreur('');
        setErreursChamps({});
        setEnvoi(true);

        try {
            const utilisateur = await login(email, password);

            // Ila kan bgha chi page 9bel le login, nrj3oh liha ; sinon la page dyal le rôle
            const destination = location.state?.from?.pathname ?? pageAccueil(utilisateur.role);
            navigate(destination, { replace: true });
        } catch (err) {
            const status = err.response?.status;
            const data = err.response?.data;

            if (status === 422) {
                setErreursChamps(data.errors ?? {});                         // erreurs de validation
            } else if (status === 429) {
                setErreur('Trop de tentatives. Réessayez dans une minute.'); // throttle:5,1
            } else {
                setErreur(data?.message ?? 'Erreur de connexion au serveur.'); // 401, 403...
            }
        } finally {
            setEnvoi(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
            <div className="card shadow-sm" style={{ width: 400 }}>
                <div className="card-body p-4">
                    <div className="text-center mb-4">
                        <i className="bi bi-hdd-network display-5 text-primary" />
                        <h4 className="mt-2 mb-0">Gestion des équipements</h4>
                        <small className="text-muted">Connectez-vous à votre compte</small>
                    </div>

                    {erreur && <div className="alert alert-danger py-2">{erreur}</div>}

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                // is-invalid : Bootstrap kay7mmer le champ ila kayn erreur
                                className={`form-control ${erreursChamps.email ? 'is-invalid' : ''}`}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoFocus
                            />
                            <div className="invalid-feedback">{erreursChamps.email?.[0]}</div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label">Mot de passe</label>
                            <input
                                type="password"
                                className={`form-control ${erreursChamps.password ? 'is-invalid' : ''}`}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <div className="invalid-feedback">{erreursChamps.password?.[0]}</div>
                        </div>

                        <button type="submit" className="btn btn-primary w-100" disabled={envoi}>
                            {envoi ? (
                                <><span className="spinner-border spinner-border-sm me-2" />Connexion...</>
                            ) : (
                                'Se connecter'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}