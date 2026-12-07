const comptesDemo = [
  { identifiant: "demo", email: "demo@campusbook.fr", motDePasse: "campus2026", nom: "Étudiant Démo" },
  { identifiant: "amel", email: "amel@campusbook.fr", motDePasse: "amel2026", nom: "Amel Djadel" },
  { identifiant: "joanna", email: "joanna@campusbook.fr", motDePasse: "joanna2026", nom: "Joanna Umutoni Kaze" },
  { identifiant: "aydan", email: "aydan@campusbook.fr", motDePasse: "aydan2026", nom: "Aydan Graffin" }
];

const CLE_SESSION = "campusbook_session";

function trouverCompte(identifiant, motDePasse) {
  for (const compte of comptesDemo) {
    const bonIdentifiant = identifiant === compte.identifiant || identifiant === compte.email;
    if (bonIdentifiant && motDePasse === compte.motDePasse) {
      return compte;
    }
  }
  return null;
}

function connecterUtilisateur(compte) {
  const session = {
    identifiant: compte.identifiant,
    nom: compte.nom
  };
  sessionStorage.setItem(CLE_SESSION, JSON.stringify(session));
}

function lireUtilisateurConnecte() {
  const texte = sessionStorage.getItem(CLE_SESSION);
  if (texte === null) {
    return null;
  }
  return JSON.parse(texte);
}

function deconnecterUtilisateur() {
  sessionStorage.removeItem(CLE_SESSION);
  window.location.href = "connexion.html";
}

function protegerPage() {
  if (lireUtilisateurConnecte() === null) {
    window.location.href = "connexion.html";
  }
}

function afficherErreurConnexion(texte) {
  const zoneMessage = document.querySelector("#message-connexion");
  zoneMessage.textContent = texte;
  zoneMessage.classList.remove("cache");
}

function validerConnexion(event) {

  event.preventDefault();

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

  connecterUtilisateur(compte);
  window.location.href = "index.html";
}

const formConnexion = document.querySelector("#form-connexion");

if (formConnexion !== null) {
  if (lireUtilisateurConnecte() !== null) {
    window.location.href = "index.html";
  }
  formConnexion.addEventListener("submit", validerConnexion);

  formConnexion.addEventListener("input", function () {
    document.querySelector("#message-connexion").classList.add("cache");
  });
} else {
  protegerPage();
}
