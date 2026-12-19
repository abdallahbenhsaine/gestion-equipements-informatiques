<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>@yield('titre')</title>
    <style>
        /* DejaVu Sans : la police dyal DomPDF li kat-supporti les accents (é, à, ç...) */
        body { font-family: "DejaVu Sans", sans-serif; font-size: 10px; color: #222; }
        h1 { font-size: 16px; color: #1F4E79; margin: 0 0 4px; }
        .entete { border-bottom: 2px solid #1F4E79; padding-bottom: 6px; margin-bottom: 12px; }
        .sous-titre { color: #666; font-size: 9px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th { background: #1F4E79; color: #fff; padding: 5px; text-align: left; font-size: 9px; }
        td { padding: 4px 5px; border-bottom: 1px solid #ddd; font-size: 9px; }
        tr:nth-child(even) td { background: #f4f7fb; }   /* lignes alternées */
        .total { margin-top: 10px; font-weight: bold; }
        .pied { position: fixed; bottom: 0; width: 100%; text-align: center; font-size: 8px; color: #999; }
    </style>
</head>
<body>
    <div class="entete">
        <h1>@yield('titre')</h1>
        <div class="sous-titre">Gestion des équipements informatiques — édité le {{ now()->format('d/m/Y à H:i') }}</div>
    </div>

    {{-- @yield('contenu') : kol page katzid le contenu dyalha hna --}}
    @yield('contenu')

    <div class="pied">Document généré automatiquement</div>
</body>
</html>