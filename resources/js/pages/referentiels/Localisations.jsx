import React from 'react';
import CrudReferentiel from '../../components/CrudReferentiel';

export default function Localisations() {
    return (
        <CrudReferentiel
            titre="Localisations"
            icone="bi-geo-alt"
            endpoint="/localisations"
            colonnes={[
                { cle: 'batiment', label: 'Bâtiment' },
                { cle: 'etage', label: 'Étage' },
                { cle: 'bureau', label: 'Bureau / Salle' },
                {
                    cle: 'nb_equipements',
                    label: 'Équipements',
                    render: (l) => <span className="badge bg-secondary">{l.nb_equipements ?? 0}</span>,
                },
            ]}
            champs={[
                { nom: 'batiment', label: 'Bâtiment', requis: true, placeholder: 'Ex : Bâtiment A' },
                { nom: 'etage', label: 'Étage', placeholder: 'Ex : RDC, 1er étage' },
                { nom: 'bureau', label: 'Bureau / Salle', requis: true, placeholder: 'Ex : Bureau 101' },
            ]}
        />
    );
}