import { SupabaseClient } from "@supabase/supabase-js";

export async function setFollowsCount(
  supabaseClient: SupabaseClient,
  userId: string
) {
  const { count: followsCount } = await supabaseClient
    .from("follows")
    .select("*", { count: "exact", head: true })
    .eq("userId", userId);

  const { data, error } = await supabaseClient
    .from("users")
    .update({ followsCount })
    .eq("id", userId);
}

export async function setFollowersCount(
  supabaseClient: SupabaseClient,
  userId: string
) {
  const { count: followersCount } = await supabaseClient
    .from("follows")
    .select("*", { count: "exact", head: true })
    .eq("user2Id", userId);

  const { data, error } = await supabaseClient
    .from("users")
    .update({ followersCount })
    .eq("id", userId);
}
