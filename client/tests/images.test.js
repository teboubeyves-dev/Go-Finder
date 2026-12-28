// Importe les fonctions de test de Vitest
import { describe, expect, test } from 'vitest';
// Importe les fonctions à tester
import { erreurFichier, rassemblerImages } from '../src/utils/images.js';

// Groupe de tests des utilitaires d'images
describe('rassemblerImages', () => {
  // La photo principale passe en premier
  test('met la photo principale en tête', () => {
    expect(rassemblerImages('a.jpg', ['b.jpg', 'c.jpg'])).toEqual(['a.jpg', 'b.jpg', 'c.jpg']);
  });

  // Les valeurs vides et les doublons sont retirés
  test('retire les vides et les doublons', () => {
    expect(rassemblerImages('', ['b.jpg', 'b.jpg', ''])).toEqual(['b.jpg']);
  });

  // Une liste absente ne provoque pas d'erreur
  test('gère une liste absente', () => {
    expect(rassemblerImages('a.jpg', undefined)).toEqual(['a.jpg']);
  });
});

// Tests du contrôle des fichiers
describe('erreurFichier', () => {
  // Un fichier correct
  test('accepte une image JPG légère', () => {
    expect(erreurFichier({ type: 'image/jpeg', size: 1000 })).toBe('');
  });

  // Un format interdit
  test('refuse un PDF', () => {
    expect(erreurFichier({ type: 'application/pdf', size: 1000 })).not.toBe('');
  });

  // Un fichier trop lourd
  test('refuse un fichier de plus de 5 Mo', () => {
    expect(erreurFichier({ type: 'image/png', size: 6 * 1024 * 1024 })).not.toBe('');
  });
});
