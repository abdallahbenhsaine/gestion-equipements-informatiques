import React from 'react';
import CrudReferentiel from '../../components/CrudReferentiel';

export default function Categories() {
    return (
        <CrudReferentiel
            titre="Catégories"
            icone="bi-tags"
            endpoint="/categories"
            colonnes={[
                { cle: 'nom', label: 'Nom' },
                { cle: 'description', label: 'Description' },
                {
                    cle: 'nb_equipements',
                    label: 'Équipements',
                    // badge : n-affichiw le nombre f bulle grise
                    render: (c) => <span className="badge bg-secondary">{c.nb_equipements ?? 0}</span>,
                },
            ]}
            champs={[
                { nom: 'nom', label: 'Nom', requis: true, placeholder: 'Ex : PC portable' },
                { nom: 'description', label: 'Description', type: 'textarea' },
            ]}
        />
    );
}