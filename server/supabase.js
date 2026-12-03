require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !anonKey) {
  throw new Error('Supabase credentials are missing. Set SUPABASE_URL and SUPABASE_ANON_KEY in .env');
}

// Public client for reads and JWT verification
const supabase = createClient(supabaseUrl, anonKey);
// Admin client for writes that require elevated privileges
const supabaseAdmin = serviceKey ? createClient(supabaseUrl, serviceKey) : supabase;

module.exports = { supabase, supabaseAdmin };
