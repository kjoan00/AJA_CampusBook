const CLE_RESERVATIONS = "campusbook_reservations";

function chargerReservations() {
  const texte = localStorage.getItem(CLE_RESERVATIONS);
  if (texte === null) {
    return [];
  }
  return JSON.parse(texte);
}

function sauvegarderReservations(listeReservations) {
  localStorage.setItem(CLE_RESERVATIONS, JSON.stringify(listeReservations));
}

function ajouterReservation(reservation) {
  const listeReservations = chargerReservations();
  listeReservations.push(reservation);
  sauvegarderReservations(listeReservations);
}

function genererIdentifiant() {
  const morceauAuHasard = Math.random().toString(36).substring(2, 9).toUpperCase();
  return "CB-" + morceauAuHasard;
}

function formaterDate(dateTexte) {
  const morceaux = dateTexte.split("-");
  return morceaux[2] + "/" + morceaux[1] + "/" + morceaux[0];
}
