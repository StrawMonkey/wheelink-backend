import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function get(supabaseClient: SupabaseClient, id: string) {
  const query = supabaseClient
    .from("chats")
    .select(
      "*, participants:chatParticipants!inner (*, user:users(*, medias:userMedias(*)))"
    )
    .eq("id", id)
    .maybeSingle();

  const { data, error } = await query;

  if (error) throw error;

  return json(data);
}
