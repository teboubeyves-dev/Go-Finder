// Importe bcryptjs : hachage des mots de passe
const bcrypt = require('bcryptjs');
// Importe jsonwebtoken : création des jetons
const jwt = require('jsonwebtoken');
// Importe le client Prisma
const prisma = require('../config/prisma');
// Importe l'erreur HTTP personnalisée
const HttpError = require('../utils/httpError');

// Crée un jeton contenant l'identifiant et le rôle de l'utilisateur
function creerJeton(utilisateur) {
  return jwt.sign(
    // Contenu du jeton
    { id: utilisateur.id, role: utilisateur.role },
    // Secret de signature
    process.env.JWT_SECRET,
    // Durée de validité
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' },
  );
}

// Retire le mot de passe avant d'envoyer l'utilisateur au client
function nettoyer(utilisateur) {
  // Sépare le mot de passe du reste des champs
  const { motDePasse, ...reste } = utilisateur;
  // Renvoie les champs sans mot de passe
  return reste;
}

// Inscrit un nouvel utilisateur
async function inscrire({ nom, prenom, email, motDePasse }) {
  // Cherche un compte existant avec cet email
  const existant = await prisma.utilisateur.findUnique({ where: { email } });
  // Refuse si l'email est déjà pris (409 = conflit)
  if (existant) throw new HttpError(409, 'Cet email est déjà utilisé');
  // Transforme le mot de passe en empreinte (10 tours de calcul)
  const empreinte = await bcrypt.hash(motDePasse, 10);
  // Enregistre l'utilisateur ; le rôle USER est mis par défaut
  const utilisateur = await prisma.utilisateur.create({
    data: { nom, prenom, email, motDePasse: empreinte },
  });
  // Renvoie l'utilisateur nettoyé et son jeton
  return { utilisateur: nettoyer(utilisateur), jeton: creerJeton(utilisateur) };
}

// Connecte un utilisateur
async function connecter({ email, motDePasse }) {
  // Cherche le compte par email
  const utilisateur = await prisma.utilisateur.findUnique({ where: { email } });
  // Compare le mot de passe saisi avec l'empreinte (faux si le compte n'existe pas)
  const valide = utilisateur ? await bcrypt.compare(motDePasse, utilisateur.motDePasse) : false;
  // Même message dans les deux cas pour ne pas révéler si l'email existe
  if (!valide) throw new HttpError(401, 'Email ou mot de passe incorrect');
  // Renvoie l'utilisateur nettoyé et son jeton
  return { utilisateur: nettoyer(utilisateur), jeton: creerJeton(utilisateur) };
}

// Retourne le profil de l'utilisateur connecté
async function moi(id) {
  // Cherche l'utilisateur par identifiant
  const utilisateur = await prisma.utilisateur.findUnique({ where: { id } });
  // Compte supprimé entre-temps
  if (!utilisateur) throw new HttpError(404, 'Utilisateur introuvable');
  // Renvoie sans mot de passe
  return nettoyer(utilisateur);
}

// Exporte les fonctions
module.exports = { inscrire, connecter, moi };
