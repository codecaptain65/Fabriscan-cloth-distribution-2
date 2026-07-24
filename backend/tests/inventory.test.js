import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { sequelize } from '../config/database.js';
import { Bin } from '../models/bins.js';
import { Collection } from '../models/Collection.js';
import { Inventory } from '../models/Inventory.js';

let volunteerToken;
let siteContactToken;
let sortingHeadToken;
let binBarcode;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const volunteerRes = await request(app).post('/api/auth/signup').send({
    email: 'volunteer-inventory@test.com',
    password: 'password123',
    name: 'Inventory Volunteer',
    role: 'volunteer',
  });
  volunteerToken = volunteerRes.body.token;

  const siteContactRes = await request(app).post('/api/auth/signup').send({
    email: 'sitecontact-inventory@test.com',
    password: 'password123',
    name: 'Inventory Site Contact',
    role: 'site_contact',
  });
  siteContactToken = siteContactRes.body.token;

  const sortingHeadRes = await request(app).post('/api/auth/signup').send({
    email: 'sortinghead@test.com',
    password: 'password123',
    name: 'Sorting Team Head',
    role: 'sorting_team_head',
  });
  sortingHeadToken = sortingHeadRes.body.token;

  const bin = await Bin.create({
    barcode: 'INV001',
    location: 'Sorting Warehouse',
    status: 'active',
    capacity: 200,
  });

  binBarcode = bin.barcode;
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await Inventory.destroy({ where: {} });
  await Collection.destroy({ where: {} });
});

describe('Inventory Module', () => {
  it('should return available inventory for sorting team head', async () => {
    const createRes = await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 10,
        estimatedWeight: 8.3,
        clothingType: 'jackets',
      });

    expect(createRes.status).toBe(201);
    const collectionId = createRes.body.id;

    const approveRes = await request(app)
      .patch(`/api/collections/${collectionId}/approve`)
      .set('Authorization', `Bearer ${siteContactToken}`)
      .send({ reviewComment: 'Approved for inventory' });

    expect(approveRes.status).toBe(200);
    expect(approveRes.body.inventory.status).toBe('available');

    const res = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${sortingHeadToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0]).toMatchObject({
      inventory_id: approveRes.body.inventory.id,
      deposit_id: collectionId,
      status: 'available',
    });
  });

  it('should prevent confirmation of already distributed inventory', async () => {
    const createRes = await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 6,
        estimatedWeight: 4.7,
      });

    const collectionId = createRes.body.id;

    const approveRes = await request(app)
      .patch(`/api/collections/${collectionId}/approve`)
      .set('Authorization', `Bearer ${siteContactToken}`)
      .send({ reviewComment: 'Approved for sorting' });

    expect(approveRes.status).toBe(200);

    const firstConfirm = await request(app)
      .patch(`/api/inventory/${approveRes.body.inventory.id}/confirm`)
      .set('Authorization', `Bearer ${sortingHeadToken}`);

    expect(firstConfirm.status).toBe(200);
    expect(firstConfirm.body.status).toBe('distributed');

    const secondConfirm = await request(app)
      .patch(`/api/inventory/${approveRes.body.inventory.id}/confirm`)
      .set('Authorization', `Bearer ${sortingHeadToken}`);

    expect(secondConfirm.status).toBe(409);
  });

  it('should block donors from viewing available inventory', async () => {
    const res = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${volunteerToken}`);

    expect(res.status).toBe(403);
  });
});
