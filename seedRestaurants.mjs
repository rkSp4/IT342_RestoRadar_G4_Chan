/**
 * RestoRadar — Manual Restaurant Seeder (No API Key Required)
 * Run: node seedRestaurants.mjs
 */

import fetch from "node-fetch";

const BACKEND_URL    = "http://localhost:8080/api/v1";
const ADMIN_EMAIL    = "admin@restoradar.com";
const ADMIN_PASSWORD = "Admin@1234";

const RESTAURANTS = [
  { name: "Anzani Restaurant", address: "Governor M. Cuenco Ave, Banilad, Cebu City", latitude: 10.3365, longitude: 123.9108, cuisineType: "Italian", priceRange: "PPPP", website: "https://anzani.com.ph", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "The Marine Club", address: "Salinas Dr, Lahug, Cebu City", latitude: 10.3310, longitude: 123.9044, cuisineType: "American", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 11:00 PM" },
  { name: "Lantaw Native Restaurant", address: "Outdoor & Floating Restaurant, Cebu City", latitude: 10.2892, longitude: 123.8760, cuisineType: "Filipino", priceRange: "PP", operatingHours: "Mon-Sun 10:00 AM - 10:00 PM" },
  { name: "Abaca Baking Company", address: "Pope John Paul II Ave, Mabolo, Cebu City", latitude: 10.3196, longitude: 123.9155, cuisineType: "Cafe", priceRange: "PP", website: "https://abacabaking.com", operatingHours: "Mon-Sun 7:00 AM - 9:00 PM" },
  { name: "Original AA BBQ", address: "Sanciangko St, Cebu City", latitude: 10.2934, longitude: 123.8993, cuisineType: "Filipino", priceRange: "P", operatingHours: "Mon-Sun 5:00 PM - 12:00 AM" },
  { name: "Ihaw-Ihaw sa Fuente", address: "Fuente Osmeña, Cebu City", latitude: 10.3097, longitude: 123.8936, cuisineType: "Filipino", priceRange: "P", operatingHours: "Mon-Sun 5:00 PM - 1:00 AM" },
  { name: "Handuraw Pizza", address: "Gorordo Ave, Lahug, Cebu City", latitude: 10.3230, longitude: 123.9010, cuisineType: "Italian", priceRange: "PP", operatingHours: "Mon-Sun 11:00 AM - 11:00 PM" },
  { name: "Tops Lookout Restaurant", address: "Busay, Cebu City", latitude: 10.3601, longitude: 123.8807, cuisineType: "Filipino", priceRange: "PP", operatingHours: "Mon-Sun 10:00 AM - 10:00 PM" },
  { name: "Golden Cowrie Native Restaurant", address: "Salinas Drive, Lahug, Cebu City", latitude: 10.3305, longitude: 123.9040, cuisineType: "Filipino", priceRange: "PP", operatingHours: "Mon-Sun 10:00 AM - 10:00 PM" },
  { name: "Café Georg", address: "Sikatuna St, Cebu City", latitude: 10.2976, longitude: 123.8972, cuisineType: "Cafe", priceRange: "PP", operatingHours: "Mon-Sat 8:00 AM - 8:00 PM" },
  { name: "Tsoko.Nut Batirol", address: "Archbishop Reyes Ave, Cebu City", latitude: 10.3178, longitude: 123.9062, cuisineType: "Cafe", priceRange: "PP", operatingHours: "Mon-Sun 8:00 AM - 9:00 PM" },
  { name: "Samba Brazilian BBQ", address: "Oakridge Business Park, Mandaue City, Cebu", latitude: 10.3369, longitude: 123.9302, cuisineType: "American", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "Zubuchon", address: "Nivel Hills, Lahug, Cebu City", latitude: 10.3413, longitude: 123.9017, cuisineType: "Filipino", priceRange: "PP", website: "https://zubuchon.com", operatingHours: "Mon-Sun 10:00 AM - 9:00 PM" },
  { name: "Maya Mexican Restaurant", address: "Crossroads Mall, Gov. M. Cuenco Ave, Cebu City", latitude: 10.3361, longitude: 123.9092, cuisineType: "Mexican", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "Harbor City Dimsum Restaurant", address: "Colon St, Cebu City", latitude: 10.2944, longitude: 123.8985, cuisineType: "Asian", priceRange: "P", operatingHours: "Mon-Sun 6:00 AM - 9:00 PM" },
  { name: "Taichi Japanese Restaurant", address: "Escario St, Cebu City", latitude: 10.3160, longitude: 123.8980, cuisineType: "Japanese", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "STK ta Bay! sa Sugbo Mercado", address: "Salinas Drive, Lahug, Cebu City", latitude: 10.3300, longitude: 123.9050, cuisineType: "Filipino", priceRange: "P", operatingHours: "Mon-Sun 4:00 PM - 11:00 PM" },
  { name: "Circa 1900", address: "Juana Osmeña St, Cebu City", latitude: 10.2965, longitude: 123.8960, cuisineType: "Filipino", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "Chika-an sa Cebu", address: "F. Ramos St, Cebu City", latitude: 10.3050, longitude: 123.8930, cuisineType: "Filipino", priceRange: "PP", operatingHours: "Mon-Sun 10:00 AM - 9:00 PM" },
  { name: "The Pig & Palm", address: "Crossroads, Banilad, Cebu City", latitude: 10.3358, longitude: 123.9095, cuisineType: "American", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "Malagos Garden Resort Restaurant", address: "Poblacion, Baguio District, Davao City", latitude: 10.3280, longitude: 123.9020, cuisineType: "Filipino", priceRange: "PPP", operatingHours: "Mon-Sun 7:00 AM - 9:00 PM" },
  { name: "Kafe sa Punta", address: "Punta Engaño, Lapu-Lapu City", latitude: 10.2780, longitude: 124.0050, cuisineType: "Cafe", priceRange: "PP", operatingHours: "Mon-Sun 8:00 AM - 8:00 PM" },
  { name: "Sugbo Mercado Night Market", address: "IT Park, Lahug, Cebu City", latitude: 10.3295, longitude: 123.9060, cuisineType: "Filipino", priceRange: "P", operatingHours: "Thu-Sun 4:00 PM - 11:00 PM" },
  { name: "Casa Gorordo Museum Café", address: "Lopez Jaena St, Cebu City", latitude: 10.2990, longitude: 123.9010, cuisineType: "Cafe", priceRange: "PP", operatingHours: "Tue-Sun 9:00 AM - 6:00 PM" },
  { name: "Yakimix SM Seaside", address: "SM Seaside City Cebu, South Road Properties", latitude: 10.2710, longitude: 123.8780, cuisineType: "Japanese", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "Vikings Luxury Buffet", address: "SM City Cebu, North Reclamation Area", latitude: 10.3180, longitude: 123.9050, cuisineType: "American", priceRange: "PPP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
  { name: "Dad's Restaurant", address: "Osmena Blvd, Cebu City", latitude: 10.3020, longitude: 123.8950, cuisineType: "Filipino", priceRange: "PP", operatingHours: "Mon-Sun 7:00 AM - 9:00 PM" },
  { name: "Josephine's Restaurant", address: "Escario St, Cebu City", latitude: 10.3155, longitude: 123.8985, cuisineType: "Filipino", priceRange: "PP", operatingHours: "Mon-Sun 9:00 AM - 9:00 PM" },
  { name: "Sunflower Seafood Restaurant", address: "Nivel Hills, Lahug, Cebu City", latitude: 10.3420, longitude: 123.9020, cuisineType: "Seafood", priceRange: "PP", operatingHours: "Mon-Sun 10:00 AM - 10:00 PM" },
  { name: "Korean Garden Restaurant", address: "Mango Ave, Cebu City", latitude: 10.3075, longitude: 123.8945, cuisineType: "Asian", priceRange: "PP", operatingHours: "Mon-Sun 11:00 AM - 10:00 PM" },
];

async function login() {
  console.log("Logging in as admin...");
  const res = await fetch(`${BACKEND_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  if (!res.ok) throw new Error(`Login failed (${res.status}): ${await res.text()}`);
  const data = await res.json();
  if (!data.accessToken) throw new Error("No accessToken in response");
  console.log("Logged in.\n");
  return data.accessToken;
}

async function seed(token) {
  let seeded = 0, skipped = 0;
  for (const r of RESTAURANTS) {
    const res = await fetch(`${BACKEND_URL}/restaurants`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify(r),
    });
    if (res.ok) { console.log(`  ✅ ${r.name}`); seeded++; }
    else { const t = await res.text(); console.log(`  ❌ ${r.name} — ${res.status} ${t}`); skipped++; }
  }
  return { seeded, skipped };
}

(async () => {
  try {
    const token = await login();
    console.log(`Seeding ${RESTAURANTS.length} Cebu City restaurants...\n`);
    const { seeded, skipped } = await seed(token);
    console.log("\n-------------------------------------");
    console.log(`  Done!  ✅ Seeded: ${seeded}   ❌ Skipped: ${skipped}`);
    console.log("-------------------------------------");
  } catch (err) {
    console.error("\nSeeder failed:", err.message);
    process.exit(1);
  }
})();
