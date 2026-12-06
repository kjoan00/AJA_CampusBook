// ==========================================================
// stockage.js – Enregistrement des réservations dans le localStorage
// Responsable : Aydan
// Utilisé par : reservations.js et mes-reservations.js
// ==========================================================

// Nom de la "case" du localStorage où l'on range toutes les réservations
const CLE_RESERVATIONS = "campusbook_reservations";

// Lit les réservations enregistrées et renvoie un tableau.
// Le localStorage ne contient que du texte : JSON.parse transforme ce texte en tableau.
function chargerReservations() {
  const texte = localStorage.getItem(CLE_RESERVATIONS);
  if (texte === null) {
    // Rien n'a encore été enregistré : on renvoie un tableau vide
    return [];
  }
  return JSON.parse(texte);
}

// Enregistre tout le tableau des réservations.
// JSON.stringify transforme le tableau en texte pour pouvoir le ranger.
function sauvegarderReservations(listeReservations) {
  localStorage.setItem(CLE_RESERVATIONS, JSON.stringify(listeReservations));
}

// Ajoute une nouvelle réservation à la liste puis enregistre la liste.
function ajouterReservation(reservation) {
  const listeReservations = chargerReservations();
  listeReservations.push(reservation);
  sauvegarderReservations(listeReservations);
}

// Crée un numéro de réservation, par exemple "CB-K3F9Q2A".
// Math.random() donne un nombre au hasard ; toString(36) l'écrit avec des chiffres et des lettres.
function genererIdentifiant() {
  const morceauAuHasard = Math.random().toString(36).substring(2, 9).toUpperCase();
  return "CB-" + morceauAuHasard;
}

// Petite fonction pratique : "2026-12-15" devient "15/12/2026"
function formaterDate(dateTexte) {
  const morceaux = dateTexte.split("-");
  return morceaux[2] + "/" + morceaux[1] + "/" + morceaux[0];
}
