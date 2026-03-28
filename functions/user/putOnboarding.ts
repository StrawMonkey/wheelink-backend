import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { OnboardingStatus } from "../_shared/types.ts";

export async function putOnboarding(
  supabaseClient: SupabaseClient,
  id: string,
  onboarding: OnboardingStatus
) {
  const { data, error } = await supabaseClient
    .from("users")
    .update({ onboarding })
    .eq("id", id)
    .select();
  if (error) throw error;

  return json(data[0]);
}
