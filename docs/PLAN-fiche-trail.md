# Plan : fiche d'un trail

> Plan validé par Alec le 18/12/2026, à partir de son croquis de la page, puis revu avec lui le même jour après la réconciliation avec le refacto du back (points déjà faits retirés, décisions ajoutées), et enfin complété par les décisions de [ANALYSE-fiche-trail.md](./ANALYSE-fiche-trail.md) (concurrence, besoins du traileur, UX ; PR 8 à 12). À lire avant de travailler sur la page `/trails/$postId`.
> Contexte général du pivot trail running : [CONTEXTE-trail-running.md](./CONTEXTE-trail-running.md).
> Point de départ : la fiche actuelle, `src/components/Trails/TrailDetail/index.tsx` (mergée avec la PR #10). Elle affiche déjà les stats, les badges, le bloc course, les étapes fastpack, le plan glucides (`GelCalculator`) et le bouton GPX.

## 1. Structure de la page

> Structure revue le 18/12/2026 après l'analyse [ANALYSE-fiche-trail.md](./ANALYSE-fiche-trail.md) (concurrence, besoins du traileur, UX) : elle suit l'ordre des questions d'un traileur qui prépare sa sortie. Décisions d'Alec dans l'analyse, §6.

Une seule colonne, de haut en bas, sous le **header** de l'app (existant, rien à changer) :

1. **Titre** du trail, avec sur la ligne du dessous : note moyenne (nombre d'avis) · lieu (commune, département) · badges (**boucle / aller simple**, technicité, course, fastpack).
   À droite du titre : boutons **Favori**, **Partage** et **GPX** (le bouton GPX existant remonte ici). Sur mobile, ces actions sont dans une **barre collante** en bas de l'écran (`Affix`).
2. **Carte** pleine largeur du contenu :
   - le tracé, un marqueur de départ et un d'arrivée, des flèches de sens de parcours, des **repères km** ;
   - les **points du tracé** (eau, ravitos, passages délicats, échappatoires… voir §3 Waypoints) et, pour une course, ravitos et barrières ; pour un fastpack, les fins d'étape et un **sélecteur d'étape** ;
   - en haut à droite, le bouton **couche de carte** (`LayerSwitcher` existant) et un bouton **légende** ;
   - en bas de la carte, en surimpression, le **profil altimétrique coloré par pente**. Un point rouge se déplace en même temps sur le profil et sur la carte quand on survole l'un ou l'autre ;
   - `cooperativeGestures` activé : sur mobile, la carte ne capture pas le défilement de la page (deux doigts pour la déplacer).
3. **Bande de stats** :
   - au premier plan : distance (ex. 23 km), D+ (ex. 2 130 m), **D-**, technicité en 4 pastilles ;
   - en second plan, plus petit : km-effort, **altitude max** et temps estimé **à mon allure** (ou temps saisi).
4. **Bandeau conditions** : météo d'aujourd'hui et de demain, lever et coucher du soleil, isotherme 0 °C, **derniers retours terrain** (date et tags des avis des 30 derniers jours).
5. **Bloc course** (si `is_race`) avec **mes marges** (barrières horaires comparées à mon temps estimé), ou **étapes fastpack** (si `is_fastpack`) avec les **stats par étape** et le GPX par étape.
6. **Préparer ma sortie** : un seul bloc qui remplace les calculateurs isolés. Entrées : **allure** (min par km-effort, voir §3 Allure) et **heure de départ**. Sorties : heure d'arrivée, **frontale ou non** (coucher du soleil), plan glucides (`GelCalculator` branché sur la même durée), **eau et sodium**, **montées principales**, exports (GPX avec points, impression).
7. **Description**, **points de passage numérotés** (les waypoints, avec km et altitude) et lien **« Aller au départ »**.
8. **Photos** : une grande à gauche et deux petites à droite. S'il y a plus de 3 photos, un bouton « Voir l'album » qui ouvre une **modale avec carrousel**.
9. **Météo sur 7 jours** à la commune de départ, avec **aujourd'hui mis en avant**.
10. **Avis et retours terrain** :
    - à gauche, un résumé : note moyenne, nombre d'avis, répartition du nombre d'avis par note (barres 5 → 1) ; sous ce résumé, un bouton **« Laisser un avis »** qui ouvre le formulaire dans une **modale** ;
    - à droite, la liste des avis (avec date de sortie et tags de conditions), avec un **bouton de tri** au-dessus.

Sur mobile, une **navigation de sections** (ancres : Carte, Conditions, Préparer, Avis) s'affiche sous le titre.

## 2. Composants

Tout sous `src/components/Trails/TrailDetail/`, un dossier par bloc. `TrailDetail/index.tsx` ne fait plus que l'assemblage.

| Composant | Rôle | S'appuie sur |
| --- | --- | --- |
| `TrailTitle` | titre, note moyenne, nombre d'avis, lieu, zone d'actions | `Rating` Mantine en lecture seule |
| `FavoriteButton` | ajout ou retrait du trail dans les listes de l'utilisateur (voir §3) | `Popover` + cases à cocher, API listes |
| `ShareButton` | partage du lien | `navigator.share`, sinon `useClipboard` + notification |
| `GpxButton` | téléchargement `GET /trails/{id}/gpx` | code existant de `TrailDetail` |
| `TrailMap` | carte MapLibre, tracé, départ/arrivée, sens de parcours, légende, état de survol partagé | `src/components/Map` (`layers.ts`, `LayerSwitcher`, relief 3D) |
| `MapLegend` | départ/arrivée, sens de parcours, types de points, ravitos et barrières (si course), couleurs des pentes du profil | |
| `ElevationProfile` | profil altimétrique en surimpression, coloré par pente, repères km, survol synchronisé | `@mantine/charts` (`AreaChart`), à installer |
| `TrailStatsBar` | stats principales et secondaires (D-, altitude max, temps à mon allure) | `formatKm`, `formatDuration` (`src/utils/trail.ts`), `usePace` |
| `TechnicityDots` | 4 pastilles, n remplies, libellé au survol | `TrailTechnicity`, `TRAIL_TECHNICITY_DESCRIPTIONS` |
| `ConditionsBanner` | météo du jour et du lendemain, soleil, isotherme 0 °C, tags des derniers retours terrain | même query Open-Meteo que `TrailWeather`, `avis` de la ressource |
| `TrailRace` + `RaceMargins` | bloc course existant ; tableau des barrières avec l'heure de passage estimée et la marge | `race.cutoffs`, `usePace` |
| `TrailStages` | étapes fastpack : stats par étape (distance, D+, D-, temps), GPX par étape, sélection de l'étape affichée sur la carte | GeoJSON (`distances`), `end_km` des étapes |
| `PrepareOutingCard` | allure + heure de départ → arrivée, frontale, glucides, eau, sodium, montées principales | `usePace`, `GelCalculator` (sans son champ durée), `sunset` Open-Meteo |
| `TrailWaypoints` | points de passage numérotés (km, altitude, type, nom) | `waypoints` de la ressource, altitudes du GeoJSON |
| `GoToStartLink` | lien vers le départ : `geo:lat,lng` sur mobile, sinon une carte externe avec les coordonnées | `stats.latitude`, `stats.longitude` |
| `TrailDescription` | texte, retours à la ligne conservés | |
| `TrailPhotos` + `PhotoAlbum` | mosaïque 1 + 2, modale plein écran avec carrousel | `Modal` + `@mantine/carousel`, à installer |
| `TrailWeather` | prévisions 7 jours, aujourd'hui en avant | Open-Meteo (voir §3) |
| `TrailReviews` | `ReviewsSummary`, `ReviewsSort`, `ReviewCard`, `ReviewFormModal` | données `avis` de la ressource, `POST /trails/{id}/avis` |

Détails :

- **Survol synchronisé** : l'index du point survolé vit dans `TrailMap` (simple `useState`) et descend vers la couche « point survolé » de la carte et vers `ElevationProfile`. Pas de store global. Survol sur la carte : trouver le point du tracé le plus proche du curseur (dans une tolérance en pixels).
- **Tri des avis** : plus récents (par défaut), meilleures notes, moins bonnes notes. Utiliser un `SegmentedControl` ou un `Menu` plutôt qu'un `Select` : le thème cache le label flottant des `Select` une fois remplis (voir CONTEXTE, pièges).
- **Survol depuis la carte** : `AreaChart` (Recharts) remonte facilement le point survolé, mais ne se pilote pas bien de l'extérieur. Quand le survol vient de la carte, dessiner le point sur le profil avec un `ReferenceDot` / `ReferenceLine` tiré de l'état partagé, au lieu de forcer le tooltip.
- **Calculs du tracé côté front** (depuis le GeoJSON, dans `src/utils/trail.ts` ou un `src/utils/geojson.ts`, testables sans rendu) : pente par segment (classes de couleur), repères km, **montées principales** (montée continue de plus de 100 m de D+, avec longueur et pente moyenne), stats par étape (coupe aux `end_km`).
- **Préparer ma sortie** : durée = km-effort × allure (ou temps saisi). Arrivée = départ + durée ; frontale si l'arrivée dépasse le coucher du soleil du jour choisi (Open-Meteo). Eau et sodium : ~500 ml/h et ~500 mg/h par défaut, ajustables (valeurs affichées comme repères, pas comme conseil médical). Le `GelCalculator` perd son champ durée et reçoit la durée du bloc.
- **Formulaire d'avis** : note (`Rating`, 1 à 5), texte (255 caractères max, limite du back), **date de sortie** (`TextInput type="date"`, comme les dates de course du `TrailForm`, pas dans le futur, facultative) et **tags de conditions** (`Chip.Group` multiple, voir §3 Avis). Réservé aux utilisateurs connectés : sinon le bouton renvoie vers la connexion. Après envoi, invalider la query du trail.
- **Son propre avis** (décidé par Alec) : le back n'accepte qu'un avis par utilisateur et par trail (422 sur `trail`). Si l'utilisateur connecté a déjà un avis, le bouton devient « Modifier mon avis » : même modale, préremplie, envoyée en `PUT /trails/{trail}/avis/{avis}`, avec une action de suppression (`DELETE`).
- **Partage** : on partage l'URL courante. Pas de correctif GitHub Pages pour l'instant (décidé par Alec) : l'auth Sanctum en cookie exige que le front et l'API partagent le même domaine, donc un front sur `github.io` ne peut pas fonctionner avec l'API. Le déploiement (domaine commun ou sous-domaine pour l'API) sera traité à part.
- Paquets à ajouter : `@mantine/charts` (+ `recharts`), `@mantine/carousel` (+ `embla-carousel-react`), `@mantine/notifications`. Garder la même version que `@mantine/core` (8.x) et importer leurs CSS dans `src/main.tsx`.

## 3. Données et backend

### Tracé (nouveau)

La ressource ne renvoie que le chemin du fichier `trace`.

- Ajouter `GET /trails/{trail}/geojson` : une `Feature` `LineString` dont les coordonnées sont `[lng, lat, altitude]`, avec en `properties` un tableau `distances` (distance cumulée en km par point).
- Le calculer avec phpGPX dans une méthode `geojson()` de `App\Services\GpxService`, sur la même première trace (ou route) que `parse()`, pour rester cohérent avec les stats. Garder un point tous les ~10 m, 2 000 points au plus, et mettre le résultat en cache (clé : id + `updated_at` du trail).
- Front : `trailGeojsonQuery(id)` dans `src/api/trails/trails.api.ts`.
- Nouvelles stats calculées par `GpxService::parse()` (phpGPX donne la perte cumulée et les altitudes) et stockées sur `trails` : `is_loop` (départ et arrivée à moins de ~200 m), `denivele_negatif`, `altitude_min`, `altitude_max`. `trails:refresh-stats` remplit les trails existants. Ressource : dans `stats`, plus un badge « Boucle / Aller simple » côté front. Le filtre `filter[loop]=1` est utile pour « ma sortie longue » (V2), pas nécessaire ici.

### Allure (nouveau, décidé par Alec)

L'allure est stockée **sur le profil utilisateur dès maintenant**.

- Migration : `users.pace_min_per_km_effort` (decimal(4,1), nullable). Validation `nullable|numeric|between:5,20` dans `PUT /user/update` (`RegisteredUserController::update`, qui valide aujourd'hui en ligne : en profiter pour passer à un Form Request `UserUpdateRequest`, comme le veut le CLAUDE.md du back). `GET /user` la renvoie.
- Front : un hook `usePace()` renvoie `user?.pace_min_per_km_effort ?? 9` (`DEFAULT_PACE_MIN_PER_KM_EFFORT`, aligné sur le back) et un setter. Connecté : le setter enregistre via `PUT /user/update`. Non connecté : l'allure se change sur la page pour la visite (état local), avec un lien « Connectez-vous pour l'enregistrer ».
- Raccourcis d'allure : 7 (rapide), 9 (moyen), 12 (rando-course) min par km-effort, plus une saisie libre.
- `TrailResource.estimated_time` reste calculé à 9 côté back (tri, cartes de la liste) ; le temps « à mon allure » est calculé côté front.

### Points du tracé, `waypoints` (nouveau, décidé par Alec)

Saisis par l'auteur, en attendant les points d'eau OSM automatiques (plus tard).

- Migration : `trails.waypoints` (JSON, nullable), `[{ km, name, type }]`, `type` ∈ `eau | ravito | refuge | echappatoire | passage_delicat | point_de_vue | parking`. Enum PHP `App\Enums\Trail\WaypointType` ↔ TS `WaypointType` dans `trails.enums.ts`.
- Validation dans `TrailRunningRules` : `waypoints` tableau facultatif, `km` entre 0 et la distance du tracé, `name` ≤ 100, `type` dans l'enum. Envoi multipart comme `stages[]` (`waypoints[0][km]`…).
- Formulaire : un bloc répétable comme les étapes fastpack.
- Position sur la carte : le point du GeoJSON au km donné (calcul front, recherche dans `distances`).
- GPX : `GET /trails/{id}/gpx` ajoute un `<wpt>` par point (lat/lng interpolés au km, `name`, `type`). Les ravitos de course restent dans `race_aid_stations`.

### Fastpack par étape

- Stats par étape calculées côté front depuis le GeoJSON, coupé aux `end_km`.
- `GET /trails/{id}/gpx?stage=n` (1-indexé) renvoie le tracé de l'étape n seulement (coupe aux `end_km` dans `GpxService`), nommé `<slug>-etape-<n>.gpx`. 404 si le trail n'est pas un fastpack ou si `n` est hors limites.

### Lieu (nouveau, décidé par Alec)

Le géocodage inverse se fait **à la création du trail** et le résultat est **stocké sur le trail**.

- Migration : colonnes `city` (string, nullable) et `department` (string, nullable) sur `trails`.
- À la création (et quand le GPX change à la mise à jour), appeler le géocodage inverse IGN `https://data.geopf.fr/geocodage/reverse` avec le point de départ (`index=address` ou `poi`, `limit=1`) pour récupérer la commune et le département. Un échec ne doit pas bloquer la création : on laisse les champs vides et on log.
- L'appel HTTP se fait **hors de la transaction** de `StoreTrailAction` / `UpdateTrailAction` (dans un `GeocodingService`), avec un timeout court (~3 s). La queue est en `sync`, un job n'apporterait rien. Tests avec `Http::fake()`.
- Une commande artisan `trails:geocode` pour remplir les trails existants.
- Ressource : `location: { city, department }`.

### Avis

- Déjà fait (réconciliation) : `avis` (avec l'auteur, sur la fiche), `avis_count`, `avis_note` arrondie à 1 décimale, type front `Trail.avis?: Avis[]`.
- À faire : `avis_distribution` (`{ "5": n, "4": n, "3": n, "2": n, "1": n }`), calculée depuis les avis déjà chargés sur la fiche (`whenLoaded`), sans requête de plus.
- Le tri se fait côté front en V1.
- Le back accepte une note de 0 à 5 (`between:0,5` dans `AvisStoreRequest` et `AvisUpdateRequest`) : passer à `between:1,5` pour coller au `Rating` du front.
- **Retours terrain** (décidé par Alec) : colonnes `done_at` (date, nullable, `before_or_equal:today`) et `conditions` (JSON, nullable, tableau de tags) sur `avis`. Tags : `sec`, `boue`, `neige`, `glace`, `vegetation`, `balisage_abime`, `arbres_tombes`. Enum PHP `App\Enums\Avis\TrailCondition` ↔ TS `TrailCondition` dans `src/api/avis/`, libellés français côté front. `AvisResource` les renvoie.
- Bandeau conditions : il prend les avis dont la date de sortie (sinon la date de création) date de moins de 30 jours, affiche la date du plus récent et ses tags. Sans avis récent : « Pas de retour récent ».

### Photos

- Déjà fait (réconciliation) : la ressource renvoie `images` en `string[]`.

### Favori = listes de l'utilisateur (décidé par Alec)

Pas de nouvelle table : les listes (`lists` + `trail_lists`) sont déjà propres à chaque utilisateur. Le bouton Favori ouvre un popover avec les listes de l'utilisateur à cocher, et un champ pour créer une liste. L'icône est pleine si le trail est dans au moins une liste.

Back : déjà fait par le refacto (réconciliation), testé :

- clés du pivot de `Trail::lists()` corrigées ;
- `POST /lists/{trailList}/trails/{trail}` (ajout, idempotent) et `DELETE /lists/{trailList}/trails/{trail}` (retrait), avec la policy `TrailList` ;
- binding de `destroy` corrigé (`->parameters(['lists' => 'trailList'])`) ;
- `PUT /lists/{trailList}` : `name`, et `trails` optionnel qui **remplace** les trails de la liste.

Front :

- Pour savoir dans quelles listes est le trail : le front charge `GET /lists` (déjà existant, renvoie les trails de chaque liste) et en déduit l'état. `GET /trails/{id}` reste public, pas besoin d'y ajouter `is_favorite`.
- Front : il n'existe pas encore de code API pour les listes. Créer `src/api/lists/` (`lists.d.ts`, `lists.service.ts`, `lists.api.ts`) sur le modèle de `src/api/trails/`.
- Non connecté : le bouton renvoie vers la connexion.

### Météo

- Open-Meteo, appel direct depuis le front (pas de clé) : `https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&hourly=freezing_level_height&timezone=Europe/Paris&forecast_days=7`.
- Un seul appel nourrit le bandeau conditions, le calcul de la frontale dans « Préparer ma sortie » et la météo 7 jours. L'isotherme affiché est le max de `freezing_level_height` sur la journée.
- Coordonnées : le point de départ du trail (`stats.latitude`, `stats.longitude`), affiché comme « Météo à <commune> ». Décidé par Alec : la commune de départ, pas le point culminant (idée du pré-plan §3.4, écartée pour l'instant).
- Par jour : jour de la semaine, icône (table `weather_code` → icône Tabler), min/max, pluie, vent. Aujourd'hui mis en avant (carte plus large ou fond contrasté).
- Query TanStack avec `staleTime` d'environ 1 h.
- Licence : Open-Meteo est gratuit pour un usage non commercial. Si l'app devient commerciale, prévoir un abonnement Open-Meteo ou l'API Météo-France.

## 4. Mise en page (thème suisse)

- Colonne centrée d'environ 1 100 px, alignée sur une grille de 12 colonnes (`Grid` Mantine).
- Stats en gros chiffres Inter gras, labels en petites capitales grises, filets fins entre les sections, pas d'ombres ni de coins arrondis (cohérent avec `src/theme/index.ts` et `src/theme/swiss.css`).
- Carte : environ 480 px de haut sur desktop, 320 px sur mobile ; profil d'environ 120 px en bas de la carte, fond semi-opaque.
- Photos : grande photo sur 8 colonnes, deux petites empilées sur 4 colonnes.
- Avis : résumé sur 4 colonnes, liste sur 8.
- Mobile : tout s'empile ; les deux petites photos passent sous la grande ; le résumé des avis passe au-dessus de la liste.
- Vérifier chaque bloc en mode clair et en mode sombre.

## 5. Découpage en PR (git flow)

Chaque branche part du dernier `develop` (`feature/*`) et revient dans `develop` par PR. Les PR front qui dépendent d'un endpoint peuvent partir avant la PR back, avec des données factices derrière le même type.

| # | Dépôt | Branche | Contenu |
| --- | --- | --- | --- |
| 1 | back | `feature/trail-detail-api` | endpoint GeoJSON, colonnes `city`/`department` + géocodage inverse + commande `trails:geocode`, `avis_distribution`, note d'avis `between:1,5`, **`is_loop`, `denivele_negatif`, `altitude_min`, `altitude_max`** (+ `trails:refresh-stats`), tests |
| ~~2~~ | back | ~~`feature/trail-lists-favorite`~~ | **déjà fait** par le refacto (réconciliation du 18/12/2026) |
| 3 | front | `feature/trail-detail-layout` | découpage de `TrailDetail` en composants dans l'ordre du §1, titre + lieu + badge boucle, stats (D-, altitude max, km-effort et temps en second plan), blocs course/étapes replacés, description, lien « Aller au départ », photos + album en modale carrousel, **barre d'actions collante et navigation de sections sur mobile** |
| 4 | front | `feature/trail-detail-map` | carte MapLibre du tracé (`cooperativeGestures`), départ/arrivée, sens de parcours, **repères km**, légende, profil altimétrique synchronisé **coloré par pente**, **montées principales** |
| 5 | front | `feature/trail-detail-reviews` | résumé et répartition, tri, liste, bouton « Laisser un avis » / « Modifier mon avis » + modale |
| 6 | front | `feature/trail-detail-weather` | météo 7 jours Open-Meteo, aujourd'hui en avant, **bandeau conditions** (météo du jour et du lendemain, soleil, isotherme ; dernier avis daté par sa date de création en attendant la PR 10) |
| 7 | front | `feature/trail-favorite-share` | API listes côté front, bouton Favori (popover des listes), bouton Partage |
| 8a | back | `feature/user-pace` | colonne `users.pace_min_per_km_effort`, validation dans `PUT /user/update`, tests |
| 8b | front | `feature/prepare-outing` | `usePace`, bloc **Préparer ma sortie** (allure, départ → arrivée, frontale, glucides, eau, sodium), `GelCalculator` sans son champ durée, **mes marges** dans `TrailRace`, temps à mon allure dans les stats |
| 9a | back | `feature/trail-waypoints` | colonne `waypoints`, enum `WaypointType`, validation, `<wpt>` dans le GPX, tests |
| 9b | front | `feature/trail-waypoints` | saisie dans `TrailForm`, points sur la carte, le profil et la légende, `TrailWaypoints` (points de passage numérotés) |
| 10a | back | `feature/avis-field-reports` | `done_at` et `conditions` sur `avis`, enum `TrailCondition`, validation, `AvisResource`, tests |
| 10b | front | `feature/avis-field-reports` | date et tags dans la modale d'avis et la liste, bandeau conditions branché sur les tags |
| 11a | back | `feature/fastpack-stage-gpx` | `GET /trails/{id}/gpx?stage=n`, tests |
| 11b | front | `feature/fastpack-stages` | stats par étape, sélecteur d'étape sur la carte, plan glucides par jour, GPX par étape |
| 12 | front | `feature/trail-print` | feuille de style `@media print` : stats, profil, points, plan de sortie, barrières |

Ordre (décidé par Alec) : d'abord les PR 1 à 7 (1 et 3 en parallèle, puis 4, 5, 6 ; 7 peut partir tout de suite, le back des listes est prêt), puis 8 → 9 → 10 → 11 → 12. Pour chaque paire a/b, la PR back d'abord ; la PR front peut partir en parallèle avec des données factices derrière le même type.

Livraison (décidé par Alec) : une PR GitHub par branche, vers `develop`, revue et mergée par Alec.

## 6. Critères d'acceptation

- La page suit l'ordre du §1 sur desktop et sur mobile, en clair et en sombre.
- Survoler le profil déplace le point sur la carte, et inversement.
- La légende montre départ/arrivée, sens de parcours, ravitos (pour une course) et couleurs des pentes (quand la couche est active).
- Le lieu s'affiche sous le titre pour un trail créé après la PR 1, et pour les anciens après `php artisan trails:geocode`.
- Avec plus de 3 photos, « Voir l'album » ouvre la modale carrousel ; avec 1 à 3 photos, pas de bouton ; sans photo, pas de bloc.
- La météo affiche 7 jours, aujourd'hui en avant ; une erreur réseau affiche un message discret sans casser la page.
- Les avis se trient ; un utilisateur connecté peut laisser un avis depuis la modale et le voit apparaître sans recharger ; s'il en a déjà un, il peut le modifier ou le supprimer.
- Favori : on peut ajouter et retirer le trail d'une liste, et en créer une depuis le popover.
- Partage : feuille de partage native sur mobile, copie du lien avec notification sinon.
- Stats : D-, altitude max et badge boucle / aller simple justes sur un GPX de test connu ; les anciens trails sont remplis après `php artisan trails:refresh-stats`.
- Mobile : faire défiler la page par-dessus la carte ne la déplace pas ; les actions restent visibles en bas de l'écran.
- Profil : couleurs de pente et repères km cohérents avec le tracé ; les montées principales listées correspondent aux bosses du profil.
- Préparer ma sortie : l'arrivée vaut départ + km-effort × allure (ou temps saisi) ; un avertissement frontale apparaît quand l'arrivée dépasse le coucher du soleil ; changer l'allure met à jour l'arrivée, les glucides, l'eau, le sodium et les marges de course.
- Allure : connecté, elle est enregistrée sur le profil et retrouvée sur un autre trail ; non connecté, 9 par défaut, modifiable pour la visite, avec le lien de connexion.
- Waypoints : saisis dans le formulaire, ils apparaissent sur la carte, le profil et la liste numérotée, et en `<wpt>` dans le GPX téléchargé.
- Retours terrain : la date et les tags d'un avis s'affichent dans la liste ; le bandeau conditions montre ceux du dernier avis de moins de 30 jours, sinon « Pas de retour récent ».
- Fastpack : `?stage=n` télécharge l'étape n seule ; les stats par étape s'additionnent pour retrouver celles du trail (à l'arrondi près).
- Impression : l'aperçu avant impression tient la fiche utile sur 1 à 2 pages, sans header ni carte interactive.
- `npm run build`, `npm run lint` et `make test` (back, MySQL) passent.

## 7. Pièges à garder en tête

- Les tuiles IGN et le géocodage `data.geopf.fr` ne sont pas joignables depuis l'environnement cloud de Claude : tester en local.
- Le label flottant des `Select` disparaît une fois rempli (thème) : éviter les `Select` pour le tri des avis.
- Routes back dans `routes/api.php`, sous le préfixe `/api` (voir le CLAUDE.md du back pour les conventions : Actions, Form Requests, spatie, eager loading).
- Les tests (`RefreshDatabase`) chargent `database/schema/mysql-schema.sql` : après **chaque** migration (`city`/`department`, stats GPX, allure, waypoints, avis), lancer `make migrate`, puis `php artisan schema:dump`, et retirer la première ligne `/*M!999999…*/` du dump. Le dump ne contient pas de lignes : les tests qui ont besoin des gels appellent `$this->seed(GelSeeder::class)`.
- Chaque enum existe en double (PHP et TS : `WaypointType`, `TrailCondition`, comme `TrailTechnicity`) : modifier les deux dans la même paire de PR.
- Le conteneur `app` lance `migrate` à chaque démarrage : une migration qui échoue à moitié le fait redémarrer en boucle (le DDL MySQL n'est pas transactionnel).
