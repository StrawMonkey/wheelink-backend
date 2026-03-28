import { browserFetch } from "../_shared/response.ts";
import { Place } from "../_shared/types.ts";

export const getCampendiumPlaces = async (
  latitude: number,
  longitude: number
) => {
  const center = 0.9848035875069243;
  const req = await browserFetch(
    `https://www.campendium.com/campgrounds/search.json?bounds=((${
      latitude - center
    }%2C+${longitude + center})%2C+(${latitude + center}%2C+${
      longitude - center
    }))&zoom_level=7.757060940340867&center_of_map=%7B%22lng%22%3A${longitude}%2C%22lat%22%3A${latitude}%7D&price_range=0-200&elevation_range=0-15124`,
    {
      "referrer": "https://www.campendium.com/campgrounds/map",
    }
  );
  const res = (await req.json()).results as CampendiumPlace[];

  return res.map(asPlace);
};

type CampendiumPlace = {
  "id": number;
  "title": string;
  "city": string;
  "country": string;
  "latitude": number;
  "longitude": number;
  "slug": string;
  "booking_url": boolean;
  "place_id": number | null;
  "price": "$" | "$$" | "$$$" | "$$$$" | "$$$$$" | "FREE" | "";
  "is_extraordinary_place": boolean;
  "parking_color": string | null;
  "mapicon": "dump" | "rv" | "public" | "parking";
  "city_state": string;
  "state": string;
  "category_title":
    | "RV Dump Station"
    | "RV Park"
    | "State Park"
    | "Rest Area"
    | "City Park"
    | "National Park"
    | "Parking Lot";
  "sq_img": string;
  "stars": number;
  "reviews_count": number;
  "last_review_author": string | null;
  "last_review_title": string | null;
  "last_nightly_rate": number | null;
  "last_review_date": string | null; //01/03/2022
  "sq_lead_photo_urls": string | null;
  "published_photo_count": number;
  "booking_url_type": string; //"Not Bookable"
};

const asPlace = (x: CampendiumPlace) => {
  const place: Place = {
    id: x.id.toString(),
    // capacity?: number;
    price: x.price === "FREE" || x.price === "" ? 0 : x.last_nightly_rate || 0,
    // currency?: string;
    // widthLimit?: number;
    // heightLimit?: number;
    //TODO Add time of day info for parking day
    location: {
      type: "Point",
      coordinates: [
        parseFloat(parseFloat(x.longitude.toString()).toFixed(3)),
        parseFloat(parseFloat(x.latitude.toString()).toFixed(3)),
      ],
    },
    activities: [],
    reviewsCount: x.reviews_count,
    updated: new Date(),
    services:
      x.category_title === "RV Dump Station"
        ? [
            {
              type: "black-water",
              price: 0,
            },
            {
              type: "grey-water",
              price: 0,
            },
          ]
        : [],
    type:
      x.category_title === "RV Dump Station"
        ? "service"
        : x.category_title === "RV Park"
        ? "motorhome"
        : x.title.toLowerCase().includes("campground")
        ? "camping"
        : x.category_title === "Parking Lot"
        ? "parking"
        : x.category_title === "Rest Area"
        ? "rest"
        : x.category_title === "City Park" ||
          x.category_title === "State Park" ||
          x.category_title === "National Park"
        ? "nature"
        : x.category_title, //Parking lot day
  };

  return place;
};
