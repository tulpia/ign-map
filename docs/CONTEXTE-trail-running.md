# Contexte : pivot trail running

> À lire avant de reprendre le travail sur le pivot trail running (humain ou agent).
> Vision et priorités : [PRE-PLAN-trail-running.md](./PRE-PLAN-trail-running.md). Ce fichier liste les **décisions prises**, **l'état** et les **pièges**.
> Dernière mise à jour : 18/12/2026, après le merge des 4 PR de la V1 puis la réconciliation avec le refacto du back.

## Décisions validées par Alec

- **Technicité** à la place de la difficulté, sur 4 niveaux : 1 roulant, 2 peu technique, 3 technique, 4 très technique. Le niveau 4 est validé.
- **Tranches de distance** : < 20 km, 20-30, 30-45, 50 km (45-60), ultra (> 60 km) et fastpack. Les tranches 20-30 et ultra sont validées. Elles se combinent en **OU**, fastpack compris.
- **Tranches de D+** : < 500, 500-1 500, 1 500-3 000, > 3 000 m.
- **Courses** : **pas de nouvelle entité**. Un flag `is_race` et des dates sur `trails`.
- **Fastpack** : un flag `is_fastpack` et les étapes en **JSON** sur `trails` (`stages`, au moins 2). Validé.
- **Durée** : `time_to_complete` devient optionnel. Sinon on l'estime depuis le km-effort (`km + D+/100`) à **9 min par km-effort**.
- **Git flow** : `feature/*` part de `develop`, PR vers `develop`. `master` ne reçoit que des `release/*` et des `hotfix/*`.

## État (18/12/2026) : V1 mergée dans develop

| PR | Branche | Contenu | Base |
| --- | --- | --- | --- |
| [back #1](https://github.com/tulpia/ign-map-backend/pull/1) | `feature/trail-running-v1-api` | migration, technicité, course, fastpack, filtres serveur, km-effort | develop |
| [front #9](https://github.com/tulpia/ign-map/pull/9) | `feature/trail-running-v1-filters` | filtres Explore, formulaire, cartes | develop |
| [back #2](https://github.com/tulpia/ign-map-backend/pull/2) | `feature/gel-catalogue-gpx` | catalogue de gels (`GET /gels`), `GET /trails/{id}/gpx` | back #1 |
| [front #10](https://github.com/tulpia/ign-map/pull/10) | `feature/gel-calculator` | fiche trail, plan glucides, bouton GPX | front #9 |

Les 4 PR ont été mergées dans `develop` le 18/12/2026, sans release vers `master` pour l'instant.

### Contrat d'API (back #1)

- `GET /api/trails` (routes dans `routes/api.php`, sous le préfixe `/api` depuis la réconciliation avec le refacto) accepte :
  - la bbox `lat_min`, `lat_max`, `lng_min`, `lng_max` ;
  - les filtres `filter[technicity]=1,3`, `filter[distance]=lt20,20_30,30_45,45_60,gt60,fastpack`, `filter[denivele]=lt500,500_1500,1500_3000,gt3000`, `filter[fastpack]=1`, `filter[race]=1`, `filter[race_from]` et `filter[race_to]` (Y-m-d) ;
  - `filter[title]` (recherche partielle) ;
  - le tri `sort` (`-` pour décroissant, `km_effort` possible, `-created_at` par défaut) et `per_page` (1 à 100).
  - Un filtre ou un tri inconnu renvoie une 400 (spatie/laravel-query-builder), une bbox incomplète une 422.
- Ressource : `stats.technicity`, `stats.km_effort`, `stats.denivele_per_km`, `stats.estimated_time` (en minutes), `is_race` et `race` (dates, url, barrières, ravitos), `is_fastpack` et `stages`.
- Les booléens envoyés en multipart valent `"1"` ou `"0"`. Les dates de course partent du front en ISO UTC.
- Le code des filtres est dans `app/Queries/TrailIndexQuery.php` (sur spatie, avec `app/QueryBuilder/Filters/BucketsFilter.php` et `Sorts/KmEffortSort.php`), les règles de validation dans `app/Http/Requests/Trail/Concerns/TrailRunningRules.php`.

## Réconciliation avec le refacto (18/12/2026)

La V1 a été faite depuis le téléphone sur `develop`, pendant que le refacto du back (P0 à P2, Docker, structure Laravel 11, routes sous `/api`) restait sur la branche locale `feature/trail-map`. Les deux sont réunis dans `feature/reconcile-refactor` (back et front) :

- back : la structure du refacto est gardée (Actions, `GpxService`, policies, `AvisResource`, routes des listes), avec la V1 portée dessus. Filtres sur spatie, `gpx` et `gels` dans `routes/api.php`, `images` aplaties en `string[]`, accesseurs `Attribute::get`.
- La migration `2026_12_16_120000_trail_running_v1` ne refait plus la précision GPS ni l'index (latitude, longitude) : les migrations `100000` et `110000` du refacto s'en chargent déjà.
- `filter[difficulty]` et les filtres numériques `<=` du refacto (`distance`, `denivele`, `time_to_complete`) sont remplacés par les tranches.
- front : types `Trail` alignés sur la ressource (`avis?`, `avis_count`), `Avis.description` nullable, `_method` au lieu de `__method` pour la mise à jour.

## Pièges connus

- **La vraie base d'Alec** correspond à `database/schema/mysql-schema.sql`, pas aux anciennes migrations. Dans ce dump, la difficulté vaut `expert/hard/moderate/easy` et `denivele` existe. La migration du back #1 gère les deux cas.
- **Coordonnées tronquées** : l'ancienne colonne était en `decimal(8,2)`, soit environ 1 km de précision. Elle est passée en `decimal(10,7)` (migration du refacto). Lancer `php artisan trails:refresh-stats` pour recalculer le point de départ exact depuis les GPX stockés.
- **Tests back** : sur MySQL (base `ign_map_testing`, Docker Compose), plus sur sqlite. `make test` dans le dépôt back.
- **Après la réconciliation** : lancer `make migrate` sur la vraie base, puis `php artisan schema:dump` (voir le CLAUDE.md du back).
- **Thème** : le label flottant des filtres s'applique à tous les `Select` (`src/theme/index.ts` et `src/mantine.css`). Dans un formulaire, le label disparaît une fois une valeur choisie.
- **Lint** : ESLint (airbnb) n'est pas dans la CI. Une erreur existait déjà dans `TrailForm.tsx` (`values.trace`).
- **Composer** : si `composer install` se rabat sur des clones git sources, il peut réécrire les remotes de `.git/config` du dépôt back. Vérifier `git remote -v` avant de pousser.
- Les tuiles IGN (`data.geopf.fr`) n'ont pas pu être vérifiées depuis l'environnement cloud.

## Reste à faire

- **Formulaire** : saisie des barrières horaires et des ravitos des courses (l'API les gère déjà).
- **Fiche trail** : plan validé le 18/12/2026 dans [PLAN-fiche-trail.md](./PLAN-fiche-trail.md) (carte et profil altimétrique, photos et album, météo, avis, favori via les listes, partage, endpoint GeoJSON, lieu stocké à la création).
- **V2 du pré-plan** :
  - recherche « ma sortie longue » par durée ou km-effort, en boucle uniquement ;
  - points d'eau OSM, eau et sodium dans le calcul ;
  - placement des gels sur le profil altimétrique ;
  - cible g/h dans le profil utilisateur.
- **Plus tard** : refuges et bivouac, zones protégées, saison et neige, revêtement.
