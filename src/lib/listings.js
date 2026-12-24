import { supabase } from "./supabase";

export function normalize(row) {
  return {
    id: row.id,
    ref: String(row.id).padStart(4, "0"),
    car: `${row.brand} ${row.model}`,
    brand: row.brand,
    title: row.title,
    price: Number(row.price),
    state: row.state,
    city: row.city,
    years: row.years,
    description: row.description,
    photos: row.photos || [],
    sellerId: row.seller_id,
    seller: row.profiles?.username || "Vendeur",
    created: row.created_at,
  };
}

export async function getListings({ limit } = {}) {
  let query = supabase
    .from("listings")
    .select("*, profiles(username)")
    .order("created_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) return { listings: [], error: error.message };
  return { listings: data.map(normalize), error: "" };
}

export async function getListing(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return null;

  const { data } = await supabase
    .from("listings")
    .select("*, profiles(username)")
    .eq("id", n)
    .maybeSingle();

  return data ? normalize(data) : null;
}