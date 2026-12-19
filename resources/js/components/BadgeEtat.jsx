/*
 * Badge coloré l l'état dyal l'équipement (Disponible = vert, En panne = rouge...)
 */

import React from 'react';
import { ETATS } from '../utils/constantes';

export default function BadgeEtat({ etat }) {
    // ?? : ila l'état ma-kaynch f la liste, n-affichiwh b le gris
    const info = ETATS[etat] ?? { label: etat, couleur: 'secondary' };

    return <span className={`badge bg-${info.couleur}`}>{info.label}</span>;
}