/*
 * Les constantes partagées bin les pages (bach ma nkerrouhomch f kol fichier).
 */

// Les états dyal l'équipement : le libellé + la couleur Bootstrap dyal le badge
export const ETATS = {
    disponible: { label: 'Disponible', couleur: 'success' },
    affecte: { label: 'Affecté', couleur: 'primary' },
    en_panne: { label: 'En panne', couleur: 'danger' },
    en_maintenance: { label: 'En maintenance', couleur: 'warning' },
    reforme: { label: 'Réformé', couleur: 'secondary' },
};

export const PRIORITES = {
    basse: { label: 'Basse', couleur: 'secondary' },
    moyenne: { label: 'Moyenne', couleur: 'info' },
    haute: { label: 'Haute', couleur: 'warning' },
    urgente: { label: 'Urgente', couleur: 'danger' },
};

export const STATUTS_PANNE = {
    ouverte: { label: 'Ouverte', couleur: 'danger' },
    en_cours: { label: 'En cours', couleur: 'warning' },
    resolue: { label: 'Résolue', couleur: 'success' },
    cloturee: { label: 'Clôturée', couleur: 'secondary' },
};

/**
 * Formater une date l le format français : "2026-12-18" → "18/12/2026"
 * avecHeure = true → "18/12/2026 16:30"
 */
export function formatDate(valeur, avecHeure = false) {
    if (!valeur) return '-';
    const date = new Date(valeur);
    if (isNaN(date)) return valeur; // ila ma-t9raatch, n-affichiwha kif jat

    return avecHeure
        ? date.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
        : date.toLocaleDateString('fr-FR');
}

/**
 * Formater un montant : 12500 → "12 500,00 DH"
 */
export function formatPrix(valeur) {
    if (valeur === null || valeur === undefined || valeur === '') return '-';
    return Number(valeur).toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + ' DH';
}