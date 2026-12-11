/** Client-safe labels and formatters (no server imports). */
export const DISCIPLINE_LABEL: Record<string, string> = {
  brand: "Brand",
  web: "Web",
  app: "App",
  ai: "AI",
  campaign: "Campaign",
  merch: "Merch",
  print: "Print",
};
export const INDUSTRY_LABEL: Record<string, string> = {
  fintech: "Fintech",
  retail: "Retail",
  fashion: "Fashion",
  food: "Food & beverage",
  "real-estate": "Real estate",
  media: "Media",
  health: "Health",
  education: "Education",
  logistics: "Mobility",
  energy: "Energy",
  public: "Public sector",
  technology: "Technology",
  faith: "Faith & community",
  telecoms: "Telecoms",
  sport: "Sport & events",
};

export const formatNaira = (n: number) => `₦${new Intl.NumberFormat("en-NG").format(Math.round(n))}`;
export const formatUsd = (n: number) => `$${new Intl.NumberFormat("en-US").format(Math.round(n))}`;
