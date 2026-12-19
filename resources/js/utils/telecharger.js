/*
 * Télécharger un fichier (PDF / Excel) men l'API.
 * Ma-n9drouch ndirou <a href="/api/exports/..."> 7it l'API kat7taj le token JWT f le header,
 * donc kanjibo le fichier b Axios (b le token), w kankhel9o lien temporaire bach le navigateur ytelecharjih.
 */

import api from '../api/axios';

export default async function telecharger(url, params, nomFichier) {
    let reponse;

    try {
        // responseType 'blob' : la réponse fichier binaire (machi JSON)
        reponse = await api.get(url, { params, responseType: 'blob' });
    } catch (err) {
        /*
         * F l'erreur, Laravel kaysifet JSON ({ "message": "..." }),
         * walakin 7it derna responseType 'blob', Axios kay3tih lina k blob.
         * blob.text() : kay7awel le blob l texte → JSON.parse → n9raw le message.
         */
        let message = "Erreur lors de l'export.";
        const blob = err.response?.data;

        if (blob instanceof Blob) {
            try {
                const json = JSON.parse(await blob.text());
                message = json.message || message;
            } catch {
                // Machi JSON (ex : page HTML d'erreur) → nkhelliw le message par défaut
            }
        }

        // Le code HTTP m3a le message (ex : "[500] Class ... not found")
        throw new Error(`[${err.response?.status ?? '?'}] ${message}`);
    }

    // URL.createObjectURL : lien temporaire l le fichier f la mémoire dyal le navigateur
    const lien = URL.createObjectURL(reponse.data);

    // Nkhel9o <a download> mkhebbi, ncliquiw 3lih b le code, w nms7ouh
    const a = document.createElement('a');
    a.href = lien;
    a.download = nomFichier;
    document.body.appendChild(a);
    a.click();
    a.remove();

    // Nlibériw la mémoire
    URL.revokeObjectURL(lien);
}