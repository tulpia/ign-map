# Analyse : fiche trail, concurrence et besoins du traileur

> Rédigé le 18/12/2026 pour revoir [PLAN-fiche-trail.md](./PLAN-fiche-trail.md) avant de lancer les PR.
> Trois angles : ce que font AllTrails, Visorando et Strava (plus Komoot, la référence du multi-jours) ; ce dont un traileur a besoin pour préparer une sortie longue ou un fastpack ; ce que vaut l'UX prévue.
> Rien n'est décidé ici : les recommandations du §5 sont à valider par Alec avant d'entrer dans le plan.

## 1. Ce que font les gros acteurs

### AllTrails (randonnée grand public)

- **Fiche** : description, stats, profil altimétrique, carte et « Recent Reports », les retours récents des randonneurs sur l'état du sentier.
- **Carte « Conditions »** sur la fiche : température, précipitations, cumul de neige, qualité de l'air, soleil et lune. L'état du sol (bitume, gravier, boue) est annoncé, pas encore confirmé en ligne.
- **Aperçu du trail** : survol animé du tracé avec le D+ cumulé qui défile (abonnement Plus).
- **Section accessibilité** : revêtement du parking, tags « poussette », « fauteuil », « bitume ».
- **Payant** : cartes hors ligne et alertes de sortie de tracé (Plus, ~36 $/an) ; itinéraires sur mesure, routage IA et heatmaps d'activité récente (Peak, ~80 $/an).

À retenir : la fiche répond d'abord à « **est-ce praticable maintenant ?** » (conditions et retours récents en haut), avant les photos et le texte.

### Visorando (randonnée, France)

- **Fiche technique** : distance, durée moyenne, difficulté, **retour au point de départ** (boucle ou non), D+.
- **Points de passage numérotés**, avec le km depuis le départ et l'altitude (« D/A : km 0, alt. 341 m, Parking de la Corvée »), et une **description étape par étape** qui y renvoie avec des numéros (1), (2)…
- **Avis** notés sur 5, avec des **sous-notes** : fiabilité de la description et facilité à suivre l'itinéraire. Les commentaires récents servent à juger l'état réel (bifurcations délicates, sentier mal entretenu).
- **Informations pratiques et avertissements** dédiés (corniches, points de vue non sécurisés).
- **PDF** imprimable de la fiche, personnalisable en Premium.

À retenir : la fiche se **suit sur le terrain**. Points de passage et texte se répondent, et l'avis note la fiabilité de la fiche, pas seulement le paysage.

### Strava (sport, communauté)

- **Temps estimé personnalisé** : le constructeur d'itinéraires affiche distance, D+ et temps de déplacement estimé à partir de la **moyenne des 4 dernières semaines** de l'athlète.
- **Points d'intérêt** (cafés, toilettes, points de vue) avec altitude, distance et **heure d'arrivée estimée à ton allure** ; on peut construire un itinéraire jusqu'à eux.
- **Mise à jour randonnée de juin 2026** : découverte d'itinéraires populaires à partir des heatmaps, retour en direct sur le **revêtement** pendant le tracé, alertes de sortie de tracé, téléchargement hors ligne (abonnés). Recherche d'itinéraires en langage naturel annoncée en octobre 2026.
- **Segments** : classements sur des portions (montées).

À retenir : tout est **ramené à l'athlète** (« à ton allure, tu arrives à… »), et la popularité réelle (heatmap) sert de gage de qualité.

### Komoot (référence du multi-jours)

- **Planificateur multi-jours** (Premium) : découpe un long itinéraire en étapes, longueur ajustable, **stats par jour** (D+, durée estimée).
- **Hébergement en fin d'étape** (camping, auberge, gîte), avec les POI d'hébergement sur la carte.
- Étapes regroupées dans une **collection** partageable.

À retenir : pour un fastpack, l'unité de lecture est **l'étape**, pas l'itinéraire entier.

### Outils trail spécialisés (pour mémoire)

- **TrailMath** : plans de course calés sur l'indice UTMB/ITRA et les courses passées du coureur.
- **Trailsight** : distance restante jusqu'au prochain ravito.
- **TrailLegs** : carte hors ligne avec points d'eau, ravitaillement, refuges (avec occupation), bivouacs, épiceries.

Ce sont des outils à part. Personne ne réunit **carte IGN + préparation (nutrition, eau, horaires) + multi-jours** sur une même fiche. C'est notre créneau.

## 2. Ce dont a besoin un traileur qui prépare sa sortie

Les questions dans l'ordre où il se les pose, avec ce que la fiche prévue y répond.

| # | Question | Prévu dans le plan | Manque |
| --- | --- | --- | --- |
| 1 | **C'est la bonne séance ?** (durée, km, D+, terrain) | distance, D+, technicité, km-effort, temps estimé | **boucle ou aller simple**, **D-**, **altitude max**, temps estimé **à mon allure** |
| 2 | **C'est praticable maintenant ?** | météo 7 jours (§9) et avis (§10), tout en bas | conditions **en haut** ; **date** des retours terrain ; neige, boue, balisage ; isotherme 0 °C |
| 3 | **Je pars quand, je finis quand ?** | non | heure de départ → **heure d'arrivée**, **coucher du soleil** (« tu finis à la frontale ? ») |
| 4 | **Où je bois, où je mange ?** | ravitos des courses seulement (API, pas affichés) | **points d'eau** sur tous les trails, « dernier point d'eau avant N km » |
| 5 | **Combien je prends ?** | plan glucides (`GelCalculator`) | eau et sodium **calculés** (aujourd'hui en simples repères), le tout calé sur la même durée que le §3 |
| 6 | **Où ça monte, où ça casse ?** | profil altimétrique | **montées principales** (longueur, pente moyenne), profil **coloré par pente**, repères km |
| 7 | **Et si ça tourne mal ?** | non | **échappatoires**, points d'abri, passages délicats |
| 8 | **Comment j'y vais ?** | lieu (commune) | point de départ cliquable vers un GPS, parking, accès en transports |
| 9 | **Je le mets sur ma montre** | bouton GPX | GPX **avec les points** (eau, ravitos, rappels de gels) ; **GPX par étape** pour un fastpack |

### Spécifique à la course

- Sur le profil et la carte : **ravitos** et **barrières horaires**.
- Un tableau « **mes marges** » : ravito, km, barrière, mon heure de passage estimée, marge. C'est la question de tout coureur sur un ultra, et l'API a déjà les données.

### Spécifique au fastpack (lecture par étape, comme Komoot)

- **Stats par étape** : km, D+, **D-** (c'est lui qui casse les jambes sur plusieurs jours), temps estimé, altitude max, type de nuit.
- **Sélecteur d'étape** : la carte et le profil se centrent sur l'étape choisie, les autres segments passent en gris.
- **Plan glucides par jour**, et non sur la durée totale (un fastpack de 3 × 8 h n'est pas une course de 24 h).
- **Export GPX par étape**.
- Plus tard : refuges à proximité de la fin d'étape (refuges.info), points de ravitaillement.

## 3. L'UX prévue est-elle à la hauteur ?

### Ce qui est bien

- **La carte en tête**, avec le profil en surimpression et le survol synchronisé, au niveau d'AllTrails et de Strava. Avec le SCAN 25 et le relief 3D, c'est notre avantage visible.
- **Le plan glucides sur la fiche** : personne ne le fait sur la fiche elle-même.
- **Les blocs course et fastpack** juste sous les stats.
- **Le thème suisse** (gros chiffres, filets fins, pas d'ombres) : lisible et sobre, cohérent avec un outil de préparation.

### Ce qui coince

1. **Les conditions arrivent trop tard.** La météo (§9) et les avis (§10) sont en bas, alors que « praticable maintenant ? » est la 2ᵉ question. AllTrails met ses conditions en haut. → Un **bandeau conditions** compact sous les stats, la météo 7 jours et les avis restant en bas.
2. **Chaque bloc de préparation calcule dans son coin.** `GelCalculator` a son propre champ durée, la météo n'est reliée à rien, et l'heure de départ n'existe pas. → Un seul bloc **« Préparer ma sortie »** : allure et heure de départ en entrée ; heure d'arrivée, frontale, glucides, eau et sodium en sortie. Changer l'allure met tout à jour. C'est l'équivalent du « à ton allure » de Strava, sans compte Strava.
3. **Le temps estimé est générique** (9 min par km-effort pour tout le monde), donc faux pour la plupart des coureurs. → Allure réglable sur la fiche (enregistrée sur le profil utilisateur, réglable pour la visite si on n'est pas connecté), avec trois préréglages : rapide 7, moyen 9, randonnée 12 min/km-effort.
4. **La boucle n'est pas affichée**, alors que c'est l'option n° 1 de la recherche « ma sortie longue » du pré-plan (on revient à la voiture). Il manque aussi D- et altitude max.
5. **Pas de points sur le tracé.** La légende prévoit « ravitos (si course) », mais un trail normal n'a ni eau, ni passage délicat, ni échappatoire. Visorando montre que les points numérotés sont ce qui rend une fiche utilisable sur le terrain.
6. **Les avis ne disent pas l'état du sentier.** Une note et un texte ne disent ni quand ni quoi. → Ajouter la **date de sortie** et des **tags de conditions** (sec, boue, neige, glace, végétation, balisage à revoir, fontaine à sec). Afficher « Dernier retour terrain : il y a 3 jours, neige au col » dans le bandeau conditions.
7. **Le fastpack reste un tableau.** Pour un fastpack, l'étape est l'unité de lecture (Komoot). Il faut ses stats, son morceau de carte et de profil, et son export.
8. **Mobile** :
   - une carte dans une page qui défile capture le geste de défilement → `cooperativeGestures` de MapLibre (deux doigts pour bouger la carte) ;
   - les actions (GPX, Favori, Partage) disparaissent en défilant → **barre d'actions collante** ;
   - la page est longue → **navigation de sections** collante (Aperçu · Carte · Préparer · Avis).
9. **L'impression manque.** Sur une sortie longue ou un fastpack, beaucoup emportent un mémo papier (Visorando a son PDF). → Une **feuille de style d'impression** : stats, profil, points, plan glucides, barrières. Pas de génération de PDF côté serveur.

### Ce qu'on ne poursuit pas (domaine de l'app mobile)

Alertes de sortie de tracé, navigation hors ligne, suivi en direct, heatmaps (il faudrait des milliers d'activités) et routage IA. Le web prépare, la montre exécute : on soigne l'**export**.

## 4. Structure proposée pour la fiche

En gras, ce qui change par rapport au §1 du plan.

1. **Titre** : note (avis) · lieu · **badges (boucle / aller simple, technicité, course, fastpack)**. Actions : Favori, Partage, GPX (**collantes sur mobile**).
2. **Carte + profil** : tracé, départ/arrivée, sens, **points (eau, ravitos, barrières, passages délicats, échappatoires, fins d'étape)**, **repères km**, **profil coloré par pente**, **sélecteur d'étape** si fastpack, survol synchronisé.
3. **Stats** : distance, D+, **D-**, technicité ; en second plan km-effort, **altitude max**, temps estimé **à mon allure**.
4. **Bandeau conditions** : météo d'aujourd'hui et de demain, **lever et coucher du soleil**, **isotherme 0 °C**, **dernier retour terrain** (date et tags).
5. **Course** (ravitos, barrières, **mes marges**) ou **Étapes** (**stats par étape**, export par étape).
6. **Préparer ma sortie** : **heure de départ et allure → arrivée et frontale** ; plan glucides (`GelCalculator`) ; **eau et sodium** ; **points d'eau** (« dernier point d'eau avant N km ») ; **montées principales** ; exports (**GPX avec points**, **impression**).
7. Description, **points de passage numérotés** et **accès au départ** (lien itinéraire vers le point de départ, parking).
8. Photos (mosaïque + album).
9. Météo 7 jours (à la commune de départ, aujourd'hui en avant).
10. Avis **et retours terrain** (date, tags de conditions, « Modifier mon avis »).

## 5. Recommandations, par coût

### A. À glisser dans les PR prévues (coût faible)

| Quoi | PR | Détail |
| --- | --- | --- |
| Boucle, D-, altitude min/max | back 1 | Calculés par `GpxService::parse()` (phpGPX donne la perte cumulée et les altitudes), colonnes `is_loop` (départ et arrivée à moins de ~200 m), `denivele_negatif`, `altitude_min`, `altitude_max`. `trails:refresh-stats` remplit les existants. `is_loop` sert aussi de filtre pour « ma sortie longue ». |
| Lever/coucher du soleil, isotherme 0 °C | front 6 | Open-Meteo : `daily=sunrise,sunset` et `hourly=freezing_level_height`, dans le même appel. |
| Bandeau conditions | front 6 | Météo du jour, soleil, isotherme, dernier avis daté. |
| Repères km, profil coloré par pente | front 4 | Calculé côté front depuis le GeoJSON (`distances` et altitudes). |
| Montées principales | front 4 | Détection côté front sur le GeoJSON (montée continue > 100 m de D+), liste avec longueur et pente moyenne. |
| `cooperativeGestures`, barre d'actions collante | front 3 et 4 | Options MapLibre et Mantine `Affix`. |
| Lien « Aller au départ » | front 3 | Lien `geo:` (mobile) ou vers une carte avec les coordonnées de départ. |
| Mes marges (courses) | front 8 | Tableau à partir de `race.cutoffs` et du temps estimé à mon allure. |

### B. Nouvelles PR (coût moyen)

| # | Dépôt | Quoi |
| --- | --- | --- |
| 8 | back + front | **Préparer ma sortie** : allure (colonne sur le profil utilisateur ; 9 par défaut et réglable pour la visite si non connecté) et heure de départ, arrivée, frontale (coucher du soleil), `GelCalculator` branché sur la même durée, eau et sodium calculés. Remplace le champ durée isolé du calculateur. |
| 9 | back + front | **Points du tracé** : JSON `waypoints` sur `trails` (`{ km, name, type }`, type ∈ eau, ravito, refuge, échappatoire, passage délicat, point de vue, parking), saisis dans le formulaire, affichés sur la carte, le profil, la légende et en points de passage numérotés, exportés dans le GPX (`<wpt>`). Les ravitos de course restent dans `race_aid_stations`. |
| 10 | back + front | **Retours terrain** : `done_at` (date) et `conditions` (tags) sur `avis`, saisis dans la modale, affichés dans la liste et le bandeau conditions. |
| 11 | front (+ back) | **Fastpack par étape** : stats par étape depuis le GeoJSON, sélecteur d'étape, plan glucides par jour, `GET /trails/{id}/gpx?stage=n`. |
| 12 | front | **Impression** : feuille de style `@media print` de la fiche (stats, profil, points, glucides, barrières). |

### C. Plus tard (cf. pré-plan)

- Points d'eau OSM automatiques (licence ODbL à vérifier).
- Refuges refuges.info près des fins d'étape.
- Survol 3D du tracé (le relief 3D est déjà là).
- Sous-notes d'avis façon Visorando (fiabilité, balisage).
- Allure apprise des sorties du coureur.

## 6. Décisions d'Alec (18/12/2026)

1. **Structure** : la structure du §4 est adoptée, avec le bandeau conditions juste après les stats et un seul bloc « Préparer ma sortie ».
2. **Points du tracé** : oui, un JSON `waypoints` saisi par l'auteur, affiché sur la carte et le profil, et exporté dans le GPX (`<wpt>`). Les points d'eau OSM restent pour plus tard.
3. **Retours terrain** : oui, une date de sortie (`done_at`) et des tags de conditions sur les avis, résumés dans le bandeau conditions.
4. **Allure** : sur le **profil utilisateur dès maintenant** (colonne back), pas en `localStorage`. Non connecté : 9 min par km-effort par défaut, réglable sur la page pour la visite, avec une invitation à se connecter pour l'enregistrer.
5. **Ordre** : les points A dans les PR 1 à 7, puis 8 → 9 → 10 → 11 → 12.

Tout est reporté dans [PLAN-fiche-trail.md](./PLAN-fiche-trail.md) (§1 à §7), qui fait foi.

## Sources

- AllTrails : [Trail Conditions](https://support.alltrails.com/hc/en-us/articles/36933535617300-Trail-Conditions), [Trail previews on trail pages](https://support.alltrails.com/hc/en-us/articles/37212870983700-Trail-previews-on-trail-pages), [AllTrails reveals major update](https://www.alltrails.com/press/alltrails-reveals-major-update), [AllTrails Peak](https://www.alltrails.com/press/alltrails-expands-membership-offering-with-alltrails-peak), [Accessible trails guide](https://support.alltrails.com/hc/en-us/articles/360056963411-Disability-Accessible-Trails-and-Parks-Guide), [Downloading parks for offline use](https://support.alltrails.com/hc/en-us/articles/37212750759956-Downloading-parks-for-offline-use), [AllTrails review 2026](https://hikingtip.com/alltrails-review-2026/), [Best hiking apps 2026](https://www.online-tech-tips.com/3-best-hiking-apps-to-find-trails-log-hikes-and-not-get-lost/)
- Visorando : [La Dent d'Oche](https://www.visorando.com/randonnee-la-dent-d-oche/), [Entre terre et mer à Merville-Franceville](https://www.visorando.com/randonnee-entre-terre-et-mer-a-merville-francevill/), [Boucle dans la Montagne de Saint-Benoît](https://www.visorando.com/randonnee-boucle-dans-la-montagne-de-saint-benoit/)
- Strava : [Subscriber features](https://press.strava.com/articles/strava-unveils-suite-of-new-subscriber-features), [Routes feature (Canadian Running)](https://runningmagazine.ca/the-scene/strava-announces-new-and-improved-routes-feature-for-subscribers/), [Route builder guide (Loop)](https://loop.cc/en-us/blogs/news/a-complete-guide-to-using-strava-route-builder), [Hiking update (Android Authority)](https://www.androidauthority.com/strava-new-hiking-features-3677280/), [Hiking tools (9to5Mac, 06/2026)](https://9to5mac.com/2026/06/11/strava-expands-hiking-tools-with-better-maps-route-planning-and-trail-navigation/), [Natural language search (10/2026)](https://www.androidauthority.com/strava-update-natural-language-search-3727411/)
- Komoot : [Multi-day planner](https://www.komoot.com/premium/multiday-planner), [Planning your first multi-day hike](https://www.komoot.com/adventure-hub/2U15CsIMvEOgOKLmWdaXJn/planning-your-first-multi-day-hike-with-komoot-these-3-pointers-will-help)
- Outils trail : [TrailMath](https://play.google.com/store/apps/details?id=run.trailmath.app), [Trailsight](https://apps.apple.com/app/trailsight/id6503138674), [TrailLegs](https://apps.apple.com/app/id6746136381), [onX Backcountry, trails de course](https://onxmaps.com/backcountry/blog/how-to-find-running-trails-near-you)
