import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getMany(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const userId = params.get("userId");
  const user2Id = params.get("user2Id");

  let query = supabaseClient
    .from("follows")
    .select("*, user:userId(*), user2:user2Id(*)");

  if (userId) query = query.eq("userId", userId);
  if (user2Id) query = query.eq("user2Id", user2Id);

  const { data, error } = await query;

  if (error) throw error;

  return json(data);
}
