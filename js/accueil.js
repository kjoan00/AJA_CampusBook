const zoneRecommandees = document.querySelector("#salles-recommandees");
const zoneProchaines = document.querySelector("#prochaines-reservations");
const zoneAucuneProchaine = document.querySelector("#aucune-prochaine");

function dateAujourdhui() {
  const jour = new Date();
  let mois = String(jour.getMonth() + 1);
  let numeroJour = String(jour.getDate());
  if (mois.length === 1) {
    mois = "0" + mois;
  }
  if (numeroJour.length === 1) {
    numeroJour = "0" + numeroJour;
  }
  return jour.getFullYear() + "-" + mois + "-" + numeroJour;
}

function mesReservations() {
  const utilisateur = lireUtilisateurConnecte();
  const resultat = [];
  if (utilisateur === null) {
    return resultat;
  }
  for (const reservation of chargerReservations()) {
    if (reservation.utilisateur === utilisateur.identifiant) {
      resultat.push(reservation);
    }
  }
  return resultat;
}

function reservationsAVenir() {
  const aujourdhui = dateAujourdhui();
  const aVenir = [];
  for (const reservation of mesReservations()) {
    if (reservation.statut !== "annulee" && reservation.date >= aujourdhui) {
      aVenir.push(reservation);
    }
  }
  aVenir.sort(function (a, b) {
    return (a.date + a.heureDebut).localeCompare(b.date + b.heureDebut);
  });
  return aVenir;
}

function afficherVueEnsemble() {
  let nbEnService = 0;
  for (const salle of salles) {
    if (salle.enService) {
      nbEnService = nbEnService + 1;
    }
  }

  let nbAnnulees = 0;
  for (const reservation of mesReservations()) {
    if (reservation.statut === "annulee") {
      nbAnnulees = nbAnnulees + 1;
    }
  }

  document.querySelector("#nb-salles").textContent = salles.length;
  document.querySelector("#nb-salles-en-service").textContent = nbEnService;
  document.querySelector("#nb-a-venir").textContent = reservationsAVenir().length;
  document.querySelector("#nb-annulees-accueil").textContent = nbAnnulees;
}

function afficherSallesRecommandees() {
  const copie = salles.slice();
  copie.sort(function (a, b) {
    return b.capacite - a.capacite; // de la plus grande à la plus petite
  });

  let nbAffichees = 0;
  for (const salle of copie) {
    if (salle.enService && nbAffichees < 3) {
      zoneRecommandees.appendChild(creerCarteSalle(salle));
      nbAffichees = nbAffichees + 1;
    }
  }
}

function afficherProchainesReservations() {
  const aVenir = reservationsAVenir();

  if (aVenir.length === 0) {
    zoneAucuneProchaine.classList.remove("cache");
    return;
  }

  for (let i = 0; i < aVenir.length && i < 3; i++) {
    const reservation = aVenir[i];
    const salle = trouverSalleParId(reservation.salleId);

    const ligne = document.createElement("article");
    ligne.classList.add("prochaine-reservation");

    const titre = document.createElement("p");
    const nomSalle = document.createElement("strong");
    if (salle !== null) {
      nomSalle.textContent = salle.nom;
    } else {
      nomSalle.textContent = reservation.salleId;
    }
    titre.appendChild(nomSalle);

    const details = document.createElement("p");
    details.classList.add("details");
    details.textContent = formaterDate(reservation.date) + " · " + reservation.heureDebut + " – "
      + reservation.heureFin + " · " + reservation.participants + " participant(s)";

    ligne.appendChild(titre);
    ligne.appendChild(details);
    zoneProchaines.appendChild(ligne);
  }
}

afficherVueEnsemble();
afficherSallesRecommandees();
afficherProchainesReservations();
