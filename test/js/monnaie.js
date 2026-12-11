
// Caractéristiques des monnaies suisses (valeurs en centimes)
// Pièces : 5, 10, 20, 50 centimes, 1, 2, 5 francs — Billets : 10, 20, 50, 100, 200, 1000 francs
// Les hauteurs des pièces respectent les proportions des diamètres réels
// (5 c : 17,15 mm ; 10 c : 19,15 mm ; 20 c : 21,05 mm ; 50 c : 18,2 mm ; 1 fr. : 23,2 mm ; 2 fr. : 27,4 mm ; 5 fr. : 31,45 mm).
// Les billets ont tous la même hauteur ; seule leur largeur change, comme les vrais.
let monnaies = [
    { valeur: 5, hauteur: 0.84, fichier: '5-centimes.png', afficher: true },
    { valeur: 10, hauteur: 0.94, fichier: '10-centimes.png', afficher: true },
    { valeur: 20, hauteur: 1.03, fichier: '20-centimes.png', afficher: true },
    { valeur: 50, hauteur: 0.89, fichier: '50-centimes.png', afficher: true },
    { valeur: 100, hauteur: 1.14, fichier: '1-franc.png', afficher: true },
    { valeur: 200, hauteur: 1.34, fichier: '2-francs.png', afficher: true },
    { valeur: 500, hauteur: 1.54, fichier: '5-francs.png', afficher: true },
    { valeur: 1000, hauteur: 1.6, fichier: '10-francs.png', afficher: true },
    { valeur: 2000, hauteur: 1.6, fichier: '20-francs.png', afficher: true },
    { valeur: 5000, hauteur: 1.6, fichier: '50-francs.png', afficher: true },
    { valeur: 10000, hauteur: 1.6, fichier: '100-francs.png', afficher: true },
    { valeur: 20000, hauteur: 1.6, fichier: '200-francs.png', afficher: true },
    { valeur: 100000, hauteur: 1.6, fichier: '1000-francs.png', afficher: true }
]

// En dessous de cette valeur (en centimes), c'est une pièce ; au-delà, un billet.
// En Suisse, 5 francs est une pièce : le premier billet vaut 10 francs.
const seuilBillet = 1000;

// Plus petite pièce : 5 centimes. Les sommes sont arrondies au multiple de 5 centimes le plus proche.
const plusPetiteUnite = 5;

// Symbole affiché après les sommes (usage romand)
const symboleMonnaie = 'fr.';

// Hauteur en pixels
let hauteurRefModele = 50;
let hauteurRefMonnaie = 50;

// Chemin de l'image d'une monnaie. Si js/monnaie-images.js est chargé, les images y sont
// intégrées (data URI) : la capture d'écran fonctionne alors même en ouvrant index.html
// directement depuis le disque (Safari refuse sinon d'exporter le canevas).
function cheminMonnaie(monnaie) {
    if (typeof imagesMonnaie !== 'undefined' && imagesMonnaie[monnaie.fichier]) {
        return imagesMonnaie[monnaie.fichier];
    }
    return `monnaie/${monnaie.fichier}`;
}
