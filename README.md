# QuantumSite

Site aide-mémoire sur les notions de la quantique.

**Voir le site :** https://mikhub-dev.github.io/QuantumSite/

**Pages déplacées :** « Satellites quantiques », « La chiralité » et « Milli et mini robots » sont maintenant dans PCSite (https://mikhub-dev.github.io/PCSite/), avec les livraisons du projet « Chimie du vivant ».

## Contenu

- **Le solide** (`solide.html`) : pourquoi un solide est un état de plusieurs champs quantiques, ce qu'il faut corriger dans l'énoncé « un solide est un ensemble de milliards d'excitations coordonnées de plusieurs champs quantiques », d'où viennent les quasiparticules (phonons, magnons, plasmons), puis le tableau des quatorze étapes de constitution, des champs quantiques au corps humain, illustré par deux colonnes de dessins (« 1 cm³ de métal » jusqu'à l'étape 8, « Vivant » jusqu'à l'étape 14) reliés par un fil rose, et un encadré sur la bifurcation entre le vivant et le non vivant après l'étape 5.
- **Dictionnaire** (`dictionnaire.html`) : 132 définitions, par ordre alphabétique, des mots importants de la page Le solide (champs et particules, interactions, cristal et quasiparticules, molécules du vivant, cellule et organisme) et des pages Particules et ondes (lumière, champs, relativité, espace), avec une barre des lettres en haut de page qui mène directement à chaque lettre et des renvois entre définitions.
- **Fiches Quantiques** (`fiches-quantiques.html`) : 50 flashcards illustrées, réparties en six thèmes (Fondations, Formalisme, Mesure, Particules, Intrication, Technologies).
- **Axiomisation** (`axiomisation.html`) : 42 flashcards sur les postulats physiques de la mécanique quantique et leur socle mathématique (espace de Hilbert, opérateurs, théorèmes clés, distributions), réparties en huit thèmes, avec un préambule sur les mots « postulat » et « axiome ».
- **Géométrie quantique** (`geometrie-quantique.html`, item du menu vertical après Axiomisation, `css/geometrie-quantique.css`, `js/geometrie-quantique.js`) : la mécanique quantique expliquée par la géométrie, en huit points (état, règle de Born, sphère de Bloch, incertitude, évolution, courbure et phase de Berry, intrication et test de Bell, informatique quantique), avec douze images animées en 3D, calculées dans le navigateur, que l'on peut tourner, mettre en pause et faire avancer. L'état est toujours la même flèche épaisse ; des cadrans plats montrent les plans d'états à deux axes. Style commun « en ondes » : ondes qui se superposent, traînées, vertex (points de croisement) et champ qui se prolonge autour (canvas sous le SVG), sans couleurs dans les légendes. Même fond et même typographie que la page Spin (`css/spin.css`).
- **Fiches Informatiques** (`fiches-informatiques.html`) : 70 flashcards sur l'informatique quantique, réparties en dix thèmes qui suivent la pile d'un ordinateur quantique, du qubit jusqu'aux usages et à l'infrastructure, avec un préambule.
- **Fiches Mathématiques** (`fiches-mathematiques.html`) : 100 flashcards « Outils mathématiques de la quantique », chacune avec sa formule, sa définition et une illustration SVG calculée, réparties en seize thèmes.
- **Spin** (`spin.html`) : le spin d'une particule, de l'image de la toupie-boussole (infographie de ses usages : IRM, disques durs, aimants, chimie, qubits) à la précession de Larmor, la définition, l'exemple de l'électron et la sphère de Bloch, deux précisions sur la mesure et la superposition, et le tableau des spins des particules élémentaires.
- **Frise** (`frise.html`) : le parcours de la mécanique quantique en quatorze étapes, de Planck (1900) au qubit (SVG animé `images/parcours-quantique/00-parcours.svg`, pleine largeur). Chaque étape ouvre sa planche animée (`frise-NN-nom.html`, SVG `NN-nom.svg` du même dossier), avec étape précédente / suivante (aussi par les flèches du clavier) et, pour les étapes 1 à 9, un lien vers la fiche vidéo correspondante.
- **Fiches vidéo Heisenberg** (`video-heisenberg-1.html`, `video-heisenberg-2.html`, `css/fiche-video.css`) : synthèse, conclusion, chapitres chronométrés (liens YouTube à la minute) et précautions des deux vidéos « Heisenberg » de Photons Jumeaux ; accessibles depuis la page Vidéos et la frise.
- **Confinement des quarks** (`confinement-quarks.html`, item du menu horizontal) : même principe que la frise. Le parcours en six étapes (SVG animé `images/confinement-quarks/00-parcours.svg`, pleine largeur, sans ascenseur) ouvre une planche par étape (`confinement-quarks-NN-nom.html`, flèches précédent / suivant et clavier) ; la fiche `confinement-quarks-fiche.html` donne l'explication de chaque étape, la synthèse, les chapitres de la vidéo d'Andrea Minini et les précautions.
- **Particules et ondes** (`particules-et-ondes.html`, item du menu horizontal, `css/particules.css`) : douze vidéos des chaînes QUASORYA et ORVYON FR, rangées en trois groupes (lumière et vitesse, dont le miroir ; particules et champs ; fusées et voyages dans l'espace). Chaque vidéo a son parcours (`<sujet>.html`, SVG animé `images/<sujet>/00-parcours.svg`), une planche par étape (`<sujet>-NN-nom.html`, flèches précédent / suivant et clavier) et sa fiche (`<sujet>-fiche.html` : synthèse, conclusion, étapes expliquées, chapitres horodatés, précautions), sur le modèle du confinement des quarks. 79 planches au total. « Le boson de Higgs » réunit deux vidéos : étapes 1 à 6 (QUASORYA) et 7 à 12 (Christophe Pauly, à partir de 8:10).
- **Particules et ondes, chaîne Science Facile** : 30 vidéos de plus dans la même rubrique, réparties dans les groupes existants et dans « Relativité et gravitation », « Intrication, mesure et réalité » et « Techniques et vie quotidienne ». Chaque vidéo a une seule page parcours (`<sujet>.html`) avec un SVG interactif (`images/<sujet>/parcours.svg` : vue d'ensemble puis une scène par étape ; boutons, numéros, flèches du clavier ; `<sujet>.html#3` ouvre l'étape 3) et sa fiche (`<sujet>-fiche.html`).
- **Du vide à l'atome** (`du-vide-a-latome.html`, `css/vide-atome.css`, `du-vide-a-latome-parcours.html`) : parcours interactif en 15 étapes sur la théorie quantique des champs (le vide qui bout, les oscillateurs, les 25 champs du Modèle standard, le noyau, l'atome, la molécule, le corps humain), une scène animée en canvas avec texte, points à retenir et limite de l'image à chaque étape. Le parcours est une page autonome (`du-vide-a-latome-parcours.html`, aussi ouverte en pleine page) affichée dans un cadre de la page du site, dont la hauteur suit celle du parcours. Item du menu horizontal, entre Fondations et Philosophie.
- **Vidéos** (`videos.html`) : une carte titrée par lien YouTube (trois vidéos, dont un short sur l'intrication, et la recherche « quantique » sur la chaîne de l'École polytechnique), qui s'ouvre dans un nouvel onglet.

## Menus

- Menu horizontal (en haut) et menu vertical (à l'extrême gauche : Frise, Fiches Quantiques, Fiches Mathématiques, Fiches Informatiques, Axiomisation, Géométrie quantique) sont présents sur toutes les pages. Le menu vertical est recopié à l'identique dans chaque page ; la recherche lit les deux menus.

## Utilisation

- La page d'une série affiche une vignette par thème, plus « Toutes » et « À revoir ». Choisir une vignette ouvre le paquet de ce thème sur toute la page, à partir de la première carte.
- Touchez une carte (ou appuyez sur Espace) pour la retourner.
- Marquez chaque notion « Je la connais » ou « À revoir » ; vos marques restent enregistrées dans votre navigateur.
- Mélangez le paquet, ou activez « Définition d'abord » pour vous entraîner dans l'autre sens.
- Clavier : flèches pour naviguer, R pour « à revoir », C pour « je la connais », Échap pour revenir aux thèmes. Sur mobile, balayez la carte.

## Recherche

La loupe à droite du menu horizontal ouvre le champ de recherche (raccourci clavier : « / » ; Échap le referme). La recherche fonctionne comme celle de MathSite : des mots séparés par des espaces sont cherchés en OU, des termes séparés par « + » en ET, sans tenir compte des accents ni des majuscules. Les résultats s'affichent à chaque frappe, en trois familles (Menus, Fiches, Pages), avec un extrait surligné quand le mot est trouvé dans le contenu. Un clic ouvre la page, le thème ou directement la fiche (`fiches-quantiques.html#mesure/24`). Échap ou « Fermer » referme les résultats.

L'index est construit dans le navigateur à partir des pages du menu et des fichiers `donnees/*.js` qu'elles chargent : toute page ou fiche ajoutée est trouvée sans autre modification. Il faut que le site soit servi par un serveur web (GitHub Pages, aperçu du Codespace) ; ouvert en fichier local, seules les entrées du menu sont trouvées.

## Structure

- `index.html` : page d'accueil.
- `axiomisation.html`, `fiches-quantiques.html`, `fiches-mathematiques.html`, `fiches-informatiques.html` : pages des quatre séries.
- `donnees/` : le contenu des fiches (textes, formules, illustrations), le symbole de chaque thème et, si besoin, un préambule (`preambule`) affiché sous le titre.
- `js/fiches.js` : le moteur commun (vignettes, paquet, marques, préambule).
- `philosophie.html` : trois paradigmes philosophiques (mathématiques et ordre de l'univers, symétries et forces, géométrie et réalité), précédés de la définition d'un paradigme philosophique ; puis « Philosophie quantique selon Popper, Heisenberg, Bitbol » (six parties, un dessin par partie dans `images/philosophie/`), écrite pour des collégiens, avec des encadrés « Pour aller plus loin » pour les lycéens.
- `solide.html`, `css/solide.css` : la page Le solide (même fond et même typographie que Philosophie).
- `dictionnaire.html`, `css/dictionnaire.css` : la page Dictionnaire (même fond et même typographie que Le solide) ; chaque définition est un bloc `<article class="entree" id="…">` avec un titre `h2`, rangé dans la section de sa lettre, et la recherche du site la trouve sous son nom.
- `spin.html`, `css/spin.css`, `images/spin/` : la page Spin (même fond et même typographie que Les quasiparticules) ; les dessins sont posés sur des cartes claires.
- `videos.html`, `css/videos.css` : la page Vidéos ; pour ajouter une vidéo, copier un bloc `<article class="video">` (un `id`, un titre `h2`, un résumé).
- `js/recherche.js`, `css/recherche.css` : la recherche du site.
- `css/style.css` : styles communs (en-tête, accueil) ; `css/fiches.css` : styles des pages de fiches ; `css/philosophie.css` : styles de la page Philosophie ; `css/videos.css` : styles de la page Vidéos ; `css/solide.css` : styles de la page Le solide.
- `outils-mathematiques.html` : ancienne adresse, redirige vers `fiches-mathematiques.html`.

## Synchronisation depuis `_inbox/`

Déposez dans `_inbox/` les fichiers à intégrer, ou une archive ZIP, puis lancez :

```sh
bash scripts/synch_agent.sh plan
bash scripts/synch_agent.sh run
```

`plan` affiche les ajouts et modifications sans les appliquer. `run` applique les changements, sauvegarde les versions remplacées dans `_inbox/.sauvegardes/`, crée un commit et le pousse sur la branche courante. Les sources traitées sont conservées dans `_inbox/.traites/`. Pour annuler le dernier commit de synchronisation, lancez `bash scripts/synch_agent.sh annuler`.

## Jeu

- **Mini-quiz des fiches** : sur les quatre pages de flashcards, « 🎯 Mini-quiz » (ou « Quiz du thème » dans un paquet, adresse `#quiz/<thème>`) affiche 10 définitions au hasard, à relier à la bonne notion parmi 4. Une erreur met la fiche « À revoir ». Meilleur score gardé sur l'appareil.
- Moteur commun : `js/quiz-famzak.js`, le même fichier que sur les autres sites FamZakSites.

Progression liée au code élève : `famzak-progres.js` (même fichier sur les sites FamZakSites) envoie les progrès des jeux au serveur de suivi de RoutineSite (routes `/progres/…`, Worker 1.6) sous le code de l'élève, saisi une fois (bouton 👤 en bas à droite ; en bas à gauche, sur le menu vertical, pour les planches). Sans code, tout reste sur l'appareil.
