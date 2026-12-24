// Importe la classe PrismaClient générée à partir de schema.prisma
const { PrismaClient } = require('@prisma/client');

// Crée UNE seule instance, partagée par toute l'application
const prisma = new PrismaClient();

// Exporte l'instance pour que les services puissent l'utiliser
module.exports = prisma;
