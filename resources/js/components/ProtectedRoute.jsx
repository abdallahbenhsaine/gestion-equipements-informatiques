/*
 * Kay-protégi les pages :
 *   - ma-connectéch     → redirect l /login
 *   - rôle ma-msmo7ch   → redirect l la page d'accueil
 * Utilisation : <ProtectedRoute roles={['admin']}> ... </ProtectedRoute>
 */

import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles, children }) {
    const { user, loading } = useAuth();
    const location = useLocation(); // la page li bgha y7el (bach nrj3oh liha mn b3d le login)

    // Mazal kan-vérifiw le token → spinner
    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100">
                <div className="spinner-border text-primary" role="status" />
            </div>
        );
    }

    // Ma-connectéch → /login (m3a la page li kan bgha)
    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Rôle ma-msmo7ch → la page d'accueil
    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    // Kolchi mzyan : n-affichiw la page
    // Outlet : la page "enfant" f les routes imbriquées (ila ma-kaynch children)
    return children ?? <Outlet />;
}