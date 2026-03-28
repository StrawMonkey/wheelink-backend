import { browserFetch } from "../_shared/response.ts";
import { Place, ServiceType } from "../_shared/types.ts";

export const getParkPlaces = async (
  latitude: number,
  longitude: number
): Promise<Place[]> => {
  const req = await browserFetch(
    "https://park4night.com/api/places/around?lat=" +
      latitude.toString() +
      "&lng=" +
      longitude.toString() +
      "&radius=200&filter=%7B%7D&lang=en",
    {
      "referrer":
        "https://park4night.com/en/search?lat=" +
        latitude.toString() +
        "&lng=" +
        longitude.toString() +
        "&z=8",
    }
  );
  const res = (await req.json()) as ParkPlace[];

  return res.map(asPlace);
};

type ParkPlace = {
  "id": number;
  "url": string;
  "type": {
    "id": number;
    "code":
      | "C" //Camping
      | "PN" // Surrounded by nature
      | "ACC_P" // Motorhome parking paid
      | "ACC_PR" // Motorhome parking private
      | "ACC_6" // Motorhome parking free
      | "AR" // Rest area
      | "APN" // Picnic area
      | "ASS" // Service area without parking
      | "DS" // Extra services
      | "F" // Farm
      | "OR" // Off road
      | "P" // Parking lot day/night
      | "PSS" // Parking lot motorhomes/long vehicles
      | "PJ";
    "label": string;
  };
  "name": string;
  "title": string; //"<img src='https:\/\/cdn6.park4night.com\/images\/svg\/flags\/no.svg' alt='flag-no' style='width: 25px !important; display: inline-block; margin-bottom: 3px; margin-right: 5px'>(1458) Fjellstrand - ",
  "title_short": string; // "(1458) Fjellstrand - ",
  "description": string; //"New emptying station",
  // "address": {
  //   "street": "";
  //   "zipcode": "1458";
  //   "city": "Fjellstrand";
  //   "country": "Norway";
  // };
  "lat": number;
  "lng": number;
  "services": string[];
  "activities": string[];
  "review": number; //Number of reviews
  "rating": number;
  "photo": number; //Number of photos
  // "images": [
  //   {
  //     "id": 753909;
  //     "url": "https://cdn3.park4night.com/lieu/753901_754000/753909_gd.jpg";
  //     "thumb": "https://cdn3.park4night.com/lieu/753901_754000/753909_gd.jpg";
  //   }
  // ];
  "isPro": boolean;
  "isTop": boolean;
  "waiting_validation": boolean;
  "distance": number;
  "created_at": string; //"2021-07-25",
};

const asPlace = (x: ParkPlace): Place => {
  const place: Place = {
    id: x.id.toString(),
    summary: x.description,
    updated: new Date(x.created_at),
    services: x.services
      .map((y) => {
        const type =
          y === "douche"
            ? "shower" // Shower
            : y === "wc_public"
            ? "toilet" // Toilets
            : y === "poubelle"
            ? "waste" // Garbage
            : y === "point_eau"
            ? "drinking-water" // water
            : y === "eau_usee"
            ? "grey-water" // Waste water
            : y === "eau_noire"
            ? "black-water" // Black water
            : y === "animaux"
            ? "pets" // Animals
            : y === "boulangerie"
            ? "bakery" // Bakery
            : y === "electricite"
            ? "electricity" // Electricity
            : y === "internet"
            ? "wifi-connection"
            : y === "wifi"
            ? "wifi-connection"
            : y === "caravaneige"
            ? "winter" // Snow caravan
            : y === "laverie"
            ? "laundry" // Washer
            : y === "lavage"
            ? "wash" // Washer
            : y === "gpl"
            ? "lpg" // Gas
            : y === "gaz"
            ? "gas" // Gas
            : y === "piscine"
            ? "pool" // Pool
            : y === "donnees_mobile"
            ? "mobile-connection"
            : y;
        return {
          type: type as ServiceType,
          summary: undefined,
          price: 0,
          currency: undefined,
        };
      })
      .filter((x) => !!x),
    activities: x.activities
      .map((y) =>
        y === "rando"
          ? "hike" //Hike
          : y === "baignade"
          ? "bathing" //Bathing
          : y === "point_de_vue"
          ? "view" //View
          : y === "peche"
          ? "fishing" //Fishing
          : y === "peche_pied"
          ? "beach-fishing" // Foot Fishing
          : y === "moto"
          ? "motorcycle" //motorcycle
          : y === "visites"
          ? "monument" //Visit / monument
          : y === "windsurf"
          ? "surf" //Wind surf
          : y === "eaux_vives"
          ? "rapids" // Rapids
          : y === "vtt"
          ? "mtb" //Mountain bike
          : y === "escalade"
          ? "climbing" //Climbing
          : y === "jeux_enfants"
          ? "playground"
          : y
      )
      .filter((x) => !!x),
    // capacity?: number;
    price: ["ACC_P", "C"].includes(x.type.code) ? 1 : 0,
    // currency?: string;
    // widthLimit?: number;
    // heightLimit?: number;
    //TODO Add time of day info for parking day
    location: {
      type: "Point",
      coordinates: [
        parseFloat(parseFloat(x.lng.toString()).toFixed(3)),
        parseFloat(parseFloat(x.lat.toString()).toFixed(3)),
      ],
    },
    openHours:
      x.type.code === "PJ"
        ? {
            mo: "07:00|17:00",
            tu: "07:00|17:00",
            we: "07:00|17:00",
            th: "07:00|17:00",
            fr: "07:00|17:00",
            sa: "07:00|17:00",
            su: "07:00|17:00",
          }
        : undefined,
    reviewsCount: 0,
    type:
      x.type.code === "C"
        ? "camping" //Camping
        : x.type.code === "OR"
        ? "off-road" //Camping
        : x.type.code === "PN"
        ? "nature" // Surrounded by nature
        : x.type.code === "ACC_P"
        ? "motorhome" // Motorhome parking paid
        : x.type.code === "ACC_6"
        ? "motorhome" // Motorhome parking free
        : x.type.code === "ACC_PR"
        ? "private-land" // Motorhome parking private area
        : x.type.code === "AR"
        ? "rest" // Rest area
        : x.type.code === "APN"
        ? "picnic" // Picnic area
        : x.type.code === "ASS"
        ? "service" // Service area without parking
        : x.type.code === "DS"
        ? "service" // Extra services
        : x.type.code === "F"
        ? "private-land" // Farm
        : x.type.code === "P"
        ? "parking" // Parking lot day/night
        : x.type.code === "PSS"
        ? "motorhome" // Parking lot day/night for motorhomes
        : x.type.code === "PJ"
        ? "parking"
        : x.type.code, //Parking lot day
  };

  return place;
};
