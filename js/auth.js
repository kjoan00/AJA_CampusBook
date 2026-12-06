// ==========================================================
// auth.js – Connexion / déconnexion (connexion simulée)
// Responsable : Aydan
// Chargé sur toutes les pages.
// Les comptes sont écrits ici car le projet n'a pas de serveur.
// Le mot de passe n'est jamais enregistré dans le navigateur.
// ==========================================================

// Comptes autorisés
const comptesDemo = [
  { identifiant: "demo", email: "demo@campusbook.fr", motDePasse: "campus2026", nom: "Étudiant Démo" },
  { identifiant: "amel", email: "amel@campusbook.fr", motDePasse: "amel2026", nom: "Amel Djadel" },
  { identifiant: "joanna", email: "joanna@campusbook.fr", motDePasse: "joanna2026", nom: "Joanna Umutoni Kaze" },
  { identifiant: "aydan", email: "aydan@campusbook.fr", motDePasse: "aydan2026", nom: "Aydan Graffin" }
];

// Nom de la "case" du sessionStorage où l'on garde la personne connectée
const CLE_SESSION = "campusbook_session";

// Cherche un compte qui correspond. Renvoie le compte, ou null si rien ne correspond.
function trouverCompte(identifiant, motDePasse) {
  for (const compte of comptesDemo) {
    const bonIdentifiant = identifiant === compte.identifiant || identifiant === compte.email;
    if (bonIdentifiant && motDePasse === compte.motDePasse) {
      return compte;
    }
  }
  return null;
}

// Enregistre la personne connectée dans le sessionStorage.
// On garde seulement l'identifiant et le nom : JAMAIS le mot de passe.
function connecterUtilisateur(compte) {
  const session = {
    identifiant: compte.identifiant,
    nom: compte.nom
  };
  sessionStorage.setItem(CLE_SESSION, JSON.stringify(session));
}

// Renvoie la personne connectée ({ identifiant, nom }) ou null si personne n'est connecté
function lireUtilisateurConnecte() {
  const texte = sessionStorage.getItem(CLE_SESSION);
  if (texte === null) {
    return null;
  }
  return JSON.parse(texte);
}

// Déconnexion : on efface seulement la session.
// Les réservations (dans le localStorage) ne sont PAS supprimées.
function deconnecterUtilisateur() {
  sessionStorage.removeItem(CLE_SESSION);
  window.location.href = "connexion.html";
}

// Sur les pages de l'application : si personne n'est connecté, retour à la connexion
function protegerPage() {
  if (lireUtilisateurConnecte() === null) {
    window.location.href = "connexion.html";
  }
}

// Affiche un message d'erreur sous le formulaire de connexion
function afficherErreurConnexion(texte) {
  const zoneMessage = document.querySelector("#message-connexion");
  zoneMessage.textContent = texte;
  zoneMessage.classList.remove("cache");
}

// Vérifie le formulaire quand on clique sur "Se connecter"
function validerConnexion(event) {
  // Empêche le rechargement de la page
  event.preventDefault();

  // trim() enlève les espaces au début et à la fin ; toLowerCase() met en minuscules
  const identifiant = document.querySelector("#identifiant").value.trim().toLowerCase();
  const motDePasse = document.querySelector("#mot-de-passe").value;

  if (identifiant === "" || motDePasse === "") {
    afficherErreurConnexion("Veuillez remplir l'identifiant et le mot de passe.");
    return;
  }

  const compte = trouverCompte(identifiant, motDePasse);
  if (compte === null) {
    afficherErreurConnexion("Identifiant ou mot de passe incorrect.");
    return;
  }

  // Tout est bon : on garde la session et on va à la page d'accueil
  connecterUtilisateur(compte);
  window.location.href = "index.html";
}

// ---------- Démarrage ----------
const formConnexion = document.querySelector("#form-connexion");

if (formConnexion !== null) {
  // On est sur la page de connexion (connexion.html)
  if (lireUtilisateurConnecte() !== null) {
    // Déjà connecté(e) : on va directement à l'accueil
    window.location.href = "index.html";
  }
  formConnexion.addEventListener("submit", validerConnexion);

  // Quand on retape dans un champ, on cache l'ancien message d'erreur
  formConnexion.addEventListener("input", function () {
    document.querySelector("#message-connexion").classList.add("cache");
  });
} else {
  // On est sur une autre page : il faut être connecté(e)
  protegerPage();
}
