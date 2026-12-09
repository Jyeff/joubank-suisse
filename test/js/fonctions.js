function tirerDans(tableau) {    
    const indexAleatoire = Math.floor(Math.random() * tableau.length);    
    return tableau[indexAleatoire];
}

function tirerNombreEntier(debut, fin) {
    console.log(`Tirage entre ${debut} et ${fin}`)
    // Vérifie que les arguments sont des entiers
    if (!Number.isInteger(debut) || !Number.isInteger(fin)) {
        throw new Error("Les arguments doivent être des entiers.");
    }

    // Vérifie que le début est inférieur ou égal à la fin
    if (debut > fin) {
        console.log(`Tirage demandé impossible. Valeur à retourner = ${fin}`);       
        return fin;
    }

    // Calcule un nombre entier aléatoire entre début et fin
    let resultat = Math.floor(Math.random() * (fin - debut + 1)) + debut;
    console.log("Résultat du tirage : ",resultat);
    return resultat;
}

function tousIdentiques(tableau) {
    if (tableau.length === 0) {
        return true;  // Si le tableau est vide, tous les éléments sont identiques (aucun élément à comparer)
    }
    
    var premierElement = tableau[0];
    
    for (var i = 1; i < tableau.length; i++) {
        if (tableau[i] !== premierElement) {
            return false;  // Dès qu'on trouve un élément différent, retourne false
        }
    }
    
    return true;  // Si tous les éléments sont identiques, retourne true
}

function majUrl(cle, valeur) {
    // Récupère l'URL actuelle
    const url = new URL(window.location);

    // Met à jour ou ajoute le paramètre
    url.searchParams.set(cle, valeur);

    // Modifie l'URL sans recharger la page
    window.history.replaceState({}, '', url);
}

function moyenne(tableau) {
    return tableau.reduce((acc, val) => acc + val, 0) / tableau.length;
}


async function litDepuisStockage(cle) {
    console.log('Stockage local - Lecture de la clé ' + cle);

    let valeurAretourner;
    if (openboard) { // Récupération pour Openboard
        try {
            valeurAretourner = await window.sankore.async.preference(prefixeAppli + '-' + cle);
            console.log(cle + "=" + valeurAretourner); // Pour la console
        } catch (error) {
            console.error('Erreur lors de la lecture de la clé ' + cle + ' depuis Openboard:', error);
        }
    } else { // Récupération en Web
        try {
            valeurAretourner = localStorage.getItem(prefixeAppli + '-' + cle);
        } catch (error) {
            valeurAretourner = null; // stockage local indisponible
        }
        console.log("lecture depuis stockage " + cle + "=" + valeurAretourner); // Pour la console
    }

    return valeurAretourner;
}

function stocke(cle,valeur){

    console.log("Écriture stockage "+cle+"="+valeur);

    if (openboard){
    window.sankore.setPreference(prefixeAppli+'-'+cle,valeur);

    } else {
    try { localStorage.setItem(prefixeAppli+'-'+cle,valeur); } catch (error) { /* stockage local indisponible */ }
    }    
}


function prechargerSon(cheminFichier) {
    return fetch(cheminFichier)
      .then(response => response.arrayBuffer())
      .then(buffer => {
        return new Promise(resolve => {
          audioContext.decodeAudioData(buffer, decodedBuffer => {
            audioBuffer = decodedBuffer;
            resolve();
          });
        });
      })
      .catch(error => {
        console.error('Erreur lors du préchargement du fichier audio', error);
      });
  }
  
  // Fonction pour jouer un son
  function joueSon(son, enBoucle) {
      son.loop = enBoucle; // Définit si le son doit être joué en boucle ou pas
      son.play(); // Joue le son
  }
  
  // Fonction pour arrêter tous les sons
  function arreteSons() {
      sonMusique.pause(); // Pause la musique
      sonScore.pause(); // Pause le son du score
  }


  function objetOuEnfantDe(cible, objet) {
    // Vérifie si la cible est égale à l'objet
    if (cible === objet) {
        return true;
    }
    // Vérifie si la cible est un descendant de l'objet
    let parent = cible.parentNode;
    while (parent) {
        if (parent === objet) {
            return true;
        }
        parent = parent.parentNode;
    }
    // Si aucun cas n'est vérifié, retourne false
    return false;
}

// Fonctionnement des lightbox
function ouvre(div){
    div.classList.remove('hide');
    darkbox.classList.remove('hide');
}
function ferme(div){
    div.classList.add('hide');
    darkbox.classList.add('hide');
}

function pileOuFace(probabiliteTrue) {
    // Génère un nombre aléatoire entre 0 et 1
    var rand = Math.random();    
    // Vérifie si le nombre aléatoire est inférieur à la probabilité donnée
    if (rand < probabiliteTrue) {
        return true; // Retourne true si le nombre aléatoire est inférieur à la probabilité
    } else {
        return false; // Retourne false sinon
    }
}

function supprimerObjet(tableau, objetASupprimer) {
    const index = tableau.indexOf(objetASupprimer);
    if (index !== -1) {
        tableau.splice(index, 1);
    }
}

function supprimerTousLesObjets(tableau, objetASupprimer) {
    for (let i = 0; i < tableau.length; i++) {
        if (tableau[i] === objetASupprimer) {
            tableau.splice(i, 1);
            i--; // on décale l'index pour prendre en compte la suppression de l'élément
        }
    }
}


function basculePleinEcran() {
    console.log('bascule plein écran');
    
    // Vérifier si le mode plein écran de l'API est disponible
    const isFullScreenAPIAvailable = document.fullscreenEnabled || document.webkitFullscreenEnabled || document.mozFullScreenEnabled || document.msFullscreenEnabled;

    // Vérifier si l'utilisateur est en plein écran via l'API ou via F11
    const isCurrentlyFullScreen =
        window.innerHeight === screen.height && window.innerWidth === screen.width;

    if (isFullScreenAPIAvailable) {
        if (document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement) {
            // Sortir du mode plein écran via l'API
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
            document.getElementById('boutonPleinEcran').style.backgroundImage='url(images/pleinecran.png)';

        } else if (isCurrentlyFullScreen) {
            // Si en plein écran via F11, avertir l'utilisateur
            console.log("Le plein écran via F11 ne peut pas être géré par l'API. Veuillez appuyer sur F11 pour quitter le plein écran.");
        } else {
            // Passer en mode plein écran via l'API
            const element = document.documentElement;
            if (element.requestFullscreen) {
                element.requestFullscreen();
            } else if (element.webkitRequestFullscreen) {
                element.webkitRequestFullscreen();
            } else if (element.mozRequestFullScreen) {
                element.mozRequestFullScreen();
            } else if (element.msRequestFullscreen) {
                element.msRequestFullscreen();
            }
            document.getElementById('boutonPleinEcran').style.backgroundImage='url(images/sortiepleinecran.png)';
        }
    } else if (isCurrentlyFullScreen) {
        // Si en plein écran via F11, avertir l'utilisateur
        console.log("Le plein écran via F11 ne peut pas être géré par l'API. Veuillez appuyer sur F11 pour quitter le plein écran.");
    } else {
        // L'API de plein écran n'est pas prise en charge
        console.log("L'API de plein écran n'est pas prise en charge dans ce navigateur.");
    }
}



function estEnfantDe(element,parent) {
    // Parcours les parents de l'élément donné
    while (element.parentNode) {
        element = element.parentNode;
        // Si un des parents est l'élément menu, retourne vrai
        if (element === parent) {
            return true;
        }
    }
    // Si aucun parent n'est l'élément menu, retourne faux
    return false;
}