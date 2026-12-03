import { cache } from "react";
import { connectDB } from "./db";
import { Setting } from "@/models";
import { DEFAULT_SETTINGS } from "./defaults";
import { plain } from "./utils";
import { cleanSettings } from "./clean-settings";

export const getSettings = cache(async () => {
  await connectDB();
  const s = await Setting.findOne({ key: "site" }).lean();
  return cleanSettings({ ...DEFAULT_SETTINGS, ...plain(s || {}) });
});
