import api from "./api";

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  cuisineType: string;
  priceRange: string;
  averageRating: number;
  reviewCount: number;
  distance?: number;
  latitude: number;
  longitude: number;
  website?: string;
  contactNumber?: string;
  operatingHours?: string;
  photos?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RestaurantListResponse {
  restaurants: Restaurant[];
}

export interface CreateRestaurantRequest {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  cuisineType?: string;
  priceRange?: string;
  website?: string;
  contactNumber?: string;
  operatingHours?: string;
  photos?: string;
}

// ── helpers ───────────────────────────────────────────────────────────────────
// Backend returns either a flat array OR { restaurants: [] } depending on
// the endpoint. This normalises both shapes into { restaurants: [] }.
function toList(data: unknown): RestaurantListResponse {
  if (Array.isArray(data)) return { restaurants: data as Restaurant[] };
  if (data && typeof data === "object" && "restaurants" in data)
    return data as RestaurantListResponse;
  // Nested wrapper fallback: { data: { restaurants: [] } }
  const nested = (data as Record<string, unknown>)?.data;
  if (nested && typeof nested === "object" && "restaurants" in nested)
    return nested as RestaurantListResponse;
  return { restaurants: [] };
}

function toRestaurant(data: unknown): Restaurant {
  let mapped = data as Restaurant;
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    if (d.restaurant) mapped = d.restaurant as Restaurant;
    else if (d.data && typeof d.data === "object") {
      const inner = d.data as Record<string, unknown>;
      if (inner.restaurant) mapped = inner.restaurant as Restaurant;
    }
  }
  
  if (mapped?.priceRange) {
    mapped.priceRange = mapped.priceRange.replace(/P/g, "₱");
  }
  return mapped;
}

// ── service ───────────────────────────────────────────────────────────────────
export const restaurantService = {
  getAll: async (page = 1, limit = 20): Promise<RestaurantListResponse> => {
    const res = await api.get("/restaurants", { params: { page, limit } });
    return toList(res.data);
  },

  getById: async (id: string): Promise<Restaurant> => {
    const res = await api.get(`/restaurants/${id}`);
    return toRestaurant(res.data);
  },

  search: async (query: string, page = 1, limit = 20): Promise<RestaurantListResponse> => {
    const res = await api.get("/restaurants/search", { params: { q: query, page, limit } });
    return toList(res.data);
  },

  getNearby: async (
    lat: number,
    lng: number,
    radius = 5,
    priceRange?: string,
    page = 1,
    limit = 20
  ): Promise<RestaurantListResponse> => {
    // Map ₱ to P so backend repository finds it, since we seeded with P.
    const mappedPrice = priceRange?.replace(/₱/g, "P");
    const res = await api.get("/restaurants/nearby", {
      params: { latitude: lat, longitude: lng, radiusKm: radius, priceRange: mappedPrice, page, limit },
    });
    return toList(res.data);
  },

  create: async (data: CreateRestaurantRequest): Promise<Restaurant> => {
    const res = await api.post("/restaurants", data);
    return toRestaurant(res.data);
  },

  update: async (id: string, data: Partial<CreateRestaurantRequest>): Promise<Restaurant> => {
    const res = await api.put(`/restaurants/${id}`, data);
    return toRestaurant(res.data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/restaurants/${id}`);
  },
};