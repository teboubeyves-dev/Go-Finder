// Charge les variables d'environnement
require('dotenv').config();
// Importe bcryptjs pour hacher le mot de passe admin
const bcrypt = require('bcryptjs');
// Importe le client Prisma
const prisma = require('../src/config/prisma');

// Fonction principale du seed
async function main() {
  // Liste des catégories de départ
  const categories = [
    { nom: 'Restaurant', icone: '🍽️' },
    { nom: 'Hôtel', icone: '🏨' },
    { nom: 'Loisirs', icone: '🎭' },
    { nom: 'Détente', icone: '🌿' },
    { nom: 'Bar & Lounge', icone: '🍹' },
  ];
  // Crée chaque catégorie si elle n'existe pas encore
  for (const categorie of categories) {
    await prisma.categorie.upsert({ where: { nom: categorie.nom }, update: {}, create: categorie });
  }

  // Lit l'identifiant et le mot de passe de l'admin dans l'environnement
  const email = process.env.ADMIN_EMAIL;
  const motDePasse = process.env.ADMIN_PASSWORD;
  // Refuse de continuer s'ils sont absents
  if (!email || !motDePasse) throw new Error('ADMIN_EMAIL et ADMIN_PASSWORD sont requis');
  // Hache le mot de passe
  const empreinte = await bcrypt.hash(motDePasse, 10);
  // Crée le compte admin s'il n'existe pas
  const admin = await prisma.utilisateur.upsert({
    where: { email },
    update: {},
    create: { nom: 'Admin', prenom: 'Go Finder', email, motDePasse: empreinte, role: 'ADMIN' },
  });

  // Récupère la catégorie Restaurant
  const restaurant = await prisma.categorie.findUnique({ where: { nom: 'Restaurant' } });
  // Cherche si le lieu d'exemple existe déjà
  const lieuExistant = await prisma.lieu.findFirst({ where: { nom: 'Restaurant exemple (à remplacer)' } });
  // Le crée sinon
  if (!lieuExistant) {
    await prisma.lieu.create({
      data: {
        nom: 'Restaurant exemple (à remplacer)',
        description: 'Fiche de démonstration à remplacer par un vrai lieu.',
        quartier: 'Chagoua',
        categorieId: restaurant.id,
      },
    });
  }

  // Cherche si l'événement d'exemple existe déjà
  const evenementExistant = await prisma.evenement.findFirst({ where: { titre: 'Événement exemple (à remplacer)' } });
  // Le crée sinon, déjà approuvé, dans 30 jours
  if (!evenementExistant) {
    await prisma.evenement.create({
      data: {
        titre: 'Événement exemple (à remplacer)',
        description: 'Événement de démonstration à remplacer par un vrai événement.',
        dateDebut: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        quartier: 'Moursal',
        statut: 'APPROUVE',
        approuveLe: new Date(),
        auteurId: admin.id,
      },
    });
  }
  // Confirme la fin du seed
  console.log('Seed terminé');
}

// Lance le seed
main()
  // En cas d'erreur : l'affiche et arrête avec un code d'erreur
  .catch((erreur) => {
    console.error(erreur);
    process.exit(1);
  })
  // Dans tous les cas : ferme la connexion à la base
  .finally(() => prisma.$disconnect());
