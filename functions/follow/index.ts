// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "std/server";
import { createClient } from "@supabase/supabase-js";
import { json } from "../_shared/response.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { get } from "./get.ts";
import { post } from "./post.ts";
import { remove } from "./remove.ts";
import { getMany } from "./getMany.ts";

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
    const id = (new URLPattern({ pathname: "*/follow/:id" }).exec(url)?.pathname
      ?.groups?.id ||
      new URLPattern({ pathname: "*/follow/:id/*" }).exec(url)?.pathname?.groups
        ?.id) as string | undefined;

    const params = new URL(url).searchParams;
    const payload =
      method === "POST" || method === "PUT" ? await req.json() : undefined;

    // call relevant method based on method and id
    switch (true) {
      case id && method === "GET":
        return get(supabaseClient, id!);
      case method === "POST":
        return post(supabaseClient, payload);
      // case id && method === "PUT":
      //   return put(supabaseClient, id, payload);
      case id && method === "DELETE":
        return remove(supabaseClient, id!);
      case method === "GET":
        return getMany(supabaseClient, params);
      default:
        return json({ error: "not found" }, { status: 404 });
    }
  } catch (error) {
    console.error(error);

    return json({ error: error.message }, { status: 400 });
  }
});
