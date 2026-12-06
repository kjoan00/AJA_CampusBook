// ==========================================================
// catalogue.js – Affichage des cartes des salles
// Responsable : Amel
// Utilise : le tableau "salles" (salles.js)
// Utilisé par : filtres.js (qui appelle afficherSalles avec la liste filtrée)
//               accueil.js (qui réutilise creerCarteSalle pour les salles recommandées)
// ==========================================================

// Éléments de la page dont on a besoin
const zoneSalles = document.querySelector("#liste-salles");
const zoneCompteur = document.querySelector("#compteur-salles");
const messageAucuneSalle = document.querySelector("#aucune-salle");

// Crée la carte HTML d'une salle et la renvoie.
// Paramètre : salle = un objet du tableau "salles"
function creerCarteSalle(salle) {
  const carte = document.createElement("article");
  carte.classList.add("carte-salle");

  // --- Haut de la carte : code de la salle + badge ---
  const haut = document.createElement("div");
  haut.classList.add("carte-haut");

  const code = document.createElement("span");
  code.classList.add("code-salle");
  code.textContent = "Salle " + salle.id;

  const badge = document.createElement("span");
  badge.classList.add("badge");
  if (salle.enService) {
    badge.textContent = "Disponible";
    badge.classList.add("badge-vert");
  } else {
    badge.textContent = "Indisponible";
    badge.classList.add("badge-rouge");
  }

  haut.appendChild(code);
  haut.appendChild(badge);

  // --- Nom et description ---
  const titre = document.createElement("h3");
  titre.textContent = salle.nom;

  const description = document.createElement("p");
  description.classList.add("description");
  description.textContent = salle.description;

  // --- Capacité et emplacement ---
  const infos = document.createElement("p");
  infos.classList.add("infos-salle");
  infos.textContent = salle.capacite + " places · Bâtiment " + salle.batiment + " – " + salle.etage;

  // --- Liste des équipements (une étiquette par équipement) ---
  const listeTags = document.createElement("ul");
  listeTags.classList.add("liste-tags");
  for (const equipement of salle.equipements) {
    const tag = document.createElement("li");
    tag.classList.add("tag");
    tag.textContent = equipement;
    listeTags.appendChild(tag);
  }

  // --- Bouton Réserver ---
  // Si la salle est en service : un lien vers le formulaire avec l'id de la salle dans l'adresse.
  // Sinon : un bouton grisé qu'on ne peut pas cliquer.
  let bouton;
  if (salle.enService) {
    bouton = document.createElement("a");
    bouton.href = "reservation.html?salle=" + salle.id;
    bouton.textContent = "Réserver";
    bouton.classList.add("bouton", "bouton-principal");
  } else {
    bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = "Indisponible";
    bouton.disabled = true;
    bouton.classList.add("bouton");
  }

  // On assemble la carte
  carte.appendChild(haut);
  carte.appendChild(titre);
  carte.appendChild(description);
  carte.appendChild(infos);
  carte.appendChild(listeTags);
  carte.appendChild(bouton);

  return carte;
}

// Affiche une liste de salles dans la page et met à jour le compteur.
// Paramètre : listeSalles = tableau de salles à afficher
function afficherSalles(listeSalles) {
  // On vide la zone avant d'ajouter les nouvelles cartes
  zoneSalles.textContent = "";

  for (const salle of listeSalles) {
    const carte = creerCarteSalle(salle);
    zoneSalles.appendChild(carte);
  }

  // Compteur de résultats (avec le pluriel)
  const nombre = listeSalles.length;
  if (nombre === 0) {
    zoneCompteur.textContent = "Aucune salle trouvée";
    messageAucuneSalle.classList.remove("cache");
  } else if (nombre === 1) {
    zoneCompteur.textContent = "1 salle trouvée";
    messageAucuneSalle.classList.add("cache");
  } else {
    zoneCompteur.textContent = nombre + " salles trouvées";
    messageAucuneSalle.classList.add("cache");
  }
}

// Au chargement de la page Catalogue, on affiche toutes les salles.
// (Sur la page d'accueil, la zone #liste-salles n'existe pas : on n'affiche rien ici.)
if (zoneSalles !== null) {
  afficherSalles(salles);
}
