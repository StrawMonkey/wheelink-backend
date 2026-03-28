import { SupabaseClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";

export async function getMany(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const skip = parseInt(params.get("skip") || "0");
  const count = Math.min(parseInt(params.get("count") || "100"), 100);
  const search = params.get("search");
  // const latitude = !params.get("latitude")
  //   ? undefined
  //   : parseFloat(params.get("latitude")!);
  // const longitude = !params.get("longitude")
  //   ? undefined
  //   : parseFloat(params.get("longitude")!);

  const userId = params.get("userId");
  //You cant query this anonymously
  if (!userId) return json("userId missing", { status: 400 });

  const { data: user } = await supabaseClient
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  //If you are not visible you can not see others
  if (user.locationVisibility !== "visible") return json([]);

  let query = supabaseClient
    .from("users")
    .select("*, medias:userMedias(*)")
    .eq("onboarding", "done")
    .or(`id.in.(select user2id from follows),locationVisibility.neq.private`);

  // .neq("locationVisibility", "private")

  if (search) query = query.ilike("name", `%${search}%`);

  const { data, error } = await query.range(skip, skip + count - 1);
  if (error) throw error;

  return json(
    data.map((x) => ({
      ...x,
      geography: undefined,
    }))
  );
}
