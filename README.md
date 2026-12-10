# JouBank Suisse 🇨🇭

Adaptation au **franc suisse** de JouBank (suite Éducajou, Arnaud Champollion, licence GNU GPL v3).

📧 **Contact pour cette adaptation** : jeanfrancois.blondelle@edu-vd.ch

📦 **Téléchargements (en ligne et local)** : dossier [`telechargements/`](telechargements/LISEZ-MOI.md).

## Modifications par rapport à JouBank d’origine

JouBank Suisse est une **version modifiée** de JouBank (Arnaud Champollion, suite Éducajou), distribuée comme l’original sous licence GNU GPL v3. Modifications réalisées en décembre 2026 par Jean-François Blondelle. Le détail daté se trouve dans le [journal des modifications (CHANGELOG.md)](CHANGELOG.md).

Principales modifications :

- **Mode Défis** pour travailler en autonomie : « Réaliser une somme », « Échanger » et « Rendre la monnaie », 7 niveaux, correction par l’ordinateur (voir plus bas).
- **Grouper / scinder** : calcul avec le moins de pièces et billets possible, correction de deux défauts de l’original, annulation (Ctrl+Z) et touche Retour arrière pour supprimer.
- **Interroger** : possibilité d’abandonner une interrogation (❌).
- **Safari et iPad** : sélection, clic droit et capture d’écran corrigés ; rechargement fiable après une mise à jour.
- **Pièces** : 5, 10, 20, 50 centimes (« ½ FR. »), 1, 2 et 5 francs (5 francs est une pièce).
- **Billets** : 10, 20, 50, 100, 200 et 1000 francs, tous de même hauteur et de largeur croissante, comme les vrais.
- **Arrondi à 5 centimes** dans le mode interrogation, avec un message explicatif pour l'élève.
- Usage romand : `12,35 fr.`, milliers séparés par une espace fine (`1 000 fr.`). Saisie acceptée : `12,35`, `12.35`, `12 fr. 35`, `1'000`.
- Pièces : photos des vraies pièces suisses, détourées (PNG dans `monnaie/`).
- Billets : images des billets de la 9e série marquées « SPECIMEN » (PNG dans `monnaie/`), orientées à l’horizontale. La mention SPECIMEN doit rester visible.
- Suppression du suivi statistique Matomo de la version d'origine.
- Capture d’écran (appareil photo) dessinée directement sur un canevas : elle fonctionne aussi dans Safari en ouvrant `index.html` depuis le disque. Les images des monnaies sont intégrées dans `js/monnaie-images.js` ; après avoir changé une image de `monnaie/`, lancer `python3 outils/integre_images.py`.
- Réglages modifiables dans `js/monnaie.js` (symbole, seuil pièce/billet, tailles).
- Le script Python `outils/genere_monnaie.py` peut produire des pièces et billets dessinés (SVG), en remplacement des images dans `monnaie/` (script : `outils/genere_monnaie.py`, à lancer avec `python3 outils/genere_monnaie.py monnaie`).

---

## Documentation de la version d'origine

🎓 **Accès en ligne** : https://educajou.forge.apps.education.fr/joubank/

---

## Vidéo de présentation (version de base en euros)

https://tube-numerique-educatif.apps.education.fr/w/hknYPKfKhHbkJ1U5X89rp1

## 📚 Description

**Joubank** est une application libre, simple et intuitive, permettant de représenter et manipuler des situations de monnaie à l’aide d’un plateau interactif avec compteur.

---

## ✨ Fonctionnalités principales

- Manipulation facile de monnaie via clic, glisser-déposer ou raccourcis claviers
- Affichage ou masquage du compteur et de la banque
- Filtrage des pièces/billets pour adapter l’interface selon le niveau
- Groupement de pièces/billets
- Création de zones avec compteurs individuels
- Téléchargement d'une capture d'écran (zone rognée automatiquement)
- Mode "interrogation" avec consigne et somme cible

---

## 🎮 Utilisation

### ➕ Ajouter de la monnaie

- Cliquez sur les pièces/billets de la banque ou faites-les glisser.
- **Raccourcis :**
  - `1` → 1 franc
  - `2` → 2 francs
  - `5` → 5 francs

### ✋ Manipuler / Supprimer

- Glissez-déposez les éléments sur le plateau à votre guise.
- Pour supprimer, plusieurs possibilités :
  - Glissez hors du plateau
  - Sélectionnez puis appuyez sur `SUPPR` ou sur la touche retour `⌫`
  - Utilisez le clic droit, puis "supprimer"
- Le bouton **corbeille** (ou `ESPACE`) vide tout le plateau.

### 👁️ Affichage

- Masquez la **banque** si elle gêne la lecture.
- Masquez ou affichez le **compteur** :
  - en cliquant dessus
  - ou avec la touche `V`

### 🧩 Groupement

- Sélectionnez plusieurs éléments puis cliquez sur **Grouper** ou appuyez sur `G`.
- Le clic droit permet aussi de grouper et d’afficher la somme sélectionnée.

### 🧱 Zones monétaires

- Créez des zones avec un **compteur dédié**.
- Chaque zone peut recevoir des éléments et être configurée individuellement. (masquage du compteur et/ou des monnaies).

### 📷 Capture d’écran

- Le bouton **Appareil photo** télécharge une image du plateau, automatiquement rognée à la zone utile.

### ❓ Mode interrogation

- Entrez une **somme à atteindre** : le compteur devient beige et affiche une consigne.
- Option : imposer une **solution optimale** (moins de pièces/billets).
- Cliquez sur **Valider** une fois la somme atteinte.
- Pour renoncer, cliquez sur ❌ à côté du compteur, ou videz le champ et validez.

---

## 🏅 Défis (travail en autonomie)

Le bouton **Défis** (coupe) permet à l’élève de travailler seul :

- 7 niveaux : jusqu’à 10 francs, jusqu’à 20 francs (passage de la dizaine), jusqu’à 50 francs, jusqu’à 100 francs (francs entiers), les centimes (5 centimes à 1 franc), francs et centimes (jusqu’à 20 francs), grandes sommes (jusqu’à 1000 francs, et jusqu’à 3000 francs dans « Échanger » pour utiliser le billet de 1000) ;
- les sommes sont écrites en mots, sans nombre à virgule (« 1 franc et 20 centimes ») ;
- trois activités : **Réaliser une somme** (la somme est écrite) et **Échanger** (un modèle avec beaucoup de pièces et billets est affiché à gauche du plateau ; l’élève refait la même somme à droite avec moins de pièces et de billets ; 1re erreur : la réponse est copiée en haut, l’élève refait la somme en bas ; 2e erreur : plateau vidé pour un dernier essai ; 3e erreur : sa réponse en haut, une solution en bas) et **Rendre la monnaie** (un prix et le billet ou la pièce donné par le client sont affichés à gauche ; l’élève pose la monnaie à rendre ; après 2 erreurs, une aide propose de partir du prix et de compléter jusqu’au montant payé ; une solution après 3 essais) ;
- séries de 5 sommes tirées au hasard, corrigées par l’ordinateur après un clic sur ✅ (« pas assez » / « trop », puis le montant posé au 2e essai, une solution après 3 essais) ;
- option « avec le moins de pièces et billets possible » (pour « Réaliser une somme » et « Rendre la monnaie ») ;
- étoiles (3 = 5 réussis du premier coup, 2 = 4, 1 = 2 ou 3), meilleur résultat mémorisé par niveau sur l’appareil ;
- seules les pièces et billets cochés dans « Monnaies disponibles » sont utilisés. Le ❌ à côté du compteur arrête les défis.

---

## 🖼️ Crédits des images

- **Pièces** : d’après la photo « [CHF coins.jpg](https://commons.wikimedia.org/wiki/File:CHF_coins.jpg) » de MadGeographer sur Wikimedia Commons, dans le domaine public (montage des fichiers Fünfrappen.jpg, Zehnrappen.jpg, Zwanzigrappen.jpg, Fünfzigrappen.jpg, Einfranken.jpg, Zweifranken.jpg et Fünffranken.jpg).
- **Billets** : images SPECIMEN des billets de la 9e série de la [Banque nationale suisse](https://www.snb.ch/).

---

## 🧑‍💻 Licence

**Joubank** – Arnaud Champollion  
Licence : [GNU/GPL](https://www.gnu.org/licenses/gpl-3.0.html)

**JouBank Suisse** (adaptation) – Jean-François Blondelle – jeanfrancois.blondelle@edu-vd.ch  
Même licence : [GNU/GPL](https://www.gnu.org/licenses/gpl-3.0.html)

La police utilisée pour le compteur est **Teleindicadore**, sous licence *Public Licence*.

---

## 📦 Bibliothèques utilisées

La version d'origine utilisait **dom-to-image** (licence MIT) pour la capture d'écran. JouBank Suisse la remplace par un dessin direct sur un canevas (fonction `creerImage` dans `js/main.js`) et ne l'utilise plus.
