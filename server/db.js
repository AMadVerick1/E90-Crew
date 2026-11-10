// -------------------------------------------------------------------
// db.js – DEPRECATED (Supabase BaaS)
// -------------------------------------------------------------------
// This project has been migrated from a local SQLite database to Supabase.
// All data access now goes through the Supabase client defined in
// `server/supabase.js`.  Keeping this file (exporting an empty object) avoids
// runtime crashes in any legacy code that still does `require('./db')`.
// New code should import `{ supabase, supabaseAdmin }` from that module
// instead of using the old `db` object.

module.exports = {};
