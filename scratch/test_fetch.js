const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = "https://fxouazzhkgwwdnmmwagg.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4b3Vhenpoa2d3d2RubW13YWdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyMjU2MjAsImV4cCI6MjA5NDgwMTYyMH0.l8c1SMs1AFDCMuDEiNHFxY782TS4ZY-1pKPH2S6HEU8";

const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function run() {
  console.log("Fetching leaderboard...");
  const { data, error } = await client
    .from('characters')
    .select('name, class_name, level, xp')
    .order('level', { ascending: false })
    .order('xp', { ascending: false })
    .limit(10);
  if (error) {
    console.error("Error:", error);
  } else {
    console.log("Data:", data);
  }
}

run();
