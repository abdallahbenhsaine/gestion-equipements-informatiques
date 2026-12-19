/*
 * Carte de statistique (KPI) : une icône + un chiffre + un libellé.
 * Props :
 *   titre   : "Équipements"
 *   valeur  : 42
 *   icone   : "bi-pc-display"
 *   couleur : couleur Bootstrap (primary, success, danger, warning, info...)
 *   detail  : petit texte gris ta7t (optionnel)
 *   lien    : la page li kat7el mlli ncliquiw (optionnel)
 */

import React from 'react';
import { Link } from 'react-router-dom';

export default function CarteStat({ titre, valeur, icone, couleur = 'primary', detail, lien }) {
    const contenu = (
        <div className="card shadow-sm h-100 border-0">
            <div className="card-body d-flex align-items-center">
                {/* bg-opacity-10 : la couleur b 10 % bach ykoun le fond khfif */}
                <div
                    className={`rounded-3 bg-${couleur} bg-opacity-10 text-${couleur} d-flex align-items-center justify-content-center me-3`}
                    style={{ width: 52, height: 52 }}
                >
                    <i className={`bi ${icone} fs-4`} />
                </div>
                <div>
                    <div className="text-muted small">{titre}</div>
                    <div className="fs-4 fw-bold lh-1 my-1">{valeur}</div>
                    {detail && <div className="small text-muted">{detail}</div>}
                </div>
            </div>
        </div>
    );

    // Ila kayn lien → la carte kamla cliquable
    return lien ? (
        <Link to={lien} className="text-decoration-none text-reset d-block h-100">{contenu}</Link>
    ) : (
        contenu
    );
}