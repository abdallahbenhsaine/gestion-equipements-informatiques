import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="text-center py-5">
            <h1 className="display-1 text-muted">404</h1>
            <p>Page introuvable.</p>
            <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
        </div>
    );
}