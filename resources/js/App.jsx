/*
 * Toutes les routes dyal l'application (version finale).
 */

import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Login, { pageAccueil } from './pages/Login';
import NotFound from './pages/NotFound';

// Référentiels
import Categories from './pages/referentiels/Categories';
import Localisations from './pages/referentiels/Localisations';
import Fournisseurs from './pages/referentiels/Fournisseurs';
import Services from './pages/referentiels/Services';

// Équipements
import EquipementsListe from './pages/equipements/EquipementsListe';
import EquipementForm from './pages/equipements/EquipementForm';
import EquipementDetail from './pages/equipements/EquipementDetail';

// Utilisateurs + affectations
import Utilisateurs from './pages/utilisateurs/Utilisateurs';
import Affectations from './pages/affectations/Affectations';

// Pannes + interventions + espace employé
import Pannes from './pages/pannes/Pannes';
import PanneDetail from './pages/pannes/PanneDetail';
import Interventions from './pages/interventions/Interventions';
import MesEquipements from './pages/employe/MesEquipements';

// Dashboard, licences, profil, journal
import Dashboard from './pages/Dashboard';
import Licences from './pages/licences/Licences';
import Profil from './pages/Profil';
import Journal from './pages/Journal';

const ADMIN = ['admin'];
const ADMIN_TECH = ['admin', 'technicien'];

function Accueil() {
    const { user } = useAuth();
    return <Navigate to={pageAccueil(user.role)} replace />;
}

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="/" element={<Accueil />} />

                {/* ===== Ga3 les rôles ===== */}
                <Route path="/mes-equipements" element={<MesEquipements />} />
                <Route path="/pannes" element={<Pannes />} />
                <Route path="/pannes/:id" element={<PanneDetail />} />
                <Route path="/profil" element={<Profil />} />

                {/* ===== Admin + Technicien ===== */}
                <Route element={<ProtectedRoute roles={ADMIN_TECH} />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/equipements" element={<EquipementsListe />} />
                    <Route path="/equipements/:id" element={<EquipementDetail />} />
                    <Route path="/interventions" element={<Interventions />} />
                </Route>

                {/* ===== Admin seulement ===== */}
                <Route element={<ProtectedRoute roles={ADMIN} />}>
                    <Route path="/equipements/nouveau" element={<EquipementForm />} />
                    <Route path="/equipements/:id/modifier" element={<EquipementForm />} />
                    <Route path="/affectations" element={<Affectations />} />
                    <Route path="/licences" element={<Licences />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/localisations" element={<Localisations />} />
                    <Route path="/fournisseurs" element={<Fournisseurs />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/utilisateurs" element={<Utilisateurs />} />
                    <Route path="/journal" element={<Journal />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}