const SUPABASE_URL = "https://fxouazzhkgwwdnmmwagg.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4b3Vhenpoa2d3d2RubW13YWdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyMjU2MjAsImV4cCI6MjA5NDgwMTYyMH0.l8c1SMs1AFDCMuDEiNHFxY782TS4ZY-1pKPH2S6HEU8";

async function run() {
  console.log("Fetching leaderboard via REST API...");
  const url = `${SUPABASE_URL}/rest/v1/characters?select=name,class_name,level,xp&order=level.desc,xp.desc&limit=10`;
  try {
    const res = await fetch(url, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });
    console.log("Status:", res.status);
    console.log("Headers:", Object.fromEntries(res.headers.entries()));
    const data = await res.json();
    console.log("Data:", data);
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}

run();
