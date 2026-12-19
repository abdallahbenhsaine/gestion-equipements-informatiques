// Point d'entrée : had le fichier howa lowel li kaytcharja

import React from 'react';
// createRoot : la méthode dyal React 18 bach "nrekbo" l'application f la page
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// Le CSS dyal Bootstrap + les icônes (Laravel Mix kayjme3hom m3a le JS)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
// Le JS dyal Bootstrap (dropdowns, modals...)
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { AuthProvider } from './context/AuthContext';
import App from './App';

// Nl9aw la div#root li f app.blade.php
const root = createRoot(document.getElementById('root'));

root.render(
    <React.StrictMode>
        {/* BrowserRouter : le routage b les URLs normales (/login, /equipements...) */}
        <BrowserRouter>
            {/* AuthProvider : l'utilisateur connecté disponible f ga3 les pages */}
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);