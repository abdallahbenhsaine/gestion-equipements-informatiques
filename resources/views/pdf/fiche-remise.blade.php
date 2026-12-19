@extends('pdf.layout')

@section('titre', 'Fiche de remise de matériel')

@section('contenu')
    @php($e = $affectation->equipement)

    <p><strong>N° de fiche :</strong> AFF-{{ str_pad($affectation->id, 5, '0', STR_PAD_LEFT) }}</p>
    <p><strong>Date de remise :</strong> {{ $affectation->date_affectation->format('d/m/Y') }}</p>

    <h3>Bénéficiaire</h3>
    <table>
        <tr><th style="width:30%">Nom et prénom</th><td>{{ $affectation->user?->nom_complet ?? '-' }}</td></tr>
        <tr><th>Email</th><td>{{ $affectation->user?->email ?? '-' }}</td></tr>
        <tr><th>Service</th><td>{{ $affectation->service?->nom ?? $affectation->user?->service?->nom ?? '-' }}</td></tr>
    </table>

    <h3>Matériel remis</h3>
    <table>
        <tr><th style="width:30%">Code inventaire</th><td>{{ $e->code_inventaire }}</td></tr>
        <tr><th>Désignation</th><td>{{ $e->marque }} {{ $e->modele }}</td></tr>
        <tr><th>Catégorie</th><td>{{ $e->categorie?->nom ?? '-' }}</td></tr>
        <tr><th>N° de série</th><td>{{ $e->numero_serie ?? '-' }}</td></tr>
        <tr><th>Caractéristiques</th><td>{{ $e->caracteristiques ?? '-' }}</td></tr>
        <tr><th>Observation</th><td>{{ $affectation->observation ?? '-' }}</td></tr>
    </table>

    <p style="margin-top:14px">
        Le bénéficiaire reconnaît avoir reçu le matériel ci-dessus en bon état de fonctionnement
        et s'engage à en prendre soin et à le restituer sur demande.
    </p>

    {{-- 2 cases dyal la signature --}}
    <table style="margin-top:30px">
        <tr>
            <td style="width:50%; border:1px solid #999; height:70px; vertical-align:top">
                <strong>Signature du bénéficiaire</strong>
            </td>
            <td style="width:50%; border:1px solid #999; height:70px; vertical-align:top">
                <strong>Signature du service informatique</strong>
            </td>
        </tr>
    </table>
@endsection