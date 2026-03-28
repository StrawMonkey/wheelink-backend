import { json, browserFetch } from "../_shared/response.ts";
import { SupabaseClient } from "@supabase/supabase-js";
import jsdom from "https://jspm.dev/npm:jsdom-deno@19.0.2";
import { rewriteText, randomDate, generate } from "../_shared/ai.ts";

const REVIEW_MAX = 2;

export async function getReviews(
  supabaseClient: SupabaseClient,
  params: URLSearchParams
) {
  const skip = parseInt(params.get("skip") || "0");
  const count = Math.min(parseInt(params.get("count") || "10"), 100);
  const placeId = params.get("placeId");
  const status = params.get("status");

  if (!placeId) return json("placeId missing", { status: 400 });

  let query = supabaseClient
    .from("placeReviews")
    .select("*, user:users(*, medias:userMedias(*))")
    .order("created", { ascending: false });

  if (placeId) query = query.eq("placeId", placeId);
  if (status) query = query.eq("status", status);

  const { data, error } = await query.range(skip, skip + count - 1);
  if (error) throw error;

  if (placeId) {
    const { data: place, error } = await supabaseClient
      .from("places")
      .select("*")
      .eq("id", placeId)
      .maybeSingle();

    if (!place) return json([]);

    if (error) throw error;

    const isMissingData = !place.openMonths;
    const isMissingReviews = !data.length && !place.rating;

    if (
      (isMissingData || isMissingReviews) &&
      !!place.foreignId?.startsWith("park4night")
    ) {
      let document = undefined;
      let infos = undefined;

      try {
        const f = await browserFetch(
          `https://park4night.com/en/place/${place.foreignId.replace(
            "park4night",
            ""
          )}`
        );
        const r = await f.text();
        const d = new jsdom.JSDOM(r);

        document = d.window.document;

        const html = document.querySelector(
          ".place-info > div > div > div.col-12.col-lg-7"
        )?.innerHTML;

        if (html)
          infos = await getInformation(
            html,
            place.type,
            place.location.coordinates[1],
            place.location.coordinates[0]
          );
      } catch (e) {
        // console.error(e);
      }

      // return json({ infos, html });

      let reviews = null;
      let update = {};
      if (infos) {
        const {
          name,
          capacity,
          price,
          currency,
          widthLimit,
          heightLimit,
          openHours,
          openMonths,
          servicesPrice,
        } = infos;

        update = {
          ...update,
          capacity: capacity || place.name || 0,
          price: price || place.name || 0,
          name: name || place.name,
          currency: currency || place.currency,
          widthLimit: widthLimit || place.widthLimit || null,
          heightLimit: heightLimit || place.heightLimit || null,
          openMonths: openMonths || place.openMonths || [],
          openHours: openHours || place.openHours,
          services: place.services?.map((x) => {
            const v = servicesPrice.find((y) => y.type === x.type);
            if (!v || !v.price) return x;
            return { ...x, ...v };
          }),
        };
      }

      if (isMissingReviews && !!document) {
        const reviewNodes = [
          ...document.querySelectorAll(".place-feedback-list > li > article"),
        ];

        const r = await generateReviews(placeId, supabaseClient, reviewNodes);

        update = { ...update, rating: r.rating, reviewsCount: r.reviewsCount };

        reviews = r.reviews;
      }

      //If we have something to update, update
      if (Object.keys(update).length) {
        // return json(update);
        const { error } = await supabaseClient
          .from("places")
          .update({
            updated: new Date(),
            ...update,
          })
          .eq("id", placeId);

        if (error) throw error;

        //Notify search engines
        await ping("https://www.wheelink.app/places/" + placeId);
      }

      //If we fetched reviews from remote, return them
      if (reviews) return json(reviews);
    }
  }

  return json(data);
}

const ping = async (url: string) => {
  const indexNowKey = "413d05520f2343ff93a458affe58f19e";

  //Google uses sitemap
  await fetch(
    "https://www.google.com/ping?sitemap=" +
      encodeURIComponent("https://www.wheelink.app/sitemap.xml")
  );

  const indexNows = [
    "https://www.bing.com/indexnow",
    //You only need to notify one, indexnow propagates
    // "https://api.indexnow.org/indexnow",
    // "https://searchadvisor.naver.com/indexnow",
    // "https://search.seznam.cz/indexnow",
    // "https://yandex.com/indexnow",
  ].map((x) => x + `?url=${encodeURIComponent(url)}&key=${indexNowKey}`);

  await Promise.all(indexNows.map((x) => fetch(x)));
};

const getInformation = async (
  html: string,
  type: string, //camping, parking, etc
  latitude: number,
  longitude: number
) => {
  const r = await generate([
    {
      "role": "system",
      "content": `You will be provided some html about a ${type} located at ${latitude},${longitude}. Return found information as JSON in the following format based on this html. Currency should be in the ISO 4217 Code format. If you dont find currency you can assume one based on the coordinates. If something is free or you cant find price set price to 0. Openhour should be in the format opentime-closetime (9:00-18:00 for example). If you cant find any info on open hours return null. name field should be the brand/name of the place. If you cant find name return null. {name: string | null, "openMonths": number[], "openHours": {"mo": Openhour, "tu": Openhour, "we": Openhour, "th": Openhour, "fr": Openhour, "sa": Openhour, "su": Open hour}, "price": number, "servicesPrice": {"type": 
      "electricity" |
      "drinking-water" |
      "black-water" |
      "grey-water" |
      "waste" |
      "toilet" |
      "shower" |
      "winter-caravaning" |
      "pets" |
      "pool" |
      "laundry" |
      "lpg" |
      "gas" |
      "wash" |
      "reception" |
      "public-transport" |
      "wifi-connection" |
      "mobile-connection" ,
      "price": number, "currency": string}[], "currency": string, "capacity": number, "widthLimit": number, "heightLimit": number}`,
    },
    {
      "role": "user",
      "content": html,
    },
  ]);

  if (!r.choices?.length || !r.choices[0].message?.content) return r;

  const d = JSON.parse(r.choices[0].message.content);

  return { ...d, name: d.name === "null" ? null : d.name };
};
const generateReviews = async (
  placeId: string,
  supabaseClient: any,
  reviewNodes: any
) => {
  const reviews = reviewNodes
    .map((x) => {
      const date = randomDate(new Date(2023, 3, 1), new Date());

      const content = x.querySelector(
        ".place-feedback-article-content"
      )?.innerHTML;
      if (!content) return;

      return {
        id: crypto.randomUUID(),
        created: date,
        updated: date,
        status: "approved",
        // userId: number,
        value: parseFloat(
          (x.querySelector(".rating-note")?.innerHTML || "3").split("/")[0]
        ),
        foreignId: "park4night" + x.getAttribute("data-review-id"),
        content: content,
        placeId: placeId,
      };
    })
    .filter((x) => !!x && x.content.length > 15) //Remove short reviews
    .map((x) => x!)
    .sort((a, b) => (a.created > b.created ? -1 : 1))
    .slice(0, Math.min(Math.ceil(reviewNodes.length / 2), REVIEW_MAX));

  const ratingSum = reviews.map((x) => x.value).reduce((a, b) => a + b, 0);
  const rating = Math.round(ratingSum / reviews.length);
  const reviewsCount = reviews.length;

  const reviewsData = (
    await Promise.all(
      reviews.map(async (x) => {
        const { data, error } = await supabaseClient
          .from("placeReviews")
          .select("*")
          .eq("foreignId", x.foreignId)
          .maybeSingle();
        if (error) throw error;

        if (data) return data;

        try {
          const newContent = await rewriteText(x.content, 50, ["informative"]);
          if (!newContent || typeof newContent !== "string")
            return newContent || "no text";

          const { data: insertData, error: insertError } = await supabaseClient
            .from("placeReviews")
            .insert({ ...x, content: newContent })
            .select("*")
            .single();
          if (insertError) throw insertError;

          return insertData;
        } catch (e) {
          return e;
        }
      })
    )
  ).filter((x) => !!x);
  // if (errors.length) return json(error);

  return { rating, reviewsCount, reviews: reviewsData };
};
