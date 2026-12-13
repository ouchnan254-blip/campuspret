// Tests d'intégration CampusPrêt (Vitest + Supertest + PostgreSQL).
// Scénario ordonné : l'état créé par un test est réutilisé par les suivants
// (fileParallelism désactivé dans vitest.config.ts, base vidée dans beforeAll).
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';
import { createApp } from '../../src/app.ts';
import { prisma } from '../../src/db.ts';

const app = createApp();
const api = '/api/v1';
const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

let adminToken = '';
let leaToken = '';
let yanisToken = '';
const itemIds: number[] = [];
let leaLoanId = 0;

async function login(email: string, password: string) {
  const res = await request(app).post(`${api}/auth/login`).send({ email, password });
  expect(res.status).toBe(200);
  return res.body.accessToken as string;
}

beforeAll(async () => {
  await prisma.loan.deleteMany();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();
  const passwordHash = await argon2.hash('motdepasse1');
  await prisma.user.create({
    data: { email: 'admin@test.example', name: 'Admin', role: 'ADMIN', passwordHash },
  });
  for (const [name, category] of [
    ['Portable A', 'LAPTOP'],
    ['Caméra B', 'CAMERA'],
    ['Micro C', 'AUDIO'],
    ['Enceinte D', 'AUDIO'],
  ] as const) {
    const item = await prisma.item.create({ data: { name, category } });
    itemIds.push(item.id);
  }
  // L'inscription publique crée toujours un STUDENT.
  for (const [email, name] of [
    ['lea@test.example', 'Léa'],
    ['yanis@test.example', 'Yanis'],
  ]) {
    const res = await request(app).post(`${api}/auth/register`)
      .send({ email, name, password: 'motdepasse1' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('STUDENT');
  }
  adminToken = await login('admin@test.example', 'motdepasse1');
  leaToken = await login('lea@test.example', 'motdepasse1');
  yanisToken = await login('yanis@test.example', 'motdepasse1');
});

describe('Authentification', () => {
  it('refuse un e-mail déjà utilisé (409 EMAIL_TAKEN)', async () => {
    const res = await request(app).post(`${api}/auth/register`)
      .send({ email: 'lea@test.example', name: 'Léa', password: 'motdepasse1' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('refuse un mauvais mot de passe (401)', async () => {
    const res = await request(app).post(`${api}/auth/login`)
      .send({ email: 'lea@test.example', password: 'faux' });
    expect(res.status).toBe(401);
  });
});

describe('Catalogue', () => {
  it('GET /items est public, paginé et filtrable', async () => {
    const res = await request(app).get(`${api}/items`).query({ category: 'AUDIO' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 2, page: 1, limit: 20 });
    expect(res.body.data[0]).toMatchObject({ category: 'AUDIO', available: true });
  });

  it('GET /items/:id renvoie 404 NOT_FOUND pour un id inconnu', async () => {
    const res = await request(app).get(`${api}/items/999999`);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('POST /items : 401 sans jeton, 403 étudiant, 422 corps invalide, 201 admin', async () => {
    const body = { name: 'Tablette graphique', category: 'LAPTOP' };
    expect((await request(app).post(`${api}/items`).send(body)).status).toBe(401);
    const student = await request(app).post(`${api}/items`).set(bearer(leaToken)).send(body);
    expect(student.status).toBe(403);
    const bad = await request(app).post(`${api}/items`)
      .set(bearer(adminToken)).send({ name: 'X', category: 'CINEMA' });
    expect(bad.status).toBe(422);
    const ok = await request(app).post(`${api}/items`).set(bearer(adminToken)).send(body);
    expect(ok.status).toBe(201);
    expect(ok.headers.location).toMatch(/\/api\/v1\/items\/\d+$/);
  });
});

describe('Prêts', () => {
  it('201 : un emprunt réussi, échéance à 7 jours', async () => {
    const res = await request(app).post(`${api}/items/${itemIds[0]}/loans`)
      .set(bearer(leaToken));
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ itemId: itemIds[0], returnedAt: null });
    const days = (Date.parse(res.body.dueAt) - Date.parse(res.body.borrowedAt)) / 86_400_000;
    expect(Math.round(days)).toBe(7);
    leaLoanId = res.body.id;
    const item = await request(app).get(`${api}/items/${itemIds[0]}`);
    expect(item.body.available).toBe(false);
  });

  it('409 ITEM_UNAVAILABLE : objet déjà prêté', async () => {
    const res = await request(app).post(`${api}/items/${itemIds[0]}/loans`)
      .set(bearer(yanisToken));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ITEM_UNAVAILABLE');
  });

  it('409 LOAN_LIMIT : un troisième prêt est refusé', async () => {
    const second = await request(app).post(`${api}/items/${itemIds[1]}/loans`)
      .set(bearer(leaToken));
    expect(second.status).toBe(201);
    const third = await request(app).post(`${api}/items/${itemIds[2]}/loans`)
      .set(bearer(leaToken));
    expect(third.status).toBe(409);
    expect(third.body.error.code).toBe('LOAN_LIMIT');
  });

  it('un emprunt sans jeton renvoie 401, un objet inconnu 404', async () => {
    expect((await request(app).post(`${api}/items/${itemIds[2]}/loans`)).status).toBe(401);
    const res = await request(app).post(`${api}/items/999999/loans`).set(bearer(yanisToken));
    expect(res.status).toBe(404);
  });

  it('GET /me/loans liste les prêts de l\'utilisateur connecté seulement', async () => {
    const res = await request(app).get(`${api}/me/loans`).set(bearer(leaToken));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].item).toMatchObject({ name: expect.any(String) });
    const other = await request(app).get(`${api}/me/loans`).set(bearer(yanisToken));
    expect(other.body).toEqual([]);
  });

  it('403 : un autre étudiant ne peut pas rendre l\'objet', async () => {
    const res = await request(app).post(`${api}/loans/${leaLoanId}/return`)
      .set(bearer(yanisToken));
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('200 : l\'emprunteur rend l\'objet, qui redevient disponible', async () => {
    const res = await request(app).post(`${api}/loans/${leaLoanId}/return`)
      .set(bearer(leaToken));
    expect(res.status).toBe(200);
    expect(res.body.returnedAt).toEqual(expect.any(String));
    const item = await request(app).get(`${api}/items/${itemIds[0]}`);
    expect(item.body.available).toBe(true);
    const again = await request(app).post(`${api}/loans/${leaLoanId}/return`)
      .set(bearer(leaToken));
    expect(again.status).toBe(409);
  });

  it('deux emprunts simultanés du même objet : un seul réussit', async () => {
    const [a, b] = await Promise.all([
      request(app).post(`${api}/items/${itemIds[3]}/loans`).set(bearer(leaToken)),
      request(app).post(`${api}/items/${itemIds[3]}/loans`).set(bearer(yanisToken)),
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
  });
});
