import React from 'react';
import CrudReferentiel from '../../components/CrudReferentiel';

export default function Fournisseurs() {
    return (
        <CrudReferentiel
            titre="Fournisseurs"
            icone="bi-truck"
            endpoint="/fournisseurs"
            colonnes={[
                { cle: 'raison_sociale', label: 'Raison sociale' },
                { cle: 'contact', label: 'Contact' },
                { cle: 'telephone', label: 'Téléphone' },
                {
                    cle: 'email',
                    label: 'Email',
                    // mailto : le clic kay7el l'application dyal l'email
                    render: (f) => (f.email ? <a href={`mailto:${f.email}`}>{f.email}</a> : '-'),
                },
                {
                    cle: 'nb_equipements',
                    label: 'Équipements',
                    render: (f) => <span className="badge bg-secondary">{f.nb_equipements ?? 0}</span>,
                },
            ]}
            champs={[
                { nom: 'raison_sociale', label: 'Raison sociale', requis: true },
                { nom: 'contact', label: 'Nom du contact' },
                { nom: 'telephone', label: 'Téléphone', type: 'tel', placeholder: '+212 ...' },
                { nom: 'email', label: 'Email', type: 'email' },
                { nom: 'adresse', label: 'Adresse', type: 'textarea' },
            ]}
        />
    );
}