// =====================================================================
// JouBank Suisse : mode « Défis »
// L'élève réalise seul des sommes tirées au hasard ; la machine corrige.
// =====================================================================

const niveauxDefis = [
    { titre: 'Jusqu’à 10 francs',   texte: 'des francs entiers, avec les pièces (par ex. 7 francs)',                min: 100,   max: 900,    pas: 100 },
    { titre: 'Jusqu’à 50 francs',   texte: 'des francs entiers, avec des billets de 10 et 20 (par ex. 36 francs)',  min: 1100,  max: 5000,   pas: 100 },
    { titre: 'Jusqu’à 100 francs',  texte: 'des francs entiers, avec tous les billets jusqu’à 100 (par ex. 84 francs)', min: 5100, max: 10000, pas: 100 },
    { titre: 'Les centimes',        texte: 'de 5 centimes à 1 franc (par ex. 65 centimes)',                         min: 5,     max: 100,    pas: 5 },
    { titre: 'Francs et centimes',  texte: 'jusqu’à 20 francs (par ex. 12 francs et 35 centimes)',                  min: 105,   max: 1995,   pas: 5, centimes: true },
    { titre: 'Grandes sommes',      texte: 'jusqu’à 1000 francs, avec ou sans centimes (par ex. 457 francs et 50 centimes)', min: 10000, max: 100000, pas: 5,
      // En « Échanger », on va jusqu'à 3000 francs pour utiliser aussi le billet de 1000
      maxEchange: 300000, texteEchange: 'jusqu’à 3000 francs, avec ou sans centimes (par ex. 2135 francs)' },
];

const nbDefisParSerie = 5;

let defi = { actif: false };
let typeDefiChoisi = 'somme';   // 'somme' ou 'echange'
const maxElementsModele = 14;

// Le modèle et la copie ne sont placés dans le plateau que pendant un défi « échange »
dom.divModeleDefi.remove();
dom.divCopieDefi.remove();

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
    // L'option « le moins possible » ne concerne que « Réaliser une somme »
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
}

function cleMeilleur(niveau, optimal) {
    const type = typeDefiChoisi === 'echange' ? 'echange-' : '';
    return `defi-${type}${niveau}-${optimal ? 'optimal' : 'libre'}`;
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
    return typeDefiChoisi === 'somme' && dom.checkBoxDefiOptimal.checked;
}

function afficheNiveaux() {
    const optimal = optionOptimaleActive();
    dom.listeNiveaux.innerHTML = '';
    niveauxDefis.forEach((niveau, index) => {
        const bouton = document.createElement('button');
        bouton.className = 'boutonNiveau';
        bouton.innerHTML = `<span class="texteNiveau"><strong>Niveau ${index + 1} : ${niveau.titre}</strong><br>${typeDefiChoisi === 'echange' && niveau.texteEchange ? niveau.texteEchange : niveau.texte}</span>
            <span class="etoilesNiveau">${texteEtoiles(litMeilleur(index, optimal))}</span>`;
        bouton.onclick = () => demarreDefis(index);
        dom.listeNiveaux.appendChild(bouton);
    });
}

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
    conteneur.innerHTML = `<div class="titreModele">Modèle : ${defi.modele.length} pièces et billets</div>`;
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
    const images = [...zone.querySelectorAll('img')];
    for (let echelle = 1; echelle >= 0.4; echelle -= 0.1) {
        images.forEach((image, i) => {
            const monnaie = monnaies.find(m => m.valeur === defi.modele[i]);
            image.style.height = `${hauteurRefMonnaie * monnaie.hauteur * echelle}px`;
        });
        if (zone.offsetTop + zone.scrollHeight <= conteneur.clientHeight - 10) { break; }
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
    document.body.classList.toggle('modeEchange', defi.type === 'echange');
    defiSuivant();
}

function defiSuivant() {
    const niveau = niveauxDefis[defi.niveau];
    const cible = tireCible(niveau);
    if (cible === null) {
        arreteDefis();
        afficheMessage("Impossible de créer ce défi avec les pièces et billets affichés. Demande à ton enseignant·e de vérifier les « Monnaies disponibles ».");
        return;
    }
    defi.numero += 1;
    defi.essais = 0;
    defi.resolu = false;
    defi.cible = cible;
    defi.deja.push(cible);
    defi.solution = meilleureDecomposition(cible, monnaiesAffichees());
    defi.modele = defi.type === 'echange' ? decompositionLongue(cible) : null;

    retireCopie();
    if (defi.modele) { afficheModele(); }
    raz();
    sommeInterrogee = cible;
    sommeAvecLeMoinsDelements = defi.solution.map(m => m.valeur);
    dom.spanCompteur.classList.remove('juste', 'faux');
    dom.spanCompteur.classList.add('interroger');
    majCompteur(cible);
    majBandeauDefi();

    const consigne = defi.optimal ? ' <strong>avec le moins de pièces et billets possible</strong>' : '';
    const texte = defi.type === 'echange'
        ? `À gauche, le modèle contient <strong>${defi.modele.length} pièces et billets</strong>.<br>
           À droite, refais <strong>la même somme</strong> ${defi.optimal ? '<strong>avec le moins de pièces et billets possible</strong>' : 'avec <strong>moins de pièces et de billets</strong>'}, puis clique sur ✅.`
        : `Réalise <strong>${sommeEnMots(cible)}</strong>${consigne}, puis clique sur ✅.`;
    afficheMessage(`<strong>Défi ${defi.numero} sur ${nbDefisParSerie}</strong><br><br>${texte}`,
        [{ texte: "C'est parti !", principal: true }]);
}

function majBandeauDefi() {
    if (!defi.actif) { dom.spanDefi.innerText = ''; return; }
    dom.spanDefi.innerText = defi.type === 'echange'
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
        afficheMessage(bravo, [suite]);
        return;
    }

    flashCompteur('faux');
    let message;
    if (juste && !moinsQueModele) {
        const comparaison = nombre === defi.modele.length ? 'autant de pièces et billets que le modèle' : 'plus de pièces et billets que le modèle';
        message = `La somme est juste, mais tu as utilisé ${comparaison} (${nombre}). Fais des échanges pour en utiliser <strong>moins</strong>.`;
    } else if (juste) {
        message = 'La somme est juste, mais tu peux utiliser <strong>encore moins de pièces et billets</strong>.';
        if (defi.essais >= 2) {
            message += `<br><br>C’est possible avec seulement <strong>${defi.solution.length}</strong> pièce(s) et billet(s). Essaie de faire des échanges.`;
        }
    } else {
        const debut = echange ? 'Ce n’est pas la même somme que le modèle : ' : 'Pas encore : ';
        message = debut + (reponse < defi.cible
            ? 'il n’y a <strong>pas assez</strong> d’argent.'
            : 'il y a <strong>trop</strong> d’argent.');
        if (defi.essais >= 2) {
            const vaut = echange ? `Le modèle vaut ${sommeEnMots(defi.cible)}.` : `Il faut ${sommeEnMots(defi.cible)}.`;
            message += reponse === 0
                ? `<br><br>Le plateau est vide. ${vaut}`
                : `<br><br>Tu as mis ${sommeEnMots(reponse)}. ${vaut}`;
        }
    }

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

    // Réessayer : on vide le plateau pour repartir de zéro
    const boutons = [{ texte: 'Réessayer', action: raz, principal: true }];
    if (defi.essais >= 3) { boutons.push({ texte: 'Voir une solution', action: montreSolution }); }
    afficheMessage(message, boutons);
}

function decritSolution(solution) {
    const comptes = [];
    solution.forEach(m => {
        const dernier = comptes[comptes.length - 1];
        if (dernier && dernier.valeur === m.valeur) { dernier.nombre += 1; }
        else { comptes.push({ valeur: m.valeur, nombre: 1 }); }
    });
    return comptes.map(c => {
        const sorte = c.valeur >= seuilBillet ? 'billet' : 'pièce';
        const nom = sommeEnMots(c.valeur);
        return `${c.nombre} ${sorte}${c.nombre > 1 ? 's' : ''} de ${nom}`;
    }).join('<br>');
}

function montreSolution() {
    defi.resolu = true;
    raz();
    defi.solution.forEach(m => creeMonnaieAuto(m.valeur));
    const suite = defi.numero < nbDefisParSerie
        ? { texte: 'Défi suivant', action: defiSuivant, principal: true }
        : { texte: 'Voir mon résultat', action: finSerie, principal: true };
    afficheMessage(`Voici une solution pour ${sommeEnMots(defi.cible)} :<br><br>${decritSolution(defi.solution)}`, [suite]);
}

function montreCorrection(valeurs, debutMessage) {
    defi.resolu = true;
    afficheCopie(valeurs, 'Ta réponse');
    raz();
    defi.solution.forEach(m => creeMonnaieAuto(m.valeur));
    const suite = defi.numero < nbDefisParSerie
        ? { texte: 'Défi suivant', action: defiSuivant, principal: true }
        : { texte: 'Voir mon résultat', action: finSerie, principal: true };
    afficheMessage(`${debutMessage}<br><br>En haut, ta réponse. En bas, une solution pour ${sommeEnMots(defi.cible)} :<br>${decritSolution(defi.solution)}`, [suite]);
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
    if (niveau < niveauxDefis.length - 1) {
        boutons.push({ texte: 'Niveau suivant', action: () => { if (optimal) { dom.checkBoxDefiOptimal.checked = true; } demarreDefis(niveau + 1); } });
    }
    boutons.push({ texte: 'Autre niveau', action: ouvreDefis });
    afficheMessage(message, boutons);
}

function arreteDefis() {
    defi.actif = false;
    document.body.classList.remove('modeDefi', 'modeEchange');
    dom.divModeleDefi.remove();
    retireCopie();
    sommeInterrogee = null;
    sommeAvecLeMoinsDelements = [];
    dom.spanCompteur.classList.remove('interroger', 'juste', 'faux');
    majBandeauDefi();
    majCompteur();
}
