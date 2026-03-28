// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "std/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "content-type, authorization, x-client-info, apikey",
};

type UserPostModel = {
  name: string;
};
type UserPutModel = {
  name: string;
  travelers;
};

const tableName = "users";

async function getMany(search: any) {
  var r = await fetch(
    "https://api.teleport.org/api/cities/?" + search.toString()
  );

  if (!r.ok) throw r;

  const json = await r.json();

  var data = json["_embedded"]["city:search-results"].map((x) => ({
    city: x.matching_full_name?.split(",")[0],
    country:
      x.matching_full_name?.split(",").length > 2
        ? x.matching_full_name?.split(",")[2]
        : undefined,
    name: x.matching_full_name,
  }));

  return new Response(JSON.stringify({ data }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status: 200,
  });
}

serve(async (req) => {
  const { url, method } = req;

  // This is needed if you're planning to invoke your function from a browser.
  if (method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    return getMany(req.search);
  } catch (error) {
    console.error(error);

    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
