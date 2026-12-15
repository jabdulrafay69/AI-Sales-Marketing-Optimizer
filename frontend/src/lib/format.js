export const CHANNELS = [
  { key: "social_media", label: "Social Media" },
  { key: "search_ads", label: "Search Ads" },
  { key: "email_sms", label: "Email/SMS" },
  { key: "influencer", label: "Influencer" },
];

export const COLORS = ["#6366f1", "#a78bfa", "#4ade80", "#f59e0b"];

export const CAMPAIGN_TYPES = [
  "General Monthly Marketing",
  "Winter Collection",
  "Summer Collection",
  "New Product Launch",
];

export const fmtPKR = (n) => "PKR " + Math.round(Number(n) || 0).toLocaleString("en-US");
export const fmtNum = (n) => Math.round(Number(n) || 0).toLocaleString("en-US");
export const fmtPct = (n, d = 1) => `${(Number(n) || 0).toFixed(d)}%`;
export const fmtRoi = (n) => `${(Number(n) || 0).toFixed(2)}x`;
export const fmtDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return "-";
  }
};
