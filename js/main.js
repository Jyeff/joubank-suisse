
/* let contenuDistant = checkHash();

if (!contenuDistant) {
    selectionne(dom.conteneurTitre);
    dom.spanTitre.focus();
} */

let prefixeAppli = "joubank-ch";

// Openboard ?
let openboard = window.sankore;

let langue = 'fr';

// Récupération du DOM
let dom = {};
document.querySelectorAll('[id]').forEach(element => {
    dom[element.id] = element;
});

// Variables globales
let derniereMonnaieCreee = null;
let derniereMonnaieRangee = null;
let zoneDeTexte = false;
let sommeInterrogee = false;
let sommeAvecLeMoinsDelements;

// Réglage input

dom.inputZoom.value = 1;

// JouBank Suisse : sur iPad debout (portrait), les pièces et billets posés sur le
// plateau sont agrandis, en plus du zoom choisi dans les options.
const agrandissementPortrait = 1.35;
function facteurPortraitPlateau() {
    return window.matchMedia('(orientation: portrait) and (min-width: 700px)').matches ? agrandissementPortrait : 1;
}
let dernierFacteurPortrait = facteurPortraitPlateau();
hauteurRefMonnaie = 50 * dernierFacteurPortrait;
function suitOrientationPlateau() {
    const facteur = facteurPortraitPlateau();
    if (facteur !== dernierFacteurPortrait) {
        dernierFacteurPortrait = facteur;
        zoom(dom.inputZoom.value);
    }
}
window.addEventListener('resize', suitOrientationPlateau);
window.addEventListener('orientationchange', () => setTimeout(suitOrientationPlateau, 300));


function creationdesModelesEtCheckboxs() {

    // Ajout de la monnaie dans la banque et les options
    monnaies.forEach(monnaie=> {

        // Ajout dans la banque
        let image = document.createElement('img');
        image.classList.add('modele');
        image.src = cheminMonnaie(monnaie);
        image.draggable = false;
        image.valeur = monnaie.valeur;  

        image.style.height = `${hauteurRefModele * monnaie.hauteur}px`;
        image.addEventListener('load', planifieAjusteBanque);


        image.classList.add(`valeur${monnaie.valeur}`);


        if (monnaie.valeur < seuilBillet){
            image.classList.add('piece');
            dom.divPieces.appendChild(image);
        } else {
            image.classList.add('billet');
            dom.divBillets.appendChild(image);
        }

        if (monnaie.afficher === false) {
            image.style.display = 'none';
        }

        // Ajout dans les options
        let nouvelleSection = document.createElement('div');
        nouvelleSection.id = `conteneurCheckbox${monnaie.valeur}`;
        nouvelleSection.classList.add('conteneurCheckbox');
        nouvelleSection.innerHTML = `
                    <input type="checkbox" id="checkbox${monnaie.valeur}" name="checkbox${monnaie.valeur}" onchange="toggleMonnaies()">
                    <label for="checkbox${monnaie.valeur}"></label>
                    <img class="imageCheckbox" src="${cheminMonnaie(monnaie)}">            
        `
        dom.divOptionsMonnaies.appendChild(nouvelleSection);
        document.getElementById(`checkbox${monnaie.valeur}`).checked = monnaie.afficher;

    });

}

async function checkReglages() {
    console.log('--- Lecture URL et stockage local');
    let url = window.location.search;
    let urlParams = new URLSearchParams(url);
    let valeur;

    // Fonction générique pour récupérer une valeur
    async function recuperer(cle, parseFunction = (v) => v) {
        let valeur = urlParams.get(cle) || await litDepuisStockage(cle);
        return valeur !== null && valeur !== undefined ? parseFunction(valeur) : undefined;
    }

    // Primtux
    let primtux = await recuperer('primtuxmenu');
    if (primtux) {
        document.body.classList.add('primtux');
    }
    
    for (monnaie in monnaies) {
        valeur = await recuperer(`valeur${monnaies[monnaie].valeur}`, (v) => v === 'true');
        if (valeur !== undefined){
            monnaies[monnaie].afficher = valeur;
        }
    }

    // Récupérer la langue du navigateur
    const userLanguage = navigator.language || navigator.userLanguage;
    const primaryLanguage = userLanguage.split('-')[0];
    document.lang = primaryLanguage;
    if (userLanguage && primaryLanguage != '') {
        langue = primaryLanguage;
    }

    // Vérifier si un paramètre "lang" est présent dans l'URL
    const langPAram = urlParams.get('lang');
    if (langPAram) {
        langue = langPAram;
    }
    

}


function appliqueReglages() {
    dom.boutonGrouper.disabled=true;
    majBoutonAnnuler();
}

async function init() {
    await checkReglages();
    await traduire(langue);
    creationdesModelesEtCheckboxs();
    appliqueReglages();
    ajusteTailleBanque();
}

init();

// JouBank Suisse : en portrait (iPad debout), la banque est en bas et large :
// on agrandit les pièces et billets autant que la place le permet
function ajusteTailleBanque() {
    const banque = dom.divBanque;
    if (!banque) { return; }
    const echellePieces = facteur => {
        banque.querySelectorAll('img.modele.piece').forEach(image => {
            const monnaie = monnaies.find(m => m.valeur === image.valeur);
            if (monnaie) { image.style.height = `${hauteurRefModele * monnaie.hauteur * facteur}px`; }
        });
    };
    const echelleBillets = facteur => banque.style.setProperty('--echelleBanque', facteur);
    echellePieces(1);
    echelleBillets(1);
    const portrait = window.matchMedia('(orientation: portrait)').matches;
    if (!portrait || banque.classList.contains('ferme')) { return; }
    // Billets : aussi grands que possible en restant sur une seule ligne
    const uneLigne = () => {
        const billets = [...banque.querySelectorAll('img.modele.billet')].filter(i => i.offsetParent);
        return billets.every(b => Math.abs(b.offsetTop - billets[0].offsetTop) < 2);
    };
    let fb = 1;
    while (fb < 2) {
        echelleBillets(fb + 0.05);
        if (!uneLigne() || banque.scrollHeight > banque.clientHeight + 1) { echelleBillets(fb); break; }
        fb = Math.round((fb + 0.05) * 100) / 100;
    }
    // Pièces : aussi grandes que possible sans dépasser la banque ni passer à la ligne
    const piecesUneLigne = () => {
        const pieces = [...banque.querySelectorAll('img.modele.piece')].filter(i => i.offsetParent);
        const centres = pieces.map(p => p.offsetTop + p.offsetHeight / 2);
        return centres.every(c => Math.abs(c - centres[0]) < 4);
    };
    let fp = 1;
    while (fp < 2.2) {
        echellePieces(fp + 0.1);
        if (!piecesUneLigne() || banque.scrollHeight > banque.clientHeight + 1) { echellePieces(fp); break; }
        fp = Math.round((fp + 0.1) * 10) / 10;
    }
}
window.addEventListener('resize', ajusteTailleBanque);
window.addEventListener('load', ajusteTailleBanque);
// Recalcul groupé une fois les images de la banque chargées
let minuterieBanque = null;
function planifieAjusteBanque() {
    clearTimeout(minuterieBanque);
    minuterieBanque = setTimeout(ajusteTailleBanque, 100);
}
window.addEventListener('orientationchange', () => setTimeout(ajusteTailleBanque, 300));


function creeMonnaie(image) {

    console.log('CreeMonnaie',image.valeur)

    let monnaie = monnaies.find(monnaie => monnaie.valeur === image.valeur);

    let rectModele = image.getBoundingClientRect();
    let posX = rectModele.left - dom.divBanque.clientLeft;
    let posY = rectModele.top - dom.divBanque.clientTop;
    
    let conteneurMonnaie = document.createElement('span');
    conteneurMonnaie.classList.add('conteneurMonnaie','draggable');
    conteneurMonnaie.valeur = image.valeur;
    if (conteneurMonnaie.valeur < seuilBillet) {
        conteneurMonnaie.classList.add('piece');
    } else {
        conteneurMonnaie.classList.add('billet');
    }
    conteneurMonnaie.classList.add(`valeur${monnaie.valeur}`);
    conteneurMonnaie.style.left = posX+'px';
    conteneurMonnaie.style.top = posY+'px';
    
    let imageMonnaie = document.createElement('img');
    imageMonnaie.classList.add('imageMonnaie'); imageMonnaie.draggable = false;
    imageMonnaie.src = cheminMonnaie(monnaie);
    imageMonnaie.style.height = `${hauteurRefMonnaie * monnaie.hauteur}px`;

    conteneurMonnaie.appendChild(imageMonnaie);
    dom.divZoneGlobale.appendChild(conteneurMonnaie);

    objetEnMouvement = conteneurMonnaie;
}

function gestionRelease(objet) {

    console.log(`----EXAMEN POSITION ${objet.valeur/100} fr.`);


    if (objet.classList.contains('conteneurMonnaie')) {

        let dansZoneMonnaie = intersectent(objet,dom.divZoneMonnaie);

        if (!dansZoneMonnaie){
            if (clicSansBouger){
                creeMonnaieAuto(objet.valeur);
            }
            console.log(`Suppression de ${objet.valeur/100} fr.`);
            objet.remove();
 
        } else if (objet.parentNode === dom.divZoneGlobale) { // Ajout d'une nouvelle monnaie

            let dansUneZone = false;

            let zones = dom.divZoneMonnaie.querySelectorAll('.zone');

            zones.forEach(zone=>{

                if (objet.parentNode != zone && intersectent(objet,zone)) {
                    dansUneZone = true;
                    let rectObjet = objet.getBoundingClientRect();
                    let rectZOne = zone.getBoundingClientRect();
                    let posX = rectObjet.left - rectZOne.left;
                    let posY = rectObjet.top - rectZOne.top;
                    objet.style.left = posX+'px';
                    objet.style.top = posY+'px';
                    zone.appendChild(objet);
                }
            });

            ajustePosition(objet,true);

            if (!dansUneZone) {

                console.log('insertion sur le plateau de',objet.valeur);
                let rectObjet = objet.getBoundingClientRect();
                let rectZoneMonnaie = dom.divZoneMonnaie.getBoundingClientRect();
                let posX = rectObjet.left - rectZoneMonnaie.left;
                let posY = rectObjet.top - rectZoneMonnaie.top;
                objet.style.left = posX+'px';
                objet.style.top = posY+'px';
                dom.divZoneMonnaie.appendChild(objet);
                derniereMonnaieCreee = objet;
                derniereMonnaieCreee['posX'] = posX;
                derniereMonnaieCreee['posY'] = posY;            
                ajustePosition(objet,true);

            }

        } else {

            if (clicSansBouger && objet === objetEnMouvement){
                console.log('***** clic sans bouger *****');
                selectionne(objetEnMouvement);

            } else {

                let zones = dom.divZoneMonnaie.querySelectorAll('.zone');

                let placee = false;

                zones.forEach(zone=>{

                    if (intersectent(objet,zone)) {
                        if (objet.parentNode != zone){
                            let rectObjet = objet.getBoundingClientRect();
                            let rectZOne = zone.getBoundingClientRect();
                            let posX = rectObjet.left - rectZOne.left;
                            let posY = rectObjet.top - rectZOne.top;
                            objet.style.left = posX+'px';
                            objet.style.top = posY+'px';
                            zone.appendChild(objet);
                        }
                        placee = true;
                    }
                });

                if (!placee) {

                    console.log('insertion sur le plateau de',objet.valeur);
                    let rectObjet = objet.getBoundingClientRect();
                    let rectZoneMonnaie = dom.divZoneMonnaie.getBoundingClientRect();
                    let posX = rectObjet.left - rectZoneMonnaie.left;
                    let posY = rectObjet.top - rectZoneMonnaie.top;
                    objet.style.left = posX+'px';
                    objet.style.top = posY+'px';
                    dom.divZoneMonnaie.appendChild(objet);
                    derniereMonnaieCreee = objet;
                    derniereMonnaieCreee['posX'] = posX;
                    derniereMonnaieCreee['posY'] = posY;            
                    ajustePosition(objet,true);

                }

                ajustePosition(objet,true);
            }
        }

        majCompteur();
        checkSelectionMixte();

    }

}

function checkSelectionMixte() {

    
    let monnaiesAExaminer = dom.divZoneMonnaie.querySelectorAll('.select');

    let selectionMixte = false;
    let parent = null;

    monnaiesAExaminer.forEach(monnaie => {

        if (parent && monnaie.parentNode != parent) {
            selectionMixte = true;
        }
        parent = monnaie.parentNode;

    });

    if (selectionMixte) {deselectionne();}

}


function ajustePosition(objet,transition) {

    //if (intersectent(objet,objet.parentNode)) {

        console.log('-----> ajuste position',objet.valeur);

        let rectParent = objet.parentNode.getBoundingClientRect();
        let rectObjet = objet.getBoundingClientRect();

        let bordure;

        if (objet.parentNode.classList.contains("zone")){
            bordure = 0;
        } else {
            bordure = 0;
        }

        // JouBank Suisse : en défi « échange », la partie gauche est réservée au modèle
        const marge = objet.parentNode === dom.divZoneMonnaie ? margeGaucheZone() : 0;
        let debordGauche = rectObjet.left < rectParent.left + bordure + marge;
        let debordDroite = rectObjet.right > rectParent.right - bordure;
        const margeHaut = objet.parentNode === dom.divZoneMonnaie ? margeHautZone() : 0;
        let debordHaut = rectObjet.top < rectParent.top + bordure + margeHaut;
        let debordBas = rectObjet.bottom > rectParent.bottom - bordure;

        console.log(debordGauche,debordDroite,debordHaut,debordBas)

        if (debordGauche || debordDroite || debordHaut || debordBas) {

            console.log(objet.valeur,'déborde');

            if (transition){
                objet.style.transition = 'left 0.5s ease, top 0.5s ease';
            }

            if (debordGauche){
                objet.style.left = marge + 5 + 'px';
            } else if (debordDroite) {
                objet.style.left = rectParent.width - rectObjet.width - 5 - 2*bordure + 'px';
            }
            if (debordHaut){
                objet.style.top = margeHaut + 5 + 'px';
            } else if (debordBas) {
                objet.style.top = rectParent.height - rectObjet.height - 5 - 2*bordure + 'px';
            }

            console.log(objet.style.left, objet.style.top);

            setTimeout(function(){
                objet.style.transition = null;
            },500);

        }

    //}

    if (intersectent(objet,dom.boutonPhoto)) {
        if (transition){
            objet.style.transition = 'left 0.5s ease, top 0.5s ease';
        }

        objet.style.top = rectObjet.top - rectParent.top + 50 + 'px';

        setTimeout(function(){
            objet.style.transition = null;
        },500);

    }

}

function majCompteur(montant) {

    let sommeCentimes;

    if (montant) {

        sommeCentimes = montant;

    } else {

        sommeCentimes = getSomme(dom.divZoneMonnaie);

    }

    if ((sommeInterrogee && montant) || !sommeInterrogee) {

        let centimes = sommeCentimes % 100;
        let euros = (sommeCentimes - centimes) / 100;
        console.log('euros',euros);
        console.log('centimes',centimes);

        let stringEuros = formateFrancs(euros);
        let stringCentimes = centimes.toString();
        if (centimes<10){
            stringCentimes = '0'+stringCentimes;
        }

        dom.spanEuros.innerText = formateFrancs(euros);
        dom.spanCentimes.innerText = stringCentimes;

        if (!afficherCentimes || centimes === 0) {
            dom.spanVirgule.classList.add('hide');
            dom.spanCentimes.classList.add('hide');
        } else {
            dom.spanVirgule.classList.remove('hide');
            dom.spanCentimes.classList.remove('hide');
        }

    }
   

    let zones = dom.divZoneMonnaie.querySelectorAll('.conteneurZone');
    zones.forEach(zone=>{

        let compteurZone = zone.querySelector('.compteurZone');

        let sommeCentimesZone = getSomme(zone);

        let centimesZone = sommeCentimesZone % 100;
        let eurosZone = (sommeCentimesZone - centimesZone) / 100;
        console.log('euros',eurosZone);
        console.log('centimes',centimesZone);

        let stringEurosZone = formateFrancs(eurosZone);
        let stringCentimesZone = centimesZone.toString();
        if (centimesZone<10){
            stringCentimesZone = '0'+stringCentimesZone;
        }

        let stringFinal = centimesZone === 0 ? `${stringEurosZone}\u00A0${symboleMonnaie}` : `${stringEurosZone},${stringCentimesZone}\u00A0${symboleMonnaie}`;
        compteurZone.innerHTML = stringFinal;

    });

}

let monnaieCorrespondante = monnaieSecondaire = null;
let sommeSelectionnee;

function getSommeEuros(sommeCentimes){

    let centimes = sommeCentimes % 100;
    let euros = (sommeCentimes - centimes) / 100;

    let stringEuros = formateFrancs(euros);
    let stringCentimes = centimes.toString();
    if (centimes<10){
        stringCentimes = '0'+stringCentimes;
    }

    let stringFinal = centimes === 0 ? `${stringEuros}\u00A0${symboleMonnaie}` : `${stringEuros},${stringCentimes}\u00A0${symboleMonnaie}`;

    return stringFinal;

}


function getSomme(conteneur) {

    let monnaiesAExaminer = conteneur.querySelectorAll('.conteneurMonnaie');


    let sommeCentimes = 0;

    monnaiesAExaminer.forEach(monnaie=>{
        sommeCentimes += monnaie.valeur;
    });

    return sommeCentimes;

}

// ---------------------------------------------------------------
// JouBank Suisse : calculs de groupement / scission (sans DOM)
// Seules les valeurs affichées (cochées dans les réglages) sont utilisées.
// ---------------------------------------------------------------

function monnaiesAffichees() {
    return monnaies.filter(m => m.afficher !== false);
}

function pgcd(a, b) { while (b) { [a, b] = [b, a % b]; } return a; }

// Décomposition de "somme" (en centimes) avec le moins possible d'éléments
// pris dans "liste". Renvoie un tableau de monnaies (de la plus grande à la
// plus petite) ou null si c'est impossible.
function meilleureDecomposition(somme, liste) {
    liste = [...liste].sort((a, b) => b.valeur - a.valeur);
    if (somme <= 0 || liste.length === 0) { return null; }
    const pas = liste.reduce((g, m) => pgcd(g, m.valeur), 0);
    if (somme % pas !== 0) { return null; }

    // Les gros montants : on enlève d'abord des grosses coupures
    let resultat = [];
    const plusGrande = liste[0];
    const limite = 20 * plusGrande.valeur;
    while (somme > limite) { resultat.push(plusGrande); somme -= plusGrande.valeur; }

    // Programmation dynamique sur le reste
    const n = somme / pas;
    const nb = new Array(n + 1).fill(Infinity);
    const choix = new Array(n + 1).fill(-1);
    nb[0] = 0;
    for (let i = 1; i <= n; i++) {
        for (let k = 0; k < liste.length; k++) {
            const v = liste[k].valeur / pas;
            if (v <= i && nb[i - v] + 1 < nb[i]) { nb[i] = nb[i - v] + 1; choix[i] = k; }
        }
    }
    if (nb[n] === Infinity) { return null; }
    for (let i = n; i > 0; i -= liste[choix[i]].valeur / pas) { resultat.push(liste[choix[i]]); }
    return resultat.sort((a, b) => b.valeur - a.valeur);
}

// Groupement d'une sélection (tableau de valeurs) : null si rien à gagner
function calculeGroupement(valeurs) {
    if (valeurs.length < 2) { return null; }
    const somme = valeurs.reduce((a, b) => a + b, 0);
    const decomposition = meilleureDecomposition(somme, monnaiesAffichees());
    return decomposition && decomposition.length < valeurs.length ? decomposition : null;
}

// Scission d'une pièce ou d'un billet : null si impossible
function calculeScission(valeur) {
    const plusPetites = monnaiesAffichees().filter(m => m.valeur < valeur);
    for (const diviseur of [2, 5, 10]) {
        const m = plusPetites.find(m => m.valeur * diviseur === valeur);
        if (m) { return new Array(diviseur).fill(m); }
    }
    const decomposition = meilleureDecomposition(valeur, plusPetites);
    return decomposition && decomposition.length > 1 ? decomposition : null;
}

function checkGroupement() {

    monnaieCorrespondante = null;
    monnaieSecondaire = null;

    let monnaiesSelectionnees = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie.select');
    console.log(monnaiesSelectionnees.length,'monnaies séectionnées');


    let sommeCentimes = 0;

    monnaiesSelectionnees.forEach(monnaie=>{
        sommeCentimes += monnaie.valeur;
    });

    console.log('somme sélectionnée',sommeCentimes)
    sommeSelectionnee = sommeCentimes;

    if (monnaiesSelectionnees.length>1) {

        const decomposition = calculeGroupement([...monnaiesSelectionnees].map(m => m.valeur));
        monnaieCorrespondante = decomposition ? decomposition[0] : null;
        monnaieSecondaire = decomposition ? decomposition.slice(1) : null;
        console.log('groupement possible', decomposition);

        dom.boutonGrouper.disabled = monnaieCorrespondante === null;
        dom.boutonGrouper.classList.remove('scinder');
        dom.boutonGrouper.title = "Grouper (touche G)";



    } else if (monnaiesSelectionnees.length ===1) {

        dom.boutonGrouper.classList.add('scinder');
        dom.boutonGrouper.disabled = !calculeScission(monnaiesSelectionnees[0].valeur);
        dom.boutonGrouper.title = "Scinder";

    } else {
        monnaieCorrespondante = false;
        dom.boutonGrouper.disabled = true;        
    }

}

// Pour vérifier si deux objets sont partiellement superposés
function intersectent(objet1, objet2) {

    const rect1 = objet1.getBoundingClientRect();
    const rect2 = objet2.getBoundingClientRect();
  
    return !(
      rect1.right < rect2.left ||
      rect1.left > rect2.right ||
      rect1.bottom < rect2.top ||
      rect1.top > rect2.bottom
    );
}

function verifieCollisions(objet) {

    let objets = Array.from(document.querySelectorAll('.conteneurMonnaie')).filter(autreObjet=>autreObjet!=objet);

    let collision = false;
    let index = 0;

    while (!collision && index<objets.length) {
        let autreObjet = objets[index];
        if (intersectent(objet,autreObjet)) {
            collision = true;
        }
        index += 1;
    }

    return collision;

}


function togglePanneau() {

    if (dom.divPanneau.classList.contains('cache')) {
        dom.divPanneau.scrollTop = 0;
    }
    dom.divPanneau.classList.toggle('cache');

}

function toggleBanque() {

    dom.divBanque.classList.toggle('ferme');
    // L'icône indique l'action possible : montrer si la banque est cachée, cacher sinon
    const cachee = dom.divBanque.classList.contains('ferme');
    dom.boutonVoirBanque.classList.toggle('banqueCachee', cachee);
    dom.boutonVoirBanque.title = cachee ? 'Montrer les pièces et les billets' : 'Cacher les pièces et les billets';
    ajusteTailleBanque();

}

function cache(div) {
    div.classList.add('cache');
}

function supprimeSelection() {

    let monnaiesAExaminer = dom.divZoneMonnaie.querySelectorAll('.select');

    monnaiesAExaminer.forEach(monnaie => {

            monnaie.remove();
            if (monnaie === derniereMonnaieCreee) {
                derniereMonnaieCreee = null;
            }

    });

    majCompteur();
}

function toggleMonnaies() {

    monnaies.forEach(monnaie => {

        let valeur = monnaie.valeur;
        let classe = `valeur${valeur}`;
        let checkbox = document.getElementById(`checkbox${valeur}`);
        let afficher = checkbox.checked;

        let objets = document.querySelectorAll(`.${classe}`);
        objets.forEach(objet=>{

            if (afficher) {

                objet.style.display=null;

            } else {
                
                if (objet.classList.contains('conteneurMonnaie')){
                    objet.remove();
                } else {
                    objet.style.display='none';
                }

            }

        });

        stocke(`valeur${valeur}`,afficher);
        monnaie.afficher = afficher;

    });

    majCompteur();

    ajusteTailleBanque();
}


// --- Annulation des groupements / découpages (JouBank Suisse) ---
let historique = [];
const delaiAnimation = 800; // les monnaies remplacées disparaissent après 750 ms

function grouper() {

    const selection = Array.from(dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie.select'));
    const avant = new Set(dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie'));
    const retirees = selection.map(node => ({ node, parent: node.parentNode, css: node.style.cssText }));

    grouperSansHistorique();

    const ajoutees = Array.from(dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie')).filter(node => !avant.has(node));
    if (ajoutees.length > 0) {
        historique.push({ retirees, ajoutees, temps: Date.now() });
        if (historique.length > 50) { historique.shift(); }
        majBoutonAnnuler();
    }
}

function annuler() {

    if (historique.length === 0) { return; }
    const action = historique[historique.length - 1];

    // Attendre la fin de l'animation de disparition avant de restaurer
    const attente = delaiAnimation - (Date.now() - action.temps);
    if (attente > 0) {
        setTimeout(annuler, attente);
        return;
    }
    historique.pop();
    deselectionne();

    action.ajoutees.forEach(node => node.remove());
    action.retirees.forEach(({ node, parent, css }) => {
        const conteneur = parent && parent.isConnected ? parent : dom.divZoneMonnaie;
        node.style.cssText = css;
        node.style.opacity = '1';
        node.style.transform = null;
        node.style.transition = null;
        node.classList.remove('select', 'moving');
        conteneur.appendChild(node);
    });

    majCompteur();
    majBoutonAnnuler();
}

function majBoutonAnnuler() {
    if (dom.boutonAnnuler) {
        dom.boutonAnnuler.disabled = historique.length === 0;
    }
}

function grouperSansHistorique() {

    console.log('grouper')

    if (monnaieCorrespondante) {

        let monnaiesAExaminer = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie.select');
        let conteneur = monnaiesAExaminer[0].parentNode;

        let monnaie = monnaieCorrespondante;

        let { posX, posY } = getPositionMoyenneSelection(monnaiesAExaminer) || {};
        console.log(posX,posY)
        
        let conteneurMonnaie = document.createElement('span');
        conteneurMonnaie.classList.add('conteneurMonnaie','draggable');
        conteneurMonnaie.valeur = monnaie.valeur;
        if (conteneurMonnaie.valeur < seuilBillet) {
            conteneurMonnaie.classList.add('piece');
        } else {
            conteneurMonnaie.classList.add('billet');
        }
        conteneurMonnaie.classList.add(`valeur${monnaie.valeur}`);
        conteneurMonnaie.style.left = posX+'px';
        conteneurMonnaie.style.top = posY+'px';
        
        let imageMonnaie = document.createElement('img');
        imageMonnaie.classList.add('imageMonnaie'); imageMonnaie.draggable = false;        
        imageMonnaie.src = cheminMonnaie(monnaie);
        imageMonnaie.style.height = `${hauteurRefMonnaie * monnaie.hauteur}px`;
        hauteurPile += 1;
        conteneurMonnaie.style.zIndex = hauteurPile;
 
        conteneurMonnaie.appendChild(imageMonnaie);

 
        // Test de taille
        conteneurMonnaie.style.opacity = '0';
        conteneurMonnaie.style.transition = 'opacity 0.75s ease';
        conteneur.appendChild(conteneurMonnaie);

        // Ajustement de position
        let hauteur = conteneurMonnaie.clientHeight;
        let largeur = conteneurMonnaie.clientWidth;
        posX -= largeur/2;
        posY -= hauteur/2;
        conteneurMonnaie.style.left = posX + 'px';
        conteneurMonnaie.style.top = posY + 'px';
        ajustePosition(conteneurMonnaie,false);

        // Affichage réel
        conteneurMonnaie.style.opacity = '1';

        (monnaieSecondaire || []).forEach(monnaie => {

            let conteneurMonnaie = document.createElement('span');
            conteneurMonnaie.classList.add('conteneurMonnaie','draggable');
            conteneurMonnaie.valeur = monnaie.valeur;
            if (conteneurMonnaie.valeur < seuilBillet) {
                conteneurMonnaie.classList.add('piece');
            } else {
                conteneurMonnaie.classList.add('billet');
            }
            conteneurMonnaie.classList.add(`valeur${monnaie.valeur}`);
            conteneurMonnaie.style.left = posX+'px';
            conteneurMonnaie.style.top = posY+'px';
            
            let imageMonnaie = document.createElement('img');
            imageMonnaie.classList.add('imageMonnaie'); imageMonnaie.draggable = false;        
            imageMonnaie.src = cheminMonnaie(monnaie);
            imageMonnaie.style.height = `${hauteurRefMonnaie * monnaie.hauteur}px`;
            hauteurPile += 1;
            conteneurMonnaie.style.zIndex = hauteurPile;
    
            conteneurMonnaie.appendChild(imageMonnaie);

    
            // Test de taille
            conteneurMonnaie.style.opacity = '0';
            conteneurMonnaie.style.transition = 'opacity 0.75s ease';
            conteneur.appendChild(conteneurMonnaie);

            posY += hauteur + 15;
            posX += largeur/2;

            

            // Ne pas sortir de l'écran !
            if (posX > conteneur.clientWidth) {
                posX = conteneur.clientWidth;
            }
            if (posY > conteneur.clientHeight) {
                posY = conteneur.clientHeight;
            }



            // Ajustement de position
            conteneurMonnaie.style.left = posX - conteneurMonnaie.clientWidth/2 + 'px';
            conteneurMonnaie.style.top = posY + 'px';
            ajustePosition(conteneurMonnaie,false);

            // Affichage réel
            conteneurMonnaie.style.opacity = '1';

            hauteur = conteneurMonnaie.clientHeight;
            largeur = conteneurMonnaie.clientWidth;
            posX -= largeur/2;

        });

    } else {

        let monnaiesSelectionnees = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie.select');

        if (monnaiesSelectionnees.length === 1) {

            console.log('Scinder');

            let monnaieAScinder = monnaiesSelectionnees[0];
            const decomposition = calculeScission(monnaieAScinder.valeur);
            console.log('Scission', decomposition);

            {

                if (decomposition) {
                    let conteneur = monnaieAScinder.parentNode;
                    let rect = monnaieAScinder.getBoundingClientRect();
                    let rectConteneur = conteneur.getBoundingClientRect();
                    let posX = rect.left - rectConteneur.left;
                    let posY = rect.top - rectConteneur.top;
                    monnaieAScinder.style.opacity = '0';
                    setTimeout(function(){
                        monnaieAScinder.remove();
                    },500);
                    deselectionne();
                    dom.boutonGrouper.disabled = true;


                    console.log(posX,posY)

                    for (let i=0;i<decomposition.length;i++){

                        let monnaie = decomposition[i];

                        let conteneurMonnaie = document.createElement('span');
                        conteneurMonnaie.classList.add('conteneurMonnaie','draggable');
                        conteneurMonnaie.valeur = monnaie.valeur;
                        if (conteneurMonnaie.valeur < seuilBillet) {
                            conteneurMonnaie.classList.add('piece');
                        } else {
                            conteneurMonnaie.classList.add('billet');
                        }
                        conteneurMonnaie.classList.add(`valeur${monnaie.valeur}`);
                        conteneurMonnaie.style.left = posX+'px';
                        conteneurMonnaie.style.top = posY+'px';
                        
                        let imageMonnaie = document.createElement('img');
                        imageMonnaie.classList.add('imageMonnaie'); imageMonnaie.draggable = false;        
                        imageMonnaie.src = cheminMonnaie(monnaie);
                        imageMonnaie.style.height = `${hauteurRefMonnaie * monnaie.hauteur}px`;
                        hauteurPile += 1;
                        conteneurMonnaie.style.zIndex = hauteurPile;
                
                        conteneurMonnaie.appendChild(imageMonnaie);
                
                        // Test de taille
                        conteneurMonnaie.style.opacity = '0';
                        conteneurMonnaie.style.transition = 'opacity 0.75s ease';
                        conteneur.appendChild(conteneurMonnaie);

                        // Ajustement de position
                        let hauteur = conteneurMonnaie.clientHeight;
                        let largeur = conteneurMonnaie.clientWidth;
                        conteneurMonnaie.style.left = posX + 'px';
                        conteneurMonnaie.style.top = posY + 'px';
                        ajustePosition(conteneurMonnaie,false);

                        if (i!=0){
                            posY += hauteur/2;
                            posX += largeur/2;
                        }

                        // Ne pas sortir de l'écran !
                        if (posX > conteneur.clientWidth) {
                            posX = conteneur.clientWidth;
                        }
                        if (posY > conteneur.clientHeight) {
                            posY = conteneur.clientHeight;
                        }

                        // Ajustement de position
                        conteneurMonnaie.style.left = posX + 'px';
                        conteneurMonnaie.style.top = posY + 'px';
                        ajustePosition(conteneurMonnaie,false);

                        // Affichage réel
                        conteneurMonnaie.style.opacity = '1';

                    }

                }

            }
        }

    }
    
}

function moyenne(tab) {
    return tab.reduce((acc, val) => acc + val, 0) / tab.length;
}

function getPositionMoyenneSelection(monnaiesAExaminer) {

    let positionsX = [];
    let positionsY = [];

    let rectZone = monnaiesAExaminer[0].parentNode.getBoundingClientRect();

    let bordure;

    if (monnaiesAExaminer[0].parentNode.classList.contains('zone')) {
        bordure = 10;
    } else {
        bordure = 0;
    }

    monnaiesAExaminer.forEach(monnaie => {
        let rect = monnaie.getBoundingClientRect();
        positionsX.push(rect.left + rect.width / 2 - rectZone.left - bordure);
        positionsY.push(rect.top + rect.height / 2 - rectZone.top - bordure);
    });

    let moyennes = { posX: moyenne(positionsX), posY: moyenne(positionsY) }

    deselectionne();

    monnaiesAExaminer.forEach(monnaie => {
        monnaie.style.transition = 'top 0.5s ease, left 0.5s ease, opacity 0.75s ease, transform 0.5s ease';
        monnaie.style.left = moyennes.posX+'px';
        monnaie.style.top = moyennes.posY+'px';
        monnaie.style.transform = 'translateX(-50%) translateY(-50%)';
        monnaie.style.opacity = '0';
        setTimeout(function(){
            monnaie.remove();
        },750);
    });

    if (positionsX.length > 0) {
        return moyennes;
    } else {
        return null;
    }
}


function creeMonnaieAuto(valeur) {

    let monnaie = monnaies.find(monnaie => monnaie.valeur === valeur);

    let placementEnChaine = derniereMonnaieCreee && derniereMonnaieCreee.valeur === valeur;
        
    let conteneurMonnaie = document.createElement('span');
    conteneurMonnaie.classList.add('conteneurMonnaie','draggable');
    conteneurMonnaie.valeur = valeur;
    if (conteneurMonnaie.valeur < seuilBillet) {
        conteneurMonnaie.classList.add('piece');
    } else {
        conteneurMonnaie.classList.add('billet');
    }
    conteneurMonnaie.classList.add(`valeur${monnaie.valeur}`);

    let imageMonnaie = document.createElement('img');
    imageMonnaie.classList.add('imageMonnaie'); imageMonnaie.draggable = false;
    imageMonnaie.src = cheminMonnaie(monnaie);
    let hauteurImage = hauteurRefMonnaie * monnaie.hauteur;
    imageMonnaie.style.height = `${hauteurImage}px`;
    
    
    hauteurPile += 1;
    conteneurMonnaie.style.zIndex = hauteurPile;

    // Ajout au DOM (de façon invisible)
    conteneurMonnaie.style.visibility = 'hidden';
    conteneurMonnaie.appendChild(imageMonnaie);
    dom.divZoneMonnaie.appendChild(conteneurMonnaie);

    let rectZoneMonnaie = dom.divZoneMonnaie.getBoundingClientRect();
    let largeurImage = conteneurMonnaie.clientWidth;

    // Position
    let posX, posY;
    if (placementEnChaine) {

        console.log('Monnaie créée de référence',derniereMonnaieCreee);      
        posY = derniereMonnaieCreee.posY + hauteurImage + 10;
        posX = derniereMonnaieCreee.posX;

        if ( posY + hauteurImage > rectZoneMonnaie.height ) {
            posY = derniereMonnaieCreee.posY;
            posX += conteneurMonnaie.clientWidth + 10;
        }

        if ( posX + largeurImage > rectZoneMonnaie.width ) {
            posX = derniereMonnaieCreee.posX - 10;
            posY -= 10;
        }

    } else {
        //({ posX, posY } = getPositionAleatoire(largeurImage, hauteurImage));
        ({ posX, posY } = getPositionRangee(valeur,largeurImage, hauteurImage));
        derniereMonnaieRangee = conteneurMonnaie;
    }
    
    console.log(posX,posY);        

    // Test position  

    conteneurMonnaie.style.left = posX+'px';
    conteneurMonnaie.style.top = posY+'px';

    ajustePosition(conteneurMonnaie,false);


    // On fait apparaître la monnaie    
    conteneurMonnaie.style.visibility = null;   

    setTimeout(function(){
        conteneurMonnaie.style.transition = null;
    },1000);

    derniereMonnaieCreee = conteneurMonnaie;
    derniereMonnaieCreee['posX'] = posX;
    derniereMonnaieCreee['posY'] = posY;

    return conteneurMonnaie;

}


function getPositionRangee(valeur,largeurObjet,hauteurObjet) {

    let nombreX, nombreY;
    let rectZoneMonnaie = dom.divZoneMonnaie.getBoundingClientRect();

    if (derniereMonnaieRangee) {
        
        console.log('Changement de colonne')

        let rect = derniereMonnaieRangee.getBoundingClientRect();

        nombreX = rect.right - rectZoneMonnaie.left + 10;
        nombreY =  10 + margeHautZone();

    } else {

        nombreX = nombreY = 10;
        nombreX += margeGaucheZone();
        nombreY += margeHautZone();
    }

    return { posX: nombreX, posY: nombreY };
}


function getPositionAleatoire(largeurObjet,hauteurObjet) {

    let nombreX = Math.random();
    let nombreY = Math.random();

    let minX = 5;
    let maxX = dom.divZoneMonnaie.clientWidth - largeurObjet - 5;
    let minY = 5;
    let maxY = dom.divZoneMonnaie.clientHeight - hauteurObjet - 5;

    nombreX = parseInt(nombreX * (maxX - minX));
    nombreY = parseInt(nombreY * (maxY - minY));

    nombreX += minX;
    nombreY += minY;

    return { posX: nombreX, posY: nombreY };

}

/*

async function creerImage(){

    deselectionne();
    let hauteur=dom.divZoneMonnaie.offsetHeight;
    let largeur=dom.divZoneMonnaie.offsetWidth;
    dom.divZoneMonnaie.style.backgroundColor =' #ffffff';
    domtoimage
    .toJpeg(dom.divZoneMonnaie, { quality: 0.95, width: largeur, height:hauteur})
      .then(function (dataUrl) {
        dom.divZoneMonnaie.style.backgroundColor = null;
        let link = document.createElement('a');
        link.download = `${dom.spanCompteur.innerText}.jpeg`;
        link.href = dataUrl;
        link.click();
      });
} 


*/

async function creerImage() {

    // JouBank Suisse : capture dessinée directement sur un canevas (fonctionne aussi dans Safari,
    // y compris quand l'application est ouverte depuis le zip, sans serveur)
    deselectionne();
    fermeMenu();

    const zone = dom.divZoneMonnaie;
    const rectPlateau = zone.getBoundingClientRect();

    const zones = Array.from(zone.querySelectorAll('.conteneurZone'));
    const monnaies = Array.from(zone.querySelectorAll('.conteneurMonnaie'));
    const elements = zones.concat(monnaies);

    if (elements.length === 0) {
        afficheMessage('Le plateau est vide : il n’y a rien à photographier.');
        return;
    }

    const rel = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - rectPlateau.left, y: r.top - rectPlateau.top, w: r.width, h: r.height };
    };

    // Zone utile (recadrage automatique)
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    elements.forEach(el => {
        const r = rel(el);
        minX = Math.min(minX, r.x); minY = Math.min(minY, r.y);
        maxX = Math.max(maxX, r.x + r.w); maxY = Math.max(maxY, r.y + r.h);
    });
    zones.forEach(cz => {
        const c = cz.querySelector('.compteurZone');
        if (c) { const r = rel(c); minY = Math.min(minY, r.y); minX = Math.min(minX, r.x); maxX = Math.max(maxX, r.x + r.w); }
    });

    const marge = 10;
    const ox = minX - marge, oy = minY - marge;
    const largeur = Math.ceil(maxX - minX + 2 * marge);
    const hauteur = Math.ceil(maxY - minY + 2 * marge);
    const echelle = 2;

    const canvas = document.createElement('canvas');
    canvas.width = largeur * echelle;
    canvas.height = hauteur * echelle;
    const ctx = canvas.getContext('2d');
    ctx.scale(echelle, echelle);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, largeur, hauteur);

    const z = (el) => parseInt(el.style.zIndex || '0', 10);

    const rectArrondi = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    };

    const dessineMonnaie = (m) => {
        const img = m.querySelector('img');
        if (!img || !img.complete) { return; }
        const r = rel(img);
        ctx.drawImage(img, r.x - ox, r.y - oy, r.w, r.h);
        if (m.classList.contains('billet')) {
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 1;
            ctx.strokeRect(r.x - ox + 0.5, r.y - oy + 0.5, r.w - 1, r.h - 1);
        }
    };

    // Monnaies posées directement sur le plateau et zones, dans l'ordre d'empilement
    const premierNiveau = elements.filter(el => el.parentNode === zone).sort((a, b) => z(a) - z(b));

    premierNiveau.forEach(el => {
        if (el.classList.contains('conteneurMonnaie')) {
            dessineMonnaie(el);
            return;
        }
        // Une zone : cadre ombré, fond blanc, monnaies, rideau éventuel, compteur
        const r = rel(el);
        ctx.fillStyle = '#9a9a9a';
        rectArrondi(r.x - ox, r.y - oy, r.w, r.h, 10);
        ctx.fill();
        const interieur = el.querySelector('.zone');
        const ri = rel(interieur);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ri.x - ox, ri.y - oy, ri.w, ri.h);

        const rideau = interieur.querySelector('.rideau');
        if (!rideau || rideau.classList.contains('leve')) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(ri.x - ox, ri.y - oy, ri.w, ri.h);
            ctx.clip();
            Array.from(interieur.querySelectorAll('.conteneurMonnaie')).sort((a, b) => z(a) - z(b)).forEach(dessineMonnaie);
            ctx.restore();
        }

        const compteur = el.querySelector('.compteurZone');
        if (compteur && !compteur.classList.contains('masque')) {
            const rc = rel(compteur);
            ctx.fillStyle = '#ffffff';
            rectArrondi(rc.x - ox, rc.y - oy, rc.w, rc.h, 10);
            ctx.fill();
            ctx.strokeStyle = '#141010';
            ctx.lineWidth = 2;
            ctx.stroke();
            const style = getComputedStyle(compteur);
            ctx.fillStyle = '#000000';
            ctx.font = `bold ${style.fontSize} ${style.fontFamily}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(compteur.textContent, rc.x - ox + rc.w / 2, rc.y - oy + rc.h / 2);
        }
    });

    const nom = 'JouBank ' + getSommeEuros(getSomme(zone)).replace(/[\s\u00A0\u202F]+/g, ' ').replace(/\.$/, '');

    // iPad / iPhone (iPadOS se présente parfois comme un Mac tactile)
    const appareilIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    canvas.toBlob(function (blob) {
        if (!blob) {
            afficheMessage('Le navigateur a refusé de créer l’image.');
            return;
        }
        // Un lien « blob: » (et non « data: ») : Safari sur iPad l'enregistre alors
        // dans l'app Fichiers > Téléchargements après « Télécharger »
        const url = URL.createObjectURL(blob);
        const lien = document.createElement('a');
        lien.download = `${nom}.jpeg`;
        lien.href = url;
        document.body.appendChild(lien);
        lien.click();
        lien.remove();

        if (appareilIOS) {
            // Solution de secours : l'image s'affiche, un appui long permet de l'enregistrer
            afficheMessage(`<div class="controle" style="font-size:20px">Touchez « Télécharger » si Safari le propose : l’image va dans <strong>Fichiers › Téléchargements</strong>.<br>Sinon, faites un <strong>appui long</strong> sur l’image puis « Enregistrer dans Photos » ou « Partager › Enregistrer dans Fichiers ».</div><img class="controle" src="${url}" alt="${nom}" style="display:block;max-width:100%;max-height:40vh;margin:12px auto;border:1px solid #999;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto">`);
            setTimeout(() => URL.revokeObjectURL(url), 600000);
        } else {
            setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
    }, 'image/jpeg', 0.95);
}



function margeGaucheZone() {
    return document.body.classList.contains('modeEchange') && dom.divModeleDefi ? dom.divModeleDefi.offsetWidth + 10 : 0;
}

// JouBank Suisse : en défi « échange », la copie figée d'une réponse occupe le haut
function margeHautZone() {
    // Défi « Réaliser une somme » : la consigne reste affichée en haut du plateau
    if (document.body.classList.contains('avecConsigne') && dom.divConsigneDefi) { return dom.divConsigneDefi.offsetHeight + 10; }
    return document.body.classList.contains('avecCopie') && dom.divCopieDefi ? dom.divCopieDefi.offsetHeight + 10 : 0;
}

function raz() {

    dom.divZoneMonnaie.innerHTML='';
    // Le modèle du défi « échange » reste affiché
    if (document.body.classList.contains('modeEchange')) { dom.divZoneMonnaie.appendChild(dom.divModeleDefi); }
    if (document.body.classList.contains('avecCopie')) { dom.divZoneMonnaie.appendChild(dom.divCopieDefi); }
    if (document.body.classList.contains('avecConsigne')) { dom.divZoneMonnaie.appendChild(dom.divConsigneDefi); }
    historique = [];
    majBoutonAnnuler();
    majCompteur();
    derniereMonnaieCreee = null;
    derniereMonnaieRangee = null;

}


function toggleModeZoneTexte() {
    zoneDeTexte = !zoneDeTexte;
    document.body.classList.toggle('modeZoneTexte');
}


// Formate un nombre de francs avec une espace fine insécable pour les milliers (ex. 1 000)
function formateFrancs(francs) {
    return francs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
}

// Arrondit une somme en centimes au multiple de 5 centimes le plus proche (arrondi suisse)
function arrondiCinqCentimes(sommeCentimes) {
    return Math.round(sommeCentimes / plusPetiteUnite) * plusPetiteUnite;
}

function interroge() {

    if (defi.actif) { arreteDefis(); }

    // Accepte « 12,35 », « 12.35 », « 12 fr. 35 », « 1'000 » ou « 1 000 »
    let saisie = dom.inputInterroger.value.trim().toLowerCase()
        .replace(/['’\s\u00A0\u202F]/g, '')
        .replace(/(chf|francs?|fr\.?)$/,'')
        .replace(/^(chf|fr\.?)/,'');
    saisie = saisie.replace(/(chf|francs?|fr\.?)/, ',').replace(/(centimes?|cts?\.?|c\.?)$/,'');
    const valeurString = saisie.replace(',','.');

    const parties = valeurString.split('.');

    let sommeCentimes = parseInt(parties[0] === '' ? '0' : parties[0])*100;

    if (parties.length>1 && parties[1] !== ''){
        let partieDecimale = parties[1].slice(0, 2);
        if (partieDecimale.length===1) {
            partieDecimale += '0';
        }
        sommeCentimes += parseInt(partieDecimale);
    }

    // JouBank Suisse : somme plafonnée (au-delà, cela n'a plus de sens en classe)
    if (sommeCentimes > 10000000) {
        dom.inputInterroger.value = '';
        afficheMessage('Choisis une somme jusqu’à 100 000 francs.');
        return;
    }

    if (isNaN(sommeCentimes) || sommeCentimes <= 0){
        dom.inputInterroger.value='';
        // Champ vidé : on renonce à l'interrogation en cours
        if (sommeInterrogee) { abandonneInterrogation(); }
        return;
    }

    // Arrondi aux 5 centimes : il n'existe pas de pièce de 1 ou 2 centimes en Suisse
    const sommeSaisie = sommeCentimes;
    sommeCentimes = arrondiCinqCentimes(sommeCentimes);
    if (sommeCentimes === 0) {
        sommeCentimes = plusPetiteUnite;
    }

    console.log('Somme centimes à interroger',sommeCentimes);

    let sommeOptimale = ' ';

    if (dom.checkBoxSommeOptimale.checked) {
        sommeOptimale = 'avec le moins de pièces et billets possible, '
    }

    const sommeString = getSommeEuros(sommeCentimes);

    let remarqueArrondi = '';
    if (sommeSaisie !== sommeCentimes) {
        remarqueArrondi = `<br><br>💡 En Suisse, la plus petite pièce vaut 5 centimes. ${getSommeEuros(sommeSaisie)} a donc été arrondi à ${sommeString}`;
    }

    dom.inputInterroger.value = (sommeCentimes / 100).toFixed(sommeCentimes % 100 === 0 ? 0 : 2).replace('.', ',');

    sommeInterrogee = sommeCentimes;
    dom.spanCompteur.classList.add('interroger');
    majCompteur(sommeCentimes);
    togglePanneau();
    let message = `Tu dois réaliser <strong>${sommeString}</strong> ${sommeOptimale}et cliquer sur\u00A0✅\u202F.${remarqueArrondi}`;
    afficheMessage(message);

    // Nombre minimal de pièces et billets, avec les valeurs affichées
    sommeAvecLeMoinsDelements = (meilleureDecomposition(sommeCentimes, monnaiesAffichees()) || []).map(m => m.valeur);

}

function valide() {

    if (defi.actif) { valideDefi(); return; }

    const reponse = getSomme(dom.divZoneMonnaie);

    let juste = reponse === sommeInterrogee;
    let optimale = true;

    if (juste && dom.checkBoxSommeOptimale.checked) {

        const monnaiesAExaminer = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie');
        const nombreDeMonnaies = monnaiesAExaminer.length;
        const nombreIdeal = sommeAvecLeMoinsDelements.length;
        optimale = nombreDeMonnaies === nombreIdeal;

    }

    if (juste && optimale) {

        sommeInterrogee = null;
        dom.spanCompteur.classList.add('juste');
        afficheMessage("Bravo c'est bien cela.");       

    } else {
        if (!optimale){
            afficheMessage("La somme est juste. Mais tu peux utiliser moins de pièces et billets que cela.");     
        } else {
            afficheMessage("Ce n'est pas la somme demandée.");       
        }
        dom.spanCompteur.classList.add('faux');       

    }

    setTimeout(function(){

        dom.spanCompteur.classList.remove('juste','faux');

        if (juste && optimale) {
            dom.spanCompteur.classList.remove('masque','interroger');
        }

    },1000);



}


// JouBank Suisse : abandonner complètement une interrogation
function abandonneInterrogation() {
    if (defi.actif) {
        arreteDefis();
        raz();
        // La croix ferme simplement le défi, sans message
        fermeMessage();
        return;
    }
    if (!sommeInterrogee) { return; }
    sommeInterrogee = null;
    sommeAvecLeMoinsDelements = [];
    dom.inputInterroger.value = '';
    dom.spanCompteur.classList.remove('interroger', 'juste', 'faux');
    majCompteur();
    afficheMessage("Interrogation abandonnée. Tu peux manipuler librement ou poser une nouvelle question.");
}

function fermeMessage() {
    dom.divMessage.classList.add('hide');
}

// boutons (facultatif) : [{ texte, action }] ; par défaut un seul bouton OK
function afficheMessage(message, boutons) {
    dom.contenuMessage.innerHTML = message;
    // Message avec une solution illustrée : texte plus petit pour tout voir sans défiler
    dom.divMessage.classList.toggle('messageSolution', /calculSolution|calculEtapes|lignesSolution/.test(message));
    dom.boutonsMessage.innerHTML = '';
    (boutons || [{ texte: 'OK' }]).forEach(b => {
        const bouton = document.createElement('button');
        bouton.className = b.principal ? 'boutonOK boutonPrincipal controle' : 'boutonOK controle';
        bouton.textContent = b.texte;
        bouton.onclick = () => { fermeMessage(); if (b.action) { b.action(); } };
        dom.boutonsMessage.appendChild(bouton);
    });
    dom.divMessage.classList.remove('hide');
}

// Fonctionnement des lightbox
function ouvre(div){
    div.classList.remove('hide');
    dom.darkbox.classList.remove('hide');
    togglePanneau();
}

function ferme(div){
    div.classList.add('hide');
    dom.darkbox.classList.add('hide');
}


function zoom(facteur) {

    hauteurRefMonnaie = 50 * parseFloat(facteur) * facteurPortraitPlateau();

    const monnaiesAExaminer = document.querySelectorAll('.conteneurMonnaie');

    monnaiesAExaminer.forEach(monnaieExaminee=>{

        let monnaieRef = monnaies.find(monnaie=>monnaie.valeur === monnaieExaminee.valeur);        
        let hauteurImage = monnaieRef.hauteur * hauteurRefMonnaie;
        let imageMonnaie = monnaieExaminee.querySelector('.imageMonnaie');
        imageMonnaie.style.height = `${hauteurImage}px`;
        ajustePosition(monnaieExaminee);        

    });
    
}


async function traduire(langue) {
  console.log('Traduire en', langue);

  if (langue != 'fr') {

    const chemin = `_locales/${langue}.json`;

    try {
      const response = await fetch(chemin);
      if (!response.ok) {
        console.warn(`Le fichier de langue "${chemin}" est introuvable.`);
        return;
      }

      const traductions = await response.json();

      document.querySelectorAll('[data-i18n]').forEach(el => {
        const cle = el.getAttribute('data-i18n');

        // Traduction du contenu uniquement si l'élément contient déjà du texte visible
        if (traductions[cle] && el.textContent.trim() !== "") {
          el.innerHTML = traductions[cle];
        }

        // Traduction de l'attribut title s'il existe
        if (el.hasAttribute('title')) {
          const cleTitle = cle + '.title';
          if (traductions[cleTitle]) {
            el.setAttribute('title', traductions[cleTitle]);
          } else {
            console.warn(`Clé title manquante dans ${langue}.json :`, cleTitle);
          }
        }
      });

      // Mise à jour éventuelle du <title> de la page
      if (traductions['page.title']) {
        document.title = traductions['page.title'];
      }
    } catch (erreur) {
      console.error(`Erreur lors du chargement de ${chemin}`, erreur);
    }
  }
}
