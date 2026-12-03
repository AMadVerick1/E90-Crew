// tests/supabaseMock.js
// -------------------------------------------------------------------
// In-memory mock of @supabase/supabase-js for offline unit & route tests.
// Calling `install()` injects this mock into Node's `require.cache` for
// `../server/supabase` so server modules resolve it automatically.

function createSeedData() {
  const now = new Date().toISOString();
  return {
    site_content: [
      { key: 'hero_title', value: 'E90 SOCIAL CLUB', updated_at: now },
      { key: 'hero_subtitle', value: 'Built for the E90 generation. Driven together.', updated_at: now },
      { key: 'crew_title', value: 'The Crew', updated_at: now },
      { key: 'crew_text', value: 'A tight-knit collective of BMW E90 enthusiasts.', updated_at: now },
      { key: 'drive_title', value: 'The Drive', updated_at: now },
      { key: 'drive_text', value: 'Early morning touge runs, breakfast meets, and track days.', updated_at: now },
      { key: 'cta_title', value: 'Join the Convoy', updated_at: now },
      { key: 'cta_text', value: 'Apply for membership or drop us a message.', updated_at: now },
      { key: 'contact_email', value: 'crew@e90social.co.za', updated_at: now },
      { key: 'contact_address', value: 'Johannesburg, South Africa', updated_at: now },
    ],
    vibes: [
      { id: 1, title: 'Breakfast Runs', description: 'Early Sunday convoys through scenic passes.', icon: 'sun', order_index: 1 },
      { id: 2, title: 'Track Days', description: 'Open pit-lane sessions and lap-time banter.', icon: 'flag', order_index: 2 },
      { id: 3, title: 'Wrench Nights', description: 'Garage hangs, diagnostics, and DIY maintenance.', icon: 'wrench', order_index: 3 },
      { id: 4, title: 'Charities', description: 'Community drives that give back.', icon: 'heart', order_index: 4 },
    ],
    perks: [
      { id: 1, text: 'Priority invites to monthly breakfast convoys', order_index: 1 },
      { id: 2, text: 'Partner workshop & detailing discounts', order_index: 2 },
      { id: 3, text: 'Track day paddock access and coaching', order_index: 3 },
      { id: 4, text: 'Members-only club merchandise drops', order_index: 4 },
    ],
    events: [
      {
        id: 1,
        title: 'Harties Sunrise Run',
        type: 'run',
        date: '2026-11-28',
        time: '06:00',
        location: 'Hartbeespoort Dam',
        spots: 40,
        desc: 'Early morning E90 convoy and coffee stop.',
        image_url: '../Assets/IMG-20260406-WA0000.jpg',
        is_published: true,
      },
      {
        id: 2,
        title: 'Zwartkops Track Morning',
        type: 'track',
        date: '2026-12-06',
        time: '07:30',
        location: 'Zwartkops Raceway',
        spots: 30,
        desc: 'Half-day circuit session for E90 chassis.',
        image_url: '../Assets/IMG-20260406-WA0001.jpg',
        is_published: true,
      },
      {
        id: 3,
        title: 'Midrand Park & Chill',
        type: 'meet',
        date: '2026-12-14',
        time: '16:00',
        location: 'Midrand',
        spots: 60,
        desc: 'Sunset static meet and photoshoot.',
        image_url: '../Assets/E90 BMW M3.jpg',
        is_published: true,
      },
      {
        id: 4,
        title: 'Draft Secret Run',
        type: 'run',
        date: '2027-01-10',
        time: '05:30',
        location: 'Magaliesburg',
        spots: 15,
        desc: 'Unpublished draft event.',
        image_url: '../Assets/IMG-20260406-WA0000.jpg',
        is_published: false,
      },
    ],
    enquiries: [
      { id: 1, type: 'membership', name: 'Alex Mercer', email: 'alex@e90.za', message: '2011 335i N55', phone: null, status: 'new', admin_notes: null, created_at: '2026-11-01T08:00:00.000Z' },
      { id: 2, type: 'membership', name: 'Buhle Ndlovu', email: 'buhle@e90.za', message: '2008 320d M-Sport', phone: null, status: 'approved', admin_notes: 'Verified', created_at: '2026-11-02T08:00:00.000Z' },
      { id: 3, type: 'membership', name: 'Carl Venter', email: 'carl@e90.za', message: '2009 M3 E90', phone: null, status: 'pending', admin_notes: null, created_at: '2026-11-03T08:00:00.000Z' },
      { id: 4, type: 'driver', name: 'Dumisani Khoza', email: 'dumi@e90.za', message: 'Marshalling lead car', phone: null, status: 'new', admin_notes: null, created_at: '2026-11-04T08:00:00.000Z' },
      { id: 5, type: 'driver', name: 'Elena Petrova', email: 'elena@e90.za', message: 'Track pace driver', phone: null, status: 'approved', admin_notes: null, created_at: '2026-11-05T08:00:00.000Z' },
      { id: 6, type: 'cause', name: 'Farah Abrahams', email: 'farah@e90.za', message: 'Toy run sponsorship', phone: null, status: 'new', admin_notes: null, created_at: '2026-11-06T08:00:00.000Z' },
      { id: 7, type: 'cause', name: 'Gavin Smit', email: 'gavin@e90.za', message: 'Animal shelter convoy', phone: null, status: 'pending', admin_notes: null, created_at: '2026-11-07T08:00:00.000Z' },
      { id: 8, type: 'general', name: 'Hanna Botha', email: 'hanna@e90.za', message: 'Merchandise sizing', phone: null, status: 'new', admin_notes: null, created_at: '2026-11-08T08:00:00.000Z' },
      { id: 9, type: 'general', name: 'Imran Patel', email: 'imran@e90.za', message: 'Photographer pass', phone: null, status: 'declined', admin_notes: null, created_at: '2026-11-09T08:00:00.000Z' },
      { id: 10, type: 'membership', name: 'Jaco Fourie', email: 'jaco@e90.za', message: '2010 330i LCI', phone: null, status: 'new', admin_notes: null, created_at: '2026-11-10T08:00:00.000Z' },
    ],
  };
}

const DEFAULT_USERS = [
  {
    id: 'user-admin-1',
    email: 'admin@e90crew.local',
    password: 'admin123',
    role: 'authenticated',
    user_metadata: { role: 'admin', username: 'admin' },
  },
  {
    id: 'user-member-1',
    email: 'member@e90crew.local',
    password: 'member123',
    role: 'authenticated',
    user_metadata: { role: 'member', username: 'member' },
  },
];

let tables = createSeedData();
let tokenCounter = 1;
const activeTokens = new Map();

function resetMockData() {
  tables = createSeedData();
  activeTokens.clear();
  tokenCounter = 1;
}

function getNextId(rows) {
  return rows.reduce((max, r) => (typeof r.id === 'number' && r.id > max ? r.id : max), 0) + 1;
}

function matchCondition(row, col, op, val) {
  const field = row[col];
  if (op === 'eq') return field === val;
  if (op === 'neq') return field !== val;
  if (op === 'ilike') {
    const pattern = String(val).replace(/^%|%$/g, '').toLowerCase();
    return String(field ?? '').toLowerCase().includes(pattern);
  }
  return field === val;
}

function createQueryBuilder(tableName) {
  const state = {
    mode: 'select',
    payload: null,
    onConflict: null,
    columns: '*',
    countMode: null,
    head: false,
    returnRows: false,
    singleRow: false,
    filters: [],
    orExpr: null,
    orders: [],
    limitVal: null,
    rangeVal: null,
  };

  const builder = {
    select(columns = '*', opts = {}) {
      if (state.mode === 'insert' || state.mode === 'update' || state.mode === 'upsert') {
        state.returnRows = true;
      } else {
        state.mode = 'select';
      }
      state.columns = columns;
      if (opts.count) state.countMode = opts.count;
      if (opts.head) state.head = true;
      return builder;
    },
    insert(payload) {
      state.mode = 'insert';
      state.payload = payload;
      return builder;
    },
    update(payload) {
      state.mode = 'update';
      state.payload = payload;
      return builder;
    },
    upsert(payload, opts = {}) {
      state.mode = 'upsert';
      state.payload = payload;
      state.onConflict = opts.onConflict || 'id';
      return builder;
    },
    delete() {
      state.mode = 'delete';
      return builder;
    },
    eq(col, val) {
      state.filters.push({ col, op: 'eq', val });
      return builder;
    },
    filter(col, op, val) {
      state.filters.push({ col, op, val });
      return builder;
    },
    or(expr) {
      state.orExpr = expr;
      return builder;
    },
    order(col, { ascending = true } = {}) {
      state.orders.push({ col, ascending });
      return builder;
    },
    limit(n) {
      state.limitVal = n;
      return builder;
    },
    range(from, to) {
      state.rangeVal = [from, to];
      return builder;
    },
    single() {
      state.singleRow = true;
      return builder;
    },
    then(resolve, reject) {
      return execute().then(resolve, reject);
    },
  };

  function applyFilters(rows) {
    return rows.filter(row => {
      for (const f of state.filters) {
        if (!matchCondition(row, f.col, f.op, f.val)) return false;
      }
      if (state.orExpr) {
        const clauses = state.orExpr.split(',');
        const matched = clauses.some(clause => {
          const firstDot = clause.indexOf('.');
          const secondDot = clause.indexOf('.', firstDot + 1);
          if (firstDot === -1 || secondDot === -1) return false;
          const col = clause.slice(0, firstDot);
          const op = clause.slice(firstDot + 1, secondDot);
          const val = clause.slice(secondDot + 1);
          return matchCondition(row, col, op, val);
        });
        if (!matched) return false;
      }
      return true;
    });
  }

  function applyModifiers(rows) {
    let result = rows.slice();
    if (state.orders.length > 0) {
      result.sort((a, b) => {
        for (const { col, ascending } of state.orders) {
          const av = a[col];
          const bv = b[col];
          if (av === bv) continue;
          if (av === undefined || av === null) return ascending ? 1 : -1;
          if (bv === undefined || bv === null) return ascending ? -1 : 1;
          if (av < bv) return ascending ? -1 : 1;
          if (av > bv) return ascending ? 1 : -1;
        }
        return 0;
      });
    }
    if (state.rangeVal) {
      result = result.slice(state.rangeVal[0], state.rangeVal[1] + 1);
    } else if (state.limitVal !== null) {
      result = result.slice(0, state.limitVal);
    }
    return result;
  }

  function projectColumns(row) {
    if (!state.columns || state.columns === '*') return { ...row };
    const cols = state.columns.split(',').map(c => c.trim()).filter(Boolean);
    const out = {};
    for (const c of cols) {
      if (c in row) out[c] = row[c];
    }
    return out;
  }

  async function execute() {
    const tbl = tables[tableName];
    if (!tbl) {
      return { data: null, error: { message: `Table '${tableName}' does not exist` } };
    }

    if (state.mode === 'select') {
      const filtered = applyFilters(tbl);
      const count = state.countMode === 'exact' ? filtered.length : null;
      if (state.head) {
        return { data: null, count, error: null };
      }
      const ordered = applyModifiers(filtered).map(projectColumns);
      if (state.singleRow) {
        if (ordered.length === 0) {
          return { data: null, count, error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' } };
        }
        return { data: ordered[0], count, error: null };
      }
      return { data: ordered, count, error: null };
    }

    if (state.mode === 'insert') {
      const items = Array.isArray(state.payload) ? state.payload : [state.payload];
      const inserted = items.map(item => {
        const record = { ...item };
        if (record.id === undefined && tableName !== 'site_content') {
          record.id = getNextId(tbl);
        }
        if (tableName === 'enquiries' && !record.created_at) {
          record.created_at = new Date().toISOString();
        }
        tbl.push(record);
        return { ...record };
      });
      if (!state.returnRows) {
        return { data: null, error: null };
      }
      const projected = inserted.map(projectColumns);
      return {
        data: state.singleRow ? projected[0] : projected,
        error: null,
      };
    }

    if (state.mode === 'update') {
      const matched = applyFilters(tbl);
      matched.forEach(row => Object.assign(row, state.payload));
      if (!state.returnRows) {
        return { data: null, error: null };
      }
      if (state.singleRow) {
        if (matched.length === 0) {
          return { data: null, error: { code: 'PGRST116', message: 'Row not found' } };
        }
        return { data: projectColumns(matched[0]), error: null };
      }
      return { data: matched.map(projectColumns), error: null };
    }

    if (state.mode === 'upsert') {
      const conflictCol = state.onConflict || 'id';
      const items = Array.isArray(state.payload) ? state.payload : [state.payload];
      const results = items.map(item => {
        const existing = tbl.find(r => r[conflictCol] === item[conflictCol]);
        if (existing) {
          Object.assign(existing, item);
          return { ...existing };
        }
        const record = { ...item };
        if (record.id === undefined && tableName !== 'site_content') {
          record.id = getNextId(tbl);
        }
        tbl.push(record);
        return { ...record };
      });
      if (!state.returnRows) {
        return { data: null, error: null };
      }
      const projected = results.map(projectColumns);
      return { data: state.singleRow ? projected[0] : projected, error: null };
    }

    if (state.mode === 'delete') {
      const toKeep = [];
      const deleted = [];
      for (const row of tbl) {
        if (applyFilters([row]).length > 0) {
          deleted.push(row);
        } else {
          toKeep.push(row);
        }
      }
      tables[tableName] = toKeep;
      return { data: state.returnRows ? deleted : null, error: null };
    }

    return { data: null, error: { message: `Unsupported mode: ${state.mode}` } };
  }

  return builder;
}

const authMock = {
  async signInWithPassword({ email, password }) {
    const user = DEFAULT_USERS.find(u => u.email === email && u.password === password);
    if (!user) {
      return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } };
    }
    const token = `mock-jwt-${user.id}-${tokenCounter++}`;
    const safeUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      user_metadata: { ...user.user_metadata },
    };
    activeTokens.set(token, safeUser);
    return {
      data: {
        user: safeUser,
        session: { access_token: token },
      },
      error: null,
    };
  },
  async getUser(token) {
    const user = activeTokens.get(token);
    if (!user) {
      return { data: { user: null }, error: { message: 'Invalid or expired token' } };
    }
    return { data: { user }, error: null };
  },
};

const supabase = {
  from: createQueryBuilder,
  auth: authMock,
};

const supabaseAdmin = {
  from: createQueryBuilder,
  auth: authMock,
};

function install() {
  const supabasePath = require.resolve('../server/supabase');
  require.cache[supabasePath] = {
    id: supabasePath,
    filename: supabasePath,
    loaded: true,
    exports: { supabase, supabaseAdmin },
  };
  return { supabase, supabaseAdmin, resetMockData };
}

module.exports = {
  supabase,
  supabaseAdmin,
  resetMockData,
  install,
};
