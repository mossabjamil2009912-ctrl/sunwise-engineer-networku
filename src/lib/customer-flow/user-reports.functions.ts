import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SiteData } from "./pvsyst-calc";

// Only public weather data is returned. This does not read CRM customers or sessions.
export const getStudySite = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ city: z.string().max(20), tilt: z.number().min(0).max(60), dir: z.enum(["s", "n", "e", "w", "ns", "ew"]) }).parse(input))
  .handler(async ({ data }): Promise<SiteData> => {
    const { CITIES, SANAA_SITE } = await import("./pvsyst-calc");
    const city = CITIES[data.city];
    if (!city) throw new Error("اختر محافظة صحيحة");
    try {
      const { fetchSite } = await import("./pvgis.server");
      return await fetchSite({ ...city, tilt: data.tilt, dir: data.dir });
    } catch (error) {
      console.error("PVGIS weather unavailable; reference climate used", error);
      return { ...SANAA_SITE, name: city.name, tilt: data.tilt, dir: data.dir, source: "Sanaa reference climate (PVGIS unavailable)" };
    }
  });