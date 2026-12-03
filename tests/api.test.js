process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert');
const { supabase, supabaseAdmin, resetMockData } = require('./supabaseMock').install();
const { extractToken, requireAuth, requireAdmin } = require('../server/authSupabase');

test.beforeEach(() => {
  resetMockData();
});

test('Supabase tables have expected seeded data', async () => {
  const { data: events, error: evErr } = await supabase.from('events').select('*');
  assert.strictEqual(evErr, null);
  assert.ok(events.length >= 3, 'Should have initial events');

  const { data: enquiries, error: enqErr } = await supabase.from('enquiries').select('*');
  assert.strictEqual(enqErr, null);
  assert.ok(enquiries.length >= 10, 'Should have initial enquiries');

  const { data: vibes, error: vErr } = await supabase.from('vibes').select('*');
  assert.strictEqual(vErr, null);
  assert.ok(vibes.length >= 4, 'Should have vibes');

  const { data: perks, error: pErr } = await supabase.from('perks').select('*');
  assert.strictEqual(pErr, null);
  assert.ok(perks.length >= 4, 'Should have perks');

  const { data: content, error: cErr } = await supabase.from('site_content').select('*');
  assert.strictEqual(cErr, null);
  assert.ok(content.length >= 10, 'Should have site content');
});

test('Supabase Auth: valid and invalid credentials', async () => {
  const { data: valid, error: validErr } = await supabase.auth.signInWithPassword({
    email: 'admin@e90crew.local',
    password: 'admin123',
  });
  assert.strictEqual(validErr, null);
  assert.ok(valid.session.access_token, 'Should return access token');
  assert.strictEqual(valid.user.user_metadata.role, 'admin');

  const { data: invalid, error: invalidErr } = await supabase.auth.signInWithPassword({
    email: 'admin@e90crew.local',
    password: 'wrongpass',
  });
  assert.ok(invalidErr, 'Wrong password should return error');
  assert.strictEqual(invalid.session, null);

  const { data: nonexistent, error: nonErr } = await supabase.auth.signInWithPassword({
    email: 'nobody@e90crew.local',
    password: 'admin123',
  });
  assert.ok(nonErr, 'Nonexistent user should return error');
  assert.strictEqual(nonexistent.session, null);
});

test('Auth middleware: token extraction, requireAuth, and requireAdmin', async () => {
  assert.strictEqual(
    extractToken({ headers: { authorization: 'Bearer abc.def.ghi' } }),
    'abc.def.ghi'
  );
  assert.strictEqual(
    extractToken({ headers: { cookie: 'other=1; e90_session=cookie-tok' } }),
    'cookie-tok'
  );

  const { data: memberLogin } = await supabase.auth.signInWithPassword({
    email: 'member@e90crew.local',
    password: 'member123',
  });

  // Member passes requireAuth
  let nextCalled = false;
  const memberReq = { headers: { authorization: `Bearer ${memberLogin.session.access_token}` } };
  const dummyRes = {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
  await requireAuth(memberReq, dummyRes, () => { nextCalled = true; });
  assert.strictEqual(nextCalled, true);
  assert.strictEqual(memberReq.user.email, 'member@e90crew.local');

  // Member is rejected by requireAdmin (403)
  let adminNextCalled = false;
  const adminRes = {
    statusCode: 200,
    body: null,
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
  };
  await requireAdmin(memberReq, adminRes, () => { adminNextCalled = true; });
  assert.strictEqual(adminNextCalled, false);
  assert.strictEqual(adminRes.statusCode, 403);
});

test('Events: Insert, Read, Update, Delete via Supabase', async () => {
  const { data: inserted, error: insErr } = await supabaseAdmin
    .from('events')
    .insert({
      title: 'Test Track Day',
      type: 'track',
      date: '2026-11-01',
      location: 'Kyalami',
      spots: 50,
      desc: 'Test event desc',
      is_published: true,
    })
    .select()
    .single();

  assert.strictEqual(insErr, null);
  assert.ok(inserted.id > 0);
  assert.strictEqual(inserted.title, 'Test Track Day');
  assert.strictEqual(inserted.spots, 50);

  const { data: updated, error: updErr } = await supabaseAdmin
    .from('events')
    .update({ spots: 45 })
    .eq('id', inserted.id)
    .select()
    .single();
  assert.strictEqual(updErr, null);
  assert.strictEqual(updated.spots, 45);

  const { error: delErr } = await supabaseAdmin.from('events').delete().eq('id', inserted.id);
  assert.strictEqual(delErr, null);

  const { data: afterDelete } = await supabase.from('events').select('*').eq('id', inserted.id).single();
  assert.strictEqual(afterDelete, null);
});

test('Enquiries: Insert, Update Status, Delete via Supabase', async () => {
  const { data: inserted, error: insErr } = await supabaseAdmin
    .from('enquiries')
    .insert({
      type: 'membership',
      name: 'John Wick',
      email: 'wick@continental.com',
      message: 'I drive a black E90 335i.',
      status: 'new',
    })
    .select()
    .single();

  assert.strictEqual(insErr, null);
  assert.ok(inserted.id > 0);
  assert.strictEqual(inserted.name, 'John Wick');
  assert.strictEqual(inserted.status, 'new');

  const { data: updated, error: updErr } = await supabaseAdmin
    .from('enquiries')
    .update({ status: 'approved', admin_notes: 'Verified BMW owner' })
    .eq('id', inserted.id)
    .select()
    .single();
  assert.strictEqual(updErr, null);
  assert.strictEqual(updated.status, 'approved');
  assert.strictEqual(updated.admin_notes, 'Verified BMW owner');

  await supabaseAdmin.from('enquiries').delete().eq('id', inserted.id);
  const { data: afterDelete } = await supabase.from('enquiries').select('*').eq('id', inserted.id).single();
  assert.strictEqual(afterDelete, null);
});

test('Site Content: Read and Upsert via Supabase', async () => {
  const { data: original } = await supabase
    .from('site_content')
    .select('value')
    .eq('key', 'hero_title')
    .single();
  assert.ok(original.value);

  const { error: upsertErr } = await supabaseAdmin
    .from('site_content')
    .upsert({ key: 'test_key', value: 'test_value' }, { onConflict: 'key' });
  assert.strictEqual(upsertErr, null);

  const { data: testVal } = await supabase
    .from('site_content')
    .select('value')
    .eq('key', 'test_key')
    .single();
  assert.strictEqual(testVal.value, 'test_value');

  await supabaseAdmin.from('site_content').delete().eq('key', 'test_key');
});
