const zoneSalles = document.querySelector("#liste-salles");
const zoneCompteur = document.querySelector("#compteur-salles");
const messageAucuneSalle = document.querySelector("#aucune-salle");

function creerCarteSalle(salle) {
  const carte = document.createElement("article");
  carte.classList.add("carte-salle");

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

  const titre = document.createElement("h3");
  titre.textContent = salle.nom;

  const description = document.createElement("p");
  description.classList.add("description");
  description.textContent = salle.description;

  const infos = document.createElement("p");
  infos.classList.add("infos-salle");
  infos.textContent = salle.capacite + " places · Bâtiment " + salle.batiment + " – " + salle.etage;

  const listeTags = document.createElement("ul");
  listeTags.classList.add("liste-tags");
  for (const equipement of salle.equipements) {
    const tag = document.createElement("li");
    tag.classList.add("tag");
    tag.textContent = equipement;
    listeTags.appendChild(tag);
  }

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

  carte.appendChild(haut);
  carte.appendChild(titre);
  carte.appendChild(description);
  carte.appendChild(infos);
  carte.appendChild(listeTags);
  carte.appendChild(bouton);

  return carte;
}

function afficherSalles(listeSalles) {
  zoneSalles.textContent = "";

  for (const salle of listeSalles) {
    const carte = creerCarteSalle(salle);
    zoneSalles.appendChild(carte);
  }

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

if (zoneSalles !== null) {
  afficherSalles(salles);
}
