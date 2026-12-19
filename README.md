# Gestion des équipements informatiques

Application web de gestion du parc informatique : équipements, affectations, pannes,
interventions, licences, tableau de bord, notifications et exports PDF / Excel.

Projet réalisé dans le cadre de l'EFM du module **Framework de développement web** — iSMAGi, CI3-DEV, 2026/2027.

## Technologies

- **Back-end** : Laravel 12 (PHP 8.2+), API REST, authentification JWT
- **Front-end** : React 18, React Router 6, Axios, Bootstrap 5, Chart.js
- **Compilation** : Laravel Mix 6 (Webpack) — sans Vite
- **Base de données** : MySQL 8
- **Exports** : DomPDF, Laravel Excel

## Rôles

| Rôle | Accès |
|---|---|
| Administrateur | Accès complet (référentiels, équipements, affectations, utilisateurs, licences, exports, journal) |
| Technicien | Tableau de bord, parc, traitement des pannes assignées, interventions |
| Employé | Ses équipements, déclaration et suivi de ses pannes |

## Installation

Prérequis : PHP 8.2+ (extensions gd, zip, intl, pdo_mysql), Composer, Node.js 18+, MySQL.

```bash
git clone https://github.com/abdallahbenhsaine/gestion-equipements-informatiques.git
cd gestion-equipements-informatiques

composer install
npm install

cp .env.example .env
php artisan key:generate
php artisan jwt:secret
```

Dans `.env`, renseigner la base de données :

```env
DB_CONNECTION=mysql
DB_DATABASE=gestion_equipements
DB_USERNAME=root
DB_PASSWORD=
APP_URL=http://127.0.0.1:8000
```

```bash
php artisan migrate --seed
php artisan storage:link
npm run prod
php artisan serve
```

Ouvrir http://127.0.0.1:8000 — **Compte par défaut** : `admin@gei.ma` / `password`

## Développement

```bash
php artisan serve     # terminal 1
npm run watch         # terminal 2 (recompile React à chaque modification)
```

## Auteur

Abdallah Benhsaine — encadré par M. Zakaria Loulid