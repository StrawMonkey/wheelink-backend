import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { setFollowersCount, setFollowsCount } from "./_shared.ts";

export async function remove(supabaseClient: SupabaseClient, id: string) {
  const { data, error } = await supabaseClient
    .from("follows")
    .delete()
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;

  await setFollowsCount(supabaseClient, data.userId);
  await setFollowersCount(supabaseClient, data.userId);
  await setFollowsCount(supabaseClient, data.user2Id);
  await setFollowersCount(supabaseClient, data.user2Id);

  return json({});
}
