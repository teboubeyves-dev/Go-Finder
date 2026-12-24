// Importe les fonctions de test de Vitest
import { describe, expect, test } from 'vitest';
// Importe les fonctions à tester
import { emailValide, sansVides, validerConnexion, validerEvenement, validerInscription } from '../src/utils/validators.js';

// Groupe de tests des validateurs
describe('validateurs', () => {
  // Un email correct est accepté
  test('emailValide accepte un email correct', () => {
    expect(emailValide('a@b.td')).toBe(true);
  });

  // Un texte sans @ est refusé
  test('emailValide refuse un email incorrect', () => {
    expect(emailValide('abc')).toBe(false);
  });

  // L'inscription vide produit 4 erreurs
  test('validerInscription signale les champs invalides', () => {
    const erreurs = validerInscription({ nom: '', prenom: '', email: 'x', motDePasse: '123' });
    expect(Object.keys(erreurs)).toHaveLength(4);
  });

  // Une connexion correcte ne produit aucune erreur
  test('validerConnexion accepte des données correctes', () => {
    expect(validerConnexion({ email: 'a@b.td', motDePasse: 'secret' })).toEqual({});
  });

  // Une date de fin avant le début est refusée
  test('validerEvenement refuse une fin avant le début', () => {
    const erreurs = validerEvenement({
      titre: 'Concert', description: 'Un super concert', dateDebut: '2027-01-02T20:00', dateFin: '2027-01-01T20:00', photo: '', lienBilletterie: '',
    });
    expect(erreurs.dateFin).toBeDefined();
  });

  // sansVides retire les chaînes vides
  test('sansVides retire les champs vides', () => {
    expect(sansVides({ a: 'x', b: '', c: null })).toEqual({ a: 'x' });
  });
});
