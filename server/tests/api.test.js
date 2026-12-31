// Définit les variables d'environnement AVANT de charger l'application
process.env.JWT_SECRET = 'secret_de_test';
// Indique le mode test (désactive le journal Morgan)
process.env.NODE_ENV = 'test';

// Importe supertest : simule des requêtes HTTP sans lancer de vrai serveur
const request = require('supertest');
// Importe jsonwebtoken pour fabriquer de faux jetons de test
const jwt = require('jsonwebtoken');
// Importe l'application Express
const app = require('../src/app');

// Fabrique un jeton valide pour un rôle donné
const jeton = (role) => jwt.sign({ id: 1, role }, process.env.JWT_SECRET, { expiresIn: '5m' });

// Groupe de tests de l'API
describe('API Go Finder (sans base de données)', () => {
  // Test : la route de santé répond
  test('GET /health répond ok', async () => {
    // Envoie la requête
    const res = await request(app).get('/api/v1/health');
    // Vérifie le code HTTP
    expect(res.status).toBe(200);
    // Vérifie le contenu
    expect(res.body.status).toBe('ok');
  });

  // Test : une route inconnue renvoie 404
  test('route inconnue : 404', async () => {
    const res = await request(app).get('/api/v1/nimporte-quoi');
    expect(res.status).toBe(404);
  });

  // Test : créer un lieu sans jeton est refusé
  test('POST /lieux sans jeton : 401', async () => {
    const res = await request(app).post('/api/v1/lieux').send({});
    expect(res.status).toBe(401);
  });

  // Test : un simple utilisateur ne peut pas créer un lieu
  test('POST /lieux avec un USER : 403', async () => {
    const res = await request(app)
      .post('/api/v1/lieux')
      .set('Authorization', 'Bearer ' + jeton('USER'))
      .send({});
    expect(res.status).toBe(403);
  });

  // Test : un simple utilisateur ne peut pas lire les stats admin
  test('GET /admin/stats avec un USER : 403', async () => {
    const res = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', 'Bearer ' + jeton('USER'));
    expect(res.status).toBe(403);
  });

  // Test : soumettre un événement sans être connecté est refusé
  test('POST /evenements sans jeton : 401', async () => {
    const res = await request(app).post('/api/v1/evenements').send({});
    expect(res.status).toBe(401);
  });

  // Test : un jeton falsifié est refusé
  test('jeton falsifié : 401', async () => {
    const res = await request(app)
      .get('/api/v1/auth/moi')
      .set('Authorization', 'Bearer abc.def.ghi');
    expect(res.status).toBe(401);
  });

  // Test : une inscription invalide est rejetée avant tout accès à la base
  test('POST /auth/inscription invalide : 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/inscription')
      .send({ nom: 'A', prenom: 'B', email: 'pas-un-email', motDePasse: '123' });
    expect(res.status).toBe(400);
    // La réponse contient la liste des champs invalides
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  // Test : un simple utilisateur ne peut pas mettre un événement à la une
  test('PATCH /admin/evenements/1/sponsor avec un USER : 403', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/evenements/1/sponsor')
      .set('Authorization', 'Bearer ' + jeton('USER'))
      .send({ estSponsorise: true });
    expect(res.status).toBe(403);
  });

  // Test : une valeur invalide est refusée par un administrateur avant tout accès à la base
  test('PATCH sponsor avec une valeur invalide : 400', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/evenements/1/sponsor')
      .set('Authorization', 'Bearer ' + jeton('ADMIN'))
      .send({ estSponsorise: 'oui' });
    expect(res.status).toBe(400);
  });

  // Test : demander une signature d'envoi sans être connecté est refusé
  test('POST /uploads/signature sans jeton : 401', async () => {
    const res = await request(app).post('/api/v1/uploads/signature');
    expect(res.status).toBe(401);
  });

  // Test : sans configuration Cloudinary, l'API répond clairement par une erreur 503
  test('POST /uploads/signature non configuré : 503', async () => {
    // S'assure que les variables sont absentes
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
    const res = await request(app)
      .post('/api/v1/uploads/signature')
      .set('Authorization', 'Bearer ' + jeton('USER'));
    expect(res.status).toBe(503);
  });

  // Test : avec une configuration, l'API renvoie une signature mais jamais le secret
  test('POST /uploads/signature configuré : 200 sans le secret', async () => {
    // Fausses valeurs de configuration, le temps du test
    process.env.CLOUDINARY_CLOUD_NAME = 'demo';
    process.env.CLOUDINARY_API_KEY = '123456';
    process.env.CLOUDINARY_API_SECRET = 'secret_de_test';
    try {
      const res = await request(app)
        .post('/api/v1/uploads/signature')
        .set('Authorization', 'Bearer ' + jeton('USER'));
      expect(res.status).toBe(200);
      expect(res.body.cloudName).toBe('demo');
      // Une signature hexadécimale (40 caractères pour SHA-1, 64 pour SHA-256)
      expect(res.body.signature).toMatch(/^[a-f0-9]{40,64}$/);
      // Le secret ne doit jamais être renvoyé
      expect(JSON.stringify(res.body)).not.toContain('secret_de_test');
    } finally {
      // Retire les fausses valeurs
      delete process.env.CLOUDINARY_CLOUD_NAME;
      delete process.env.CLOUDINARY_API_KEY;
      delete process.env.CLOUDINARY_API_SECRET;
    }
  });

  // Test : supprimer un événement sans être connecté est refusé
  test('DELETE /admin/evenements/1 sans jeton : 401', async () => {
    const res = await request(app).delete('/api/v1/admin/evenements/1');
    expect(res.status).toBe(401);
  });

  // Test : un simple utilisateur ne peut pas supprimer un événement
  test('DELETE /admin/evenements/1 avec un USER : 403', async () => {
    const res = await request(app)
      .delete('/api/v1/admin/evenements/1')
      .set('Authorization', 'Bearer ' + jeton('USER'));
    expect(res.status).toBe(403);
  });

  // Test : un identifiant invalide est refusé avant tout accès à la base
  test('DELETE /admin/evenements/abc avec un ADMIN : 400', async () => {
    const res = await request(app)
      .delete('/api/v1/admin/evenements/abc')
      .set('Authorization', 'Bearer ' + jeton('ADMIN'));
    expect(res.status).toBe(400);
  });

  // Test : la route des événements passés existe (elle n'est pas prise pour un identifiant) et valide ses paramètres
  test('GET /evenements/passes avec une limite trop grande : 400 sur le champ limite', async () => {
    const res = await request(app).get('/api/v1/evenements/passes?limite=999');
    expect(res.status).toBe(400);
    expect(res.body.details[0].champ).toBe('limite');
  });

  // Test : le champ photos d'un lieu doit être une liste d'adresses, sinon l'API refuse avant tout accès à la base
  test('POST /lieux avec photos invalide : 400 sur le champ photos', async () => {
    const res = await request(app)
      .post('/api/v1/lieux')
      .set('Authorization', 'Bearer ' + jeton('ADMIN'))
      .send({ nom: 'Bar du Port', categorieId: 1, photos: 'pas-une-liste' });
    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.champ === 'photos')).toBe(true);
  });

  // Test : plus de 8 photos supplémentaires est refusé
  test('POST /lieux avec 9 photos : 400', async () => {
    const neuf = Array.from({ length: 9 }, (_, i) => 'https://exemple.com/photo' + i + '.jpg');
    const res = await request(app)
      .post('/api/v1/lieux')
      .set('Authorization', 'Bearer ' + jeton('ADMIN'))
      .send({ nom: 'Bar du Port', categorieId: 1, photos: neuf });
    expect(res.status).toBe(400);
  });

  // Test sécurité : une adresse javascript: est refusée (elle exécuterait du code au clic sur un lien)
  test('POST /lieux avec un siteWeb javascript: : 400 sur le champ siteWeb', async () => {
    const res = await request(app)
      .post('/api/v1/lieux')
      .set('Authorization', 'Bearer ' + jeton('ADMIN'))
      .send({ nom: 'Bar du Port', categorieId: 1, siteWeb: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.champ === 'siteWeb')).toBe(true);
  });

  // Test sécurité : même contrôle sur le lien de billetterie d'un événement
  test('POST /evenements avec un lienBilletterie javascript: : 400', async () => {
    const res = await request(app)
      .post('/api/v1/evenements')
      .set('Authorization', 'Bearer ' + jeton('USER'))
      .send({ titre: 'Concert test', description: 'Un concert de test', dateDebut: '2027-06-01T20:00:00.000Z', lienBilletterie: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.champ === 'lienBilletterie')).toBe(true);
  });

  // Test sécurité : une adresse data: est aussi refusée pour une photo
  test('POST /evenements avec une photo data: : 400', async () => {
    const res = await request(app)
      .post('/api/v1/evenements')
      .set('Authorization', 'Bearer ' + jeton('USER'))
      .send({ titre: 'Concert test', description: 'Un concert de test', dateDebut: '2027-06-01T20:00:00.000Z', photo: 'data:text/html,<script>alert(1)</script>' });
    expect(res.status).toBe(400);
  });
});
