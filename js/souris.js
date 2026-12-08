
// Surveillance des interactions

document.addEventListener('mousedown', clic);
document.addEventListener('mousemove', move);
document.addEventListener('mouseup', release);
document.addEventListener('touchstart', clic, { passive: false });
document.addEventListener('touchmove', move, { passive: false });
document.addEventListener('touchend', release);

// Clic droit
document.addEventListener('contextmenu', function(event) {
  event.preventDefault(); // Empêche le menu contextuel natif
  clicDroit(event);
});

// Variables globales

let objetEnMouvement = null;
let selected = null;
let hauteurPile = 0;
let rectangleSelection = null;
let startX, startY;
let startXselection, startYselection;
let clicSansBouger = true;
let interactionActive = false;
let ignoreMouse = false;
let globalRectZoneMonnaie;
let globalRectZone;
let zoneSelectionEnCours =  null;
let zoneAredimensionner = null;

// On clique
function clic(event) {

    // Ignorer le clic droit (y compris Ctrl+clic sur Mac, qui ouvre aussi le menu contextuel)
    if (event.button === 2 || (event.type === 'mousedown' && event.ctrlKey)) {
        return;
    }

    // Sur quoi on a cliqué ?
    let cible = event.target;
    console.log('clic sur :', cible);

    const interactiveTags = ['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A', 'LABEL'];

    if (interactiveTags.includes(cible.tagName) || cible.classList.contains('controle')) {
        console.log("clic sur un contrôle")
        return;
    }


    clicSansBouger = true;

    // JouBank Suisse : efface toute sélection de texte/images du navigateur
    if (window.getSelection) { window.getSelection().removeAllRanges(); }
    if (event.type === 'mousedown') { event.preventDefault(); }

    globalRectZoneMonnaie = dom.divZoneMonnaie.getBoundingClientRect();

    console.log('interactionActive ?',interactionActive,event.type);

    if (interactionActive || (event.type === 'mousedown' && ignoreMouse)) return;

    interactionActive = true;

    fermeMenu();
    fermeMessage();


    let x, y;
    if (event.type.startsWith('touch')) {
        // Pour un événement tactile
        x = event.touches[0].clientX;
        y = event.touches[0].clientY;
        ignoreMouse = true;
        setTimeout(() => ignoreMouse = false, 500); // bloque les mouse events pendant 500ms

    } else {
        // Pour un événement souris
        x = event.x;
        y = event.y;
    }

    startX = x;
    startY = y;



    // Un modèle
    if (cible.classList.contains('modele')) {
        creeMonnaie(cible);
        preparationDeplacement(x,y);

    }

    // Un objet déplaçable
    else if (cible.classList.contains('draggable')) {

        objetEnMouvement = cible;
        if (objetEnMouvement.classList.contains('conteneurZone')) {
            let rectObjet = objetEnMouvement.getBoundingClientRect();
            objetEnMouvement.largeur = rectObjet.width;
            objetEnMouvement.hauteur = rectObjet.height;
        }
        preparationDeplacement(x,y);

    }

    // Une poignée
    else if (cible.classList.contains('poignee')) {

        document.body.classList.add('redim');
        zoneAredimensionner = cible.parentNode.querySelector('.zone');
        let rectZoneAredimensionner = zoneAredimensionner.getBoundingClientRect();
        zoneAredimensionner.largeur = rectZoneAredimensionner.width;
        zoneAredimensionner.hauteur = rectZoneAredimensionner.height;

    }

    // Une zone blanche
    else {
        

        if (cible===dom.divZoneMonnaie || document.body.classList.contains('modeZoneTexte')) {
            deselectionne();
            rectangleSelection = document.createElement('div');
            rectangleSelection.classList.add('rectangleSelection');
            rectangleSelection.style.width = '0px';
            rectangleSelection.style.height = '0px';
            startXselection = x - globalRectZoneMonnaie.left;
            startYselection = y - globalRectZoneMonnaie.top;
            rectangleSelection.style.left = `${startXselection}px`;
            rectangleSelection.style.top = `${startYselection}px`;
            if (document.body.classList.contains('modeZoneTexte')) {
                hauteurPile += 1;
                rectangleSelection.style.zIndex = hauteurPile;
            }
            dom.divZoneMonnaie.appendChild(rectangleSelection);
            cache(dom.divPanneau);     

        } else if (cible.classList.contains('zone')) {
            deselectionne();
            globalRectZone = cible.getBoundingClientRect();
            rectangleSelection = document.createElement('div');
            rectangleSelection.type = 'zone';
            rectangleSelection.classList.add('rectangleSelection');
            rectangleSelection.style.width = '0px';
            rectangleSelection.style.height = '0px';
            startXselection = x - globalRectZone.left;
            startYselection = y - globalRectZone.top;
            rectangleSelection.style.left = `${startXselection}px`;
            rectangleSelection.style.top = `${startYselection}px`;
            if (document.body.classList.contains('modeZoneTexte')) {
                hauteurPile += 1;
                rectangleSelection.style.zIndex = hauteurPile;
            }
            cible.appendChild(rectangleSelection);
            cache(dom.divPanneau);            
        }

    }  
    


}

function preparationDeplacement(x,y){


    // On récupère les coordonnées du conteneur
    let rectParent = objetEnMouvement.parentNode.getBoundingClientRect();
    if (objetEnMouvement.parentNode.classList.contains('zone')) {
            hauteurPile +=1;
            objetEnMouvement.parentNode.parentNode.style.zIndex = hauteurPile;
    }

    if (objetEnMouvement.classList.contains('select')) {
        objetEnMouvement.groupe = Array.from(dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie.select'));
    } else {
        objetEnMouvement.groupe = [objetEnMouvement];
    }

    objetEnMouvement.groupe.forEach (objet=>{

        // Style
        objet.classList.add('moving');

        // On récupère ses coordonées
        let rectObjetEnMouvement = objet.getBoundingClientRect();        
        // Et celles de la souris, on calcule la différence.
        objet.diffX = x - rectObjetEnMouvement.x + rectParent.left;
        objet.diffY = y - rectObjetEnMouvement.y + rectParent.top;

        // On passe au premier plan
        //if (objetEnMouvement.classList.contains('conteneurMonnaie')) {
            hauteurPile +=1;
            objetEnMouvement.style.zIndex = hauteurPile;            
        //}

    });

    // Curseur de la souris
    document.body.classList.add('grabbing');
    cache(dom.divPanneau);

}

// On bouge
function move(event) {

    if (!interactionActive) return;

    let x, y;

    if (event.type.startsWith('touch')) {
        // Pour un événement tactile
        x = event.touches[0].clientX;
        y = event.touches[0].clientY;
    } else {
        // Pour un événement souris
        x = event.x;
        y = event.y;
    }

    if (objetEnMouvement) {

        if (event.type.startsWith('touch')) {
            event.preventDefault(); // Pour éviter le défilement sur tactile
        }

        // Calcul de la nouvelle position

        objetEnMouvement.groupe.forEach(objet=>{

            let posX = x - objet.diffX
            let posY = y - objet.diffY;


            if (objet.classList.contains('conteneurZone')) {
                posX = Math.min(Math.max(0, posX), globalRectZoneMonnaie.width - objetEnMouvement.largeur);
                posY = Math.min(Math.max(0, posY), globalRectZoneMonnaie.height - objetEnMouvement.hauteur);
            }
            


            objet.style.left = `${posX}px`;
            objet.style.top = `${posY}px`;

        });

        
        let diffX = x - startX;
        let diffY = y - startY;
        
        if (Math.abs(diffX)>2 && Math.abs(diffY)>2) {
            console.log("Mouvement");
            clicSansBouger = false;
        }


    }

    else if (zoneAredimensionner) {

        if (event.type.startsWith('touch')) {
            event.preventDefault(); // Pour éviter le défilement sur tactile
        }

        let diffX = x - startX;
        let diffY = y - startY;

        let nouvelleLargeur = Math.max(200,zoneAredimensionner.largeur + diffX);
        let nouvelleHauteur = Math.max(200,zoneAredimensionner.hauteur + diffY);

        zoneAredimensionner.style.width = `${nouvelleLargeur}px`;
        zoneAredimensionner.style.height = `${nouvelleHauteur}px`;

    }



    else if (rectangleSelection) {

        if (event.type.startsWith('touch')) {
            event.preventDefault(); // Pour éviter le défilement sur tactile
        }


        let diffX = x - startX;
        let diffY = y - startY;

        rectangleSelection.style.width = `${Math.abs(diffX)}px`;
        rectangleSelection.style.height = `${Math.abs(diffY)}px`;

        if (diffX < 0) {
            rectangleSelection.style.left = `${startXselection + diffX}px`;
        } else {
            rectangleSelection.style.left = `${startXselection}px`;
        } 'px'

        if (diffY < 0) {
            rectangleSelection.style.top = `${startYselection + diffY}px`;
        } else {
            rectangleSelection.style.top = `${startYselection}px`;
        }
 

    }
}

// On relâche
function release(){

    if (zoneAredimensionner) {

        const monnaies = zoneAredimensionner.querySelectorAll('.conteneurMonnaie');

        monnaies.forEach(monnaie=>{
            ajustePosition(monnaie,true);
        });

    }

    zoneAredimensionner = null;
    document.body.classList.remove('redim');

    if (!interactionActive) return;

    interactionActive = false;

    if (objetEnMouvement) {

        document.body.classList.remove('grabbing');

        objetEnMouvement.groupe.forEach(objet=>{

            objet.classList.remove('moving');
            gestionRelease(objet);

        });
        
        objetEnMouvement = null;

    }

    else if (rectangleSelection) {

        if (zoneDeTexte) {

            rectangleSelection.classList.remove('rectangleSelection');
            rectangleSelection.classList.add('zone');
            rectangleSelection.style.width = `${Math.max(rectangleSelection.clientWidth, 200)}px`;
            rectangleSelection.style.height = `${Math.max(rectangleSelection.clientHeight, 200)}px`;

            let conteneurZone = document.createElement('div');
            conteneurZone.classList.add('conteneurZone','draggable');
            conteneurZone.style.top = rectangleSelection.style.top;
            conteneurZone.style.left = rectangleSelection.style.left;
            rectangleSelection.style.top = null;
            rectangleSelection.style.left = null;
            dom.divZoneMonnaie.appendChild(conteneurZone);
            conteneurZone.appendChild(rectangleSelection);

            let rideau = document.createElement('div');
            rideau.classList.add('rideau','leve');
            rectangleSelection.appendChild(rideau);

            let compteur = document.createElement('div');
            compteur.classList.add('compteurZone');
            compteur.innerHTML = `0 ${symboleMonnaie}`;
            compteur.addEventListener('click',function(){
                compteur.classList.toggle('masque');
            })
            conteneurZone.appendChild(compteur);

            let boutonSupprimer = document.createElement('button');
            boutonSupprimer.classList.add('boutonSupprimer','noprint');
            boutonSupprimer.addEventListener('click',function(){
                conteneurZone.remove();
                majCompteur();
            });

            let poignee = document.createElement('div');
            poignee.classList.add('poignee','noprint');

            conteneurZone.appendChild(poignee);

            let boutonVoir = document.createElement('button');
            boutonVoir.classList.add('boutonVoir','noprint');
            boutonVoir.addEventListener('click',function(){
                rideau.classList.toggle('leve');
            });

            hauteurPile +=1;
            conteneurZone.style.zIndex = hauteurPile;
            conteneurZone.appendChild(boutonSupprimer);
            conteneurZone.appendChild(boutonVoir);


            toggleModeZoneTexte();

        } else {

            let monnaiesAExaminer;
            
            if (rectangleSelection.parentNode === dom.divZoneMonnaie) {
                monnaiesAExaminer = Array.from(dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie')).filter(monnaie => {
                    return !monnaie.closest('.zone');
                });
                zoneSelectionEnCours = dom.divZoneMonnaie;
            } else {
                monnaiesAExaminer = rectangleSelection.parentNode.querySelectorAll('.conteneurMonnaie');
                zoneSelectionEnCours = rectangleSelection.parentNode;
            }
            

            monnaiesAExaminer.forEach(monnaie => {

                if (intersectent(monnaie,rectangleSelection)) {
                    monnaie.classList.add('select');
                }

            });

            checkGroupement();
            rectangleSelection.remove();

        }
        
        rectangleSelection = null;
    }
}

  

function selectionne(monnaie) {
    if (zoneSelectionEnCours != monnaie.parentNode) {
        deselectionne();
    }
    monnaie.classList.toggle('select');
    zoneSelectionEnCours = monnaie.parentNode;
    console.log('selection',monnaie.valeur,monnaie.classList.contains('select'));
    checkGroupement();
}


function deselectionne(){

    let monnaiesAExaminer = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie.select');

    monnaiesAExaminer.forEach(monnaie => {
            monnaie.classList.remove('select');

    });

    monnaieCorrespondante = null;
    dom.boutonGrouper.disabled = true;

}


// Recalculer les connecteurs en cas de redimensionnement
window.addEventListener('resize',function(){

    const monnaies = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie');

    monnaies.forEach(monnaie => {
        ajustePosition(monnaie,true);
    });

});


function clicDroit(event) {

    let monnaieSeule = false;

    // JouBank Suisse : recalcule le groupement possible à partir de la sélection réelle
    checkGroupement();
    
    let monnaiesAExaminer = dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie.select');

    if (event.target.classList.contains('conteneurMonnaie') && monnaiesAExaminer.length === 0) {
        monnaieSeule = true;
        event.target.classList.add('select');
    }

    if (!monnaieSeule && monnaiesAExaminer.length === 0) {
        dom.divMenuContextuel.classList.add('disabled');
        dom.divSommeSelectionnee.innerHTML = 'Aucune sélection';
    } else {
        dom.divMenuContextuel.classList.remove('disabled');
        dom.divSommeSelectionnee.innerHTML = monnaieSeule ? getSommeEuros(event.target.valeur) : getSommeEuros(sommeSelectionnee);
        dom.boutonGrouperMenu.disabled = !monnaieCorrespondante;
        const valeurUnique = monnaieSeule ? event.target.valeur : (monnaiesAExaminer.length === 1 ? monnaiesAExaminer[0].valeur : null);
        dom.boutonScinderMenu.disabled = valeurUnique === null || !calculeScission(valeurUnique);
    }
    

    globalRectZoneMonnaie = dom.divZoneMonnaie.getBoundingClientRect();

    let x, y;

    if (event.type.startsWith('touch')) {
        // Pour un événement tactile
        x = event.touches[0].clientX;
        y = event.touches[0].clientY;

    } else {
        // Pour un événement souris
        x = event.x;
        y = event.y;
    }

    let rect = dom.divZoneGlobale.getBoundingClientRect()

    let posX = x - rect.left;
    let posY = y - rect.top;

    divMenuContextuel.style.top = posY + 'px';
    divMenuContextuel.style.left = posX + 'px';

    dom.divMenuContextuel.classList.remove('hide');

}

function fermeMenu() {
    dom.divMenuContextuel.classList.add('hide');
}