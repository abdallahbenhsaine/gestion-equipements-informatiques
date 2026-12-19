// Instance Axios wa7da l l'application kamla :
// kol appel l l'API kaydouz men hna → le token kayt-zad automatiquement

import axios from 'axios';

const api = axios.create({
    // baseURL : api.get('/equipements') → GET http://127.0.0.1:8000/api/equipements
    // "/api" bla domaine 7it React w Laravel f nefs l'adresse
    baseURL: '/api',
    headers: {
        // Bach Laravel dima yrje3 JSON (b7al Accept f Postman)
        Accept: 'application/json',
    },
});

/*
 * Intercepteur de REQUÊTE : kaytexécuta 9bel kol requête.
 * Kayzid le token JWT f le header Authorization (b7al "Bearer Token" f Postman).
 */
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token'); // le token mkhbi f le navigateur
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

/*
 * Intercepteur de RÉPONSE : kaytexécuta mn b3d kol réponse.
 * Ila l'API rj3at 401 (token tsala wla ghalet) → nms7o le token w nrj3o l page login.
 */
api.interceptors.response.use(
    (response) => response, // réponse mzyana → kandouzouha kif hiya
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url ?? '';

        // Ma-ndirouch redirect f /login raso (sinon ma-n-affichiwch "mot de passe incorrect")
        if (status === 401 && !url.includes('/login')) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }

        // Promise.reject : kanrj3o l'erreur l la page bach t-affichi le message
        return Promise.reject(error);
    }
);

export default api;