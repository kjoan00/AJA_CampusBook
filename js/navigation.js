// ==========================================================
// reservations.js – Formulaire de réservation, vérifications et conflits
// Responsable : Joanna
// Utilise : salles, trouverSalleParId() (salles.js)
//           chargerReservations(), ajouterReservation(), genererIdentifiant(), formaterDate() (stockage.js)
//           lireUtilisateurConnecte() (auth.js)
// ==========================================================

// Règles de réservation (en minutes depuis minuit)
const HEURE_OUVERTURE = 8 * 60;   // 08:00 = 480 minutes
const HEURE_FERMETURE = 20 * 60;  // 20:00 = 1200 minutes
const DUREE_MINIMALE = 30;        // 30 minutes
const DUREE_MAXIMALE = 3 * 60;    // 3 heures = 180 minutes

// Éléments du formulaire
const formReservation = document.querySelector("#form-reservation");
const champResponsable = document.querySelector("#responsable");
const champSalle = document.querySelector("#salle");
const champDate = document.querySelector("#date");
const champParticipants = document.querySelector("#participants");
const champHeureDebut = document.querySelector("#heure-debut");
const champHeureFin = document.querySelector("#heure-fin");
const zoneMessageReservation = document.querySelector("#message-reservation");
const zoneInfosSalle = document.querySelector("#infos-salle");

// ---------- Petites fonctions utiles ----------

// Convertit une heure "10:30" en minutes : 10 × 60 + 30 = 630
function enMinutes(heure) {
  const morceaux = heure.split(":");
  return Number(morceaux[0]) * 60 + Number(morceaux[1]);
}

// Ajoute un 0 devant les nombres à un chiffre : 5 -> "05"
function deuxChiffres(nombre) {
  if (nombre < 10) {
    return "0" + nombre;
  }
  return String(nombre);
}

// Renvoie la date du jour au même format que le champ date : "2026-12-01"
function dateDuJour() {
  const aujourdhui = new Date();
  return aujourdhui.getFullYear() + "-" + deuxChiffres(aujourdhui.getMonth() + 1) + "-" + deuxChiffres(aujourdhui.getDate());
}

// Renvoie l'heure actuelle en minutes (ex. 16:25 -> 985)
function minutesMaintenant() {
  const maintenant = new Date();
  return maintenant.getHours() * 60 + maintenant.getMinutes();
}

// ---------- Préparation du formulaire ----------

// Ajoute une option dans la liste déroulante pour chaque salle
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

// Si on arrive depuis le catalogue (ex. reservation.html?salle=B201), on choisit la salle
function preselectionnerSalle() {
  const parametres = new URLSearchParams(window.location.search);
  const idSalle = parametres.get("salle");
  if (idSalle !== null && trouverSalleParId(idSalle) !== null) {
    champSalle.value = idSalle;
  }
}

// Met le nom de la personne connectée dans "Nom du responsable"
function preremplirResponsable() {
  const utilisateur = lireUtilisateurConnecte();
  if (utilisateur !== null) {
    champResponsable.value = utilisateur.nom;
  }
}

// Remplit l'encadré "Salle sélectionnée" à droite du formulaire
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

// ---------- Vérifications ----------

// Vérifie la réservation. Renvoie un tableau de messages d'erreur.
// Si le tableau est vide, la réservation est correcte.
function validerReservation(reservation, salle) {
  const erreurs = [];

  // 1) Tous les champs doivent être remplis
  if (reservation.responsable === "" || reservation.salleId === "" || reservation.date === ""
      || reservation.heureDebut === "" || reservation.heureFin === "" || champParticipants.value === "") {
    erreurs.push("Veuillez remplir tous les champs.");
    return erreurs; // inutile de continuer, il manque des informations
  }

  // 2) La salle ne doit pas être indisponible
  if (!salle.enService) {
    erreurs.push("La salle " + salle.id + " est indisponible : elle ne peut pas être réservée.");
  }

  // 3) Nombre de participants : un nombre entier, plus grand que 0, pas plus que la capacité
  if (!Number.isInteger(reservation.participants) || reservation.participants <= 0) {
    erreurs.push("Le nombre de participants doit être un nombre entier supérieur à 0.");
  } else if (reservation.participants > salle.capacite) {
    erreurs.push("Le nombre de participants ne peut pas dépasser la capacité de la salle (" + salle.capacite + ").");
  }

  // 4) La date doit être aujourd'hui ou plus tard.
  // Les dates "AAAA-MM-JJ" peuvent se comparer comme des textes.
  const aujourdhui = dateDuJour();
  if (reservation.date < aujourdhui) {
    erreurs.push("La date ne peut pas être dans le passé.");
  }

  // 5) Les horaires
  const debut = enMinutes(reservation.heureDebut);
  const fin = enMinutes(reservation.heureFin);

  if (debut < HEURE_OUVERTURE || fin > HEURE_FERMETURE) {
    erreurs.push("Les réservations sont possibles seulement entre 08:00 et 20:00.");
  }
  // % donne le reste de la division : 630 % 30 = 0, donc 10:30 est bien une tranche de 30 minutes
  if (debut % 30 !== 0 || fin % 30 !== 0) {
    erreurs.push("Les heures doivent se terminer par :00 ou :30.");
  }
  if (debut >= fin) {
    erreurs.push("L'heure de début doit être avant l'heure de fin.");
  } else if (fin - debut < DUREE_MINIMALE || fin - debut > DUREE_MAXIMALE) {
    erreurs.push("La durée doit être comprise entre 30 minutes et 3 heures.");
  }

  // Si c'est aujourd'hui, l'heure de début ne doit pas être déjà passée
  if (reservation.date === aujourdhui && debut <= minutesMaintenant()) {
    erreurs.push("L'heure de début est déjà passée pour aujourd'hui.");
  }

  return erreurs;
}

// Cherche une réservation qui chevauche la nouvelle.
// Renvoie la réservation en conflit, ou null s'il n'y a pas de conflit.
function trouverConflit(nouvelle) {
  const reservations = chargerReservations();
  const nouveauDebut = enMinutes(nouvelle.heureDebut);
  const nouvelleFin = enMinutes(nouvelle.heureFin);

  for (const existante of reservations) {
    const memeSalle = existante.salleId === nouvelle.salleId;
    const memeDate = existante.date === nouvelle.date;
    const pasAnnulee = existante.statut !== "annulee";

    // Règle du chevauchement :
    // l'existante commence avant la fin de la nouvelle ET finit après le début de la nouvelle.
    // On utilise < et > (pas <= ni >=) : deux réservations qui se suivent sont donc acceptées.
    const chevauche = enMinutes(existante.heureDebut) < nouvelleFin
                   && enMinutes(existante.heureFin) > nouveauDebut;

    if (memeSalle && memeDate && pasAnnulee && chevauche) {
      return existante;
    }
  }
  return null;
}

// ---------- Messages ----------

// Affiche un message dans la zone sous le formulaire.
// type = "erreur" ou "succes" ; lignes = tableau de phrases à afficher en liste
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

// ---------- Envoi du formulaire ----------

function soumettreFormulaire(event) {
  // Empêche le rechargement de la page
  event.preventDefault();

  // On lit le formulaire et on prépare l'objet réservation
  const utilisateur = lireUtilisateurConnecte();
  if (utilisateur === null) {
    return; // personne n'est connecté (auth.js renvoie déjà vers la page de connexion)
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
    utilisateur: utilisateur.identifiant // pour savoir qui a fait la réservation
  };

  const salle = trouverSalleParId(nouvelle.salleId);

  // Étape 1 : vérifications des champs et des règles
  const erreurs = validerReservation(nouvelle, salle);
  if (erreurs.length > 0) {
    afficherMessage("erreur", "La réservation est refusée :", erreurs);
    return;
  }

  // Étape 2 : vérification des conflits avec les réservations déjà enregistrées
  const conflit = trouverConflit(nouvelle);
  if (conflit !== null) {
    afficherMessage("erreur", "Conflit de réservation :", [
      "La salle " + salle.id + " est déjà réservée le " + formaterDate(conflit.date)
        + " de " + conflit.heureDebut + " à " + conflit.heureFin + " (réservation " + conflit.id + ").",
      "Choisissez un autre créneau ou une autre salle."
    ]);
    return;
  }

  // Étape 3 : tout est bon, on enregistre
  ajouterReservation(nouvelle);
  afficherMessage("succes", "Réservation confirmée !", [
    salle.nom + " le " + formaterDate(nouvelle.date) + " de " + nouvelle.heureDebut + " à " + nouvelle.heureFin
      + " pour " + nouvelle.participants + " participant(s).",
    "Numéro de réservation : " + nouvelle.id + ". Vous la retrouvez dans « Mes réservations »."
  ]);

  // On vide la date, les heures et les participants (on garde le nom et la salle)
  champDate.value = "";
  champHeureDebut.value = "";
  champHeureFin.value = "";
  champParticipants.value = "";
}

// ---------- Événements ----------
champSalle.addEventListener("change", afficherInfosSalle);
formReservation.addEventListener("submit", soumettreFormulaire);

// Quand on modifie un champ, on cache l'ancien message (erreur ou confirmation)
formReservation.addEventListener("input", cacherMessage);

// ---------- Au chargement de la page ----------
remplirListeSalles();
preselectionnerSalle();
preremplirResponsable();
afficherInfosSalle();
champDate.min = dateDuJour(); // le calendrier ne propose pas les jours passés
