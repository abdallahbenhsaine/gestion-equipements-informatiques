/*
 * Fenêtre modale contrôlée par React (bla le JS dyal Bootstrap).
 * React howa li kay9errer wach t-affiché wla la (prop "ouvert"),
 * hakka ma-kaykounch conflit bin React w Bootstrap.
 */

import React from 'react';

export default function Modal({ ouvert, titre, onFermer, children, footer, taille = '' }) {
    if (!ouvert) return null; // fermée → ma-n-affichiw walou

    return (
        <>
            {/* d-block : n-affichiw la modale direct (Bootstrap kaykhebbiha par défaut) */}
            <div className="modal d-block" tabIndex="-1" onClick={onFermer}>
                {/* stopPropagation : le clic dakhel la modale ma-ysddhach
                    (ghir le clic 3la le fond l'mdellem li kaysdd) */}
                <div className={`modal-dialog modal-dialog-centered ${taille}`} onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">{titre}</h5>
                            <button type="button" className="btn-close" onClick={onFermer} />
                        </div>
                        <div className="modal-body">{children}</div>
                        {footer && <div className="modal-footer">{footer}</div>}
                    </div>
                </div>
            </div>
            {/* Le fond noir transparent */}
            <div className="modal-backdrop show" />
        </>
    );
}