/*
 * Pagination réutilisable.
 * meta : l'objet "meta" li kayrje3 Laravel (current_page, last_page, total, from, to)
 * onChange(page) : kat-exécuta mlli l'utilisateur kaykhtar page
 */

import React from 'react';

export default function Pagination({ meta, onChange }) {
    // Ma-n-affichiwch walou ila kayna ghir page wa7da
    if (!meta || meta.last_page <= 1) {
        return meta?.total ? <small className="text-muted">{meta.total} élément(s)</small> : null;
    }

    const { current_page: page, last_page: derniere } = meta;

    // Les numéros dyal les pages : Array.from kaykhle9 [1, 2, ..., derniere]
    const pages = Array.from({ length: derniere }, (_, i) => i + 1);

    return (
        <div className="d-flex justify-content-between align-items-center">
            <small className="text-muted">
                {meta.from}–{meta.to} sur {meta.total}
            </small>

            <ul className="pagination pagination-sm mb-0">
                {/* Bouton "précédent" : désactivé f la page 1 */}
                <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => onChange(page - 1)}>&laquo;</button>
                </li>

                {pages.map((p) => (
                    <li key={p} className={`page-item ${p === page ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => onChange(p)}>{p}</button>
                    </li>
                ))}

                {/* Bouton "suivant" : désactivé f l'akhir page */}
                <li className={`page-item ${page === derniere ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => onChange(page + 1)}>&raquo;</button>
                </li>
            </ul>
        </div>
    );
}