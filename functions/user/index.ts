// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "std/server";
import { corsHeaders } from "../_shared/cors.ts";
import { createClient } from "@supabase/supabase-js";
import { get } from "./get.ts";
import { getMany } from "./getMany.ts";
import { remove } from "./remove.ts";
import { putLocation } from "./putLocation.ts";
import { putOnboarding } from "./putOnboarding.ts";
import { getAssociated } from "./getAssociated.ts";
import { post } from "./post.ts";
import { put } from "./put.ts";
import { json } from "../_shared/response.ts";
import { postMedia } from "./postMedia.ts";
import { removeMedia } from "./removeMedia.ts";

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
    } else {
      const id = (new URLPattern({ pathname: "*/user/:id" }).exec(url)?.pathname
        ?.groups?.id ||
        new URLPattern({ pathname: "*/user/:id/*" }).exec(url)?.pathname?.groups
          ?.id) as string | undefined;

      const params = new URL(url).searchParams;
      const payload =
        method === "POST" || method === "PUT" ? await req.json() : undefined;

      // call relevant method based on method and id
      switch (true) {
        case id && method === "PUT" && url.includes("/location"):
          return putLocation(
            supabaseClient,
            id!,
            payload.latitude,
            payload.longitude
          );

        case id && method === "PUT" && url.includes("/onboarding"):
          return putOnboarding(supabaseClient, id!, payload.onboarding);

        case method === "GET" && url.includes("/associated"):
          return getAssociated(supabaseClient, params.get("authId") || "");

        case id && method === "GET":
          return get(supabaseClient, id!);
        case method === "POST":
          return post(supabaseClient, payload, auth?.id || "");
        case id && method === "PUT":
          return put(supabaseClient, id!, payload);
        case id && method === "DELETE":
          return remove(supabaseClient, auth?.id || "", await req.json());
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
