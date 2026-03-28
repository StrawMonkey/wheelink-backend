import { serve } from "std/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { get } from "./get.ts";
import { getReviews } from "./getReviews.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { json } from "../_shared/response.ts";
import { postReview } from "./postReview.ts";
import { putReview } from "./putReview.ts";
import { getReview } from "./getReview.ts";
import { post } from "./post.ts";
import { put } from "./put.ts";
import { getMany } from "./getMany.ts";
import { postMedia } from "./postMedia.tsx";
import { removeMedia } from "./removeMedia.tsx";

async function remove(supabaseClient: SupabaseClient, id: string) {
  // const { error } = await supabaseClient.from("places").delete().eq("id", id);
  // if (error) throw error;

  // return json();
  return json({ error: "not found" }, { status: 404 });
}

serve(async (req) => {
  const { url, method } = req;

  // This is needed if you're planning to invoke your function from a browser.
  if (method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    const {
      data: { user: auth },
    } = await supabaseClient.auth.getUser(
      req.headers.get("Authorization")?.replace("Bearer ", "")
    );

    if (url.includes("/media")) {
      const id = (new URLPattern({ pathname: "*/media/:id" }).exec(url)
        ?.pathname?.groups?.id ||
        new URLPattern({ pathname: "*/media/:id/*" }).exec(url)?.pathname
          ?.groups?.id) as string | undefined;

      // const params = new URL(url).searchParams;

      // call relevant method based on method and id
      switch (true) {
        case method === "POST":
          return postMedia(supabaseClient, req);
        case id && method === "DELETE":
          return removeMedia(supabaseClient, id!);
        default:
          return json({ error: "not found" }, { status: 404 });
      }
    } else if (url.includes("/review")) {
      const id = (new URLPattern({ pathname: "*/review/:id" }).exec(url)
        ?.pathname?.groups?.id ||
        new URLPattern({ pathname: "*/review/:id/*" }).exec(url)?.pathname
          ?.groups?.id) as string | undefined;

      const params = new URL(url).searchParams;
      const payload =
        method === "POST" || method === "PUT" ? await req.json() : undefined;

      // call relevant method based on method and id
      switch (true) {
        case id && method === "GET":
          return getReview(supabaseClient, id!);
        case method === "POST":
          return postReview(supabaseClient, payload);
        case id && method === "PUT":
          return putReview(supabaseClient, id!, payload);
        case method === "GET":
          return getReviews(supabaseClient, params);
        default:
          return json({ error: "not found" }, { status: 404 });
      }
    } else {
      const id = new URLPattern({ pathname: "*/place/:id" }).exec(url)?.pathname
        ?.groups?.id as string | undefined;

      const params = new URL(url).searchParams;
      const payload =
        method === "POST" || method === "PUT" ? await req.json() : undefined;

      // call relevant method based on method and id
      switch (true) {
        case id && method === "GET":
          return get(supabaseClient, id!);
        case method === "POST":
          return post(supabaseClient, payload);
        case id && method === "PUT":
          return put(supabaseClient, id!, payload);
        case id && method === "DELETE":
          return remove(supabaseClient, id!);
        case method === "GET":
          return getMany(supabaseClient, params);
        default:
          return json({ error: "not found" }, { status: 404 });
      }
    }
  } catch (error) {
    console.error(error);

    return json({ error: error.message }, { status: 400 });
  }
});
