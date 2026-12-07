const zoneListe = document.querySelector("#liste-reservations");
const zoneAucuneReservation = document.querySelector("#aucune-reservation");

function reservationsDeLUtilisateur() {
  const utilisateur = lireUtilisateurConnecte();
  const toutes = chargerReservations();
  const miennes = [];

  if (utilisateur === null) {
    return miennes;
  }

  for (const reservation of toutes) {
    if (reservation.utilisateur === utilisateur.identifiant) {
      miennes.push(reservation);
    }
  }
  return miennes;
}

function creerInfo(valeur, etiquette) {
  const bloc = document.createElement("div");
  bloc.classList.add("info-reservation");

  const texteValeur = document.createElement("p");
  texteValeur.classList.add("valeur");
  texteValeur.textContent = valeur;

  const texteEtiquette = document.createElement("p");
  texteEtiquette.classList.add("etiquette");
  texteEtiquette.textContent = etiquette;

  bloc.appendChild(texteValeur);
  bloc.appendChild(texteEtiquette);
  return bloc;
}

function creerLigneReservation(reservation) {
  const ligne = document.createElement("article");
  ligne.classList.add("ligne-reservation");

  const salle = trouverSalleParId(reservation.salleId);
  let nomSalle = reservation.salleId;
  if (salle !== null) {
    nomSalle = salle.nom;
  }

  ligne.appendChild(creerInfo(nomSalle, "Salle"));
  ligne.appendChild(creerInfo(reservation.responsable, "Responsable"));
  ligne.appendChild(creerInfo(formaterDate(reservation.date), "Date"));
  ligne.appendChild(creerInfo(reservation.heureDebut + " – " + reservation.heureFin, "Horaires"));
  ligne.appendChild(creerInfo(reservation.participants, "Participants"));
  ligne.appendChild(creerInfo(reservation.id, "N° de réservation"));

  const zoneActions = document.createElement("div");
  zoneActions.classList.add("statut-et-actions");

  const badge = document.createElement("span");
  badge.classList.add("badge");

  if (reservation.statut === "annulee") {
    badge.textContent = "Annulée";
    badge.classList.add("badge-rouge");
    ligne.classList.add("annulee");
    zoneActions.appendChild(badge);
  } else {
    badge.textContent = "Confirmée";
    badge.classList.add("badge-vert");

    const boutonAnnuler = document.createElement("button");
    boutonAnnuler.type = "button";
    boutonAnnuler.textContent = "Annuler";
    boutonAnnuler.classList.add("bouton", "bouton-danger", "bouton-petit");
    boutonAnnuler.addEventListener("click", function () {
      annulerReservation(reservation.id);
    });

    zoneActions.appendChild(badge);
    zoneActions.appendChild(boutonAnnuler);
  }

  ligne.appendChild(zoneActions);
  return ligne;
}

function mettreAJourCompteurs(listeReservations) {
  let nbConfirmees = 0;
  let nbAnnulees = 0;

  for (const reservation of listeReservations) {
    if (reservation.statut === "annulee") {
      nbAnnulees = nbAnnulees + 1;
    } else {
      nbConfirmees = nbConfirmees + 1;
    }
  }

  document.querySelector("#nb-total").textContent = listeReservations.length;
  document.querySelector("#nb-confirmees").textContent = nbConfirmees;
  document.querySelector("#nb-annulees").textContent = nbAnnulees;
}

function afficherReservations() {
  const miennes = reservationsDeLUtilisateur();

  miennes.sort(function (a, b) {
    const texteA = a.date + " " + a.heureDebut;
    const texteB = b.date + " " + b.heureDebut;
    return texteA.localeCompare(texteB);
  });

  zoneListe.textContent = "";
  for (const reservation of miennes) {
    zoneListe.appendChild(creerLigneReservation(reservation));
  }

  if (miennes.length === 0) {
    zoneAucuneReservation.classList.remove("cache");
  } else {
    zoneAucuneReservation.classList.add("cache");
  }

  mettreAJourCompteurs(miennes);
}

function annulerReservation(idReservation) {
  const confirmation = confirm("Voulez-vous vraiment annuler la réservation " + idReservation + " ?");
  if (!confirmation) {
    return;
  }

  const toutes = chargerReservations();
  for (const reservation of toutes) {
    if (reservation.id === idReservation) {
      reservation.statut = "annulee";
    }
  }
  sauvegarderReservations(toutes);

  afficherReservations();
}

afficherReservations();
