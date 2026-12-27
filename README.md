# Ligne de Fond — simulation de tennis 3D pour Android

Jeu de tennis 3D original, jouable au doigt ou à la manette, hors ligne ou contre un ami à distance. Son schéma de commandes
(maintenir un coup, viser au stick, puis frapper) et ses outils de replay s'inspirent de
*Tennis Horizon Pro*, un jeu PC sous Unreal Engine. **Aucun fichier de ce jeu n'est repris** :
code, joueurs, courts et sons sont générés par le code de ce dossier.

## Contenu

- **Physique de balle** : traînée, effet Magnus (lifté, slicé, latéral), rebond selon la surface, bande du filet.
- **Coups** : lifté, à plat, slicé, lob, amortie, volée, smash, service en trois effets.
- **5 courts** : dur, terre battue, gazon, parc, salle. **16 joueurs** fictifs, chacun avec son style.
- **Modes** : match (tie-break à deux sets gagnants), tournoi sauvegardé, entraînement à la machine à balles.
- **6 caméras de jeu**, replay avec 11 caméras et ralenti, **Close Call** sur les balles limites.
- **4 niveaux**, frappe simple ou au timing, placement assisté ou manuel.

**Double** : `Match` accepte quatre joueurs. 0 et 2 jouent ensemble contre 1 et 3 ; score et statistiques vont par équipe. `taker` désigne le seul joueur qui prend la balle. En ligne, le téléphone de l'hôte joue aussi les deux ordinateurs.

**Tournoi de doubles** (`src/cup.js`) : huit équipes, trois tours. Chaque téléphone garde sa copie (`ldf.cups2`, par ami ; `''` pour le tournoi joué seul) et les échange dans le salon ; `newer` garde la plus avancée. Le tableau se déduit du tirage, donc les deux écrans montrent le même.

**Défis à deux** (`src/dares.js`) : le plus long échange est un vrai match à distance (`Duel`) dont on ne compte que les frappes. Les cibles et les aces se jouent en même temps, chacun sur son téléphone : seul le score voyage dans le message du salon (`vs`), et une graine commune donne les mêmes cercles. Un ami dont le jeu ne connaît pas les défis (`z` absent) ne se les voit pas proposer.

Simplification : les joueurs ne changent pas de côté, le vôtre reste toujours en bas de l'écran.

## Commandes

| Action | Tactile | Manette | Clavier |
|---|---|---|---|
| Se déplacer / viser | Pouce gauche | Stick gauche | Flèches |
| Sprinter | Stick poussé à fond | LT | Maj |
| Lifté, à plat, slicé, lob | Boutons (maintenir) | X, A, B, Y puis RT | J, K, L, I |
| Amortie | Bouton | RB | U |
| Caméra | Icône | Croix ← → | C |
| Replay, ralenti, Close Call | Boutons après le point | L3, R3, croix ↓ | R, –, V |

Au service : maintenir un coup pour lancer la balle, relâcher quand la jauge atteint le repère.

## Installer

La CI publie l'APK dans la release [`apk`](https://github.com/Laurent-67370/ligne-de-fond/releases/tag/apk).
Avec le secret `SIGNING_KEY` du dépôt (`mot de passe:keystore PKCS12 en base64`), il est toujours signé par la même clé et s'installe par-dessus la version précédente.
Sans ce secret, la CI utilise une clé de débogage jetable : il faut alors désinstaller l'ancienne version. Ne mettez jamais la clé dans le dépôt.

Dans un navigateur : `python3 -m http.server` dans ce dossier, puis `http://localhost:8000`.

## Développer

- `src/version.js` : numéro de version, affiché sur l'accueil et repris dans l'APK. Augmenter `VERSION` et `BUILD` à chaque publication et y écrire les nouveautés (`NEWS`) : la CI les met dans la release, où les jeux déjà installés les lisent pour afficher « Nouvelle version » sur l'accueil.
- `src/physics.js`, `rules.js`, `match.js` : le jeu sans affichage ; `athlete.js`, `venue.js`, `main.js` : l'image et l'interface.
- `node tools/sim.mjs [ia|courts|humain]` : vérifie la physique et le score, puis simule des matchs pour l'équilibrage.
- `node tools/e2e.mjs <dossier> none [match|menus]` : joue dans Chromium et enregistre des captures.
- `python tools/bodies/build.py <clone de makehuman>` : reconstruit les joueurs de `assets/players/` (corps MakeHuman, CC0).
- `node tools/roster.mjs <dossier>` : les seize joueurs (numéros, équilibre, anciennes sauvegardes). Les numéros 8 et 9 sont réservés au joueur personnalisé et à celui de l'ami ; les huit derniers joueurs vont de 10 à 17.
- `node tools/players.mjs <dossier>` : photos de studio des joueurs.
- `node tools/menus.mjs <dossier>` : vérifie que les menus tiennent sur les écrans de téléphone.
- `src/ui.js` : éléments des menus (barre d'onglets, vignettes, réglages, scène du joueur). `node tools/thumbs.mjs <dossier>` refait les vignettes de `assets/ui/`.
- Jeu en ligne : `src/duel.js` synchronise les deux moitiés du match (chaque téléphone reste maître de son joueur, la balle envoyée est un peu ralentie pour cacher le trajet du réseau), `src/net.js` relie les téléphones (WebRTC, rendez-vous et relais du service public PeerJS). Si le format des messages change, augmenter `PROTO` dans `src/main.js`.
- `node tools/net.mjs` : joue des matchs entiers sur de mauvais réseaux simulés et vérifie que les deux côtés sont d'accord.
- `node tools/coupe.mjs` : tirage et tableau du tournoi de doubles, copies abîmées. `node tools/tournoi.mjs <dossier>` : le tournoi seul, puis entre deux copies reliées, interrompu et repris. `node tools/defis.mjs <dossier> [echange|cibles|aces]` : les défis à deux entre deux copies reliées, abandon et coupure compris.
- `node tools/double.mjs` : matchs de double sans écran (tour de service, équilibre, longueur des échanges). `node tools/quatre.mjs <dossier>` : un double entier à l'écran.
- `node tools/equipe.mjs <dossier>` : deux copies reliées jouent dans la même équipe contre l'ordinateur.
- `node tools/duo.mjs <dossier>` : deux vraies copies du jeu se rejoignent par code et jouent (demande `npm i --no-save peer`).
- `node tools/friends.mjs <dossier>` : deux copies qui se sont déjà rencontrées s'invitent sans code (acceptée, refusée, annulée, absent, occupé).
- `node tools/view.mjs <dossier> [caméra]` : taille des joueurs à l'écran, et vérifie qu'ils restent dans l'image sur chaque court.
- `node tools/swing.mjs <dossier> [joueur]` : mesure chaque coup (précision du contact, enchaînement hanches, épaules, raquette, fluidité).
- `node tools/late.mjs [graine]` : rejoue les mêmes matchs simulés et vérifie que la raquette ne saute jamais d'une image à l'autre.
- `node tools/faces.mjs <dossier>` : planche des expressions du visage.
- Public : `python tools/bodies/build.py <clone de makehuman> --crowd` construit les douze spectateurs, `node tools/crowd.mjs <dossier>` les photographie, `python tools/bodies/atlas.py <dossier>` assemble `assets/crowd.webp`.
- `node tools/stands.mjs <dossier>` : photos des tribunes sur chaque court.
- `node tools/gait.mjs <dossier>` : vérifie la démarche (jambes sans à-coups ni croisement, pieds au sol).
- `vendor/three.module.min.js` : three.js r170 (licence MIT).
- `vendor/peerjs.min.js` : PeerJS 1.5.5 (licence MIT), chargé seulement pour le jeu en ligne.

## Carrière, joueur personnalisé, défis, ambiance

- `src/career.js` : le circuit (32 joueurs, 8 tournois par saison, classement sur les huit derniers), sans affichage. Sauvegarde : `ldf.car`.
- `src/drills.js` : les six défis de l'entraînement et leurs étoiles. Records : `ldf.def`.
- Joueur personnalisé : `cfg.kit` (visage, cheveux, couleurs, revers). `dressed()` dans `src/data.js` en fait un joueur, `src/body.js` repeint la tenue. En ligne, la tenue est envoyée à l'autre téléphone et contrôlée à l'arrivée.
- Arbitre : la voix française du téléphone (`TextToSpeech`), par le pont `LigneNative.speak`.
- Tests : `node tools/career.mjs` (sans navigateur), `node tools/plus.mjs <dossier>` (parcours complet), `node tools/looks.mjs <dossier>` (tenues).

## Déplacements mesurés sur de vrais athlètes

`src/gait.js` contient quatre foulées (course, pas chassés des deux côtés, pas arrière) mesurées sur des séquences de la base de Carnegie Mellon, et mélangées selon la vitesse et la direction. Pour la refaire : `python tools/mocap/export.py <cmu-mocap>/data`. Contrôle visuel : `node tools/steps.mjs <dossier>`.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## Caméras

- **En match :** six vues. Chacune se règle (hauteur, distance, angle, zoom, suivi) depuis la pause, les options ou un appui long sur le bouton caméra. Les réglages sont gardés vue par vue ; le joueur reste toujours dans l'image et le stick suit l'angle choisi.
- **En replay :** caméra libre (glisser, pincer, glisser à deux doigts ; stick droit, X et Y à la manette), cible au choix, quatre vitesses, avance image par image.

Calculs dans `src/camera.js`, contrôle avec `node tools/camera.mjs <dossier>`.

## Menus, leçons et profil

- Cinq onglets : Accueil, Jouer (match, carrière, tournoi, entraînement ; le dernier mode choisi est retenu), En ligne, Mon joueur (profil, apparence), Réglages (jeu, image, son, commandes).
- `src/lessons.js` : les cinq leçons de prise en main, proposées à l'accueil tant qu'aucun match n'a été joué, puis dans Entraînement et dans Réglages, Commandes.
- Profil : bilan et records de tous les modes (`ldf.rec`), derniers matchs (`ldf.last`).
- Test : `node tools/lessons.mjs <dossier>`.

## Lumière, vie du court, télévision et musique

- **Moment** (`src/venue.js`, table `LIGHT`) : lumière habituelle du court, matin, soir, nuit, ciel couvert, ou un moment tiré au sort à chaque match. La Halle, couverte, n'en tient pas compte.
- **Vie du court** (`src/alive.js`) : glissades et impacts marqués sur la terre battue, poussière, ramasseurs de balles. Les ramasseurs sont des photographies de deux corps MakeHuman animés comme les joueurs : `node tools/kids.mjs <dossier>` puis `python tools/bodies/kids.py <dossier>` refont `assets/kids.webp`.
- **Télévision** : ralenti automatique sur les plus beaux points (jamais en ligne), statistiques entre les jeux. Un réglage coupe les deux.
- **Musique des menus** (`src/audio.js`) : composée à la volée, muette pendant les matchs.
- Contrôle : `node tools/tv.mjs <dossier> [sky|life|tv]`.

## Visages et formes d'écran

- **Peau** (`src/body.js`) : grain fait sur le téléphone (`pores()`), lumière qui rougit au bord des ombres. Les pores sont coupés en qualité « Fluide ». **Yeux** : ombre de la paupière et reflet du ciel. **Barbe et sourcils** : poils dessinés un par un par `hairs()` dans `tools/bodies/build.py`.
- `node tools/screens.mjs <dossier>` joue un échange sur onze formes d'écran (petit téléphone, pliable, tablette, écran partagé, debout) et vérifie que rien n'est coupé ni superposé. `tools/menus.mjs` fait de même pour les menus, sur douze tailles ; sous 500 points de large, les longues listes défilent.

## Fluidité et détails physiques

- `src/lean.js` : silhouettes simplifiées pour les ombres et le joueur éloigné, décor fixe réuni en quelques objets, cadence (60 images par seconde sur un écran à 120 Hz, finesse d'image qui s'adapte et se retient dans `cfg.res`).
- `src/touch.js` : balle en feutre qui tourne avec son effet, filet souple (`hitNet`), filé de la raquette. Les appuis et les empreintes sont dans `src/alive.js`.
- `node tools/touch.mjs <dossier>` vérifie et photographie tout cela.

## Habillage

- Police Barlow Condensed (`assets/fonts/`, licence OFL jointe), chargée avant la construction des courts car elle sert aussi aux panneaux.
- `src/props.js` : chaise d'arbitre, bancs, parasols, caméras (un seul maillage), panneaux des partenaires (noms inventés), nom peint sur le court, écrans géants qui reprennent le score, halos des projecteurs.
- `flag()` dans `src/ui.js` dessine les drapeaux ; un joueur sans pays porte la couleur de son maillot.

## Personnalisation

- `src/data.js` décrit le joueur créé (`KIT`) : chaque choix est un petit nombre, 0 voulant dire « comme le visage choisi ». Une ancienne version du jeu ignore ce qu'elle ne connaît pas : le jeu à distance reste possible.
- `src/custom.js` fabrique sur le téléphone les coupes de cheveux, la peau et la barbe, les lunettes, les motifs et les initiales. La casquette et le bandeau de chaque visage viennent de `python tools/bodies/build.py <clone de makehuman> --extra`, chargés visage par visage.
- Quatre maillots se gagnent (`PATTERNS`) : étoiles des défis et tournois.
- Boutons tactiles : Réglages, Commandes, « Boutons » (taille, visibilité, place, main).
- Contrôles : `node tools/perso.mjs <dossier> [look|pad]`, `node tools/looks.mjs <dossier> [all|cuts|gear|shirts]`.

## Aide

- `src/guide.js` : les questions et leurs réponses (`HELP`), la visite guidée (`VISIT`), la lumière qui montre où toucher (`Guide`) et les conseils donnés entre deux points quand une même faute revient (`Coach`).
- Une question peut mener à l'endroit concerné (`show`), à une leçon (`lesson`) ou à un défi (`drill`). En pause, l'aide ne quitte jamais le match.
- Contrôle : `node tools/aide.mjs <dossier> [0-2]` suit toutes les questions, sur trois tailles d'écran.

## Jouer ensemble : voix, lien, séries

- **Voix** (`src/voice.js`) : une seconde liaison directe entre les deux téléphones, pour le son seul, négociée par les messages de la partie. Le micro est coupé au départ, se ferme quand on le coupe ou quand le jeu quitte l'écran, et rien n'est enregistré. Android n'accorde au jeu que le micro (`MainActivity.kt`).
- **Lien** (`docs/index.html`) : la page publiée par GitHub Pages (Settings, Pages, branche `main`, dossier `/docs`) ouvre `lignedefond://j/<code>`. Le code reste après le `#` : il n'est pas envoyé au site. Tant que la page n'est pas en ligne, le message explique le code à taper.
- **Démo** (`src/film.js`, essai : `node tools/film.mjs <dossier>`) : l'ordinateur joue les deux camps et présente le jeu en sept scènes. Rien n'est compté dans les bilans.
- **Lien d'installation** (`docs/installer.html`) : second lien du message d'invitation.
- **Aperçu du lien** (`docs/invitation.jpg`) : l'image affichée par WhatsApp, prise dans le jeu avec `node tools/invite.mjs <dossier>`.
- **Séries et avantage** : choisis par celui qui crée la partie ; `Score` (`src/rules.js`) reçoit l'avance de chacun. Une version antérieure à la 3.2 joue toujours, sans ces options.
- `PEER_DIR=<module peer> node tools/ensemble.mjs <dossier>` : tout cela entre deux copies du jeu, avec de faux micros.
