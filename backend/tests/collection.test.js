import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { sequelize } from '../config/database.js';
import { Bin } from '../models/bins.js';
import { Collection } from '../models/Collection.js';
import { Inventory } from '../models/Inventory.js';

let volunteerToken;
let siteContactToken;
let volunteerId;
let binBarcode;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const volunteerRes = await request(app).post('/api/auth/signup').send({
    email: 'volunteer@test.com',
    password: 'password123',
    name: 'Volunteer User',
    role: 'volunteer',
  });

  volunteerToken = volunteerRes.body.token;
  volunteerId = volunteerRes.body.user.id;

  const siteContactRes = await request(app).post('/api/auth/signup').send({
    email: 'sitecontact@test.com',
    password: 'password123',
    name: 'Site Contact',
    role: 'site_contact',
  });

  siteContactToken = siteContactRes.body.token;

  const bin = await Bin.create({
    barcode: 'COL001',
    location: 'Site A',
    status: 'active',
    capacity: 120,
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

describe('Collection Module', () => {
  it('should allow a volunteer to create a new collection', async () => {
    const res = await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 5,
        estimatedWeight: 3.2,
        clothingType: 'jackets',
        notes: 'Pickup after event',
      });

    expect(res.status).toBe(201);
    expect(res.body.bin.barcode).toBe(binBarcode);
    expect(res.body.volunteerId).toBe(volunteerId);
    expect(res.body.siteContactApproved).toBe(false);
  });

  it('should return pending collections for site contact', async () => {
    await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 4,
      });

    const res = await request(app)
      .get('/api/collections/pending')
      .set('Authorization', `Bearer ${siteContactToken}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].siteContactApproved).toBe(false);
  });

  it('should approve a collection and create inventory', async () => {
    const createRes = await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 2,
        estimatedWeight: 1.2,
      });

    const collectionId = createRes.body.id;

    const approveRes = await request(app)
      .patch(`/api/collections/${collectionId}/approve`)
      .set('Authorization', `Bearer ${siteContactToken}`)
      .send({ reviewComment: 'Approved for inventory' });

    expect(approveRes.status).toBe(200);
    expect(approveRes.body.collection.siteContactApproved).toBe(true);
    expect(approveRes.body.inventory.status).toBe('available');
    expect(approveRes.body.inventory.collectionId).toBe(collectionId);

    const inventoryRes = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${siteContactToken}`);

    expect(inventoryRes.status).toBe(200);
    expect(inventoryRes.body.length).toBe(1);
    expect(inventoryRes.body[0].status).toBe('available');
  });

  it('should dispute a collection and avoid creating inventory', async () => {
    const createRes = await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 6,
        estimatedWeight: 4.1,
      });

    const collectionId = createRes.body.id;

    const disputeRes = await request(app)
      .patch(`/api/collections/${collectionId}/dispute`)
      .set('Authorization', `Bearer ${siteContactToken}`)
      .send({ reviewComment: 'Damaged items found' });

    expect(disputeRes.status).toBe(200);
    expect(disputeRes.body.siteContactApproved).toBe(false);

    const inventoryRes = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${siteContactToken}`);

    expect(inventoryRes.status).toBe(200);
    expect(inventoryRes.body.length).toBe(0);
  });

  it('should prevent a volunteer from approving a collection', async () => {
    const createRes = await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 3,
        estimatedWeight: 2.0,
      });

    const collectionId = createRes.body.id;

    const res = await request(app)
      .patch(`/api/collections/${collectionId}/approve`)
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({ reviewComment: 'Attempted approval' });

    expect(res.status).toBe(403);
  });

  it('should allow volunteers to view their own collection status', async () => {
    await request(app)
      .post('/api/collections')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        binBarcode,
        itemCount: 7,
        estimatedWeight: 5.0,
      });

    const res = await request(app)
      .get('/api/collections/me')
      .set('Authorization', `Bearer ${volunteerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].volunteerId).toBe(volunteerId);
  });
});
