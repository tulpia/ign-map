# Contexte : pivot trail running

> À lire avant de reprendre le travail sur le pivot trail running (humain ou agent).
> Vision et priorités : [PRE-PLAN-trail-running.md](./PRE-PLAN-trail-running.md). Ce fichier liste les **décisions prises**, **l'état** et les **pièges**.
> Dernière mise à jour : 18/12/2026.

## Décisions validées par Alec

- **Technicité** à la place de la difficulté, sur 4 niveaux : 1 roulant, 2 peu technique, 3 technique, 4 très technique. Le niveau 4 est validé.
- **Tranches de distance** : < 20 km, 20-30, 30-45, 50 km (45-60), ultra (> 60 km) et fastpack. Les tranches 20-30 et ultra sont validées. Elles se combinent en **OU**, fastpack compris.
- **Tranches de D+** : < 500, 500-1 500, 1 500-3 000, > 3 000 m.
- **Courses** : **pas de nouvelle entité**. Un flag `is_race` et des dates sur `trails`.
- **Fastpack** : un flag `is_fastpack` et les étapes en **JSON** sur `trails` (`stages`, au moins 2). Validé.
- **Durée** : `time_to_complete` devient optionnel. Sinon on l'estime depuis le km-effort (`km + D+/100`) à **9 min par km-effort**.
- **Git flow** : `feature/*` part de `develop`, PR vers `develop`. `master` ne reçoit que des `release/*` et des `hotfix/*`.

## État (18/12/2026)

| PR | Branche | Contenu | Base |
| --- | --- | --- | --- |
| [back #1](https://github.com/tulpia/ign-map-backend/pull/1) | `feature/trail-running-v1-api` | migration, technicité, course, fastpack, filtres serveur, km-effort | develop |
| [front #9](https://github.com/tulpia/ign-map/pull/9) | `feature/trail-running-v1-filters` | filtres Explore, formulaire, cartes | develop |
| [back #2](https://github.com/tulpia/ign-map-backend/pull/2) | `feature/gel-catalogue-gpx` | catalogue de gels (`GET /gels`), `GET /trails/{id}/gpx` | back #1 |
| [front #10](https://github.com/tulpia/ign-map/pull/10) | `feature/gel-calculator` | fiche trail, plan glucides, bouton GPX | front #9 |

**Ordre de merge** : back #1, front #9, back #2, front #10. Les PR #2 et #10 sont empilées sur les deux premières : une fois leur base mergée, repointer leur base sur `develop`.

### Contrat d'API (back #1)

- `GET /trails` (routes dans `routes/web.php`, **sans préfixe `/api`**) accepte :
  - la bbox `lat_min`, `lat_max`, `lng_min`, `lng_max` ;
  - les filtres `filter[technicity]=1,3`, `filter[distance]=lt20,20_30,30_45,45_60,gt60,fastpack`, `filter[denivele]=lt500,500_1500,1500_3000,gt3000`, `filter[fastpack]=1`, `filter[race]=1`, `filter[race_from]` et `filter[race_to]` (Y-m-d) ;
  - le tri `sort` (`-` pour décroissant, `km_effort` possible) et `per_page`.
- Ressource : `stats.technicity`, `stats.km_effort`, `stats.denivele_per_km`, `stats.estimated_time` (en minutes), `is_race` et `race` (dates, url, barrières, ravitos), `is_fastpack` et `stages`.
- Les booléens envoyés en multipart valent `"1"` ou `"0"`. Les dates de course partent du front en ISO UTC.
- Le code des filtres est dans `app/Queries/TrailIndexQuery.php`, les règles de validation dans `app/Http/Requests/Trail/Concerns/TrailRunningRules.php`.

## Pièges connus

- **La vraie base d'Alec** correspond à `database/schema/mysql-schema.sql`, pas aux anciennes migrations. Dans ce dump, la difficulté vaut `expert/hard/moderate/easy` et `denivele` existe. La migration du back #1 gère les deux cas.
- **Coordonnées tronquées** : l'ancienne colonne était en `decimal(8,2)`, soit environ 1 km de précision. Il faut ré-uploader le GPX des trails existants pour retrouver le point de départ exact.
- **La migration n'a été testée que sur sqlite** : lancer `php artisan migrate` sur MySQL en local avant de merger, puis `php artisan schema:dump`.
- **Tests back** : `phpunit.xml` utilise sqlite en mémoire. `php artisan test` donne 27 tests au vert sur la branche du back #2.
- **Thème** : le label flottant des filtres s'applique à tous les `Select` (`src/theme/index.ts` et `src/mantine.css`). Dans un formulaire, le label disparaît une fois une valeur choisie.
- **Lint** : ESLint (airbnb) n'est pas dans la CI. Une erreur existait déjà dans `TrailForm.tsx` (`values.trace`).
- **Composer** : si `composer install` se rabat sur des clones git sources, il peut réécrire les remotes de `.git/config` du dépôt back. Vérifier `git remote -v` avant de pousser.
- Les tuiles IGN (`data.geopf.fr`) n'ont pas pu être vérifiées depuis l'environnement cloud.

## Reste à faire

- **Formulaire** : saisie des barrières horaires et des ravitos des courses (l'API les gère déjà).
- **Fiche trail** : plan de structure en cours dans un fil séparé (croquis d'Alec : carte et profil altimétrique, photos et album, météo sur 7 jours, avis avec répartition et tri, favori, partage). Il faudra un endpoint pour le tracé (GeoJSON avec l'altitude) : aujourd'hui la ressource ne renvoie que le chemin du GPX.
- **V2 du pré-plan** :
  - recherche « ma sortie longue » par durée ou km-effort, en boucle uniquement ;
  - points d'eau OSM, eau et sodium dans le calcul ;
  - placement des gels sur le profil altimétrique ;
  - cible g/h dans le profil utilisateur.
- **Plus tard** : refuges et bivouac, zones protégées, saison et neige, revêtement.
