<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gestion des équipements informatiques</title>
</head>
<body>
    {{-- React kaydkhel l had la div w kay-affichi l'application kamla dakhelha --}}
    <div id="root"></div>

    {{-- mix() : kayjib le lien dyal le fichier compilé (public/js/index.js) m3a la version contre le cache --}}
    <script src="{{ mix('js/index.js') }}"></script>
</body>
</html>