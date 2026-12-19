/*
 * Formulaire ajout / modification d'un équipement.
 *   /equipements/nouveau       → ajout (pas d'id)
 *   /equipements/5/modifier    → modification (id = 5)
 */

import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';

// Les champs dyal le formulaire (valeurs initiales khawyin)
const FORM_VIDE = {
    code_inventaire: '',
    numero_serie: '',
    marque: '',
    modele: '',
    caracteristiques: '',
    date_achat: '',
    prix_achat: '',
    date_fin_garantie: '',
    categorie_id: '',
    fournisseur_id: '',
    localisation_id: '',
};

export default function EquipementForm() {
    // useParams : kay9ra les paramètres men l'URL → { id: '5' } f la modification, {} f l'ajout
    const { id } = useParams();
    const modification = Boolean(id); // true ila kayn id
    const navigate = useNavigate();

    const [form, setForm] = useState(FORM_VIDE);
    const [photo, setPhoto] = useState(null);          // le fichier li khtar l'utilisateur
    const [apercu, setApercu] = useState(null);        // l'URL dyal l'aperçu dyal la photo
    const [erreurs, setErreurs] = useState({});        // erreurs 422 dyal Laravel (par champ)
    const [erreurGenerale, setErreurGenerale] = useState('');
    const [enregistrement, setEnregistrement] = useState(false);
    const [chargement, setChargement] = useState(modification); // spinner ghir f la modification

    // Les listes dyal les <select>
    const [categories, setCategories] = useState([]);
    const [fournisseurs, setFournisseurs] = useState([]);
    const [localisations, setLocalisations] = useState([]);

    useEffect(() => {
        // Promise.all : les 3 requêtes f nefs l'wa9t (asra3 men wa7da b wa7da)
        Promise.all([
            api.get('/categories', { params: { all: 1 } }),
            api.get('/fournisseurs', { params: { all: 1 } }),
            api.get('/localisations', { params: { all: 1 } }),
        ])
            .then(([c, f, l]) => {
                setCategories(c.data.data);
                setFournisseurs(f.data.data);
                setLocalisations(l.data.data);
            })
            .catch(() => setErreurGenerale('Erreur lors du chargement des listes.'));

        // Modification : kanjibo l'équipement w n3emmro le formulaire
        if (modification) {
            api.get(`/equipements/${id}`)
                .then(({ data }) => {
                    const e = data.data;
                    // Pour chaque champ dyal FORM_VIDE : la valeur dyal l'équipement (null → '')
                    // '' 7it les <input> contrôlés ma-kay9blouch null
                    setForm(Object.fromEntries(Object.keys(FORM_VIDE).map((k) => [k, e[k] ?? ''])));
                    setApercu(e.photo_url);
                })
                .catch(() => setErreurGenerale('Équipement introuvable.'))
                .finally(() => setChargement(false));
        }
    }, [id, modification]);

    // Kol tbdil f chi champ : nbeddlo ghir had le champ f l'objet form
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handlePhoto = (e) => {
        const fichier = e.target.files[0];
        setPhoto(fichier ?? null);
        // createObjectURL : aperçu direct f le navigateur (9bel l'envoi l l'API)
        if (fichier) setApercu(URL.createObjectURL(fichier));
    };

    const enregistrer = async (e) => {
        e.preventDefault(); // kaymna3 le rechargement dyal la page
        setEnregistrement(true);
        setErreurs({});
        setErreurGenerale('');

        /*
         * FormData : le format "multipart/form-data" (b7al form-data f Postman),
         * obligatoire bach nsifto fichier (la photo) m3a les champs.
         */
        const donnees = new FormData();
        Object.entries(form).forEach(([cle, valeur]) => {
            // Ma-nsifto-ch les champs khawyin (Laravel kay3tabarhom null)
            if (valeur !== '' && valeur !== null) donnees.append(cle, valeur);
        });
        if (photo) donnees.append('photo', photo);

        // Modification : PHP ma-kay9rach les fichiers f PUT → POST + _method=PUT
        if (modification) donnees.append('_method', 'PUT');

        try {
            const url = modification ? `/equipements/${id}` : '/equipements';
            const { data } = await api.post(url, donnees);

            // Mn b3d l'enregistrement → la fiche dyal l'équipement m3a le message
            navigate(`/equipements/${data.data.id}`, { state: { message: data.message } });
        } catch (err) {
            if (err.response?.status === 422) {
                setErreurs(err.response.data.errors ?? {});
                setErreurGenerale('Veuillez corriger les erreurs du formulaire.');
            } else {
                setErreurGenerale(err.response?.data?.message ?? "Erreur lors de l'enregistrement.");
            }
        } finally {
            setEnregistrement(false);
        }
    };

    /*
     * champ() : fonction (machi composant) li katrje3 un champ texte m3a label + erreur.
     * ⚠️ Kan3eytolha b {champ({...})} machi <Champ />.
     * Ila derناha composant dakhel EquipementForm, React ghadi y3awed ykhel9o f kol 7arf
     * w l'input ghadi yfqed le focus (ma-t9derch tkteb kter men 7arf wa7ed).
     */
    const champ = ({ nom, label, type = 'text', requis = false, col = 'col-md-6', ...props }) => (
        <div className={col} key={nom}>
            <label className="form-label">
                {label}{requis && <span className="text-danger"> *</span>}
            </label>
            <input
                type={type}
                name={nom}
                // is-invalid : Bootstrap kay7mmer le champ ila kayn erreur
                className={`form-control ${erreurs[nom] ? 'is-invalid' : ''}`}
                value={form[nom]}
                onChange={handleChange}
                {...props}
            />
            <div className="invalid-feedback">{erreurs[nom]?.[0]}</div>
        </div>
    );

    /*
     * select() : nefs l'7aja l les listes déroulantes.
     * options : le tableau (catégories...) ; affichage(o) : chno n-affichiw f kol option
     */
    const select = ({ nom, label, options, requis = false, affichage }) => (
        <div className="col-md-4" key={nom}>
            <label className="form-label">
                {label}{requis && <span className="text-danger"> *</span>}
            </label>
            <select
                name={nom}
                className={`form-select ${erreurs[nom] ? 'is-invalid' : ''}`}
                value={form[nom]}
                onChange={handleChange}
            >
                <option value="">— Choisir —</option>
                {options.map((o) => (
                    <option key={o.id} value={o.id}>{affichage(o)}</option>
                ))}
            </select>
            <div className="invalid-feedback">{erreurs[nom]?.[0]}</div>
        </div>
    );

    if (chargement) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" />
            </div>
        );
    }

    return (
        <div>
            {/* ===================== EN-TÊTE ===================== */}
            <div className="d-flex align-items-center mb-3">
                <Link to="/equipements" className="btn btn-link text-decoration-none ps-0">
                    <i className="bi bi-arrow-left" /> Retour
                </Link>
                <h4 className="mb-0 ms-2">
                    {modification ? "Modifier l'équipement" : 'Nouvel équipement'}
                </h4>
            </div>

            {erreurGenerale && <div className="alert alert-danger py-2">{erreurGenerale}</div>}

            <form onSubmit={enregistrer} noValidate>
                <div className="row g-3">
                    {/* ===================== COLONNE GAUCHE : les infos ===================== */}
                    <div className="col-lg-8">
                        {/* --- Identification --- */}
                        <div className="card shadow-sm mb-3">
                            <div className="card-header bg-white fw-semibold">Identification</div>
                            <div className="card-body row g-3">
                                {/* F l'ajout, le code inventaire kaytkhle9 bo7do (INV-2026-0001) */}
                                {modification && champ({ nom: 'code_inventaire', label: 'Code inventaire' })}
                                {champ({ nom: 'numero_serie', label: 'Numéro de série' })}
                                {champ({ nom: 'marque', label: 'Marque', requis: true, placeholder: 'Ex : Dell' })}
                                {champ({ nom: 'modele', label: 'Modèle', requis: true, placeholder: 'Ex : Latitude 5440' })}

                                <div className="col-12">
                                    <label className="form-label">Caractéristiques</label>
                                    <textarea
                                        name="caracteristiques"
                                        rows={3}
                                        className={`form-control ${erreurs.caracteristiques ? 'is-invalid' : ''}`}
                                        placeholder="CPU, RAM, disque..."
                                        value={form.caracteristiques}
                                        onChange={handleChange}
                                    />
                                    <div className="invalid-feedback">{erreurs.caracteristiques?.[0]}</div>
                                </div>
                            </div>
                        </div>

                        {/* --- Classement --- */}
                        <div className="card shadow-sm mb-3">
                            <div className="card-header bg-white fw-semibold">Classement</div>
                            <div className="card-body row g-3">
                                {select({ nom: 'categorie_id', label: 'Catégorie', requis: true, options: categories, affichage: (c) => c.nom })}
                                {select({ nom: 'localisation_id', label: 'Localisation', options: localisations, affichage: (l) => l.libelle })}
                                {select({ nom: 'fournisseur_id', label: 'Fournisseur', options: fournisseurs, affichage: (f) => f.raison_sociale })}
                            </div>
                        </div>

                        {/* --- Achat et garantie --- */}
                        <div className="card shadow-sm">
                            <div className="card-header bg-white fw-semibold">Achat et garantie</div>
                            <div className="card-body row g-3">
                                {champ({ nom: 'date_achat', label: "Date d'achat", type: 'date', col: 'col-md-4' })}
                                {champ({ nom: 'prix_achat', label: "Prix d'achat (DH)", type: 'number', min: '0', step: '0.01', col: 'col-md-4' })}
                                {champ({ nom: 'date_fin_garantie', label: 'Fin de garantie', type: 'date', col: 'col-md-4' })}
                            </div>
                        </div>
                    </div>

                    {/* ===================== COLONNE DROITE : la photo ===================== */}
                    <div className="col-lg-4">
                        <div className="card shadow-sm">
                            <div className="card-header bg-white fw-semibold">Photo</div>
                            <div className="card-body text-center">
                                {apercu ? (
                                    <img
                                        src={apercu}
                                        alt="Aperçu"
                                        className="img-fluid rounded mb-3"
                                        style={{ maxHeight: 220 }}
                                    />
                                ) : (
                                    <div
                                        className="bg-light rounded d-flex align-items-center justify-content-center mb-3"
                                        style={{ height: 180 }}
                                    >
                                        <i className="bi bi-image fs-1 text-muted" />
                                    </div>
                                )}

                                {/* accept : le sélecteur dyal les fichiers kay-affichi ghir les images */}
                                <input
                                    type="file"
                                    accept="image/png, image/jpeg, image/webp"
                                    className={`form-control ${erreurs.photo ? 'is-invalid' : ''}`}
                                    onChange={handlePhoto}
                                />
                                <div className="invalid-feedback">{erreurs.photo?.[0]}</div>
                                <small className="text-muted d-block mt-1">JPG, PNG ou WEBP — 2 Mo max</small>
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary w-100 mt-3" disabled={enregistrement}>
                            {enregistrement && <span className="spinner-border spinner-border-sm me-2" />}
                            <i className="bi bi-check-lg me-1" />Enregistrer
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}