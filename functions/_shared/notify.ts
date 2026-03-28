import webpush from "https://esm.sh/web-push";
import { SupabaseClient } from "@supabase/supabase-js";

webpush.setVapidDetails(
  "mailto:info@wheelink.app",
  "BF6rgzJUD7NLwkkM1I8T1tR2WfSBDIYEd8cVjWMRp_M20kLXLm9UChIHULkDCbl44cyuvgBj6yD67_2sZJVRHU8",
  "Lk9FAwKkrOmj7tCFWXwAzmj54JiZBDFSOq4ew7u72yc"
);

type Notification = {
  title: string;
  content: string;
  contentHtml?: string;
  url?: string;
};

export const notifyVehicle = async (
  supabaseClient: SupabaseClient,
  notification: Notification,
  toVehicleId: string,
  mediums: ("push" | "email")[]
) => {
  if (mediums.includes("push")) {
    const { data, error } = await supabaseClient
      .from("userVehicles")
      .select("userId")
      .eq("vehicleId", toVehicleId);

    if (error) throw error;

    const userIds = data?.map((x) => x.userId);

    for (const userId of userIds)
      await notifyUser(supabaseClient, notification, userId, mediums);
  }
};

export const notifyUser = async (
  supabaseClient: SupabaseClient,
  { title, content, contentHtml, url }: Notification,
  toUserId: string,
  mediums: ("push" | "email")[]
) => {
  if (mediums.includes("push")) {
    const { data: keys, error } = await supabaseClient
      .from("userKeys")
      .select("*")
      .eq("userId", toUserId);

    if (error) throw error;

    for (const key of keys) {
      //   try {
      const a = webpush.sendNotification(
        {
          endpoint: key.endpoint,
          keys: {
            auth: key.private,
            p256dh: key.public,
          },
        },
        JSON.stringify({
          // icon: null,
          title,
          content,
          url,
          // tag
        })
      );
      throw a;
      //   } catch (e) {
      //     // key.Expires = new Date();
      //   }
    }
  }
};
