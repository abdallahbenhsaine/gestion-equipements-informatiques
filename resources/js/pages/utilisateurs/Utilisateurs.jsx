import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import CrudReferentiel from '../../components/CrudReferentiel';

// Les rôles : la valeur (base) + le libellé + la couleur dyal le badge
const ROLES = [
    { value: 'admin', label: 'Administrateur', couleur: 'danger' },
    { value: 'technicien', label: 'Technicien', couleur: 'warning' },
    { value: 'employe', label: 'Employé', couleur: 'info' },
];

export default function Utilisateurs() {
    // La liste dyal les services (l le <select>)
    const [services, setServices] = useState([]);

    useEffect(() => {
        api.get('/services', { params: { all: 1 } })
            .then(({ data }) => setServices(data.data))
            .catch(() => setServices([]));
    }, []);

    return (
        <CrudReferentiel
            titre="Utilisateurs"
            icone="bi-people"
            endpoint="/users"
            colonnes={[
                {
                    cle: 'nom_complet',
                    label: 'Nom',
                    render: (u) => (
                        <>
                            <div className="fw-semibold">{u.nom} {u.prenom}</div>
                            <small className="text-muted">{u.email}</small>
                        </>
                    ),
                },
                { cle: 'telephone', label: 'Téléphone' },
                {
                    cle: 'role',
                    label: 'Rôle',
                    render: (u) => {
                        const r = ROLES.find((x) => x.value === u.role);
                        return <span className={`badge bg-${r?.couleur ?? 'secondary'}`}>{r?.label ?? u.role}</span>;
                    },
                },
                { cle: 'service', label: 'Service', render: (u) => u.service?.nom ?? '-' },
                {
                    cle: 'nb_equipements',
                    label: 'Équipements',
                    render: (u) => <span className="badge bg-secondary">{u.nb_equipements ?? 0}</span>,
                },
                {
                    cle: 'actif',
                    label: 'Statut',
                    render: (u) => u.actif
                        ? <span className="badge bg-success">Actif</span>
                        : <span className="badge bg-secondary">Désactivé</span>,
                },
            ]}
            champs={[
                { nom: 'nom', label: 'Nom', requis: true },
                { nom: 'prenom', label: 'Prénom', requis: true },
                { nom: 'email', label: 'Email', type: 'email', requis: true },
                { nom: 'telephone', label: 'Téléphone', type: 'tel' },
                {
                    nom: 'password',
                    label: 'Mot de passe',
                    type: 'password',
                    requis: true,
                    aide: 'Laisser vide pour conserver le mot de passe actuel.',
                },
                {
                    nom: 'role',
                    label: 'Rôle',
                    type: 'select',
                    requis: true,
                    defaut: 'employe',
                    options: ROLES.map(({ value, label }) => ({ value, label })),
                },
                {
                    nom: 'service_id',
                    label: 'Service',
                    type: 'select',
                    // map : kan7awlo les services l le format { value, label }
                    options: services.map((s) => ({ value: s.id, label: s.nom })),
                },
                { nom: 'actif', label: 'Compte actif', type: 'checkbox', defaut: true },
            ]}
        />
    );
}