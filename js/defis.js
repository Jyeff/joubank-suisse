// =====================================================================
// JouBank Suisse : mode « Défis »
// L'élève réalise seul des sommes tirées au hasard ; la machine corrige.
// =====================================================================

const niveauxDefis = [
    { titre: 'Jusqu’à 10 francs',   texte: 'des francs entiers, avec les pièces (par ex. 7 francs)',                min: 100,   max: 900,    pas: 100, cle: 0 },
    // Niveau intermédiaire : le passage de la dizaine (le billet de 10 = une dizaine)
    { titre: 'Jusqu’à 20 francs',   texte: 'des francs entiers, avec le billet de 10 et les pièces (par ex. 14 francs)', min: 1100, max: 2000, pas: 100, cle: 'v20' },
    { titre: 'Jusqu’à 50 francs',   texte: 'des francs entiers, avec des billets de 10 et 20 (par ex. 36 francs)',  min: 2100,  max: 5000,   pas: 100, cle: 1 },
    { titre: 'Jusqu’à 100 francs',  texte: 'des francs entiers, avec tous les billets jusqu’à 100 (par ex. 84 francs)', min: 5100, max: 10000, pas: 100, cle: 2 },
    { titre: 'Les centimes',        texte: 'de 5 centimes à 1 franc (par ex. 65 centimes)',                         min: 5,     max: 100,    pas: 5, cle: 3 },
    { titre: 'Francs et centimes',  texte: 'jusqu’à 20 francs (par ex. 12 francs et 35 centimes)',                  min: 105,   max: 1995,   pas: 5, centimes: true, cle: 4 },
    { titre: 'Grandes sommes',      texte: 'jusqu’à 1000 francs, avec ou sans centimes (par ex. 457 francs et 50 centimes)', min: 10000, max: 100000, pas: 5, cle: 5,
      // En « Échanger », on va jusqu'à 3000 francs pour utiliser aussi le billet de 1000
      maxEchange: 300000, texteEchange: 'jusqu’à 3000 francs, avec ou sans centimes (par ex. 2135 francs)' },
];

// Défis « Rendre la monnaie » : un prix, un paiement, l'élève rend la monnaie
const niveauxMonnaie = [
    { titre: 'Jusqu’à 10 francs',  texte: 'prix en francs entiers, le client paie avec 5 ou 10 francs (par ex. 7 francs payés avec 10 francs)', min: 100,  max: 900,   pas: 100, paiements: [500, 1000], cle: 0 },
    { titre: 'Jusqu’à 20 francs',  texte: 'prix en francs entiers, le client paie avec un billet de 20 (par ex. 13 francs payés avec 20 francs)', min: 1100, max: 1900, pas: 100, paiements: [2000], cle: 'v20' },
    { titre: 'Jusqu’à 50 francs',  texte: 'prix en francs entiers, le client paie avec un billet de 50',  min: 2100, max: 4900,  pas: 100, paiements: [5000], cle: 1 },
    { titre: 'Jusqu’à 100 francs', texte: 'prix en francs entiers, le client paie avec un billet de 50 ou de 100', min: 2100, max: 9900,  pas: 100, paiements: [5000, 10000], cle: 2 },
    { titre: 'Les centimes',       texte: 'prix en centimes, le client paie avec 1 ou 2 francs (par ex. 65 centimes payés avec 1 franc)', min: 5, max: 95, pas: 5, paiements: [100, 200], cle: 3 },
    { titre: 'Francs et centimes', texte: 'prix jusqu’à 20 francs (par ex. 12 francs et 35 centimes payés avec 20 francs)', min: 105, max: 1995, pas: 5, centimes: true, paiements: [200, 500, 1000, 2000], cle: 4 },
    { titre: 'Grandes sommes',     texte: 'prix jusqu’à 1000 francs, le client paie avec un billet de 200 ou de 1000', min: 10500, max: 99500, pas: 500, paiements: [20000, 100000], cle: 5 },
];

function niveauxDuType(type) {
    return type === 'monnaie' ? niveauxMonnaie : niveauxDefis;
}

// Tire un prix et le billet (ou la pièce) donné par le client
function tireAchat(niveau) {
    const affichees = monnaiesAffichees();
    const valeursAffichees = affichees.map(m => m.valeur);
    for (let essai = 0; essai < 200; essai++) {
        const nbPas = Math.floor((niveau.max - niveau.min) / niveau.pas);
        const prix = niveau.min + niveau.pas * Math.floor(Math.random() * (nbPas + 1));
        if (niveau.centimes && prix % 100 === 0) { continue; }
        if (defi.deja && defi.deja.includes(prix)) { continue; }
        const possibles = niveau.paiements.filter(v => v > prix && valeursAffichees.includes(v));
        if (possibles.length === 0) { continue; }
        // Le plus souvent, le client paie avec le plus petit billet qui suffit
        const paiement = Math.random() < 0.7 ? possibles[0] : possibles[Math.floor(Math.random() * possibles.length)];
        const rendu = paiement - prix;
        if (!meilleureDecomposition(rendu, affichees)) { continue; }
        return { prix, paiement, rendu };
    }
    return null;
}

// Mots adaptés à ce qui est vraiment présent : pièces, billets, ou pièces et billets
function sortesMonnaie(valeurs) {
    const pieces = valeurs.some(v => v < seuilBillet);
    const billets = valeurs.some(v => v >= seuilBillet);
    if (pieces && billets) { return { les: 'pièces et billets', de: 'de pièces et de billets', des: 'des pièces et des billets' }; }
    if (billets) { return { les: 'billets', de: 'de billets', des: 'des billets' }; }
    return { les: 'pièces', de: 'de pièces', des: 'des pièces' };
}

// « 9 pièces », « 1 billet », « 7 pièces et billets »
function nombreMonnaies(valeurs) {
    const n = valeurs.length;
    const pieces = valeurs.some(v => v < seuilBillet);
    const billets = valeurs.some(v => v >= seuilBillet);
    if (pieces && billets) { return `${n} pièces et billets`; }
    const mot = billets ? 'billet' : 'pièce';
    return `${n} ${mot}${n > 1 ? 's' : ''}`;
}

// Sortes de monnaie utiles pour ce défi (modèle et solution)
function sortesDuDefi() {
    const modele = defi.type === 'echange' ? defi.modele : [];
    return sortesMonnaie([...modele, ...defi.solution.map(m => m.valeur)]);
}

// Valeurs des pièces et billets posés sur le plateau
function valeursReponse() {
    return [...dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie')].map(c => c.valeur);
}

// Pastille « Aide » : ampoule allumée dessinée (intégrée, rien à charger) et mot Aide en blanc sur vert
const pastilleAide = '<div class="ligneAide"><span class="pastilleAide"><span class="ampouleAide"><img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Cg stroke=%22%23f2a900%22 stroke-width=%223.5%22 stroke-linecap=%22round%22%3E%3Cline x1=%2232%22 y1=%223%22 x2=%2232%22 y2=%229%22/%3E%3Cline x1=%2211%22 y1=%2211%22 x2=%2215.5%22 y2=%2215.5%22/%3E%3Cline x1=%2253%22 y1=%2211%22 x2=%2248.5%22 y2=%2215.5%22/%3E%3Cline x1=%223%22 y1=%2230%22 x2=%229%22 y2=%2230%22/%3E%3Cline x1=%2261%22 y1=%2230%22 x2=%2255%22 y2=%2230%22/%3E%3C/g%3E%3Cpath d=%22M32 13 C22 13 16 20.5 16 29 C16 35 19 39 22.5 42.5 C24.5 44.5 25 46.5 25 49 L39 49 C39 46.5 39.5 44.5 41.5 42.5 C45 39 48 35 48 29 C48 20.5 42 13 32 13 Z%22 fill=%22%23ffe14d%22 stroke=%22%23c98a00%22 stroke-width=%222.5%22/%3E%3Cpath d=%22M27 40 Q32 30 37 40%22 fill=%22none%22 stroke=%22%23e08a00%22 stroke-width=%222%22/%3E%3Cellipse cx=%2225%22 cy=%2225%22 rx=%223%22 ry=%225%22 fill=%22%23fff8c4%22 transform=%22rotate%2825 25 25%29%22/%3E%3Crect x=%2225%22 y=%2249%22 width=%2214%22 height=%224%22 rx=%221.5%22 fill=%22%239aa3ad%22 stroke=%22%236b737c%22 stroke-width=%221.5%22/%3E%3Crect x=%2225.5%22 y=%2253%22 width=%2213%22 height=%224%22 rx=%221.5%22 fill=%22%23b9c0c7%22 stroke=%22%236b737c%22 stroke-width=%221.5%22/%3E%3Cpath d=%22M28 57 L36 57 L34 61 L30 61 Z%22 fill=%22%236b737c%22/%3E%3C/svg%3E" alt=""></span>Aide</span></div>';

// Pastille « Solution » : même style, en bleu, avec une coche dessinée
const pastilleSolution = '<div class="ligneAide"><span class="pastilleAide pastilleSolution"><span class="ampouleAide"><img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Ccircle cx=%2232%22 cy=%2232%22 r=%2226%22 fill=%22%23e3f0fa%22 stroke=%22%231d6fa8%22 stroke-width=%224%22/%3E%3Cpath d=%22M19 33 L28 42 L46 22%22 fill=%22none%22 stroke=%22%231d6fa8%22 stroke-width=%227%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E" alt=""></span>Solution</span></div>';

// Aide adaptée à la situation : quelles sortes de monnaie, et par quel palier commencer
function aideMonnaie(reponse) {
    const valeurs = defi.solution.map(m => m.valeur);
    const sortes = sortesMonnaie(valeurs).des;
    let aide = `${pastilleAide}Pars du prix, <strong>${sommeEnMots(defi.prix)}</strong>, et ajoute ${sortes} jusqu’à arriver à <strong>${sommeEnMots(defi.paiement)}</strong>.`;
    // Premier palier : le prix arrondi à la dizaine de centimes, au franc, à la dizaine de francs…
    for (const unite of [10, 100, 1000, 10000]) {
        if (defi.prix % unite === 0) { continue; }
        const palier = Math.ceil(defi.prix / unite) * unite;
        if (palier < defi.paiement) { aide += `<br>Commence par arriver à <strong>${sommeEnMots(palier)}</strong>.`; }
        break;
    }
    if (reponse > 0) {
        const atteint = defi.prix + reponse;
        aide += atteint < defi.paiement
            ? `<br>Avec ta réponse, on arrive à ${sommeEnMots(atteint)} : ce n’est pas encore ${sommeEnMots(defi.paiement)}.`
            : `<br>Avec ta réponse, on arrive à ${sommeEnMots(atteint)} : c’est plus que ${sommeEnMots(defi.paiement)}.`;
    }
    return aide;
}

// Images des pièces et billets, pour illustrer une solution dans un message
function imageMonnaieMessage(valeur, facteur = 1) {
    const monnaie = monnaies.find(m => m.valeur === valeur);
    const hauteur = Math.round(50 * facteur * monnaie.hauteur * (valeur >= seuilBillet ? 0.7 : 0.9));
    const classe = valeur >= seuilBillet ? 'imageCalcul billetModele' : 'imageCalcul';
    return `<img src="${cheminMonnaie(monnaie)}" alt="${sommeEnMots(valeur)}" class="${classe}" style="height:${hauteur}px">`;
}

// Une solution illustrée : les pièces et billets identiques sont regroupés (« 3 × [image] »)
function solutionIllustree(solution) {
    // Chaque pièce et chaque billet est montré ; plus réduits quand il y en a beaucoup
    const n = solution.length;
    const facteur = n <= 6 ? 1 : n <= 10 ? 0.75 : 0.6;
    // Un signe + entre chaque pièce et chaque billet
    return '<div class="calculSolution">' + solution.map(m => imageMonnaieMessage(m.valeur, facteur)).join('<span class="plusSolution">+</span>') + '</div>';
}

// Une solution en lignes : « 1 pièce de 50 centimes » avec l'image juste à côté
function solutionEnLignes(solution) {
    const groupes = [];
    solution.forEach(m => {
        const dernier = groupes[groupes.length - 1];
        if (dernier && dernier.valeur === m.valeur) { dernier.nombre += 1; }
        else { groupes.push({ valeur: m.valeur, nombre: 1 }); }
    });
    const beaucoup = solution.length > 7;
    return '<div class="lignesSolution">' + groupes.map(g => {
        const sorte = g.valeur >= seuilBillet ? 'billet' : 'pièce';
        const texte = `${g.nombre} ${sorte}${g.nombre > 1 ? 's' : ''} de ${sommeEnMots(g.valeur)}`;
        return `<span class="texteLigneSolution">${texte}</span><span class="imageLigneSolution">${imageMonnaieMessage(g.valeur, g.valeur >= seuilBillet ? (beaucoup ? 0.45 : 0.6) : (beaucoup ? 0.7 : 0.95)).repeat(g.nombre)}</span>`;
    }).join('') + '</div>';
}

// « Rendre la monnaie » : on part du prix et on ajoute chaque pièce jusqu'au paiement
function calculIllustre() {
    const valeurs = defi.solution.map(m => m.valeur).sort((a, b) => a - b);
    // On part du prix, puis une ligne par pièce : « + [pièce] → 19 francs »
    let total = defi.prix;
    let html = `<div class="departCalcul">On part du prix : <strong>${sommeEnMots(total)}</strong></div><div class="calculEtapes">`;
    // Une ligne par pièce ou billet, plus petits quand il y en a beaucoup
    const facteur = valeurs.length > 6 ? 0.55 : valeurs.length > 4 ? 0.7 : 0.9;
    valeurs.forEach(v => {
        total += v;
        html += `<span class="signeCalcul">+</span><span class="groupeCalcul">${imageMonnaieMessage(v, facteur)}</span><span class="signeCalcul">→</span><span class="etapeCalcul">${sommeEnMots(total)}</span>`;
    });
    return html + '</div>';
}

function nomPaiement(valeur) {
    const sorte = valeur >= seuilBillet ? 'un billet' : 'une pièce';
    return `${sorte} de ${sommeEnMots(valeur)}`;
}

// Colonne de gauche : le ticket de caisse (prix + ce que donne le client)
function afficheAchat() {
    const conteneur = dom.divModeleDefi;
    conteneur.innerHTML = `<div class="ticketMonnaie">
            <div class="ligneTicket">Prix à payer :</div>
            <div class="prixTicket">${sommeEnMots(defi.prix)}</div>
            <div class="ligneTicket">Le client donne :</div>
        </div>`;
    const zone = document.createElement('div');
    zone.className = 'piecesModele';
    defi.modele.forEach(valeur => {
        const monnaie = monnaies.find(m => m.valeur === valeur);
        const image = document.createElement('img');
        image.src = cheminMonnaie(monnaie);
        image.className = valeur >= seuilBillet ? 'imageModele billetModele' : 'imageModele';
        image.draggable = false;
        image.style.height = `${hauteurRefMonnaie * monnaie.hauteur}px`;
        zone.appendChild(image);
    });
    conteneur.appendChild(zone);
    const fin = document.createElement('div');
    fin.className = 'ligneTicket consigneTicket';
    fin.innerHTML = 'À droite, pose la monnaie à lui rendre.';
    conteneur.appendChild(fin);
    if (!conteneur.isConnected) { dom.divZoneMonnaie.appendChild(conteneur); }
    ajusteTailleModele();
}

const nbDefisParSerie = 5;

let defi = { actif: false };
let typeDefiChoisi = 'somme';   // 'somme', 'echange' ou 'monnaie'
const maxElementsModele = 14;

// Le modèle et la copie ne sont placés dans le plateau que pendant un défi « échange »
dom.divModeleDefi.remove();
dom.divCopieDefi.remove();
dom.divConsigneDefi.remove();

// Consigne du défi « Réaliser une somme », affichée en permanence en haut du plateau
function afficheConsigne(html) {
    dom.divConsigneDefi.innerHTML = html;
    document.body.classList.add('avecConsigne');
    if (!dom.divConsigneDefi.isConnected) { dom.divZoneMonnaie.appendChild(dom.divConsigneDefi); }
}

function retireConsigne() {
    document.body.classList.remove('avecConsigne');
    dom.divConsigneDefi.remove();
}

// ---------- Copie figée d'une réponse (défi « échange ») ----------

function afficheCopie(valeurs, titre) {
    const conteneur = dom.divCopieDefi;
    conteneur.innerHTML = `<div class="titreCopie">${titre}</div>`;
    const zone = document.createElement('div');
    zone.className = 'piecesModele';
    [...valeurs].sort((a, b) => b - a).forEach(valeur => {
        const monnaie = monnaies.find(m => m.valeur === valeur);
        const image = document.createElement('img');
        image.src = cheminMonnaie(monnaie);
        image.className = valeur >= seuilBillet ? 'imageModele billetModele' : 'imageModele';
        image.draggable = false;
        image.dataset.hauteur = hauteurRefMonnaie * monnaie.hauteur;
        zone.appendChild(image);
    });
    conteneur.appendChild(zone);
    document.body.classList.add('avecCopie');
    if (!conteneur.isConnected) { dom.divZoneMonnaie.appendChild(conteneur); }
    const images = [...zone.querySelectorAll('img')];
    for (let echelle = 0.8; echelle >= 0.3; echelle -= 0.1) {
        images.forEach(image => { image.style.height = `${image.dataset.hauteur * echelle}px`; });
        if (zone.offsetTop + zone.scrollHeight <= conteneur.clientHeight - 6) { break; }
    }
}

function retireCopie() {
    document.body.classList.remove('avecCopie');
    dom.divCopieDefi.remove();
}


function choisitTypeDefi(type) {
    typeDefiChoisi = type;
    dom.boutonTypeSomme.classList.toggle('choisi', type === 'somme');
    dom.boutonTypeEchange.classList.toggle('choisi', type === 'echange');
    dom.boutonTypeMonnaie.classList.toggle('choisi', type === 'monnaie');
    // L'option « le moins possible » ne concerne pas « Échanger » (c'est déjà le but)
    dom.optionDefiOptimal.classList.toggle('hide', type === 'echange');
    afficheNiveaux();
}

// Somme écrite en mots, sans nombre à virgule : « 1 franc et 20 centimes »
function sommeEnMots(centimes) {
    const francs = Math.floor(centimes / 100);
    const reste = centimes % 100;
    const parties = [];
    if (francs > 0) { parties.push(`${formateFrancs(francs)} franc${francs > 1 ? 's' : ''}`); }
    if (reste > 0 || francs === 0) { parties.push(`${reste} centime${reste > 1 ? 's' : ''}`); }
    return parties.join(' et ');
}

// ---------- Choix du niveau ----------

function ouvreDefis() {
    if (!dom.divPanneau.classList.contains('cache')) { cache(dom.divPanneau); }
    fermeMessage();
    afficheNiveaux();
    dom.divDefis.classList.remove('hide');
    dom.darkbox.classList.remove('hide');
    positionneFenetreDefis();
    majIndiceDefilement();
}

// La fenêtre des Défis s'ouvre au centre du plateau de jeu (la zone où l'on pose
// les pièces et les billets), en portrait comme en paysage, et l'occupe au mieux :
// on essaie plusieurs largeurs et on garde celle qui permet le plus grand agrandissement.
function positionneFenetreDefis() {
    const fenetre = dom.divDefis;
    if (fenetre.classList.contains('hide')) { return; }
    const plateau = document.getElementById('divZoneMonnaie').getBoundingClientRect();
    const parent = (fenetre.offsetParent || document.body).getBoundingClientRect();
    const marge = 12;
    const largeurDispo = plateau.width - 2 * marge;
    const hauteurDispo = plateau.height - 2 * marge;
    fenetre.style.transform = 'none';
    fenetre.style.transformOrigin = 'top left';
    fenetre.style.maxHeight = 'none';
    fenetre.style.maxWidth = 'none';
    let meilleur = null;
    for (let largeur = 560; largeur <= 1200; largeur += 20) {
        fenetre.style.width = `${largeur}px`;
        const l = fenetre.offsetWidth;
        const h = fenetre.offsetHeight;
        const echelle = Math.min(largeurDispo / l, hauteurDispo / h, 1.6);
        if (!meilleur || echelle >= meilleur.echelle - 0.005) { meilleur = { largeur, echelle }; }
    }
    fenetre.style.width = `${meilleur.largeur}px`;
    let echelle = Math.floor(meilleur.echelle * 100) / 100;
    if (echelle < 0.8) {
        echelle = 0.8;
        fenetre.style.maxHeight = `${Math.floor(hauteurDispo / echelle)}px`;
    }
    const largeurReelle = fenetre.offsetWidth * echelle;
    const hauteurReelle = fenetre.offsetHeight * echelle;
    fenetre.style.left = `${Math.round(plateau.left - parent.left + (plateau.width - largeurReelle) / 2)}px`;
    fenetre.style.top = `${Math.round(plateau.top - parent.top + (plateau.height - hauteurReelle) / 2)}px`;
    fenetre.style.transform = echelle !== 1 ? `scale(${echelle})` : 'none';
}

function cleMeilleur(niveau, optimal) {
    const type = typeDefiChoisi === 'somme' ? '' : typeDefiChoisi + '-';
    // Clé stable par niveau : les étoiles déjà gagnées restent attachées au bon niveau
    const definition = niveauxDuType(typeDefiChoisi)[niveau];
    const cle = definition && definition.cle !== undefined ? definition.cle : niveau;
    return `defi-${type}${cle}-${optimal ? 'optimal' : 'libre'}`;
}

function litMeilleur(niveau, optimal) {
    try { return parseInt(localStorage.getItem(prefixeAppli + '-' + cleMeilleur(niveau, optimal))) || 0; }
    catch (e) { return 0; }
}

function ecritMeilleur(niveau, optimal, etoiles) {
    try { localStorage.setItem(prefixeAppli + '-' + cleMeilleur(niveau, optimal), etoiles); } catch (e) { }
}

function texteEtoiles(n) {
    return '⭐'.repeat(n) + '<span class="etoileVide">☆</span>'.repeat(3 - n);
}

function optionOptimaleActive() {
    return typeDefiChoisi !== 'echange' && dom.checkBoxDefiOptimal.checked;
}

function afficheNiveaux() {
    const optimal = optionOptimaleActive();
    dom.listeNiveaux.innerHTML = '';
    niveauxDuType(typeDefiChoisi).forEach((niveau, index) => {
        const bouton = document.createElement('button');
        bouton.className = 'boutonNiveau';
        bouton.innerHTML = `<span class="texteNiveau"><strong>Niveau ${index + 1} : ${niveau.titre}</strong><br>${typeDefiChoisi === 'echange' && niveau.texteEchange ? niveau.texteEchange : niveau.texte}</span>
            <span class="etoilesNiveau">${texteEtoiles(litMeilleur(index, optimal))}</span>`;
        bouton.onclick = () => demarreDefis(index);
        dom.listeNiveaux.appendChild(bouton);
    });
    positionneFenetreDefis();
    majIndiceDefilement();
}

// Montre « D'autres niveaux plus bas » tant que le bas de la liste n'est pas visible
function majIndiceDefilement() {
    const contenu = dom.divDefis.querySelector('.contenu-lightbox');
    const indice = document.getElementById('indiceDefilement');
    if (!contenu || !indice) { return; }
    const dernier = dom.listeNiveaux.lastElementChild;
    if (!dernier) { indice.classList.remove('visible'); return; }
    const cache = dernier.getBoundingClientRect().bottom > contenu.getBoundingClientRect().bottom + 2;
    indice.classList.toggle('visible', cache);
}
function suitDefilementNiveaux() {
    const contenu = document.querySelector('#divDefis .contenu-lightbox');
    if (contenu) { contenu.addEventListener('scroll', majIndiceDefilement); }
    // Sur iPad, après une rotation, la page met un moment à prendre sa nouvelle taille :
    // on recalcule tout de suite, puis encore un peu plus tard.
    const recalculeFenetre = () => { positionneFenetreDefis(); majIndiceDefilement(); };
    const recalculeApresRotation = () => { recalculeFenetre(); [150, 400, 800].forEach(d => setTimeout(recalculeFenetre, d)); };
    window.addEventListener('resize', recalculeApresRotation);
    window.addEventListener('orientationchange', recalculeApresRotation);
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', recalculeApresRotation); }
}
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', suitDefilementNiveaux); }
else { suitDefilementNiveaux(); }

// ---------- Déroulement d'une série ----------

function tireCible(niveau) {
    const affichees = monnaiesAffichees();
    for (let essai = 0; essai < 200; essai++) {
        const max = typeDefiChoisi === 'echange' && niveau.maxEchange ? niveau.maxEchange : niveau.max;
        const nbPas = Math.floor((max - niveau.min) / niveau.pas);
        const cible = niveau.min + niveau.pas * Math.floor(Math.random() * (nbPas + 1));
        if (niveau.centimes && cible % 100 === 0) { continue; }
        if (defi.deja && defi.deja.includes(cible)) { continue; }
        if (!meilleureDecomposition(cible, affichees)) { continue; }
        if (typeDefiChoisi === 'echange' && !decompositionLongue(cible)) { continue; }
        return cible;
    }
    return null;
}

// Une décomposition avec beaucoup de pièces et billets (pour le modèle),
// obtenue en découpant des éléments de la meilleure décomposition.
function decompositionLongue(cible) {
    const valeurs = meilleureDecomposition(cible, monnaiesAffichees()).map(m => m.valeur);
    const minimum = valeurs.length;
    const objectif = Math.min(maxElementsModele, minimum + 3 + Math.floor(Math.random() * 4));
    for (let essai = 0; essai < 60 && valeurs.length < objectif; essai++) {
        const index = Math.floor(Math.random() * valeurs.length);
        const morceaux = calculeScission(valeurs[index]);
        if (!morceaux || valeurs.length - 1 + morceaux.length > maxElementsModele) { continue; }
        valeurs.splice(index, 1, ...morceaux.map(m => m.valeur));
    }
    return valeurs.length > minimum ? valeurs.sort((a, b) => b - a) : null;
}

function afficheModele() {
    const conteneur = dom.divModeleDefi;
    conteneur.innerHTML = `<div class="titreModele">Modèle : ${nombreMonnaies(defi.modele)}</div>`;
    const zone = document.createElement('div');
    zone.className = 'piecesModele';
    defi.modele.forEach(valeur => {
        const monnaie = monnaies.find(m => m.valeur === valeur);
        const image = document.createElement('img');
        image.src = cheminMonnaie(monnaie);
        image.className = valeur >= seuilBillet ? 'imageModele billetModele' : 'imageModele';
        image.draggable = false;
        image.style.height = `${hauteurRefMonnaie * monnaie.hauteur}px`;
        zone.appendChild(image);
    });
    conteneur.appendChild(zone);
    if (!conteneur.isConnected) { dom.divZoneMonnaie.appendChild(conteneur); }
    ajusteTailleModele();
}

// Réduit les images du modèle si elles ne tiennent pas dans la colonne
function ajusteTailleModele() {
    const conteneur = dom.divModeleDefi;
    const zone = conteneur.querySelector('.piecesModele');
    if (!zone || !conteneur.isConnected) { return; }
    const bas = conteneur.querySelector('.consigneTicket');
    const images = [...zone.querySelectorAll('img')];
    for (let echelle = 1; echelle >= 0.4; echelle -= 0.1) {
        images.forEach((image, i) => {
            const monnaie = monnaies.find(m => m.valeur === defi.modele[i]);
            image.style.height = `${hauteurRefMonnaie * monnaie.hauteur * echelle}px`;
        });
        const hauteurBas = bas ? bas.offsetHeight + 10 : 0;
        if (zone.offsetTop + zone.scrollHeight + hauteurBas <= conteneur.clientHeight - 10) { break; }
    }
}

window.addEventListener('resize', () => { if (defi.actif && defi.modele) { ajusteTailleModele(); } });

function demarreDefis(index) {
    ferme(dom.divDefis);
    defi = {
        actif: true,
        niveau: index,
        optimal: optionOptimaleActive(),
        numero: 0,
        reussis: 0,
        deja: [],
        type: typeDefiChoisi,
    };
    document.body.classList.add('modeDefi');
    // « Échanger » et « Rendre la monnaie » utilisent la colonne de gauche
    document.body.classList.toggle('modeEchange', defi.type !== 'somme');
    document.body.classList.toggle('modeMonnaie', defi.type === 'monnaie');
    defiSuivant();
}

function defiSuivant() {
    const niveau = niveauxDuType(defi.type)[defi.niveau];
    let cible;
    if (defi.type === 'monnaie') {
        const achat = tireAchat(niveau);
        cible = achat ? achat.rendu : null;
        if (achat) { defi.prix = achat.prix; defi.paiement = achat.paiement; }
    } else {
        cible = tireCible(niveau);
    }
    if (cible === null) {
        arreteDefis();
        afficheMessage("Impossible de créer ce défi avec les pièces et billets affichés. Demande à ton enseignant·e de vérifier les « Monnaies disponibles ».");
        return;
    }
    defi.numero += 1;
    defi.essais = 0;
    defi.resolu = false;
    defi.cible = cible;
    defi.deja.push(defi.type === 'monnaie' ? defi.prix : cible);
    defi.solution = meilleureDecomposition(cible, monnaiesAffichees());
    defi.modele = defi.type === 'echange' ? decompositionLongue(cible)
        : defi.type === 'monnaie' ? [defi.paiement] : null;

    retireCopie();
    // Le bandeau de consigne n'apparaît qu'une fois la grande fenêtre fermée (« C'est parti ! »)
    retireConsigne();
    const bandeau = defi.type === 'somme'
        ? `Réalise <strong>${sommeEnMots(cible)}</strong>${defi.optimal ? ` avec le moins ${sortesDuDefi().de} possible` : ''}, puis clique sur ✅.`
        : null;
    if (defi.type === 'monnaie') { afficheAchat(); }
    else if (defi.modele) { afficheModele(); }
    raz();
    sommeInterrogee = cible;
    sommeAvecLeMoinsDelements = defi.solution.map(m => m.valeur);
    dom.spanCompteur.classList.remove('juste', 'faux');
    dom.spanCompteur.classList.add('interroger');
    majCompteur(cible);
    majBandeauDefi();

    const sortes = sortesDuDefi();
    const consigne = defi.optimal ? ` <strong>avec le moins ${sortes.de} possible</strong>` : '';
    const texte = defi.type === 'monnaie'
        ? `Un client achète un objet à <strong>${sommeEnMots(defi.prix)}</strong>.<br>
           Il paie avec <strong>${nomPaiement(defi.paiement)}</strong>.<br><br>
           Pose sur le plateau la <strong>monnaie à lui rendre</strong>${consigne}, puis clique sur ✅.`
        : defi.type === 'echange'
        ? `À gauche, le modèle contient <strong>${nombreMonnaies(defi.modele)}</strong>.<br>
           À droite, refais <strong>la même somme</strong> ${defi.optimal ? `<strong>avec le moins ${sortes.de} possible</strong>` : `avec <strong>moins ${sortes.de}</strong>`}, puis clique sur ✅.`
        : `Réalise <strong>${sommeEnMots(cible)}</strong>${consigne}, puis clique sur ✅.`;
    afficheMessage(`<strong>Défi ${defi.numero} sur ${nbDefisParSerie}</strong><br><br>${texte}`,
        [{ texte: "C'est parti !", principal: true, action: () => { if (bandeau && defi.actif) { afficheConsigne(bandeau); } } }]);
}

function majBandeauDefi() {
    if (!defi.actif) { dom.spanDefi.innerText = ''; return; }
    dom.spanDefi.innerText = defi.type === 'monnaie'
        ? `Défi ${defi.numero}/${nbDefisParSerie} : rends la monnaie`
        : defi.type === 'echange'
        ? `Défi ${defi.numero}/${nbDefisParSerie} : même somme, moins de pièces`
        : `Défi ${defi.numero}/${nbDefisParSerie} : ${sommeEnMots(defi.cible)}`;
}

function flashCompteur(classe) {
    dom.spanCompteur.classList.add(classe);
    setTimeout(() => dom.spanCompteur.classList.remove(classe), 1000);
}

function valideDefi() {

    const suite = defi.numero < nbDefisParSerie
        ? { texte: 'Défi suivant', action: defiSuivant, principal: true }
        : { texte: 'Voir mon résultat', action: finSerie, principal: true };

    if (defi.resolu) {
        afficheMessage('Ce défi est terminé.', [suite]);
        return;
    }

    const reponse = getSomme(dom.divZoneMonnaie);
    const nombre = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie').length;
    const juste = reponse === defi.cible;
    const echange = defi.type === 'echange';
    const moinsQueModele = !echange || nombre < defi.modele.length;
    const optimale = !defi.optimal || nombre <= defi.solution.length;
    defi.essais += 1;

    if (juste && moinsQueModele && optimale) {
        defi.resolu = true;
        if (defi.essais === 1) { defi.reussis += 1; }
        flashCompteur('juste');
        const bravo = defi.essais === 1 ? 'Bravo, du premier coup !' : 'Bravo, tu as réussi !';
        afficheMessage(visageBravo + bravo, [suite]);
        return;
    }

    flashCompteur('faux');
    let message;
    if (juste && !moinsQueModele) {
        const sortes = sortesMonnaie([...defi.modele, ...defi.solution.map(m => m.valeur), ...valeursReponse()]).les;
        const comparaison = nombre === defi.modele.length ? `autant de ${sortes} que le modèle` : `plus de ${sortes} que le modèle`;
        message = `La somme est juste, mais tu as utilisé ${comparaison} (${nombre}). Fais des échanges pour en utiliser <strong>moins</strong>.`;
    } else if (juste) {
        message = `La somme est juste, mais tu peux utiliser <strong>encore moins ${sortesMonnaie([...(defi.type === 'echange' ? defi.modele : []), ...defi.solution.map(m => m.valeur), ...valeursReponse()]).de}</strong>.`;
        if (defi.essais >= 2) {
            message += `<br><br>C’est possible avec seulement <strong>${nombreMonnaies(defi.solution.map(m => m.valeur))}</strong>. Essaie de faire des échanges.`;
        }
    } else if (defi.type === 'monnaie') {
        message = 'Tu ' + (reponse < defi.cible
            ? 'ne rends <strong>pas assez</strong> d’argent.'
            : 'rends <strong>trop</strong> d’argent.');
        if (defi.essais >= 2) {
            // Aide : la méthode du commerçant, on part du prix et on complète
            message += '<br><br>' + aideMonnaie(reponse);
        }
    } else {
        const debut = echange ? 'Ce n’est pas la même somme que le modèle : il' : 'Il';
        message = debut + (reponse < defi.cible
            ? ' n’y a <strong>pas assez</strong> d’argent.'
            : ' y a <strong>trop</strong> d’argent.');
        if (defi.essais >= 2) {
            const vaut = echange ? `Le modèle vaut ${sommeEnMots(defi.cible)}.` : `Il faut ${sommeEnMots(defi.cible)}.`;
            message += reponse === 0
                ? `<br><br>Le plateau est vide. ${vaut}`
                : `<br><br>Tu as mis ${sommeEnMots(reponse)}. ${vaut}`;
        }
    }

    // Un visage remplace « Pas encore » : ce n'est pas la bonne réponse
    const premiereLigne = message.split('<br>')[0];
    message = visageErreur + message;

    if (echange) {
        const valeurs = [...dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie')].map(e => e.valeur);
        if (defi.essais === 1) {
            // 1re erreur : la réponse est copiée en haut, l'élève la corrige en bas
            message += '<br><br>Ta réponse est copiée en haut. Refais la somme en bas.';
            afficheCopie(valeurs, 'Ta réponse : ce n’est pas encore juste');
            raz();
            afficheMessage(message, [{ texte: 'Corriger', principal: true }]);
        } else if (defi.essais === 2) {
            // 2e erreur : on efface tout pour le dernier essai
            message += '<br><br>Dernier essai : le plateau est vidé, recommence.';
            retireCopie();
            raz();
            afficheMessage(message, [{ texte: 'Dernier essai', principal: true }]);
        } else {
            // 3e erreur : correction, la réponse en haut et une solution en bas
            montreCorrection(valeurs, message);
        }
        return;
    }

    // 3e erreur : la solution est proposée directement
    if (defi.essais >= 3) { montreSolution(visageErreur + premiereLigne + '<br><br>'); return; }

    // Réessayer : on vide le plateau pour repartir de zéro
    afficheMessage(message, [{ texte: 'Réessayer', action: raz, principal: true }]);
}

// Visages intégrés directement (aucun fichier à charger : fonctionne hors ligne, sans souci de cache)
const visageErreur = '<img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Ccircle cx=%2232%22 cy=%2232%22 r=%2229%22 fill=%22%23ffd54a%22 stroke=%22%239a6d00%22 stroke-width=%223%22/%3E%3Cellipse cx=%2222%22 cy=%2225%22 rx=%224%22 ry=%225.5%22 fill=%22%233a2406%22/%3E%3Cellipse cx=%2242%22 cy=%2225%22 rx=%224%22 ry=%225.5%22 fill=%22%233a2406%22/%3E%3Ccircle cx=%2223.5%22 cy=%2223%22 r=%221.6%22 fill=%22%23ffffff%22/%3E%3Ccircle cx=%2243.5%22 cy=%2223%22 r=%221.6%22 fill=%22%23ffffff%22/%3E%3Cpath d=%22M16 15 Q21 12 26 15%22 fill=%22none%22 stroke=%22%233a2406%22 stroke-width=%223%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M38 13 Q43 10 48 13%22 fill=%22none%22 stroke=%22%233a2406%22 stroke-width=%223%22 stroke-linecap=%22round%22/%3E%3Cpath d=%22M24 44 L40 42%22 fill=%22none%22 stroke=%22%233a2406%22 stroke-width=%223.8%22 stroke-linecap=%22round%22/%3E%3C/svg%3E" alt="" class="visageErreur"><br>';
const visageBravo = '<img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Ccircle cx=%2232%22 cy=%2232%22 r=%2229%22 fill=%22%23ffd54a%22 stroke=%22%239a6d00%22 stroke-width=%223%22/%3E%3Cellipse cx=%2222%22 cy=%2225%22 rx=%224%22 ry=%225.5%22 fill=%22%233a2406%22/%3E%3Cellipse cx=%2242%22 cy=%2225%22 rx=%224%22 ry=%225.5%22 fill=%22%233a2406%22/%3E%3Ccircle cx=%2223.5%22 cy=%2223%22 r=%221.6%22 fill=%22%23ffffff%22/%3E%3Ccircle cx=%2243.5%22 cy=%2223%22 r=%221.6%22 fill=%22%23ffffff%22/%3E%3Cpath d=%22M17 37 Q32 55 47 37%22 fill=%22none%22 stroke=%22%233a2406%22 stroke-width=%223.8%22 stroke-linecap=%22round%22/%3E%3C/svg%3E" alt="" class="visageErreur"><br>';

function montreSolution(debut) {
    defi.resolu = true;
    raz();
    defi.solution.forEach(m => creeMonnaieAuto(m.valeur));
    const suite = defi.numero < nbDefisParSerie
        ? { texte: 'Défi suivant', action: defiSuivant, principal: true }
        : { texte: 'Voir mon résultat', action: finSerie, principal: true };
    // La solution est illustrée avec les images des pièces et billets
    const corps = defi.type === 'monnaie'
        ? `Il fallait rendre <strong>${sommeEnMots(defi.cible)}</strong>. Par exemple :${calculIllustre()}`
        : `Voici une solution pour <strong>${sommeEnMots(defi.cible)}</strong> :${solutionIllustree(defi.solution)}`;
    afficheMessage(`${typeof debut === 'string' ? debut : ''}${pastilleSolution}${corps}`, [suite]);
}

function montreCorrection(valeurs, debutMessage) {
    defi.resolu = true;
    afficheCopie(valeurs, 'Ta réponse');
    raz();
    defi.solution.forEach(m => creeMonnaieAuto(m.valeur));
    const suite = defi.numero < nbDefisParSerie
        ? { texte: 'Défi suivant', action: defiSuivant, principal: true }
        : { texte: 'Voir mon résultat', action: finSerie, principal: true };
    afficheMessage(`${debutMessage}<br><br>${pastilleSolution}Une solution pour <strong>${sommeEnMots(defi.cible)}</strong> :${solutionEnLignes(defi.solution)}`, [suite]);
}

function finSerie() {
    const { niveau, optimal, reussis } = defi;
    const etoiles = reussis === nbDefisParSerie ? 3 : reussis >= 4 ? 2 : reussis >= 2 ? 1 : 0;
    const record = etoiles > litMeilleur(niveau, optimal);
    if (record) { ecritMeilleur(niveau, optimal, etoiles); }
    arreteDefis();
    raz();

    let message = `<strong>Série terminée !</strong><br><br>
        Défis réussis du premier coup : <strong>${reussis} sur ${nbDefisParSerie}</strong><br>
        <span class="etoilesResultat">${texteEtoiles(etoiles)}</span>`;
    if (record && etoiles > 0) { message += '<br>Nouveau record pour ce niveau !'; }

    const boutons = [{ texte: 'Recommencer', action: () => { if (optimal) { dom.checkBoxDefiOptimal.checked = true; } demarreDefis(niveau); } }];
    // Fin de série : retour au choix des niveaux
    boutons.push({ texte: 'Retour aux niveaux', action: ouvreDefis, principal: true });
    afficheMessage(message, boutons);
}

function arreteDefis() {
    defi.actif = false;
    document.body.classList.remove('modeDefi', 'modeEchange', 'modeMonnaie');
    dom.divModeleDefi.remove();
    retireCopie();
    retireConsigne();
    sommeInterrogee = null;
    sommeAvecLeMoinsDelements = [];
    dom.spanCompteur.classList.remove('interroger', 'juste', 'faux');
    majBandeauDefi();
    majCompteur();
}
