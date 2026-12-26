# Septante : lecture, étude et méditation

L'application est dans le dossier [app](app/). Elle contient tous les textes et fonctionne sans Internet, sans compte et sans publicité.

## L'ouvrir

### Sur Linux

Double-cliquez sur `app/index.html`, ou lancez `Ouvrir-Linux.sh` pour l'avoir dans sa propre fenêtre.

### Sur Windows

Copiez tout le dossier sur le PC (clé USB par exemple), puis double-cliquez sur `Ouvrir-Windows.bat` ou sur `app\index.html`.

### Sur Android et iPhone

1. Sur le téléphone, ouvrez <https://rdsa.alwaysdata.net/septante/>.
2. Installez-la :
   - **Android (Chrome)** : menu ⋮, puis « Installer l'application » ;
   - **iPhone (Safari)** : bouton Partager, puis « Sur l'écran d'accueil ».
3. Ouvrez l'application installée, puis Réglages. Attendez le message « Toute la Bible est sur cet appareil » (environ 30 Mo). Ensuite, elle fonctionne sans Internet.

Cette adresse est publique : toute personne qui la connaît peut lire la Bible avec l'application. Vos notes, elles, ne quittent jamais votre appareil.

## S'en servir

- **Lire** : touchez le nom du livre pour en changer. Cinq affichages : français, parallèle, mot à mot, grec, face à l'hébreu. Glissez le doigt pour changer de chapitre.
- **Comprendre un mot** : touchez un mot grec. Vous voyez son sens, sa grammaire expliquée et tous ses emplois.
- **Garder** : touchez le numéro d'un verset pour le surligner, le noter, le copier ou le méditer.
- **Chercher** : tapez, les résultats arrivent à chaque lettre. Plusieurs mots dans le désordre, une phrase entre guillemets, un mot à exclure (`-mot`), un mot grec, sa prononciation (`agapê`), une référence (`Jn 3.16`, `Isaïe 61 1-3`), un numéro Strong (`G26`) ou vos propres écrits.
- **Étudier** : tapez votre sujet. Vous y réunissez des mots grecs, des versets et vos réflexions.
- **Méditer** : écrivez une méditation, une révélation, une prière, ou enregistrez votre voix. Tout se garde pendant que vous écrivez.
- **Deux traditions** : les passages où la Septante et l'hébreu parlent autrement, face à face, avec la citation du Nouveau Testament.
- **Réglages** : lumière, pierre qui donne le style, mouvement, relief 3D, fils conducteurs, lecture, textes, recherche, voix, données.
- **Sauvegarder** : Réglages, Mes données, puis « Enregistrer une sauvegarde ». Le fichier se restaure sur un autre appareil. Faites-le régulièrement : effacer les données du navigateur efface aussi vos notes.

## Numérotation

L'application suit la Septante. Le psaume « Le Seigneur est mon berger » y porte le numéro 22, et non 23 ; l'application affiche les deux. Jérémie range ses chapitres autrement après le chapitre 25.

## Textes et licences

| Contenu | Source | Licence |
|---|---|---|
| AT grec | H. B. Swete, d'après le Codex Vaticanus (E. Wong, P. Amicarelli) | GPL 3 pour le fichier, texte du domaine public |
| AT français | P. Giguet, 1872, Wikisource | domaine public, CC BY-SA 4.0 |
| Analyse de l'AT | QuantForge LXX ; Open Scriptures | CC BY-SA 4.0 ; CC BY 4.0 |
| NT grec, analyse, lexique | STEPBible, Tyndale House Cambridge | CC BY 4.0 |
| NT français | Segond 1910 ; Darby (eBible.org) | domaine public |
| Écritures | Gentium Plus, SIL International ; Manjari, SMC | OFL |

Quand Giguet s'écarte du grec, ou qu'il a omis un verset, le verset est rendu d'après le grec et signalé dans l'application. La liste est dans `outils/corrections.tsv`. Le vis-à-vis hébreu est Segond 1910.

Ces licences permettent l'usage et le partage si les sources restent citées, ce que fait la page « Sources » de l'application.

## Reconstruire les données

```bash
python3 outils/1_telecharger.py sources
```

```bash
python3 outils/2_construire.py sources app/data
```

```bash
python3 outils/2b_hebreu.py sources app/data
```

```bash
python3 outils/3_verifier.py
```

Après une modification publiée, augmentez le numéro dans `app/version.js` pour que les téléphones se mettent à jour.

Le prompt qui décrit tout le projet est dans [PROMPT_MAITRE.md](PROMPT_MAITRE.md).

## Site en ligne

Adresse : <https://rdsa.alwaysdata.net/septante/>

- Lancer `./Publier.sh` envoie les changements sur GitHub (`D-O-Dev/septante`).
- Une tâche planifiée d'alwaysdata récupère GitHub toutes les 5 minutes dans `/home/rdsa/septante`. Le site sert le dossier `app`.
- Ne modifiez pas les fichiers directement sur le serveur : la mise à jour automatique s'arrêterait.
