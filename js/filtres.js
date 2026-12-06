// ==========================================================
// filtres.js – Filtres du catalogue
// Responsable : Amel
// Utilise : le tableau "salles" (salles.js) et afficherSalles() (catalogue.js)
// ==========================================================

// Éléments du formulaire de filtres
const formFiltres = document.querySelector("#form-filtres");
const champCapacite = document.querySelector("#filtre-capacite");
const champDateFiltre = document.querySelector("#filtre-date");
const champDebutFiltre = document.querySelector("#filtre-debut");
const champFinFiltre = document.querySelector("#filtre-fin");
const casesEquipements = document.querySelectorAll('input[name="equipement"]');
const boutonReinitialiser = document.querySelector("#bouton-reinitialiser");

// Renvoie la liste des équipements cochés, par exemple ["Écran", "Ordinateurs"]
function lireEquipementsCoches() {
  const equipementsCoches = [];
  for (const caseACocher of casesEquipements) {
    if (caseACocher.checked) {
      equipementsCoches.push(caseACocher.value);
    }
  }
  return equipementsCoches;
}

// Renvoie true si la salle respecte les filtres, false sinon.
// Paramètres :
//   salle             = un objet salle
//   capaciteMinimale  = un nombre (0 si le champ est vide)
//   equipementsVoulus = tableau des équipements cochés
function salleCorrespond(salle, capaciteMinimale, equipementsVoulus) {
  // 1) La salle doit avoir assez de places
  if (salle.capacite < capaciteMinimale) {
    return false;
  }

  // 2) La salle doit avoir TOUS les équipements cochés
  for (const equipement of equipementsVoulus) {
    if (!salle.equipements.includes(equipement)) {
      return false;
    }
  }

  return true;
}

// Lit les filtres, garde les salles qui correspondent, puis les affiche.
function filtrerSalles() {
  // Si le champ est vide ou incorrect, on ne filtre pas sur la capacité (0)
  let capaciteMinimale = Number(champCapacite.value);
  if (champCapacite.value === "" || capaciteMinimale < 0) {
    capaciteMinimale = 0;
  }

  const equipementsVoulus = lireEquipementsCoches();

  // On combine les deux filtres : une salle est gardée seulement si elle respecte tout
  const sallesFiltrees = [];
  for (const salle of salles) {
    if (salleCorrespond(salle, capaciteMinimale, equipementsVoulus)) {
      sallesFiltrees.push(salle);
    }
  }

  afficherSalles(sallesFiltrees);
}

// Remet tous les champs à zéro et réaffiche les salles
function reinitialiserFiltres() {
  champCapacite.value = "";
  champDateFiltre.value = "";
  champDebutFiltre.value = "";
  champFinFiltre.value = "";
  for (const caseACocher of casesEquipements) {
    caseACocher.checked = false;
  }
  afficherSalles(salles);
}

// ---------- Événements ----------

// "input" : le filtre se met à jour à chaque chiffre tapé dans la capacité
champCapacite.addEventListener("input", filtrerSalles);

// "change" : le filtre se met à jour quand on coche ou décoche un équipement
for (const caseACocher of casesEquipements) {
  caseACocher.addEventListener("change", filtrerSalles);
}

// Bouton "Rechercher" (ou touche Entrée) : on empêche le rechargement de la page
formFiltres.addEventListener("submit", function (event) {
  event.preventDefault();
  filtrerSalles();
});

// "click" sur Réinitialiser
boutonReinitialiser.addEventListener("click", reinitialiserFiltres);
