/*
 * Context = "boîte" partagée bin ga3 les composants.
 * Hna kankhbiw l'utilisateur connecté + les fonctions login / logout,
 * bach ay page t9der t3ref chkoun connecté (smiya, rôle...).
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    // user : l'utilisateur connecté (null = 7ta wa7ed ma-connecté)
    const [user, setUser] = useState(null);

    // loading : true f lowel, 7ta n-vérifiw le token
    // (bla had l'état, la page ghadi t-redirectina l /login 9bel ma n-vérifiw)
    const [loading, setLoading] = useState(true);

    /*
     * useEffect b [] : kaytexécuta merra wa7da mlli l'application kat7el.
     * Ila kan token mkhbi (l'utilisateur connecta 9bel), kanjibo les infos dyalo b /me.
     */
    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            setLoading(false);
            return;
        }

        api.get('/me')
            .then((res) => setUser(res.data))              // token valide → l'utilisateur
            .catch(() => localStorage.removeItem('token')) // token ma-b9ach valide → nms7oh
            .finally(() => setLoading(false));
    }, []);

    /**
     * Connexion : kansifto email + mot de passe, kankhbiw le token, w kan3emmro user.
     */
    const login = async (email, password) => {
        const { data } = await api.post('/login', { email, password });
        localStorage.setItem('token', data.access_token);
        setUser(data.user);
        return data.user; // la page Login kat7tajo bach t-redirecti 3la 7sab le rôle
    };

    /**
     * Déconnexion : kan-invalidiw le token f l'API, w kanms7o kolchi men le navigateur.
     */
    const logout = async () => {
        try {
            await api.post('/logout');
        } catch {
            // 7ta ila l'API ma-jawbatch (token déjà expiré), kankemmlo la déconnexion
        }
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook personnalisé : f ay page → const { user, logout } = useAuth();
 */
export function useAuth() {
    return useContext(AuthContext);
}