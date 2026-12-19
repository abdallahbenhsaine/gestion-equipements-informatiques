{{-- @extends : had la page kat-hérité men layout.blade.php --}}
@extends('pdf.layout')

@section('titre', 'Inventaire des équipements')

@section('contenu')
    <table>
        <thead>
            <tr>
                <th>Code</th>
                <th>Désignation</th>
                <th>N° série</th>
                <th>Catégorie</th>
                <th>Localisation</th>
                <th>État</th>
                <th>Affecté à</th>
                <th>Date achat</th>
                <th>Prix (DH)</th>
                <th>Fin garantie</th>
            </tr>
        </thead>
        <tbody>
            {{-- @forelse : boucle + message ila la liste khawya --}}
            @forelse ($equipements as $e)
                <tr>
                    <td>{{ $e->code_inventaire }}</td>
                    <td>{{ $e->marque }} {{ $e->modele }}</td>
                    <td>{{ $e->numero_serie ?? '-' }}</td>
                    <td>{{ $e->categorie?->nom ?? '-' }}</td>
                    <td>{{ $e->localisation ? $e->localisation->batiment . ' - ' . $e->localisation->bureau : '-' }}</td>
                    <td>{{ $etats[$e->etat] ?? $e->etat }}</td>
                    <td>{{ $e->affectationActive?->user?->nom_complet ?? $e->affectationActive?->service?->nom ?? '-' }}</td>
                    <td>{{ $e->date_achat?->format('d/m/Y') ?? '-' }}</td>
                    {{-- number_format : 12500 → "12 500,00" --}}
                    <td>{{ $e->prix_achat ? number_format($e->prix_achat, 2, ',', ' ') : '-' }}</td>
                    <td>{{ $e->date_fin_garantie?->format('d/m/Y') ?? '-' }}</td>
                </tr>
            @empty
                <tr><td colspan="10">Aucun équipement.</td></tr>
            @endforelse
        </tbody>
    </table>

    <p class="total">
        Total : {{ $equipements->count() }} équipement(s) —
        Valeur : {{ number_format($equipements->sum('prix_achat'), 2, ',', ' ') }} DH
    </p>
@endsection