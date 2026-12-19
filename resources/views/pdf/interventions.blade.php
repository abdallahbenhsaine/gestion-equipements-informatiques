@extends('pdf.layout')

@section('titre', 'Rapport des interventions')

@section('contenu')
    <p>Période : du <strong>{{ $debut->format('d/m/Y') }}</strong> au <strong>{{ $fin->format('d/m/Y') }}</strong></p>

    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Équipement</th>
                <th>Type</th>
                <th>Technicien</th>
                <th>Actions réalisées</th>
                <th>Pièces</th>
                <th>Durée (min)</th>
                <th>Coût (DH)</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($interventions as $i)
                <tr>
                    <td>{{ $i->date_intervention->format('d/m/Y') }}</td>
                    <td>{{ $i->equipement?->code_inventaire ?? '-' }}</td>
                    <td>{{ $i->type === 'preventive' ? 'Préventive' : 'Corrective' }}</td>
                    <td>{{ $i->technicien?->nom_complet ?? '-' }}</td>
                    <td>{{ $i->actions }}</td>
                    <td>{{ $i->pieces_remplacees ?? '-' }}</td>
                    <td>{{ $i->duree ?? '-' }}</td>
                    <td>{{ number_format($i->cout, 2, ',', ' ') }}</td>
                </tr>
            @empty
                <tr><td colspan="8">Aucune intervention sur cette période.</td></tr>
            @endforelse
        </tbody>
    </table>

    <p class="total">
        {{ $interventions->count() }} intervention(s) —
        Durée totale : {{ $interventions->sum('duree') }} min —
        Coût total : {{ number_format($interventions->sum('cout'), 2, ',', ' ') }} DH
    </p>
@endsection