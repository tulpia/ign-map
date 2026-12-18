# Plan : fiche d'un trail

> Plan validé par Alec le 18/12/2026, à partir de son croquis de la page, puis revu avec lui le même jour après la réconciliation avec le refacto du back (points déjà faits retirés, décisions ajoutées). À lire avant de travailler sur la page `/trails/$postId`.
> Contexte général du pivot trail running : [CONTEXTE-trail-running.md](./CONTEXTE-trail-running.md).
> Point de départ : la fiche actuelle, `src/components/Trails/TrailDetail/index.tsx` (mergée avec la PR #10). Elle affiche déjà les stats, les badges, le bloc course, les étapes fastpack, le plan glucides (`GelCalculator`) et le bouton GPX.

## 1. Structure de la page

Une seule colonne, de haut en bas :

1. **Header** de l'app (existant, rien à changer).
2. **Titre** du trail, avec sur la ligne du dessous : note moyenne (nombre d'avis) · lieu (commune, département).
   À droite du titre : boutons **Favori**, **Partage** et **GPX** (le bouton GPX existant remonte ici).
3. **Carte** pleine largeur du contenu :
   - le tracé, un marqueur de départ et un d'arrivée, des flèches de sens de parcours ;
   - en haut à droite, le bouton **couche de carte** (`LayerSwitcher` existant) et un bouton **légende** ;
   - en bas de la carte, en surimpression, le **profil altimétrique**. Un point rouge se déplace en même temps sur le profil et sur la carte quand on survole l'un ou l'autre.
4. **Bande de stats** :
   - au premier plan : distance (ex. 23 km), D+ (ex. 2 130 m), technicité en 4 pastilles ;
   - en second plan, plus petit : km-effort et temps estimé (ou temps saisi).
5. **Bloc course** (si `is_race`) et **étapes fastpack** (si `is_fastpack`) : les blocs existants, placés juste sous les stats.
6. **Description**.
7. **Plan glucides** (`GelCalculator` existant), après la description.
8. **Photos** : une grande à gauche et deux petites à droite. S'il y a plus de 3 photos, un bouton « Voir l'album » qui ouvre une **modale avec carrousel**.
9. **Météo sur 7 jours** à la commune de départ, avec **aujourd'hui mis en avant**.
10. **Avis** :
    - à gauche, un résumé : note moyenne, nombre d'avis, répartition du nombre d'avis par note (barres 5 → 1) ; sous ce résumé, un bouton **« Laisser un avis »** qui ouvre le formulaire dans une **modale** ;
    - à droite, la liste des avis, avec un **bouton de tri** au-dessus.

## 2. Composants

Tout sous `src/components/Trails/TrailDetail/`, un dossier par bloc. `TrailDetail/index.tsx` ne fait plus que l'assemblage.

| Composant | Rôle | S'appuie sur |
| --- | --- | --- |
| `TrailTitle` | titre, note moyenne, nombre d'avis, lieu, zone d'actions | `Rating` Mantine en lecture seule |
| `FavoriteButton` | ajout ou retrait du trail dans les listes de l'utilisateur (voir §3) | `Popover` + cases à cocher, API listes |
| `ShareButton` | partage du lien | `navigator.share`, sinon `useClipboard` + notification |
| `GpxButton` | téléchargement `GET /trails/{id}/gpx` | code existant de `TrailDetail` |
| `TrailMap` | carte MapLibre, tracé, départ/arrivée, sens de parcours, légende, état de survol partagé | `src/components/Map` (`layers.ts`, `LayerSwitcher`, relief 3D) |
| `MapLegend` | départ/arrivée, sens de parcours, ravitos (si course), couleurs des pentes (si la couche pentes est active) | |
| `ElevationProfile` | profil altimétrique en surimpression, survol synchronisé | `@mantine/charts` (`AreaChart`), à installer |
| `TrailStatsBar` | stats principales et secondaires | `formatKm`, `formatDuration` (`src/utils/trail.ts`) |
| `TechnicityDots` | 4 pastilles, n remplies, libellé au survol | `TrailTechnicity`, `TRAIL_TECHNICITY_DESCRIPTIONS` |
| `TrailRace`, `TrailStages` | blocs course et étapes, extraits tels quels de `TrailDetail` | |
| `TrailDescription` | texte, retours à la ligne conservés | |
| `TrailPhotos` + `PhotoAlbum` | mosaïque 1 + 2, modale plein écran avec carrousel | `Modal` + `@mantine/carousel`, à installer |
| `TrailWeather` | prévisions 7 jours, aujourd'hui en avant | Open-Meteo (voir §3) |
| `TrailReviews` | `ReviewsSummary`, `ReviewsSort`, `ReviewCard`, `ReviewFormModal` | données `avis` de la ressource, `POST /trails/{id}/avis` |

Détails :

- **Survol synchronisé** : l'index du point survolé vit dans `TrailMap` (simple `useState`) et descend vers la couche « point survolé » de la carte et vers `ElevationProfile`. Pas de store global. Survol sur la carte : trouver le point du tracé le plus proche du curseur (dans une tolérance en pixels).
- **Tri des avis** : plus récents (par défaut), meilleures notes, moins bonnes notes. Utiliser un `SegmentedControl` ou un `Menu` plutôt qu'un `Select` : le thème cache le label flottant des `Select` une fois remplis (voir CONTEXTE, pièges).
- **Survol depuis la carte** : `AreaChart` (Recharts) remonte facilement le point survolé, mais ne se pilote pas bien de l'extérieur. Quand le survol vient de la carte, dessiner le point sur le profil avec un `ReferenceDot` / `ReferenceLine` tiré de l'état partagé, au lieu de forcer le tooltip.
- **Formulaire d'avis** : note (`Rating`, 1 à 5) et texte (255 caractères max, limite du back). Réservé aux utilisateurs connectés : sinon le bouton renvoie vers la connexion. Après envoi, invalider la query du trail.
- **Son propre avis** (décidé par Alec) : le back n'accepte qu'un avis par utilisateur et par trail (422 sur `trail`). Si l'utilisateur connecté a déjà un avis, le bouton devient « Modifier mon avis » : même modale, préremplie, envoyée en `PUT /trails/{trail}/avis/{avis}`, avec une action de suppression (`DELETE`).
- **Partage** : on partage l'URL courante. Pas de correctif GitHub Pages pour l'instant (décidé par Alec) : l'auth Sanctum en cookie exige que le front et l'API partagent le même domaine, donc un front sur `github.io` ne peut pas fonctionner avec l'API. Le déploiement (domaine commun ou sous-domaine pour l'API) sera traité à part.
- Paquets à ajouter : `@mantine/charts` (+ `recharts`), `@mantine/carousel` (+ `embla-carousel-react`), `@mantine/notifications`. Garder la même version que `@mantine/core` (8.x) et importer leurs CSS dans `src/main.tsx`.

## 3. Données et backend

### Tracé (nouveau)

La ressource ne renvoie que le chemin du fichier `trace`.

- Ajouter `GET /trails/{trail}/geojson` : une `Feature` `LineString` dont les coordonnées sont `[lng, lat, altitude]`, avec en `properties` un tableau `distances` (distance cumulée en km par point).
- Le calculer avec phpGPX dans une méthode `geojson()` de `App\Services\GpxService`, sur la même première trace (ou route) que `parse()`, pour rester cohérent avec les stats. Garder un point tous les ~10 m, 2 000 points au plus, et mettre le résultat en cache (clé : id + `updated_at` du trail).
- Front : `trailGeojsonQuery(id)` dans `src/api/trails/trails.api.ts`.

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

- Open-Meteo, appel direct depuis le front (pas de clé) : `https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=Europe/Paris&forecast_days=7`.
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
| 1 | back | `feature/trail-detail-api` | endpoint GeoJSON, colonnes `city`/`department` + géocodage inverse + commande `trails:geocode`, `avis_distribution`, note d'avis `between:1,5`, tests |
| ~~2~~ | back | ~~`feature/trail-lists-favorite`~~ | **déjà fait** par le refacto (réconciliation du 18/12/2026) |
| 3 | front | `feature/trail-detail-layout` | découpage de `TrailDetail` en composants, titre + lieu, stats (avec km-effort et temps en second plan), blocs course/étapes/plan glucides replacés, description, photos + album en modale carrousel |
| 4 | front | `feature/trail-detail-map` | carte MapLibre du tracé, départ/arrivée, sens de parcours, légende, profil altimétrique synchronisé |
| 5 | front | `feature/trail-detail-reviews` | résumé et répartition, tri, liste, bouton « Laisser un avis » / « Modifier mon avis » + modale |
| 6 | front | `feature/trail-detail-weather` | météo 7 jours Open-Meteo, aujourd'hui en avant |
| 7 | front | `feature/trail-favorite-share` | API listes côté front, bouton Favori (popover des listes), bouton Partage |

Ordre conseillé : 1 et 3 en parallèle, puis 4, 5, 6 ; 7 peut partir tout de suite (le back des listes est prêt).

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
- `npm run build`, `npm run lint` et `make test` (back, MySQL) passent.

## 7. Pièges à garder en tête

- Les tuiles IGN et le géocodage `data.geopf.fr` ne sont pas joignables depuis l'environnement cloud de Claude : tester en local.
- Le label flottant des `Select` disparaît une fois rempli (thème) : éviter les `Select` pour le tri des avis.
- Routes back dans `routes/api.php`, sous le préfixe `/api` (voir le CLAUDE.md du back pour les conventions : Actions, Form Requests, spatie, eager loading).
- La vraie base d'Alec suit `database/schema/mysql-schema.sql` : tester la migration `city`/`department` avec `make migrate`, puis `php artisan schema:dump` (et retirer la première ligne `/*M!999999…*/`).
- Le conteneur `app` lance `migrate` à chaque démarrage : une migration qui échoue à moitié le fait redémarrer en boucle (le DDL MySQL n'est pas transactionnel).
