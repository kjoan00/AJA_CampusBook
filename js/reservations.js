const HEURE_OUVERTURE = 8 * 60;   // 08:00 = 480 minutes
const HEURE_FERMETURE = 20 * 60;  // 20:00 = 1200 minutes
const DUREE_MINIMALE = 30;        // 30 minutes
const DUREE_MAXIMALE = 3 * 60;    // 3 heures = 180 minutes

const formReservation = document.querySelector("#form-reservation");
const champResponsable = document.querySelector("#responsable");
const champSalle = document.querySelector("#salle");
const champDate = document.querySelector("#date");
const champParticipants = document.querySelector("#participants");
const champHeureDebut = document.querySelector("#heure-debut");
const champHeureFin = document.querySelector("#heure-fin");
const zoneMessageReservation = document.querySelector("#message-reservation");
const zoneInfosSalle = document.querySelector("#infos-salle");

function enMinutes(heure) {
  const morceaux = heure.split(":");
  return Number(morceaux[0]) * 60 + Number(morceaux[1]);
}

function deuxChiffres(nombre) {
  if (nombre < 10) {
    return "0" + nombre;
  }
  return String(nombre);
}

function dateDuJour() {
  const aujourdhui = new Date();
  return aujourdhui.getFullYear() + "-" + deuxChiffres(aujourdhui.getMonth() + 1) + "-" + deuxChiffres(aujourdhui.getDate());
}

function minutesMaintenant() {
  const maintenant = new Date();
  return maintenant.getHours() * 60 + maintenant.getMinutes();
}

function remplirListeSalles() {
  for (const salle of salles) {
    const option = document.createElement("option");
    option.value = salle.id;
    option.textContent = salle.nom + " (" + salle.capacite + " places)";
    if (!salle.enService) {
      option.textContent = option.textContent + " – indisponible";
    }
    champSalle.appendChild(option);
  }
}

function preselectionnerSalle() {
  const parametres = new URLSearchParams(window.location.search);
  const idSalle = parametres.get("salle");
  if (idSalle !== null && trouverSalleParId(idSalle) !== null) {
    champSalle.value = idSalle;
  }
}

function preremplirResponsable() {
  const utilisateur = lireUtilisateurConnecte();
  if (utilisateur !== null) {
    champResponsable.value = utilisateur.nom;
  }
}

function afficherInfosSalle() {
  zoneInfosSalle.textContent = "";
  const salle = trouverSalleParId(champSalle.value);

  if (salle === null) {
    const texte = document.createElement("p");
    texte.classList.add("message-vide");
    texte.textContent = "Veuillez sélectionner une salle pour afficher ses informations.";
    zoneInfosSalle.appendChild(texte);
    return;
  }

  const titre = document.createElement("h3");
  titre.textContent = salle.nom;

  const badge = document.createElement("span");
  badge.classList.add("badge");
  if (salle.enService) {
    badge.textContent = "Disponible";
    badge.classList.add("badge-vert");
  } else {
    badge.textContent = "Indisponible";
    badge.classList.add("badge-rouge");
  }

  const capacite = document.createElement("p");
  capacite.textContent = "Capacité : " + salle.capacite + " places";

  const lieu = document.createElement("p");
  lieu.textContent = "Bâtiment " + salle.batiment + " – " + salle.etage;

  const equipements = document.createElement("p");
  equipements.textContent = "Équipements : " + salle.equipements.join(", ");

  const horaires = document.createElement("p");
  horaires.textContent = "Horaires d'ouverture : 08:00 – 20:00";

  zoneInfosSalle.appendChild(titre);
  zoneInfosSalle.appendChild(badge);
  zoneInfosSalle.appendChild(capacite);
  zoneInfosSalle.appendChild(lieu);
  zoneInfosSalle.appendChild(equipements);
  zoneInfosSalle.appendChild(horaires);
}

function validerReservation(reservation, salle) {
  const erreurs = [];

  if (reservation.responsable === "" || reservation.salleId === "" || reservation.date === ""
      || reservation.heureDebut === "" || reservation.heureFin === "" || champParticipants.value === "") {
    erreurs.push("Veuillez remplir tous les champs.");
    return erreurs;
  }

  if (!salle.enService) {
    erreurs.push("La salle " + salle.id + " est indisponible : elle ne peut pas être réservée.");
  }

  if (!Number.isInteger(reservation.participants) || reservation.participants <= 0) {
    erreurs.push("Le nombre de participants doit être un nombre entier supérieur à 0.");
  } else if (reservation.participants > salle.capacite) {
    erreurs.push("Le nombre de participants ne peut pas dépasser la capacité de la salle (" + salle.capacite + ").");
  }

  const aujourdhui = dateDuJour();
  if (reservation.date < aujourdhui) {
    erreurs.push("La date ne peut pas être dans le passé.");
  }

  const debut = enMinutes(reservation.heureDebut);
  const fin = enMinutes(reservation.heureFin);

  if (debut < HEURE_OUVERTURE || fin > HEURE_FERMETURE) {
    erreurs.push("Les réservations sont possibles seulement entre 08:00 et 20:00.");
  }
  if (debut % 30 !== 0 || fin % 30 !== 0) {
    erreurs.push("Les heures doivent se terminer par :00 ou :30.");
  }
  if (debut >= fin) {
    erreurs.push("L'heure de début doit être avant l'heure de fin.");
  } else if (fin - debut < DUREE_MINIMALE || fin - debut > DUREE_MAXIMALE) {
    erreurs.push("La durée doit être comprise entre 30 minutes et 3 heures.");
  }

  if (reservation.date === aujourdhui && debut <= minutesMaintenant()) {
    erreurs.push("L'heure de début est déjà passée pour aujourd'hui.");
  }

  return erreurs;
}

function trouverConflit(nouvelle) {
  const reservations = chargerReservations();
  const nouveauDebut = enMinutes(nouvelle.heureDebut);
  const nouvelleFin = enMinutes(nouvelle.heureFin);

  for (const existante of reservations) {
    const memeSalle = existante.salleId === nouvelle.salleId;
    const memeDate = existante.date === nouvelle.date;
    const pasAnnulee = existante.statut !== "annulee";

    const chevauche = enMinutes(existante.heureDebut) < nouvelleFin
                   && enMinutes(existante.heureFin) > nouveauDebut;

    if (memeSalle && memeDate && pasAnnulee && chevauche) {
      return existante;
    }
  }
  return null;
}

function afficherMessage(type, titre, lignes) {
  zoneMessageReservation.textContent = "";
  zoneMessageReservation.classList.remove("cache", "message-erreur", "message-succes");
  zoneMessageReservation.classList.add("message-" + type);

  const texteTitre = document.createElement("strong");
  texteTitre.textContent = titre;
  zoneMessageReservation.appendChild(texteTitre);

  const liste = document.createElement("ul");
  for (const ligne of lignes) {
    const element = document.createElement("li");
    element.textContent = ligne;
    liste.appendChild(element);
  }
  zoneMessageReservation.appendChild(liste);
}

function cacherMessage() {
  zoneMessageReservation.classList.add("cache");
}

function soumettreFormulaire(event) {
  event.preventDefault();

  const utilisateur = lireUtilisateurConnecte();
  if (utilisateur === null) {
    return;
  }

  const nouvelle = {
    id: genererIdentifiant(),
    salleId: champSalle.value,
    responsable: champResponsable.value.trim(),
    date: champDate.value,
    heureDebut: champHeureDebut.value,
    heureFin: champHeureFin.value,
    participants: Number(champParticipants.value),
    statut: "confirmee",
    utilisateur: utilisateur.identifiant
  };

  const salle = trouverSalleParId(nouvelle.salleId);

  // Étape 1 : vérifications des champs et des règles
  const erreurs = validerReservation(nouvelle, salle);
  if (erreurs.length > 0) {
    afficherMessage("erreur", "La réservation est refusée :", erreurs);
    return;
  }

  const conflit = trouverConflit(nouvelle);
  if (conflit !== null) {
    afficherMessage("erreur", "Conflit de réservation :", [
      "La salle " + salle.id + " est déjà réservée le " + formaterDate(conflit.date)
        + " de " + conflit.heureDebut + " à " + conflit.heureFin + " (réservation " + conflit.id + ").",
      "Choisissez un autre créneau ou une autre salle."
    ]);
    return;
  }

  ajouterReservation(nouvelle);
  afficherMessage("succes", "Réservation confirmée !", [
    salle.nom + " le " + formaterDate(nouvelle.date) + " de " + nouvelle.heureDebut + " à " + nouvelle.heureFin
      + " pour " + nouvelle.participants + " participant(s).",
    "Numéro de réservation : " + nouvelle.id + ". Vous la retrouvez dans « Mes réservations »."
  ]);

  champDate.value = "";
  champHeureDebut.value = "";
  champHeureFin.value = "";
  champParticipants.value = "";
}

champSalle.addEventListener("change", afficherInfosSalle);
formReservation.addEventListener("submit", soumettreFormulaire);

formReservation.addEventListener("input", cacherMessage);

remplirListeSalles();
preselectionnerSalle();
preremplirResponsable();
afficherInfosSalle();
champDate.min = dateDuJour();
