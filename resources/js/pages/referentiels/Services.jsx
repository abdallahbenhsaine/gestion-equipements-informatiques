import React from 'react';
import CrudReferentiel from '../../components/CrudReferentiel';

export default function Services() {
    return (
        <CrudReferentiel
            titre="Services"
            icone="bi-building"
            endpoint="/services"
            colonnes={[
                { cle: 'nom', label: 'Nom' },
                { cle: 'description', label: 'Description' },
                {
                    cle: 'nb_employes',
                    label: 'Employés',
                    render: (s) => <span className="badge bg-secondary">{s.nb_employes ?? 0}</span>,
                },
            ]}
            champs={[
                { nom: 'nom', label: 'Nom', requis: true, placeholder: 'Ex : Comptabilité' },
                { nom: 'description', label: 'Description', type: 'textarea' },
            ]}
        />
    );
}