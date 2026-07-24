import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { sequelize } from '../config/database.js';
import { Bin } from '../models/bins.js';
import { Deposit } from '../models/deposit_function.js';

let donorToken;
let donorId;
let binId;
let binBarcode;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const donorRes = await request(app).post('/api/auth/signup').send({
    email: 'donor@test.com',
    password: 'password123',
    name: 'Test Donor',
    role: 'donor',
  });

  donorToken = donorRes.body.token;
  donorId = donorRes.body.user.id;

  const bin = await Bin.create({
    barcode: 'BIN001',
    location: 'Street Corner A',
    status: 'active',
    capacity: 50,
  });

  binId = bin.id;
  binBarcode = bin.barcode;
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await Deposit.destroy({ where: {} });
});

describe('Deposit Module', () => {
  it('should create a deposit successfully for active bin', async () => {
    const res = await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode,
        itemCount: 5,
        estimatedWeight: 2.5,
        clothingType: 'shirts',
        notes: 'Good condition',
      });

    expect(res.status).toBe(201);
    expect(res.body.barcode).toBe(`${binBarcode}-A`);
    expect(res.body.donorId).toBe(donorId);
    expect(res.body.itemCount).toBe(5);
    expect(res.body.clothingType).toBe('shirts');
  });

  it('should generate sequential deposit barcodes', async () => {
    const res1 = await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode,
        itemCount: 3,
        estimatedWeight: 1.5,
      });

    const res2 = await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode,
        itemCount: 4,
        estimatedWeight: 2.0,
      });

    expect(res1.body.barcode).toBe(`${binBarcode}-A`);
    expect(res2.body.barcode).toBe(`${binBarcode}-B`);
  });

  it('should reject deposit to inactive bin', async () => {
    const inactiveBin = await Bin.create({
      barcode: 'BIN002',
      location: 'Street Corner B',
      status: 'inactive',
      capacity: 50,
    });

    const res = await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode: inactiveBin.barcode,
        itemCount: 5,
        estimatedWeight: 2.5,
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('not active');
  });

  it('should reject deposit with non-existent bin', async () => {
    const res = await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode: 'NONEXISTENT',
        itemCount: 5,
        estimatedWeight: 2.5,
      });

    expect(res.status).toBe(404);
    expect(res.body.message).toContain('Bin not found');
  });

  it('should return donor deposit history', async () => {
    await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode,
        itemCount: 5,
        estimatedWeight: 2.5,
      });

    await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode,
        itemCount: 3,
        estimatedWeight: 1.5,
      });

    const res = await request(app)
      .get('/api/deposits/me')
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
    expect(res.body[0].donorId).toBe(donorId);
  });

  it('should retrieve deposit by barcode', async () => {
    const createRes = await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        binBarcode,
        itemCount: 5,
        estimatedWeight: 2.5,
      });

    const depositBarcode = createRes.body.barcode;

    const getRes = await request(app)
      .get(`/api/deposits/${depositBarcode}`)
      .set('Authorization', `Bearer ${donorToken}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.barcode).toBe(depositBarcode);
  });

  it('should return 404 for non-existent deposit barcode', async () => {
    const res = await request(app)
      .get('/api/deposits/NONEXISTENT-Z')
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.status).toBe(404);
    expect(res.body.message).toContain('Deposit not found');
  });

  it('should require authentication to create deposit', async () => {
    const res = await request(app).post('/api/deposits').send({
      binBarcode,
      itemCount: 5,
      estimatedWeight: 2.5,
    });

    expect(res.status).toBe(401);
  });

  it('should require donor role to create deposit', async () => {
    const staffRes = await request(app).post('/api/auth/signup').send({
      email: 'staff@test.com',
      password: 'password123',
      name: 'Test Staff',
      role: 'staff',
    });

    const staffToken = staffRes.body.token;

    const res = await request(app)
      .post('/api/deposits')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        binBarcode,
        itemCount: 5,
        estimatedWeight: 2.5,
      });

    expect(res.status).toBe(403);
  });
});