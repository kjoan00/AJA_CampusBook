const formFiltres = document.querySelector("#form-filtres");
const champCapacite = document.querySelector("#filtre-capacite");
const champDateFiltre = document.querySelector("#filtre-date");
const champDebutFiltre = document.querySelector("#filtre-debut");
const champFinFiltre = document.querySelector("#filtre-fin");
const casesEquipements = document.querySelectorAll('input[name="equipement"]');
const boutonReinitialiser = document.querySelector("#bouton-reinitialiser");

function lireEquipementsCoches() {
  const equipementsCoches = [];
  for (const caseACocher of casesEquipements) {
    if (caseACocher.checked) {
      equipementsCoches.push(caseACocher.value);
    }
  }
  return equipementsCoches;
}

function salleCorrespond(salle, capaciteMinimale, equipementsVoulus) {
  if (salle.capacite < capaciteMinimale) {
    return false;
  }

  for (const equipement of equipementsVoulus) {
    if (!salle.equipements.includes(equipement)) {
      return false;
    }
  }

  return true;
}

function filtrerSalles() {
  let capaciteMinimale = Number(champCapacite.value);
  if (champCapacite.value === "" || capaciteMinimale < 0) {
    capaciteMinimale = 0;
  }

  const equipementsVoulus = lireEquipementsCoches();

  const sallesFiltrees = [];
  for (const salle of salles) {
    if (salleCorrespond(salle, capaciteMinimale, equipementsVoulus)) {
      sallesFiltrees.push(salle);
    }
  }

  afficherSalles(sallesFiltrees);
}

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

champCapacite.addEventListener("input", filtrerSalles);

for (const caseACocher of casesEquipements) {
  caseACocher.addEventListener("change", filtrerSalles);
}

formFiltres.addEventListener("submit", function (event) {
  event.preventDefault();
  filtrerSalles();
});

boutonReinitialiser.addEventListener("click", reinitialiserFiltres);
