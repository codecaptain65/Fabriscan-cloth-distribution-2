import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { sequelize } from '../config/database.js';
import { Bin } from '../models/bins.js';
import { Collection } from '../models/Collection.js';
import { Inventory } from '../models/Inventory.js';
import { Organisation } from '../models/Organisation.js';
import { Distribution } from '../models/Distribution.js';

let adminToken;
let sortingHeadToken;
let orgRepToken;
let volunteerToken;
let volunteerId;
let orgId;
let binId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const adminRes = await request(app).post('/api/auth/signup').send({
    email: 'admin-distribution@test.com',
    password: 'password123',
    name: 'Admin User',
    role: 'admin',
  });

  adminToken = adminRes.body.token;

  const sortingHeadRes = await request(app).post('/api/auth/signup').send({
    email: 'sortinghead@test.com',
    password: 'password123',
    name: 'Sorting Head',
    role: 'sorting_team_head',
  });

  sortingHeadToken = sortingHeadRes.body.token;

  const orgRepRes = await request(app).post('/api/auth/signup').send({
    email: 'orgrep@test.com',
    password: 'password123',
    name: 'Org Rep',
    role: 'org_rep',
  });

  orgRepToken = orgRepRes.body.token;

  const volunteerRes = await request(app).post('/api/auth/signup').send({
    email: 'volunteer-distribution@test.com',
    password: 'password123',
    name: 'Volunteer',
    role: 'volunteer',
  });

  volunteerToken = volunteerRes.body.token;
  volunteerId = volunteerRes.body.user?.id;

  const bin = await Bin.create({
    barcode: 'DIST001',
    location: 'Distribution Hub',
    status: 'active',
    capacity: 150,
  });

  binId = bin.id;
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await Distribution.destroy({ where: {} });
  await Inventory.destroy({ where: {} });
  await Collection.destroy({ where: {} });
  await Organisation.destroy({ where: {} });
});

describe('Distribution Module', () => {
  it('should create distributions for approved organisation and mark inventory distributed', async () => {
    const orgRes = await request(app)
      .post('/api/orgs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Community Outreach',
        contactName: 'Org Contact',
        contactEmail: 'orgrep@test.com',
      });

    expect(orgRes.status).toBe(201);
    orgId = orgRes.body.id;

    await Organisation.update({ status: 'approved', approvedAt: new Date() }, { where: { id: orgId } });

    const collection = await Collection.create({
      binId,
      volunteerId,
      siteContactApproved: true,
      itemCount: 5,
      estimatedWeight: 4.1,
    });

    const inventoryItem = await Inventory.create({
      collectionId: collection.id,
      binId,
      status: 'available',
    });

    const res = await request(app)
      .post('/api/distributions')
      .set('Authorization', `Bearer ${sortingHeadToken}`)
      .send({ orgId, inventoryIds: [inventoryItem.id] });

    expect(res.status).toBe(201);
    expect(res.body.distributions).toHaveLength(1);
    expect(res.body.distributions[0].orgId).toBe(orgId);

    const refreshedInventory = await Inventory.findByPk(inventoryItem.id);
    expect(refreshedInventory.status).toBe('distributed');
  });

  it('should reject distribution when inventory item is already distributed', async () => {
    const org = await Organisation.create({
      name: 'Fast Relief',
      contactName: 'Org Rep',
      contactEmail: 'orgrep@test.com',
      status: 'approved',
      approvedAt: new Date(),
    });

    const collection = await Collection.create({
      binId,
      volunteerId,
      siteContactApproved: true,
      itemCount: 2,
      estimatedWeight: 1.4,
    });

    const inventoryItem = await Inventory.create({
      collectionId: collection.id,
      binId,
      status: 'distributed',
    });

    const res = await request(app)
      .post('/api/distributions')
      .set('Authorization', `Bearer ${sortingHeadToken}`)
      .send({ orgId: org.id, inventoryIds: [inventoryItem.id] });

    expect(res.status).toBe(409);
    expect(res.body.message).toContain('not available');
  });

  it('should reject distribution to non-approved organisation', async () => {
    const pendingOrgRes = await request(app)
      .post('/api/orgs')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Pending Org',
        contactName: 'Pending Contact',
        contactEmail: 'orgrep@test.com',
      });

    expect(pendingOrgRes.status).toBe(201);

    const collection = await Collection.create({
      binId,
      volunteerId,
      siteContactApproved: true,
      itemCount: 3,
      estimatedWeight: 2.0,
    });

    const inventoryItem = await Inventory.create({
      collectionId: collection.id,
      binId,
      status: 'available',
    });

    const res = await request(app)
      .post('/api/distributions')
      .set('Authorization', `Bearer ${sortingHeadToken}`)
      .send({ orgId: pendingOrgRes.body.id, inventoryIds: [inventoryItem.id] });

    expect(res.status).toBe(403);
    expect(res.body.message).toContain('approved');
  });

  it('should require sorting team head role to create distributions', async () => {
    const organisation = await Organisation.create({
      name: 'Approved Org',
      contactName: 'Org Rep',
      contactEmail: 'orgrep@test.com',
      status: 'approved',
      approvedAt: new Date(),
    });

    const res = await request(app)
      .post('/api/distributions')
      .set('Authorization', `Bearer ${orgRepToken}`)
      .send({ orgId: organisation.id, inventoryIds: [] });

    expect(res.status).toBe(403);
  });

  it('should allow org rep to view assigned distributions and sign off', async () => {
    const organisation = await Organisation.create({
      name: 'Signed Off Org',
      contactName: 'Org Rep',
      contactEmail: 'orgrep@test.com',
      status: 'approved',
      approvedAt: new Date(),
    });

    const collection = await Collection.create({
      binId,
      volunteerId,
      siteContactApproved: true,
      itemCount: 4,
      estimatedWeight: 3.7,
    });

    const inventoryItem = await Inventory.create({
      collectionId: collection.id,
      binId,
      status: 'available',
    });

    const distributionRes = await request(app)
      .post('/api/distributions')
      .set('Authorization', `Bearer ${sortingHeadToken}`)
      .send({ orgId: organisation.id, inventoryIds: [inventoryItem.id] });

    expect(distributionRes.status).toBe(201);
    const distributionId = distributionRes.body.distributions[0].id;

    const assignmentsRes = await request(app)
      .get('/api/distributions/me')
      .set('Authorization', `Bearer ${orgRepToken}`);

    expect(assignmentsRes.status).toBe(200);
    expect(assignmentsRes.body.length).toBeGreaterThanOrEqual(1);
    expect(assignmentsRes.body[0].orgRepEmail).toBe('orgrep@test.com');

    const signOffRes = await request(app)
      .patch(`/api/distributions/${distributionId}/signoff`)
      .set('Authorization', `Bearer ${orgRepToken}`);

    expect(signOffRes.status).toBe(200);
    expect(signOffRes.body.status).toBe('signed_off');
    expect(signOffRes.body.signedOffAt).toBeTruthy();
  });
});
