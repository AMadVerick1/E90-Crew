process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const { EventEmitter } = require('node:events');
const { supabase, supabaseAdmin, resetMockData } = require('./supabaseMock').install();
const app = require('../server');

test.beforeEach(() => {
  resetMockData();
});

// Helper to simulate HTTP requests directly through Express application
function simulateRequest(options) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = options.method || 'GET';
    req.url = options.url || '/';
    req.path = options.url.split('?')[0];
    req.query = {};
    req.headers = options.headers || {};
    req.body = options.body || {};

    if (options.url.includes('?')) {
      const qStr = options.url.split('?')[1];
      const searchParams = new URLSearchParams(qStr);
      for (const [k, v] of searchParams.entries()) {
        req.query[k] = v;
      }
    }

    const res = new EventEmitter();
    res.statusCode = 200;
    res._headers = {};
    res.setHeader = (k, v) => { res._headers[k.toLowerCase()] = v; };
    res.getHeader = (k) => res._headers[k.toLowerCase()];
    res.cookie = (name, val) => { res.setHeader('set-cookie', `${name}=${val}`); };
    res.clearCookie = (name) => { res.setHeader('set-cookie', `${name}=; Max-Age=0`); };

    res.status = (code) => {
      res.statusCode = code;
      return res;
    };

    let bodyData = '';
    res.send = (data) => {
      bodyData = data;
      res.emit('finish');
    };
    res.sendFile = (filePath) => {
      res.setHeader('content-type', 'text/html');
      bodyData = fs.readFileSync(filePath, 'utf8');
      res.emit('finish');
    };
    res.json = (obj) => {
      res.setHeader('content-type', 'application/json');
      bodyData = JSON.stringify(obj);
      res.emit('finish');
    };

    res.on('finish', () => {
      let parsed = bodyData;
      if (typeof bodyData === 'string' && (bodyData.startsWith('{') || bodyData.startsWith('['))) {
        try { parsed = JSON.parse(bodyData); } catch (e) {}
      }
      resolve({ status: res.statusCode, body: parsed, headers: res._headers });
    });

    app.handle(req, res);
  });
}

test('Route: GET /api/content/site returns public site texts', async () => {
  const res = await simulateRequest({ url: '/api/content/site' });
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.content);
  assert.ok(res.body.content.hero_title);
});

test('Route: GET /api/events returns published events', async () => {
  const res = await simulateRequest({ url: '/api/events' });
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray(res.body.events));
  assert.ok(res.body.events.length >= 3);
  assert.ok(res.body.events.every(ev => ev.is_published === true));
});

test('Route: POST /api/enquiries submits a public enquiry', async () => {
  const payload = {
    type: 'membership',
    name: 'Sarah Connor',
    email: 'sarah@resistance.org',
    message: 'Looking to join the weekend breakfast run.',
  };

  const res = await simulateRequest({
    method: 'POST',
    url: '/api/enquiries',
    headers: { 'content-type': 'application/json' },
    body: payload,
  });

  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert.ok(res.body.enquiry.id);

  // Verify stored in Supabase
  const { data: inDb } = await supabase
    .from('enquiries')
    .select('*')
    .eq('id', res.body.enquiry.id)
    .single();
  assert.strictEqual(inDb.name, 'Sarah Connor');
  assert.strictEqual(inDb.status, 'new');
});

test('Route: POST /api/auth/login and access protected /api/stats', async () => {
  const loginRes = await simulateRequest({
    method: 'POST',
    url: '/api/auth/login',
    body: { email: 'admin@e90crew.local', password: 'admin123' },
  });

  assert.strictEqual(loginRes.status, 200);
  assert.ok(loginRes.body.token);
  assert.strictEqual(loginRes.body.user.role, 'admin');
  const token = loginRes.body.token;

  const statsRes = await simulateRequest({
    url: '/api/stats',
    headers: { authorization: `Bearer ${token}` },
  });

  assert.strictEqual(statsRes.status, 200);
  assert.ok(statsRes.body.totalEnquiries >= 10);
  assert.ok(statsRes.body.eventsCount >= 3);

  const unauthRes = await simulateRequest({ url: '/api/stats' });
  assert.strictEqual(unauthRes.status, 401);
});

test('Route: Admin can list enquiries, update status, and delete it', async () => {
  const { data: loginData } = await supabase.auth.signInWithPassword({
    email: 'admin@e90crew.local',
    password: 'admin123',
  });
  const token = loginData.session.access_token;

  const { data: created } = await supabaseAdmin
    .from('enquiries')
    .insert({
      type: 'driver',
      name: 'Toretto',
      email: 'dom@fast.com',
      message: 'Quarter mile at a time',
      status: 'new',
    })
    .select()
    .single();

  const listRes = await simulateRequest({
    url: '/api/enquiries?type=drivers',
    headers: { authorization: `Bearer ${token}` },
  });
  assert.strictEqual(listRes.status, 200);
  assert.ok(Array.isArray(listRes.body.enquiries));
  assert.ok(Array.isArray(listRes.body.counts));

  const patchRes = await simulateRequest({
    method: 'PATCH',
    url: `/api/enquiries/${created.id}/status`,
    headers: { authorization: `Bearer ${token}` },
    body: { status: 'approved', admin_notes: 'Crew captain' },
  });

  assert.strictEqual(patchRes.status, 200);
  assert.strictEqual(patchRes.body.enquiry.status, 'approved');

  const delRes = await simulateRequest({
    method: 'DELETE',
    url: `/api/enquiries/${created.id}`,
    headers: { authorization: `Bearer ${token}` },
  });

  assert.strictEqual(delRes.status, 200);
  const { data: check } = await supabase.from('enquiries').select('*').eq('id', created.id).single();
  assert.strictEqual(check, null);
});

test('Route: Admin-only routes enforce role checks', async () => {
  const { data: memberLogin } = await supabase.auth.signInWithPassword({
    email: 'member@e90crew.local',
    password: 'member123',
  });
  const { data: adminLogin } = await supabase.auth.signInWithPassword({
    email: 'admin@e90crew.local',
    password: 'admin123',
  });

  const unauthRes = await simulateRequest({
    method: 'PUT',
    url: '/api/content/site',
    body: { hero_title: 'Hijacked' },
  });
  assert.strictEqual(unauthRes.status, 401);

  const memberRes = await simulateRequest({
    method: 'PUT',
    url: '/api/content/site',
    headers: { authorization: `Bearer ${memberLogin.session.access_token}` },
    body: { hero_title: 'Member Edit' },
  });
  assert.strictEqual(memberRes.status, 403);

  const adminRes = await simulateRequest({
    method: 'PUT',
    url: '/api/content/site',
    headers: { authorization: `Bearer ${adminLogin.session.access_token}` },
    body: { hero_title: 'Updated E90 Crew' },
  });
  assert.strictEqual(adminRes.status, 200);
  assert.strictEqual(adminRes.body.content.hero_title, 'Updated E90 Crew');
});

test('Navigation: all page routes serve HTML with working root-relative links', async () => {
  const routes = ['/', '/index', '/index.html', '/about', '/about.html', '/crew', '/contact', '/contact.html', '/join', '/admin', '/admin.html', '/Admin.html'];
  for (const route of routes) {
    const res = await simulateRequest({ url: route });
    assert.strictEqual(res.status, 200, `Expected 200 for ${route}, got ${res.status}`);
    assert.ok(res.body.includes('<!doctype html>'), `Expected HTML document for ${route}`);
  }

  for (const publicRoute of ['/', '/about', '/contact']) {
    const res = await simulateRequest({ url: publicRoute });
    assert.ok(!res.body.includes('href="index.html"'), `${publicRoute} should not use broken relative index.html link`);
    assert.ok(!res.body.includes('href="about.html"'), `${publicRoute} should not use broken relative about.html link`);
    assert.ok(!res.body.includes('href="contact.html"'), `${publicRoute} should not use broken relative contact.html link`);
    assert.ok(!res.body.includes('href="Admin.html"'), `${publicRoute} should not use broken relative Admin.html link`);
    assert.ok(res.body.includes('href="/"'), `${publicRoute} should link to /`);
    assert.ok(res.body.includes('href="/about"'), `${publicRoute} should link to /about`);
    assert.ok(res.body.includes('href="/contact"'), `${publicRoute} should link to /contact`);
  }
});
