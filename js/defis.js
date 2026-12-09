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
    { titre: 'Grandes sommes',      texte: 'jusqu’à 1000 francs, avec ou sans centimes (par ex. 457 francs et 50 centimes)', min: 10000, max: 100000, pas: 5 },
];

const nbDefisParSerie = 5;

let defi = { actif: false };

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
    return `defi-${niveau}-${optimal ? 'optimal' : 'libre'}`;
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

function afficheNiveaux() {
    const optimal = dom.checkBoxDefiOptimal.checked;
    dom.listeNiveaux.innerHTML = '';
    niveauxDefis.forEach((niveau, index) => {
        const bouton = document.createElement('button');
        bouton.className = 'boutonNiveau';
        bouton.innerHTML = `<span class="texteNiveau"><strong>Niveau ${index + 1} : ${niveau.titre}</strong><br>${niveau.texte}</span>
            <span class="etoilesNiveau">${texteEtoiles(litMeilleur(index, optimal))}</span>`;
        bouton.onclick = () => demarreDefis(index);
        dom.listeNiveaux.appendChild(bouton);
    });
}

// ---------- Déroulement d'une série ----------

function tireCible(niveau) {
    const affichees = monnaiesAffichees();
    for (let essai = 0; essai < 200; essai++) {
        const nbPas = Math.floor((niveau.max - niveau.min) / niveau.pas);
        const cible = niveau.min + niveau.pas * Math.floor(Math.random() * (nbPas + 1));
        if (niveau.centimes && cible % 100 === 0) { continue; }
        if (defi.deja && defi.deja.includes(cible)) { continue; }
        if (meilleureDecomposition(cible, affichees)) { return cible; }
    }
    return null;
}

function demarreDefis(index) {
    ferme(dom.divDefis);
    defi = {
        actif: true,
        niveau: index,
        optimal: dom.checkBoxDefiOptimal.checked,
        numero: 0,
        reussis: 0,
        deja: [],
    };
    document.body.classList.add('modeDefi');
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

    raz();
    sommeInterrogee = cible;
    sommeAvecLeMoinsDelements = defi.solution.map(m => m.valeur);
    dom.spanCompteur.classList.remove('juste', 'faux');
    dom.spanCompteur.classList.add('interroger');
    majCompteur(cible);
    majBandeauDefi();

    const consigne = defi.optimal ? ' <strong>avec le moins de pièces et billets possible</strong>' : '';
    afficheMessage(`<strong>Défi ${defi.numero} sur ${nbDefisParSerie}</strong><br><br>
        Réalise <strong>${sommeEnMots(cible)}</strong>${consigne}, puis clique sur ✅.`,
        [{ texte: "C'est parti !" }]);
}

function majBandeauDefi() {
    dom.spanDefi.innerText = defi.actif ? `Défi ${defi.numero}/${nbDefisParSerie} : ${sommeEnMots(defi.cible)}` : '';
}

function flashCompteur(classe) {
    dom.spanCompteur.classList.add(classe);
    setTimeout(() => dom.spanCompteur.classList.remove(classe), 1000);
}

function valideDefi() {

    const suite = defi.numero < nbDefisParSerie
        ? { texte: 'Défi suivant', action: defiSuivant }
        : { texte: 'Voir mon résultat', action: finSerie };

    if (defi.resolu) {
        afficheMessage('Ce défi est terminé.', [suite]);
        return;
    }

    const reponse = getSomme(dom.divZoneMonnaie);
    const nombre = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie').length;
    const juste = reponse === defi.cible;
    const optimale = !defi.optimal || nombre <= defi.solution.length;
    defi.essais += 1;

    if (juste && optimale) {
        defi.resolu = true;
        if (defi.essais === 1) { defi.reussis += 1; }
        flashCompteur('juste');
        const bravo = defi.essais === 1 ? 'Bravo, du premier coup !' : 'Bravo, tu as réussi !';
        afficheMessage(bravo, [suite]);
        return;
    }

    flashCompteur('faux');
    let message;
    if (juste) {
        message = 'La somme est juste, mais tu peux utiliser <strong>moins de pièces et billets</strong>.';
        if (defi.essais >= 2) {
            message += `<br><br>C’est possible avec seulement <strong>${defi.solution.length}</strong> pièce(s) et billet(s). Essaie de faire des échanges.`;
        }
    } else {
        message = reponse < defi.cible
            ? 'Pas encore : il n’y a <strong>pas assez</strong> d’argent.'
            : 'Pas encore : il y a <strong>trop</strong> d’argent.';
        if (defi.essais >= 2) {
            message += reponse === 0
                ? `<br><br>Le plateau est vide. Il faut ${sommeEnMots(defi.cible)}.`
                : `<br><br>Tu as mis ${sommeEnMots(reponse)}. Il faut ${sommeEnMots(defi.cible)}.`;
        }
    }

    // Réessayer : on vide le plateau pour repartir de zéro
    const boutons = [{ texte: 'Réessayer', action: raz }];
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
        ? { texte: 'Défi suivant', action: defiSuivant }
        : { texte: 'Voir mon résultat', action: finSerie };
    afficheMessage(`Voici une solution pour ${sommeEnMots(defi.cible)} :<br><br>${decritSolution(defi.solution)}`, [suite]);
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

    const boutons = [{ texte: 'Recommencer', action: () => { dom.checkBoxDefiOptimal.checked = optimal; demarreDefis(niveau); } }];
    if (niveau < niveauxDefis.length - 1) {
        boutons.push({ texte: 'Niveau suivant', action: () => { dom.checkBoxDefiOptimal.checked = optimal; demarreDefis(niveau + 1); } });
    }
    boutons.push({ texte: 'Autre niveau', action: ouvreDefis });
    afficheMessage(message, boutons);
}

function arreteDefis() {
    defi.actif = false;
    document.body.classList.remove('modeDefi');
    sommeInterrogee = null;
    sommeAvecLeMoinsDelements = [];
    dom.spanCompteur.classList.remove('interroger', 'juste', 'faux');
    majBandeauDefi();
    majCompteur();
}
