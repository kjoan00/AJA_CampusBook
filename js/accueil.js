// ==========================================================
// accueil.js – Page d'accueil
// Responsable : Joanna
// Utilise : salles (salles.js), creerCarteSalle() (catalogue.js)
//           chargerReservations(), formaterDate() (stockage.js)
//           lireUtilisateurConnecte() (auth.js)
// ==========================================================

const zoneRecommandees = document.querySelector("#salles-recommandees");
const zoneProchaines = document.querySelector("#prochaines-reservations");
const zoneAucuneProchaine = document.querySelector("#aucune-prochaine");

// Renvoie la date du jour au format "2026-12-02" (même format que nos réservations)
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

// Renvoie les réservations de la personne connectée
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

// Renvoie les réservations confirmées d'aujourd'hui ou plus tard, de la plus proche à la plus lointaine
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

// Remplit les 4 chiffres de la "Vue d'ensemble"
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

// Affiche les 3 salles disponibles qui ont le plus de places
function afficherSallesRecommandees() {
  // On copie le tableau avec slice() pour ne pas changer l'ordre du vrai tableau "salles"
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

// Affiche les 3 prochaines réservations de la personne connectée
function afficherProchainesReservations() {
  const aVenir = reservationsAVenir();

  // Aucune réservation à venir : on montre le message prévu dans le HTML
  if (aVenir.length === 0) {
    zoneAucuneProchaine.classList.remove("cache");
    return;
  }

  // On affiche au maximum 3 réservations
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

// ---------- Au chargement de la page ----------
afficherVueEnsemble();
afficherSallesRecommandees();
afficherProchainesReservations();
