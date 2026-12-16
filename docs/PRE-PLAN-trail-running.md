# Pré-plan : pivot trail running

> Statut : **pré-plan, aucun code**. Ce document fixe la vision et les priorités avant d'ouvrir les tickets.
> Rédigé le 16/12/2026 à partir de la demande d'Alec, puis complété avec des suggestions de traileur / fastpacker.

## 1. La nouvelle promesse

Passer de « une alternative à Alltrails » à **l'outil qui aide un traileur à préparer sa sortie** :

1. **Trouver** le parcours qui colle à la séance du plan (sortie longue de 3 h, 30 km / 1 500 D+…).
2. **Préparer** la sortie : ravito, nutrition (gels, eau, sel), technicité, horaires.
3. **Enchaîner** sur plusieurs jours (fastpack) et **trouver des courses**.

La carte IGN (SCAN 25, relief 3D, pentes) reste notre gros avantage sur les apps grand public : on la garde au centre.

---

## 2. Ce que demande Alec

### 2.1 Trouver un trail qui correspond à la sortie longue

L'entrée n'est plus « je veux un trail facile près de chez moi » mais « je dois faire **X** ». Trois façons de le dire :

| Le coureur saisit | On cherche |
| --- | --- |
| Une distance (ex. 28 km) | distance ± 10 % |
| Une durée (ex. 3 h 30) | durée estimée (voir km-effort, §3.1) ± 15 min |
| Une distance + un D+ (ex. 30 km / 1 500 m) | les deux, avec une tolérance |

Options utiles : **boucle seulement** (on revient à la voiture), point de départ à moins de N km / N min.

### 2.2 Filtre de technicité (remplace « difficulté »)

La difficulté actuelle (`easy / moderate / hard / expert`) mélange l'effort et le terrain. En trail on sépare les deux : l'effort se lit dans la distance et le D+, la **technicité** décrit le sol.

Échelle proposée, de roulant à technique :

| Niveau | Nom | Ce que ça veut dire sur le terrain |
| --- | --- | --- |
| 1 | **Roulant** | Pistes, chemins larges, on court tout le temps |
| 2 | **Peu technique** | Sentiers monotraces, quelques racines/cailloux, on relance partout |
| 3 | **Technique** | Pierriers, marches, descentes cassantes, on alterne marche et course |
| 4 | **Très technique** | Petite escalade facile, passages aériens, mains parfois nécessaires |

Le niveau 4 sert à prévenir (crêtes, arêtes). **Validé par Alec le 16/12/2026.**

### 2.3 Filtres de distance prédéfinis

Catégories « classiques » du trail :

| Filtre | Plage | Commentaire |
| --- | --- | --- |
| **Court** | < 20 km | séances, trails découverte |
| **20-30 km** | 20 à 30 km | *ajout validé* : sans lui il y a un trou entre « < 20 » et « 30-40 » |
| **Marathon trail** | 30 à 45 km | la sortie longue typique |
| **50 km** | 45 à 60 km | |
| **Ultra** | > 60 km | *ajout validé* : 80 km, 100 km, 100 miles |
| **Fastpack** | plusieurs jours | ce n'est pas une distance mais un type : c'est un flag (§2.4) |

À combiner avec un filtre **D+** (ex. < 500, 500-1 500, 1 500-3 000, > 3 000 m) : 30 km avec 300 m ou avec 2 500 m, ce n'est pas la même sortie.

### 2.4 Plans de fastpack sur plusieurs jours

Un fastpack = un itinéraire découpé en **étapes** avec des nuits entre elles. Ce que le coureur veut voir :

- le découpage jour par jour (km, D+, D-, temps estimé par étape) ;
- **où dormir** à chaque fin d'étape : refuge gardé / non gardé, gîte, bivouac autorisé ou non ;
- où **se ravitailler** (eau, épicerie, refuge qui vend à manger) ;
- le poids du sac et une check-list matériel (plus tard).

Choix validé (16/12/2026), minimaliste côté back : un booléen `is_fastpack` et un champ JSON `stages` sur le trail (liste de `{ end_km, name, sleep_type }`). Les stats de chaque étape se recalculent depuis le GPX. Si ça grossit (réservations, photos par étape), on passera à une vraie table plus tard.

### 2.5 Planification de l'apport en glucides (gels)

Le cœur de la demande : « je vise 80 g/h, combien de gels je prends ? ».

**Calcul de base**

```
durée estimée (h)      = depuis le km-effort (§3.1) ou saisie par le coureur
besoin total (g)       = cible g/h × durée
apport hors gels (g)   = boisson d'effort + solide (barres, compote…)
nombre de gels         = arrondi_sup((besoin total − apport hors gels) / glucides par gel)
intervalle entre gels  = 60 / (gels par heure) minutes
```

**Exemple** : 4 h à 80 g/h = 320 g.
- 100 % Maurten Gel 100 (25 g) : 13 gels, un toutes les ~19 min (c'est beaucoup : on conseille de mixer).
- Mixte : 500 ml/h de boisson à 40 g (160 g sur 4 h) + 160 g en Maurten Gel 160 (40 g) : **4 gels**, un par heure.

**Gels de référence** (valeurs relevées le 16/12/2026, à revérifier sur l'emballage, les recettes changent) :

| Gel | Poids | Glucides | Sodium | Caféine | Source |
| --- | --- | --- | --- | --- | --- |
| Maurten Gel 100 | ~40 g | 25 g | « faible », non chiffré | 0 (100 mg en CAF 100) | [maurten.com](https://www.maurten.com/discover-the-gels) |
| Maurten Gel 160 | 65 g | 40 g | non indiqué | 0 | [maurten.com](https://www.maurten.com/products/gel-160) |
| Naak Ultra Energy (sirop d'érable salé) | 57 g | 27 g | 187 mg | 0 (35 mg en chocolat caféine) | [i-run.fr](https://www.i-run.fr/dietetique/Gels_c1079/Naak_m442/Naak-Gel-Ultra-Energy-sirop-d-erable-sale_Naak_fiche_140834.html) |
| Overstims Energix | 34 g | 26 g | 45 mg | 0 | [i-run.fr](https://www.i-run.fr/dietetique/Gels_c1079/OVERSTIMS_m287/OVERSTIMS-Gel-Energix_OVERSTIMS_fiche_137361.html) |
| Overstims Ultra | 48 g | 30 g | 100 mg | 0 | [i-run.fr](https://www.i-run.fr/dietetique/Gels_c1079/OVERSTIMS_m287/OVERSTIMS-Gel-Ultra_OVERSTIMS_fiche_148278.html) |
| SiS Beta Fuel | 60 ml | 40 g | non indiqué | 0 | [marathonsports.com](https://www.marathonsports.com/products/sis-beta-fuel-gel) |
| SiS GO Isotonic | 60 ml | 22 g | non indiqué | 0 | [sigmasports.com](https://www.sigmasports.com/products/go-isotonic-gel-17u32) |

Idées pour que ce soit vraiment utile :

- **Catalogue de gels en base** (table de référence, pas liée aux trails) avec glucides, sodium, caféine, poids, source et date de relevé. Le coureur choisit « ses » gels dans son profil.
- **Cible g/h préréglée** dans le profil (ex. 60, 80, 90, 120) avec un rappel : **on entraîne l'intestin**, on ne passe pas de 40 à 90 g/h le jour J.
- Placer les prises **sur le profil altimétrique** : prendre avant une montée plutôt qu'en pleine descente technique.
- **Caféine** : afficher le total (mg) et suggérer de la garder pour la deuxième moitié ou la nuit.
- **Export** du plan en mémo imprimable ou en points de passage dans le GPX (alerte montre « gel » toutes les X min).

---

### 2.6 Courses de trail (sans nouvelle entité)

Comme demandé : **pas de table `races`**, on enrichit le trail.

Champs proposés sur `trails` :

| Champ | Type | Rôle |
| --- | --- | --- |
| `is_race` | bool | le tracé est aussi une course |
| `race_start_at` | datetime nullable | départ de l'édition |
| `race_end_at` | datetime nullable | fin (utile pour les ultras / étapes) |
| `race_url` | string nullable | site officiel / inscriptions |
| `race_cutoffs` | json nullable | barrières horaires `[{ km, name, time }]` |
| `race_aid_stations` | json nullable | ravitos `[{ km, name, type: eau / complet }]` |

Côté recherche : un toggle **« Courses »** + une plage de dates (« ce mois-ci », « dans 3 mois », dates libres). Bonus naturel : « je m'entraîne pour cette course » propose des trails **similaires** (même D+/km, même technicité) près de chez moi.

Limite connue : une course qui revient chaque année = une nouvelle date à saisir. Acceptable pour la v1 ; plus tard on pourra dupliquer l'édition.

---

## 3. Suggestions de traileur

### 3.1 Km-effort et temps estimé

La distance seule ment. Le **km-effort** est la mesure de référence en trail : `km-effort = km + D+ / 100` (30 km / 1 500 D+ = 45 km-effort). On s'en sert pour :

- estimer la durée avec l'allure du coureur en min/km-effort (saisie dans le profil, ou à partir de ses trails faits) ;
- remplacer `time_to_complete` saisi à la main (on le calcule ; on garde la saisie en option) ;
- un ratio **D+/km** affiché sur la carte (ex. 50 m/km = roulant vallonné, 100 m/km = montagne).

### 3.2 Eau et sel

- Points d'eau (fontaines, sources, refuges) sur la carte : données OpenStreetMap (`amenity=drinking_water`, `natural=spring`), à vérifier côté licence (ODbL).
- Calcul **eau** : ~500-750 ml/h selon la chaleur, et **sodium** ~300-600 mg/h. Le calculateur gels affiche le sodium apporté par les gels et ce qu'il manque (pastilles de sel, boisson).
- Afficher « **dernier point d'eau avant N km** » : la vraie info qui sauve en été.

### 3.3 Fastpack : refuges et bivouac

- Refuges : données [refuges.info](https://www.refuges.info) (API ouverte) et OSM (`tourism=alpine_hut`, `wilderness_hut`).
- Réglementation bivouac : **parcs nationaux** et réserves (horaires, altitude minimale, interdits). Un calque des zones protégées existe chez l'IGN / l'INPN.
- Penser au **D- cumulé** par étape : c'est lui qui casse les jambes sur plusieurs jours.

### 3.4 Saison et neige

- « Praticable de… à… » sur le trail (ex. juin-octobre au-dessus de 2 000 m).
- Lien vers le bulletin neige / avalanche (BERA Météo-France) quand le tracé passe en haute montagne.
- La météo déjà prévue dans le TODO doit montrer **l'altitude max** du tracé (pas la météo de la vallée).

### 3.5 Revêtement

Part de **route / piste / sentier** (en %), calculable via OSM (`highway`, `surface`). Ça complète la technicité et ça aide à choisir les chaussures.

### 3.6 Autres idées en vrac

- **Export GPX** (déjà au TODO) en priorité : c'est ce qui finit sur la montre.
- **Profil altimétrique** coloré par pente (déjà au TODO) avec les ravitos et les gels dessus.
- Heure de départ → **heure de coucher du soleil** : « tu finis à la frontale ? ».
- Accès en **transports** au départ (gare, bus), surtout pour les traversées et fastpacks.
- Les **avis** peuvent noter l'état du sentier par date (« neige au col le 12/06 »).

---

## 4. Priorités

### V1 (le pivot)

1. Technicité 1-4 à la place de la difficulté (back : enum + migration ; front : filtre).
2. Filtres de distance prédéfinis + filtre D+.
3. Km-effort, ratio D+/km et durée estimée calculés depuis le GPX.
4. Flag course + dates + recherche « Courses » par date.
5. Calculateur gels sur la fiche trail (cible g/h, durée, choix des gels du catalogue).
6. Export GPX.

### V2

- Recherche « ma sortie longue » par durée / km-effort, boucles uniquement.
- Fastpack : flag + étapes en JSON, affichage jour par jour.
- Ravitos et barrières horaires des courses.
- Eau / sodium dans le calculateur, points d'eau OSM.
- Placement des gels sur le profil altimétrique.

### Plus tard

- Refuges / bivouac, zones protégées, saison/neige, revêtement en %.
- Allure personnelle apprise depuis les trails du coureur.
- Plan nutrition exporté dans le GPX (alertes montre).

---

## 5. Points relevés dans le code (pour le futur chantier)

- **Back, enum difficulté incohérente** : la migration `2024_06_08_193911_create_trails` déclare `easy / medium / hard / impossible`, alors que `App\Enums\Trail\TrailDifficulty` (et le front) utilisent `easy / moderate / hard / expert`. À régler au moment du passage à la technicité.
- **Back, `denivele`** est dans `$fillable` et dans `database/schema/mysql-schema.sql`, mais aucune migration ne crée la colonne : une base montée uniquement par les migrations n'aura pas le champ.
- **Back, `TrailController@index`** pagine tout (`paginate(12)`) sans filtre bbox / distance / difficulté : tous les filtres trail (distance, D+, technicité, course, dates) devront être ajoutés côté serveur.
- **Front** : les filtres vivent dans `useQueryMapState` (nuqs) ; les nouveaux (technicité, tranche de distance, D+, courses, dates) suivront le même modèle pour rester dans l'URL.
