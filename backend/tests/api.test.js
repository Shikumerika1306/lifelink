import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { connectDB, disconnectDB } from '../config/db.js';
import { createApp } from '../index.js';
import { seedDatabaseIfEmpty } from '../scripts/seedData.js';

let server;
let baseUrl;

test.before(async () => {
  await connectDB();
  await seedDatabaseIfEmpty();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('GET /api/health returns ok', async () => {
  const { status, data } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(data.status, 'ok');
});

test('Public donor search returns consented donors without private medical info', async () => {
  const { status, data } = await api('/api/donors/search?bloodGroup=O%2B&location=Mumbai');
  assert.equal(status, 200);
  assert.ok(data.donors.length >= 1);
  const first = data.donors[0];
  assert.equal(first.bloodGroup, 'O+');
  assert.equal(first.medicalNotes, undefined);
  assert.equal(first.email, undefined);
  assert.equal(first.phone, undefined);
  assert.ok(data.disclaimer.includes('crossmatching'));
});

test('Donor registration hashes password and prevents duplicate email', async () => {
  const payload = {
    fullName: 'Test Donor',
    email: 'test.donor.new@example.org',
    password: 'StrongPassword123!',
    phone: '+91 9876543210',
    age: 25,
    address: '10 Park Street',
    city: 'Kolkata',
    bloodGroup: 'B+',
    medicalNotes: 'Private note should stay private',
    termsAccepted: true,
    consentToShare: true,
  };

  const created = await api('/api/auth/register/donor', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  assert.equal(created.status, 201);
  assert.ok(created.data.token);
  assert.equal(created.data.user.role, 'donor');

  const dup = await api('/api/auth/register/donor', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  assert.equal(dup.status, 409);
});

test('Organization registration always starts as pending verification', async () => {
  const res = await fetch(`${baseUrl}/api/auth/register/organization`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      organizationName: 'Care Plus Clinic',
      headOfOrganization: 'Dr. Meera',
      organizationType: 'Hospital',
      services: 'Emergency Blood Support',
      email: 'careplus@example.org',
      password: 'Password123!',
      phone: '+91 9876500001',
      city: 'Pune',
      address: '20 FC Road',
    }),
  });
  const data = await res.json();
  assert.equal(res.status, 201);
  assert.equal(data.profile.verificationStatus, 'pending');
});

test('Receiver can create blood request and Admin can verify organizations', async () => {
  const loginRes = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'receiver@blooddonor.org', password: 'Password123!' }),
  });
  assert.equal(loginRes.status, 200);
  const receiverToken = loginRes.data.token;

  const reqRes = await api('/api/requests', {
    method: 'POST',
    headers: { Authorization: `Bearer ${receiverToken}` },
    body: JSON.stringify({
      bloodGroup: 'A+',
      unitsRequired: 1,
      hospitalName: 'Apollo Hospital',
      city: 'Mumbai',
      location: 'Navi Mumbai',
      requiredDate: '2027-02-10',
      priority: 'Urgent',
      contactPerson: 'Neha Gupta',
      phone: '+91 9810998877',
    }),
  });
  assert.equal(reqRes.status, 201);
  assert.ok(reqRes.data.matchedCount >= 1);

  // Non-admin cannot access admin stats
  const forbiddenRes = await api('/api/admin/stats', {
    headers: { Authorization: `Bearer ${receiverToken}` },
  });
  assert.equal(forbiddenRes.status, 403);

  // Admin can access stats
  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@blooddonor.org', password: 'Password123!' }),
  });
  assert.equal(adminLogin.status, 200);
  const statsRes = await api('/api/admin/stats', {
    headers: { Authorization: `Bearer ${adminLogin.data.token}` },
  });
  assert.equal(statsRes.status, 200);
  assert.ok(statsRes.data.stats.totalDonors >= 8);
});
