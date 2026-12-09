
window.addEventListener('keydown',function(event){

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        annuler();
        return;
    }

    if (event.key === 'Delete') {
        supprimeSelection();
    }

    // Touche retour (Backspace, « delete » sur Mac) : supprime aussi la sélection
    else if (event.key === 'Backspace' && aucunChampDeSaisieActif()) {
        event.preventDefault();
        supprimeSelection();
    }

    else if (monnaieCorrespondante && event.key.toLowerCase() === 'g') {
        grouper();
    }

    else if (event.key.toLowerCase() === 'o') {
        togglePanneau();
    }

    else if (event.key.toLowerCase() === 'v') {
        dom.spanCompteur.classList.toggle('masque');
    }

    else if (aucunChampDeSaisieActif() && (event.key.toLowerCase() === '1' || event.key.toLowerCase() === '2' || event.key.toLowerCase() === '5')) {
        creeMonnaieAuto(100*parseInt(event.key.toLowerCase()));
        majCompteur(); // JouBank Suisse : met aussi à jour le compteur
    }


    else if (event.key.toLowerCase() === 'i') {
        creerImage();
    }

    else if (event.key.toLowerCase() === ' ') {
        raz();
    }

    else if (event.key.toLowerCase() === 'z') {
        toggleModeZoneTexte();
    }

});


function saisieInterroger(event) {
    if (event.key === 'Enter') {
        interroge();
    }
}


function aucunChampDeSaisieActif() {
  const el = document.activeElement;

  return (
    el.tagName !== 'INPUT' &&
    el.tagName !== 'TEXTAREA' &&
    el.contentEditable !== 'true'
  );
}
