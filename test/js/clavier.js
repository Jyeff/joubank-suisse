
window.addEventListener('keydown',function(event){

    // JouBank Suisse : pas de raccourci pendant la saisie dans un champ texte
    // (sinon taper « 1 000 fr. » dans « Interroger » vidait le plateau, ouvrait des menus…)
    if (!aucunChampDeSaisieActif()) { return; }

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        annuler();
        return;
    }

    // Cmd/Ctrl + touche (copier, coller, ouvrir…) : laissé au navigateur
    if (event.ctrlKey || event.metaKey || event.altKey) { return; }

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

  if (!el) { return true; }
  // Seuls les champs où l'on tape du texte bloquent les raccourcis
  // (une case à cocher ou le curseur de zoom ne doivent pas les désactiver)
  const champTexte = el.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button', 'submit'].includes(el.type);
  return (
    !champTexte &&
    el.tagName !== 'TEXTAREA' &&
    el.contentEditable !== 'true'
  );
}
