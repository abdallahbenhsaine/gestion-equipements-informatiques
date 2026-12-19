/*
 * Tableau de bord : les statistiques jayin men GET /api/dashboard (réponse wa7da).
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Chart as ChartJS,
    ArcElement,
    BarElement,
    CategoryScale,
    Filler,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import CarteStat from '../components/CarteStat';
import { ETATS, PRIORITES, STATUTS_PANNE, formatDate, formatPrix } from '../utils/constantes';

/*
 * Chart.js v4 "tree-shakable" : khass n-enregistriw ghir les éléments li nst3mlo
 * (bach le fichier JS final ykoun sghir)
 *   ArcElement           → l'anneau (Doughnut)
 *   BarElement           → les barres
 *   LineElement + Point  → la courbe
 *   CategoryScale        → l'axe X b les noms (catégories, mois)
 *   LinearScale          → l'axe Y b les nombres
 *   Filler               → la couleur ta7t la courbe
 *   Tooltip, Legend      → l'infobulle w la légende
 */
ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

// Les couleurs dyal Bootstrap 5 (b hex, 7it Chart.js ma-kay3refch les classes CSS)
const COULEURS = {
    success: '#198754',
    primary: '#0d6efd',
    danger: '#dc3545',
    warning: '#ffc107',
    secondary: '#6c757d',
    info: '#0dcaf0',
};

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [erreur, setErreur] = useState('');

    useEffect(() => {
        api.get('/dashboard')
            .then(({ data }) => setStats(data))
            .catch(() => setErreur('Erreur lors du chargement du tableau de bord.'));
    }, []);

    if (erreur) return <div className="alert alert-danger">{erreur}</div>;
    if (!stats) return <div className="text-center py-5"><div className="spinner-border text-primary" /></div>;

    const { equipements, pannes, cout_maintenance: cout, alertes, dernieres_pannes: dernieres } = stats;

    // ===================== DONNÉES DES GRAPHIQUES =====================

    /*
     * 1) Anneau : répartition par état
     * Object.keys(ETATS) : l'ordre fixe (disponible, affecte, en_panne...)
     */
    const etats = Object.keys(ETATS);
    const donneesEtat = {
        labels: etats.map((e) => ETATS[e].label),
        datasets: [{
            data: etats.map((e) => equipements.par_etat[e] ?? 0),
            backgroundColor: etats.map((e) => COULEURS[ETATS[e].couleur]),
            borderWidth: 2,
        }],
    };

    // 2) Barres : nombre d'équipements par catégorie
    const donneesCategorie = {
        labels: equipements.par_categorie.map((c) => c.categorie),
        datasets: [{
            label: 'Équipements',
            data: equipements.par_categorie.map((c) => c.total),
            backgroundColor: COULEURS.primary,
            borderRadius: 6, // coins arrondis dyal les barres
        }],
    };

    // 3) Courbe : coût de maintenance sur 12 mois
    const donneesCout = {
        labels: cout.par_mois.map((m) => m.mois),
        datasets: [{
            label: 'Coût (DH)',
            data: cout.par_mois.map((m) => m.total),
            borderColor: COULEURS.danger,
            backgroundColor: 'rgba(220, 53, 69, 0.1)', // rouge transparent ta7t la courbe
            fill: true,
            tension: 0.3, // la courbe chwiya arrondie (0 = lignes droites)
        }],
    };

    // Options communes : la taille kat-adapta l la carte
    const optionsBase = { responsive: true, maintainAspectRatio: false };

    // Axe Y b les nombres entiers (ma-kaynch 1,5 équipement)
    const optionsBarres = {
        ...optionsBase,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    };

    const optionsCourbe = {
        ...optionsBase,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } },
    };

    const optionsAnneau = {
        ...optionsBase,
        cutout: '65%', // l'épaisseur dyal l'anneau
        plugins: { legend: { position: 'bottom' } },
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="mb-0"><i className="bi bi-speedometer2 me-2" />Tableau de bord</h4>
                <small className="text-muted">Mis à jour le {new Date().toLocaleString('fr-FR')}</small>
            </div>

            {/* ===================== MES PANNES (technicien) ===================== */}
            {stats.mes_pannes && (
                <div className="alert alert-info d-flex align-items-center">
                    <i className="bi bi-person-gear fs-4 me-3" />
                    <div>
                        Vous avez <strong>{stats.mes_pannes.en_cours}</strong> panne(s) en cours de traitement
                        et <strong>{stats.mes_pannes.resolues}</strong> résolue(s).{' '}
                        <Link to="/pannes">Voir mes pannes</Link>
                    </div>
                </div>
            )}

            {/* ===================== CARTES (KPI) ===================== */}
            <div className="row g-3 mb-4">
                <div className="col-sm-6 col-xl-2">
                    <CarteStat titre="Équipements" valeur={equipements.total} icone="bi-pc-display" couleur="primary" lien="/equipements" />
                </div>
                <div className="col-sm-6 col-xl-2">
                    <CarteStat
                        titre="Disponibles"
                        valeur={equipements.par_etat.disponible ?? 0}
                        icone="bi-check-circle"
                        couleur="success"
                        lien="/equipements"
                    />
                </div>
                <div className="col-sm-6 col-xl-2">
                    <CarteStat titre="Affectés" valeur={equipements.affectations_en_cours} icone="bi-arrow-left-right" couleur="info" />
                </div>
                <div className="col-sm-6 col-xl-2">
                    <CarteStat
                        titre="Pannes ouvertes"
                        valeur={pannes.ouvertes + pannes.en_cours}
                        detail={`dont ${pannes.urgentes} urgente(s)`}
                        icone="bi-exclamation-triangle"
                        couleur="danger"
                        lien="/pannes"
                    />
                </div>
                <div className="col-sm-6 col-xl-2">
                    <CarteStat
                        titre="Délai moyen"
                        valeur={pannes.delai_moyen_heures !== null ? `${pannes.delai_moyen_heures} h` : '-'}
                        detail="de résolution"
                        icone="bi-stopwatch"
                        couleur="warning"
                    />
                </div>
                <div className="col-sm-6 col-xl-2">
                    <CarteStat
                        titre="Valeur du parc"
                        // Montant arrondi bla décimales (ex : 25 500 DH)
                        valeur={`${Math.round(equipements.valeur_parc).toLocaleString('fr-FR')} DH`}
                        icone="bi-cash-stack"
                        couleur="secondary"
                    />
                </div>
            </div>

            {/* ===================== GRAPHIQUES ===================== */}
            <div className="row g-3 mb-4">
                <div className="col-lg-4">
                    <div className="card shadow-sm h-100 border-0">
                        <div className="card-header bg-white fw-semibold">Répartition par état</div>
                        <div className="card-body">
                            {/* Chart.js kay7taj parent b hauteur fixe (maintainAspectRatio: false) */}
                            <div style={{ height: 260 }}>
                                {equipements.total > 0
                                    ? <Doughnut data={donneesEtat} options={optionsAnneau} />
                                    : <p className="text-muted text-center pt-5">Aucun équipement.</p>}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="card shadow-sm h-100 border-0">
                        <div className="card-header bg-white fw-semibold">Équipements par catégorie</div>
                        <div className="card-body">
                            <div style={{ height: 260 }}>
                                <Bar data={donneesCategorie} options={optionsBarres} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12">
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-white d-flex justify-content-between">
                            <span className="fw-semibold">Coût de maintenance (12 derniers mois)</span>
                            <span className="text-muted">Total : <strong>{formatPrix(cout.total_annee)}</strong></span>
                        </div>
                        <div className="card-body">
                            <div style={{ height: 240 }}>
                                <Line data={donneesCout} options={optionsCourbe} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ===================== ALERTES + DERNIÈRES PANNES ===================== */}
            <div className="row g-3">
                <div className="col-lg-5">
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-header bg-white fw-semibold">
                            <i className="bi bi-bell text-warning me-2" />Alertes (30 prochains jours)
                        </div>
                        <ul className="list-group list-group-flush">
                            {alertes.garanties.length === 0 && alertes.licences.length === 0 && (
                                <li className="list-group-item text-muted">Aucune alerte. 👍</li>
                            )}

                            {alertes.garanties.map((g) => (
                                <li key={`g-${g.id}`} className="list-group-item d-flex justify-content-between align-items-center">
                                    <div>
                                        <i className="bi bi-shield-exclamation text-warning me-2" />
                                        Garantie : <Link to={`/equipements/${g.id}`}>{g.code_inventaire}</Link>
                                        <div className="small text-muted">{g.designation} — {formatDate(g.date_fin_garantie)}</div>
                                    </div>
                                    {/* Rouge ila ba9i 7 jours wla 9el */}
                                    <span className={`badge ${g.jours_restants <= 7 ? 'bg-danger' : 'bg-warning text-dark'}`}>
                                        J-{g.jours_restants}
                                    </span>
                                </li>
                            ))}

                            {alertes.licences.map((l) => (
                                <li key={`l-${l.id}`} className="list-group-item d-flex justify-content-between align-items-center">
                                    <div>
                                        <i className="bi bi-key text-warning me-2" />
                                        Licence : {l.logiciel}
                                        <div className="small text-muted">Expire le {formatDate(l.date_expiration)}</div>
                                    </div>
                                    <span className={`badge ${l.jours_restants <= 7 ? 'bg-danger' : 'bg-warning text-dark'}`}>
                                        J-{l.jours_restants}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="col-lg-7">
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-header bg-white d-flex justify-content-between">
                            <span className="fw-semibold"><i className="bi bi-clock-history me-2" />Dernières pannes</span>
                            <Link to="/pannes" className="small">Tout voir</Link>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <tbody>
                                    {dernieres.length === 0 ? (
                                        <tr><td className="text-muted">Aucune panne.</td></tr>
                                    ) : (
                                        dernieres.map((p) => (
                                            <tr key={p.id}>
                                                <td>
                                                    <Link to={`/pannes/${p.id}`} className="fw-semibold text-decoration-none">{p.titre}</Link>
                                                    <div className="small text-muted">{p.equipement} — {formatDate(p.date_declaration, true)}</div>
                                                </td>
                                                <td className="text-end text-nowrap">
                                                    <span className={`badge bg-${PRIORITES[p.priorite]?.couleur} me-1`}>{PRIORITES[p.priorite]?.label}</span>
                                                    <span className={`badge bg-${STATUTS_PANNE[p.statut]?.couleur}`}>{STATUTS_PANNE[p.statut]?.label}</span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}