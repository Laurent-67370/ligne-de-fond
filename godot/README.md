# Essai sous Godot

Un court, deux joueurs et un échange enregistré depuis le jeu, affichés par Godot 4.6.3. Rien ne s'y joue : c'est une comparaison d'image et de fluidité, séparée du jeu publié.

1. `node tools/godot/export.mjs godot <dossier du paquet npm three 0.170>` : exporte le décor, les joueurs et un échange (il change à chaque fois).
2. `cp icon.svg godot/`
3. `godot --headless --path godot --import`
4. `godot --headless --path godot --export-release Android essai.apk` (modèles d'exportation et clé de signature à fournir).
