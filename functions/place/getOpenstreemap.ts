// Define the types of outdoor activities with nodes and ways
const outdoorActivities = [
  { key: "sport", value: "surfing" },
  { key: "sport", value: "cycling" },
  { key: "sport", value: "mountaineering" },
  // { key: "sport", value: "hiking" },
  // { key: "sport", value: "climbing" },
  // { key: "sport", value: "skiing" },
  // { key: "sport", value: "horse_riding" },
  // { key: "sport", value: "swimming" },
  // { key: "sport", value: "tennis" },
  // { key: "sport", value: "soccer" },
  // { key: "sport", value: "basketball" },
  // // { key: "sport", value: "golf" },
  // { key: "sport", value: "fishing" },
  // { key: "sport", value: "skating" },
  // { key: "sport", value: "paragliding" },
  // { key: "sport", value: "canoeing" },
  // { key: "sport", value: "kayaking" },
  // { key: "sport", value: "archery" },
  // { key: "sport", value: "shooting" },
  // { key: "sport", value: "rowing" },
  // { key: "sport", value: "scuba_diving" },
  // { key: "sport", value: "beachvolleyball" },
  // // Include highway and route types for paths
  // //{ key: "highway", value: "path" },
  // //{ key: "highway", value: "cycleway" },
  // //{ key: "highway", value: "track" },
  // { key: "route", value: "bicycle" },
  // { key: "route", value: "hiking" },
  // { key: "leisure", value: "bike_park" },
  // { key: "leisure", value: "mountain_bike_park" },
  // { key: "leisure", value: "golf_course" },
  // { key: "leisure", value: "miniature_golf" },
  // { key: "leisure", value: "disc_golf_course" },
  // { key: "leisure", value: "water_park" },
  // // { key: "leisure", value: "nature_reserve" },
  // // { key: "leisure", value: "park" },
  // // { key: "leisure", value: "playground" },
  // { key: "leisure", value: "sports_centre" },
  // { key: "leisure", value: "stadium" },
  // { key: "leisure", value: "track" },
  // { key: "leisure", value: "water_park" },
  // { key: "leisure", value: "wildlife_hide" },
  // { key: "leisure", value: "swimming_area" },
  // // { key: "leisure", value: "swimming_pool" }, //Many private pools, dont want them
  // { key: "leisure", value: "swimming_stadium" },
  { key: "leisure", value: "swimming" },
  // { key: "leisure", value: "water_slide" },
];

// Function to construct the Overpass QL query for nodes and ways
function constructQuery(
  lat: number,
  lon: number,
  radius: number,
  activities: any[]
) {
  const nodeQueries = activities.map(
    (activity) => `
      node["${activity.key}"="${activity.value}"](around:${radius},${lat},${lon});
    `
  );

  const wayQueries = activities.map(
    (activity) => `
      way["${activity.key}"="${activity.value}"](around:${radius},${lat},${lon});
    `
  );

  return `
    [out:json];
    (
      ${nodeQueries.join("\n")}
      ${wayQueries.join("\n")}
    );
    out body;
    `;
}

// Function to get nodes and ways related to outdoor activities using Overpass API
async function getOutdoorActivities(lat: number, lon: number, radius: number) {
  const overpassUrl = "https://overpass-api.de/api/interpreter";
  const overpassQuery = constructQuery(lat, lon, radius, outdoorActivities);

  try {
    const response = await fetch(overpassUrl, {
      method: "POST",
      body: `data=${encodeURIComponent(overpassQuery)}`,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    const data = await response.json();
    return data.elements;
  } catch (error) {
    console.error("Error fetching data from Overpass:", error);
  }
}

// Function to get nodes by IDs
async function getNodesByIds(ids: any) {
  const overpassUrl = "https://overpass-api.de/api/interpreter";
  const query = `
    [out:json];
    (
      ${ids.map((id) => `node(${id});`).join("\n")}
    );
    out body;
    `;

  try {
    const response = await fetch(overpassUrl, {
      method: "POST",
      body: `data=${encodeURIComponent(query)}`,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    const data = await response.json();
    return data.elements;
  } catch (error) {
    console.error("Error fetching nodes from Overpass:", error);
  }
}

function calculateCentroid(nodes: any[]) {
  const numNodes = nodes.length;
  const sumLat = nodes.reduce((sum, node) => sum + node.lat, 0);
  const sumLon = nodes.reduce((sum, node) => sum + node.lon, 0);

  return {
    latitude: sumLat / numNodes,
    longitude: sumLon / numNodes,
  };
}

// Function to transform Overpass API data to Activity format
async function transformToActivities(elements: any[]) {
  const nodes = elements.filter((e) => e.type === "node");
  const ways = elements.filter((e) => e.type === "way");

  // Extract node IDs from ways
  const wayNodeIds = new Set();
  ways.forEach((way) => {
    way.nodes.forEach((nodeId) => wayNodeIds.add(nodeId));
  });

  // Get additional node data if needed
  const additionalNodes =
    wayNodeIds.size > 0 ? await getNodesByIds(Array.from(wayNodeIds)) : [];
  const allNodes = nodes.concat(additionalNodes);

  // Helper function to map OSM tags to activity types
  function mapTagsToActivityType(tags) {
    if (tags["leisure"] === "playground") return "playground";
    if (
      tags["leisure"] === "swimming_pool" ||
      tags["amenity"] === "swimming_pool"
    )
      return "bathing";
    if (tags["leisure"] === "climbing") return "climbing";
    if (tags["sport"] === "canoeing" || tags["sport"] === "kayaking")
      return "canoe-kayak";
    if (tags["sport"] === "fishing") return "fishing";
    if (tags["highway"] === "path" && tags["mtb:scale"]) return "mtb";
    if (tags["highway"] === "path" && tags["bicycle"] === "yes") return "mtb"; // MTB could also be indicated this way
    if (tags["route"] === "hiking") return "hike";
    if (tags["highway"] === "path" || tags["highway"] === "track")
      return "walk";
    if (tags["historic"] === "monument") return "monument";
    if (tags["sport"] === "surfing") return "surf";
    return tags.sport || tags.leisure || "unknown";
  }

  return ways
    .map((way) => {
      const wayNodes = way.nodes
        .map((nodeId) => allNodes.find((n) => n.id === nodeId))
        .filter((n) => n);
      const centroid = wayNodes.length
        ? calculateCentroid(wayNodes)
        : { latitude: 0, longitude: 0 };

      return wayNodes.length
        ? {
            id: way.id.toString(),
            name: way.tags.name,
            // type: "off-road",
            type: mapTagsToActivityType(way.tags),
            updated: new Date(),

            location: {
              type: "Point",
              coordinates: [centroid.longitude, centroid.latitude],
            },
          }
        : undefined;
    })
    .concat(
      nodes.map((node) => ({
        id: node.id.toString(),
        name: node.tags.name,
        // type: "off-road",
        type: mapTagsToActivityType(node.tags),
        updated: new Date(),
        location: {
          type: "Point",
          coordinates: [node.lon, node.lat],
        },
      }))
    )
    .filter((activity) => !!activity);
}

export const getOutdoorActivityPlaces = (
  lat: number,
  lon: number,
  radius: number
) =>
  getOutdoorActivities(lat, lon, radius).then((elements) =>
    transformToActivities(elements)
  );
