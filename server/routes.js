// server/routes.js – Dynamic backend powered by Supabase
// ----------------------------------------------------------
// This file replaces the previous SQLite-based implementation.
// All routes now use the Supabase JS client (public anon client for reads,
// service-role client for writes that require admin privileges).

const express = require('express');
const router = express.Router();

// Supabase clients
const { supabase, supabaseAdmin } = require('./supabase');
// Auth middleware (JWT verification)
const { requireAuth, optionalAuth, clearAuthCookie, requireAdmin, getUserRole } = require('./authSupabase');

function parseId(rawId) {
  const id = parseInt(rawId, 10);
  return Number.isNaN(id) ? null : id;
}

// -------------------------------------------------------------------
// 1. AUTHENTICATION (Supabase Auth)
// -------------------------------------------------------------------
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) return res.status(401).json({ error: error.message });
  const { session, user } = data;
  if (!session?.access_token) return res.status(500).json({ error: 'Failed to obtain token' });
  // Set http-only cookie for convenience
  res.cookie('e90_session', session.access_token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.json({
    success: true,
    token: session.access_token,
    user: { id: user.id, email: user.email, role: getUserRole(user) },
  });
});

router.post('/auth/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/auth/me', requireAuth, (req, res) => {
  const { id, email, user_metadata } = req.user;
  res.json({ user: { id, email, role: getUserRole(req.user), meta: user_metadata } });
});

// -------------------------------------------------------------------
// 2. SITE CONTENT (single-row key/value table)
// -------------------------------------------------------------------
router.get('/content/site', async (req, res) => {
  const { data, error } = await supabase.from('site_content').select('key,value,updated_at');
  if (error) return res.status(500).json({ error: error.message });
  const content = {};
  (data || []).forEach(row => { content[row.key] = row.value; });
  res.json({ content });
});

router.put('/content/site', requireAdmin, async (req, res) => {
  const updates = req.body || {};
  if (typeof updates !== 'object' || Array.isArray(updates)) {
    return res.status(400).json({ error: 'Invalid payload' });
  }
  // Upsert each key/value pair using the admin client
  for (const [key, value] of Object.entries(updates)) {
    if (typeof key === 'string' && value !== undefined && value !== null) {
      const { error: upsertErr } = await supabaseAdmin.from('site_content').upsert({
        key,
        value: String(value),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'key' });
      if (upsertErr) return res.status(500).json({ error: upsertErr.message });
    }
  }
  // Return fresh content map
  const { data, error } = await supabase.from('site_content').select('key,value,updated_at');
  if (error) return res.status(500).json({ error: error.message });
  const content = {};
  (data || []).forEach(r => { content[r.key] = r.value; });
  res.json({ success: true, message: 'Site content updated', content });
});

// -------------------------------------------------------------------
// 3. VIBES (CRUD)
// -------------------------------------------------------------------
router.get('/content/vibes', async (req, res) => {
  const { data, error } = await supabase
    .from('vibes')
    .select('*')
    .order('order_index', { ascending: true })
    .order('id', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ vibes: data });
});

router.post('/content/vibes', requireAdmin, async (req, res) => {
  const { title, description, icon, order_index } = req.body || {};
  if (!title || !description) return res.status(400).json({ error: 'Title and description required' });
  const { data, error } = await supabaseAdmin
    .from('vibes')
    .insert({
      title,
      description,
      icon: icon || 'sun',
      order_index: order_index || 0,
    })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ success: true, vibe: data });
});

router.put('/content/vibes/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { title, description, icon, order_index } = req.body || {};
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (icon !== undefined) updates.icon = icon;
  if (order_index !== undefined) updates.order_index = order_index;
  const { data, error } = await supabaseAdmin
    .from('vibes')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) return res.status(error.code === 'PGRST116' ? 404 : 500).json({ error: error.message });
  res.json({ success: true, vibe: data });
});

router.delete('/content/vibes/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { error } = await supabaseAdmin.from('vibes').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, message: 'Vibe removed' });
});

// -------------------------------------------------------------------
// 4. PERKS (CRUD)
// -------------------------------------------------------------------
router.get('/content/perks', async (req, res) => {
  const { data, error } = await supabase
    .from('perks')
    .select('*')
    .order('order_index', { ascending: true })
    .order('id', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ perks: data });
});

router.post('/content/perks', requireAuth, async (req, res) => {
  const { text, order_index } = req.body || {};
  if (!text) return res.status(400).json({ error: 'Perk text is required' });
  const { data, error } = await supabaseAdmin
    .from('perks')
    .insert({ text, order_index: order_index || 0 })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ success: true, perk: data });
});

router.delete('/content/perks/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { error } = await supabaseAdmin.from('perks').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, message: 'Perk removed' });
});

// -------------------------------------------------------------------
// 5. EVENTS (public + admin CRUD)
// -------------------------------------------------------------------
router.get('/events', optionalAuth, async (req, res) => {
  const { type, search, all, limit } = req.query;
  const isAuth = !!req.user;
  const showAll = isAuth && all === 'true';
  let query = supabase.from('events').select('*');
  if (!showAll) query = query.eq('is_published', true);
  if (type && type !== 'all') query = query.eq('type', type.toLowerCase());
  if (search) {
    const term = `%${search}%`;
    query = query.or(`title.ilike.${term},location.ilike.${term},desc.ilike.${term}`);
  }
  query = query.order('date', { ascending: true }).order('time', { ascending: true });
  if (limit) {
    const parsedLimit = parseInt(limit, 10);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      query = query.limit(parsedLimit);
    }
  }
  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json({ events: data });
});

router.get('/events/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { data, error } = await supabase.from('events').select('*').eq('id', id).single();
  if (error || !data) return res.status(404).json({ error: 'Event not found' });
  res.json({ event: data });
});

router.post('/events', requireAuth, async (req, res) => {
  const { title, type, date, time, location, spots, desc, image_url, is_published } = req.body || {};
  if (!title || !date || !location) return res.status(400).json({ error: 'Title, date and location required' });
  const { data, error } = await supabaseAdmin
    .from('events')
    .insert({
      title: title.trim(),
      type: (type || 'run').toLowerCase(),
      date,
      time: time || '08:00',
      location: location.trim(),
      spots: parseInt(spots, 10) || 0,
      desc: desc ? desc.trim() : '',
      image_url: image_url || '../Assets/IMG-20260406-WA0000.jpg',
      is_published: is_published !== undefined ? !!is_published : true,
    })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ success: true, event: data });
});

router.put('/events/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { title, type, date, time, location, spots, desc, image_url, is_published } = req.body || {};
  const updates = {};
  if (title) updates.title = title.trim();
  if (type) updates.type = type.toLowerCase();
  if (date) updates.date = date;
  if (time) updates.time = time;
  if (location) updates.location = location.trim();
  if (spots !== undefined) updates.spots = parseInt(spots, 10);
  if (desc !== undefined) updates.desc = desc.trim();
  if (image_url) updates.image_url = image_url;
  if (is_published !== undefined) updates.is_published = !!is_published;
  const { data, error } = await supabaseAdmin
    .from('events')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) return res.status(error.code === 'PGRST116' ? 404 : 500).json({ error: error.message });
  res.json({ success: true, event: data });
});

router.delete('/events/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { error } = await supabaseAdmin.from('events').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, message: 'Event deleted' });
});

// -------------------------------------------------------------------
// 6. ENQUIRIES (public submit + admin CRUD)
// -------------------------------------------------------------------
router.post('/enquiries', async (req, res) => {
  const { type, name, email, message, phone } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Name required' });
  if (!email?.includes('@')) return res.status(400).json({ error: 'Valid email required' });
  const validTypes = ['membership', 'driver', 'cause', 'general'];
  const enquiryType = validTypes.includes(type) ? type : 'general';
  const { data, error } = await supabaseAdmin
    .from('enquiries')
    .insert({
      type: enquiryType,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message ? message.trim() : '',
      phone: phone ? phone.trim() : null,
      status: 'new',
    })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ success: true, enquiry: data });
});

router.get('/enquiries', requireAuth, async (req, res) => {
  const { type, status, search, limit, offset } = req.query;
  let query = supabase.from('enquiries').select('*');
  if (type && type !== 'all') {
    const map = { memberships: 'membership', drivers: 'driver', causes: 'cause', generals: 'general' };
    query = query.eq('type', map[type] || type);
  }
  if (status && status !== 'all') query = query.eq('status', status);
  if (search) {
    const term = `%${search}%`;
    query = query.or(`name.ilike.${term},email.ilike.${term},message.ilike.${term}`);
  }
  query = query.order('created_at', { ascending: false });

  const parsedLimit = limit ? parseInt(limit, 10) : null;
  const parsedOffset = offset ? parseInt(offset, 10) : 0;
  if (offset !== undefined && !Number.isNaN(parsedOffset)) {
    const end = parsedLimit && !Number.isNaN(parsedLimit) ? parsedOffset + parsedLimit - 1 : parsedOffset + 99;
    query = query.range(parsedOffset, end);
  } else if (parsedLimit && !Number.isNaN(parsedLimit)) {
    query = query.limit(parsedLimit);
  }

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });

  // Aggregate type/status counts for UI filtering
  const { data: allRows } = await supabase.from('enquiries').select('type,status');
  const countMap = new Map();
  (allRows || []).forEach(row => {
    const key = `${row.type}:${row.status}`;
    const existing = countMap.get(key) || { type: row.type, status: row.status, count: 0 };
    existing.count += 1;
    countMap.set(key, existing);
  });

  res.json({ enquiries: data, counts: Array.from(countMap.values()) });
});

router.get('/enquiries/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { data, error } = await supabase.from('enquiries').select('*').eq('id', id).single();
  if (error || !data) return res.status(404).json({ error: 'Enquiry not found' });
  res.json({ enquiry: data });
});

router.patch('/enquiries/:id/status', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { status, admin_notes } = req.body || {};
  const valid = ['new', 'pending', 'approved', 'declined'];
  const newStatus = status && valid.includes(status) ? status : undefined;
  const updates = {};
  if (newStatus) updates.status = newStatus;
  if (admin_notes !== undefined) updates.admin_notes = admin_notes;
  const { data, error } = await supabaseAdmin
    .from('enquiries')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) return res.status(error.code === 'PGRST116' ? 404 : 500).json({ error: error.message });
  res.json({ success: true, enquiry: data });
});

router.delete('/enquiries/:id', requireAuth, async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: 'Invalid ID' });
  const { error } = await supabaseAdmin.from('enquiries').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, message: 'Enquiry deleted' });
});

// -------------------------------------------------------------------
// 7. DASHBOARD STATS (aggregations)
// -------------------------------------------------------------------
router.get('/stats', requireAuth, async (req, res) => {
  const count = async (tbl, conds = []) => {
    let q = supabase.from(tbl).select('*', { count: 'exact', head: true });
    for (const cond of conds) {
      q = q.filter(cond.column, cond.op, cond.value);
    }
    const { count: total, error } = await q;
    if (error) return 0;
    return Number(total || 0);
  };

  const totalEnquiries = await count('enquiries');
  const newEnquiries = await count('enquiries', [{ column: 'status', op: 'eq', value: 'new' }]);

  const membershipTotal = await count('enquiries', [{ column: 'type', op: 'eq', value: 'membership' }]);
  const membershipNew = await count('enquiries', [
    { column: 'type', op: 'eq', value: 'membership' },
    { column: 'status', op: 'eq', value: 'new' },
  ]);

  const driverTotal = await count('enquiries', [{ column: 'type', op: 'eq', value: 'driver' }]);
  const driverNew = await count('enquiries', [
    { column: 'type', op: 'eq', value: 'driver' },
    { column: 'status', op: 'eq', value: 'new' },
  ]);

  const causeTotal = await count('enquiries', [{ column: 'type', op: 'eq', value: 'cause' }]);
  const causeNew = await count('enquiries', [
    { column: 'type', op: 'eq', value: 'cause' },
    { column: 'status', op: 'eq', value: 'new' },
  ]);

  const eventsCount = await count('events', [{ column: 'is_published', op: 'eq', value: true }]);

  const { data: recent } = await supabase
    .from('enquiries')
    .select('id,type,name,email,message,status,created_at')
    .order('created_at', { ascending: false })
    .limit(8);

  res.json({
    totalEnquiries,
    newEnquiries,
    memberships: { total: membershipTotal, new: membershipNew },
    drivers: { total: driverTotal, new: driverNew },
    causes: { total: causeTotal, new: causeNew },
    eventsCount,
    recent: recent || [],
  });
});

module.exports = router;
