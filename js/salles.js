
const salles = [
  {
    id: "A101",
    nom: "Salle A101",
    capacite: 4,
    batiment: "A",
    etage: "1er étage",
    equipements: ["Tableau blanc", "Écran"],
    description: "Salle lumineuse idéale pour les révisions en petit groupe.",
    enService: true
  },
  {
    id: "A102",
    nom: "Salle A102",
    capacite: 6,
    batiment: "A",
    etage: "1er étage",
    equipements: ["Tableau blanc", "Vidéoprojecteur"],
    description: "Espace calme pour les projets d'équipe et les exposés.",
    enService: true
  },
  {
    id: "B201",
    nom: "Salle B201",
    capacite: 8,
    batiment: "B",
    etage: "2e étage",
    equipements: ["Vidéoprojecteur", "Visioconférence"],
    description: "Salle équipée pour les réunions hybrides et les cours en ligne.",
    enService: true
  },
  {
    id: "B202",
    nom: "Salle B202",
    capacite: 10,
    batiment: "B",
    etage: "2e étage",
    equipements: ["Tableau blanc", "Vidéoprojecteur", "Ordinateurs"],
    description: "Salle informatique adaptée aux travaux pratiques.",
    enService: true
  },
  {
    id: "C301",
    nom: "Salle C301",
    capacite: 2,
    batiment: "C",
    etage: "3e étage",
    equipements: ["Écran"],
    description: "Cabine de travail individuel pour la concentration.",
    enService: true
  },
  {
    id: "C302",
    nom: "Salle C302",
    capacite: 12,
    batiment: "C",
    etage: "3e étage",
    equipements: ["Vidéoprojecteur", "Écran", "Visioconférence"],
    description: "Grande salle pour les présentations et les soutenances.",
    enService: true
  },
  {
    id: "D401",
    nom: "Salle D401",
    capacite: 4,
    batiment: "D",
    etage: "4e étage",
    equipements: ["Ordinateurs", "Écran"],
    description: "Postes informatiques pour la programmation et la recherche.",
    enService: true
  },
  {
    id: "D402",
    nom: "Salle D402",
    capacite: 15,
    batiment: "D",
    etage: "4e étage",
    equipements: ["Tableau blanc", "Vidéoprojecteur", "Visioconférence", "Ordinateurs"],
    description: "Grand espace de travail pour les projets de grande ampleur.",
    enService: true
  },
  {
    id: "E105",
    nom: "Salle E105",
    capacite: 3,
    batiment: "E",
    etage: "1er étage",
    equipements: ["Tableau blanc"],
    description: "Petit espace pour le tutorat et les entretiens.",
    enService: false // salle hors servie
  },
  {
    id: "E106",
    nom: "Salle E106",
    capacite: 6,
    batiment: "E",
    etage: "1er étage",
    equipements: ["Visioconférence", "Écran"],
    description: "Salle connectée pour les échanges à distance.",
    enService: true
  }
];

const listeEquipements = ["Tableau blanc", "Vidéoprojecteur", "Écran", "Ordinateurs", "Visioconférence"];
// Retrouve une salle à partir de son identifiant (ex. "B201").
// Renvoie l'objet salle, ou null si aucune salle n'a cet identifiant.
function trouverSalleParId(id) {
  for (const salle of salles) {
    if (salle.id === id) {
      return salle;
    }
  }
  return null;
}