/*
 * Le layout principal : sidebar (menu) + navbar (cloche + utilisateur) + le contenu dyal la page.
 */

import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationsCloche from '../components/NotificationsCloche';

const MENU = [
    { to: '/dashboard', label: 'Tableau de bord', icon: 'bi-speedometer2', roles: ['admin', 'technicien'] },
    { to: '/mes-equipements', label: 'Mes équipements', icon: 'bi-laptop', roles: ['employe'] },
    { to: '/equipements', label: 'Équipements', icon: 'bi-pc-display', roles: ['admin', 'technicien'] },
    { to: '/affectations', label: 'Affectations', icon: 'bi-arrow-left-right', roles: ['admin'] },
    { to: '/pannes', label: 'Pannes', icon: 'bi-exclamation-triangle', roles: ['admin', 'technicien', 'employe'] },
    { to: '/interventions', label: 'Interventions', icon: 'bi-wrench-adjustable', roles: ['admin', 'technicien'] },
    { to: '/licences', label: 'Licences', icon: 'bi-key', roles: ['admin'] },
    { titre: 'Référentiels', roles: ['admin'] },
    { to: '/categories', label: 'Catégories', icon: 'bi-tags', roles: ['admin'] },
    { to: '/localisations', label: 'Localisations', icon: 'bi-geo-alt', roles: ['admin'] },
    { to: '/fournisseurs', label: 'Fournisseurs', icon: 'bi-truck', roles: ['admin'] },
    { to: '/services', label: 'Services', icon: 'bi-building', roles: ['admin'] },
    { titre: 'Administration', roles: ['admin'] },
    { to: '/utilisateurs', label: 'Utilisateurs', icon: 'bi-people', roles: ['admin'] },
    { to: '/journal', label: "Journal d'activité", icon: 'bi-journal-text', roles: ['admin'] },
];

const ROLES = { admin: 'Administrateur', technicien: 'Technicien', employe: 'Employé' };

export default function MainLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    const menu = MENU.filter((item) => item.roles.includes(user.role));

    return (
        <div className="d-flex" style={{ minHeight: '100vh' }}>
            {/* ===================== SIDEBAR ===================== */}
            <aside className="bg-dark text-white d-flex flex-column flex-shrink-0 p-3" style={{ width: 250 }}>
                <div className="fs-5 fw-bold mb-3"><i className="bi bi-hdd-network me-2" />GEI</div>
                <hr className="border-secondary mt-0" />

                <ul className="nav nav-pills flex-column mb-auto">
                    {menu.map((item, index) =>
                        item.titre ? (
                            <li key={index} className="text-uppercase small text-secondary mt-3 mb-1 px-2">{item.titre}</li>
                        ) : (
                            <li key={item.to} className="nav-item">
                                <NavLink
                                    to={item.to}
                                    className={({ isActive }) => 'nav-link py-2 ' + (isActive ? 'active' : 'text-white-50')}
                                >
                                    <i className={`bi ${item.icon} me-2`} />{item.label}
                                </NavLink>
                            </li>
                        )
                    )}
                </ul>
            </aside>

            {/* ===================== CONTENU ===================== */}
            <div className="flex-grow-1 d-flex flex-column bg-light">
                <nav className="navbar bg-white border-bottom px-4">
                    <span className="navbar-text">Bonjour <strong>{user.prenom}</strong></span>

                    <div className="d-flex align-items-center">
                        {/* 🔔 La cloche dyal les notifications */}
                        <NotificationsCloche />

                        <div className="dropdown">
                            <button className="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown">
                                <i className="bi bi-person-circle me-1" />
                                {user.nom} {user.prenom}
                                <span className="badge bg-primary ms-2">{ROLES[user.role]}</span>
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end">
                                <li>
                                    <NavLink to="/profil" className="dropdown-item">
                                        <i className="bi bi-person me-2" />Mon profil
                                    </NavLink>
                                </li>
                                <li><hr className="dropdown-divider" /></li>
                                <li>
                                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                                        <i className="bi bi-box-arrow-right me-2" />Déconnexion
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </nav>

                <main className="p-4 flex-grow-1">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}