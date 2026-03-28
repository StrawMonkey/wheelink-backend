import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function remove(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("chats")
    .delete()
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;

  await setChatsCount(supabaseClient, data.userId);
  await setChatersCount(supabaseClient, data.userId);
  await setChatsCount(supabaseClient, data.user2Id);
  await setChatersCount(supabaseClient, data.user2Id);

  return json({});
}
