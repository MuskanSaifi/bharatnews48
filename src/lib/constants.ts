import type { SettingsDTO } from "@/lib/types";

export const ARTICLE_STATUSES = [
  "draft",
  "pending_review",
  "approved",
  "published",
  "scheduled",
  "rejected",
  "archived",
] as const;

export const STATUS_LABELS: Record<(typeof ARTICLE_STATUSES)[number], string> = {
  draft: "Draft",
  pending_review: "Pending Review",
  approved: "Approved",
  published: "Published",
  scheduled: "Scheduled",
  rejected: "Rejected",
  archived: "Archived",
};

export const AD_PLACEMENTS = [
  { id: "homepage_top", label: "Homepage, below the masthead" },
  { id: "homepage_mid", label: "Homepage, middle" },
  { id: "homepage_sidebar", label: "Homepage sidebar" },
  { id: "article_top", label: "Article, above the story" },
  { id: "article_mid", label: "Article, inside the story" },
  { id: "article_bottom", label: "Article, below the story" },
] as const;

export const DEFAULT_SECTIONS: SettingsDTO["homepageSections"] = [
  { key: "ticker", label: "Breaking news ticker", visible: true, order: 0 },
  { key: "hero", label: "Top headlines and featured slider", visible: true, order: 1 },
  { key: "latest", label: "Latest news", visible: true, order: 2 },
  { key: "trending", label: "Trending and most read", visible: true, order: 3 },
  { key: "editors", label: "Editor's picks", visible: true, order: 4 },
  { key: "categories", label: "Category sections", visible: true, order: 5 },
  { key: "states", label: "State and city news", visible: true, order: 6 },
  { key: "videos", label: "Video news", visible: true, order: 7 },
  { key: "live", label: "Live TV", visible: true, order: 8 },
  { key: "popular", label: "Popular stories", visible: true, order: 9 },
  { key: "newsletter", label: "Newsletter", visible: true, order: 10 },
  { key: "ads", label: "Advertisement slots", visible: true, order: 11 },
];

export const CMS_PATHS: Record<string, string> = {
  about: "/about",
  contact: "/contact",
  "privacy-policy": "/privacy-policy",
  terms: "/terms",
  disclaimer: "/disclaimer",
  grievance: "/grievance",
  advertise: "/advertise",
  "editorial-policy": "/editorial-policy",
  "corrections-policy": "/corrections-policy",
  "fact-check-policy": "/fact-check-policy",
};

export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "news",
  "search",
  "latest",
  "breaking",
  "videos",
  "live",
  "podcast",
  "gallery",
  "states",
  "cities",
  "state",
  "city",
  "author",
  "tag",
  "category",
  "page",
  "login",
  "register",
  "auth",
  "about",
  "contact",
  "privacy-policy",
  "terms",
  "disclaimer",
  "grievance",
  "advertise",
  "feed",
]);

export const PAGE_SIZE = 12;

export const STATES: { name: string; slug: string }[] = [
  ["Andhra Pradesh", "andhra-pradesh"],
  ["Arunachal Pradesh", "arunachal-pradesh"],
  ["Assam", "assam"],
  ["Bihar", "bihar"],
  ["Chhattisgarh", "chhattisgarh"],
  ["Goa", "goa"],
  ["Gujarat", "gujarat"],
  ["Haryana", "haryana"],
  ["Himachal Pradesh", "himachal-pradesh"],
  ["Jharkhand", "jharkhand"],
  ["Karnataka", "karnataka"],
  ["Kerala", "kerala"],
  ["Madhya Pradesh", "madhya-pradesh"],
  ["Maharashtra", "maharashtra"],
  ["Manipur", "manipur"],
  ["Meghalaya", "meghalaya"],
  ["Mizoram", "mizoram"],
  ["Nagaland", "nagaland"],
  ["Odisha", "odisha"],
  ["Punjab", "punjab"],
  ["Rajasthan", "rajasthan"],
  ["Sikkim", "sikkim"],
  ["Tamil Nadu", "tamil-nadu"],
  ["Telangana", "telangana"],
  ["Tripura", "tripura"],
  ["Uttar Pradesh", "uttar-pradesh"],
  ["Uttarakhand", "uttarakhand"],
  ["West Bengal", "west-bengal"],
  ["Andaman and Nicobar Islands", "andaman-and-nicobar-islands"],
  ["Chandigarh", "chandigarh"],
  ["Dadra and Nagar Haveli and Daman and Diu", "dadra-and-nagar-haveli-and-daman-and-diu"],
  ["Delhi", "delhi"],
  ["Jammu and Kashmir", "jammu-and-kashmir"],
  ["Ladakh", "ladakh"],
  ["Lakshadweep", "lakshadweep"],
  ["Puducherry", "puducherry"],
].map(([name, slug]) => ({ name, slug }));

export const CITIES: { name: string; slug: string; state: string }[] = [
  ["Lucknow", "lucknow", "Uttar Pradesh"],
  ["Noida", "noida", "Uttar Pradesh"],
  ["Ghaziabad", "ghaziabad", "Uttar Pradesh"],
  ["Kanpur", "kanpur", "Uttar Pradesh"],
  ["Varanasi", "varanasi", "Uttar Pradesh"],
  ["Prayagraj", "prayagraj", "Uttar Pradesh"],
  ["Agra", "agra", "Uttar Pradesh"],
  ["Meerut", "meerut", "Uttar Pradesh"],
  ["New Delhi", "new-delhi", "Delhi"],
  ["Delhi", "delhi", "Delhi"],
  ["Gurugram", "gurugram", "Haryana"],
  ["Faridabad", "faridabad", "Haryana"],
  ["Mumbai", "mumbai", "Maharashtra"],
  ["Pune", "pune", "Maharashtra"],
  ["Nagpur", "nagpur", "Maharashtra"],
  ["Bengaluru", "bengaluru", "Karnataka"],
  ["Hyderabad", "hyderabad", "Telangana"],
  ["Chennai", "chennai", "Tamil Nadu"],
  ["Kolkata", "kolkata", "West Bengal"],
  ["Jaipur", "jaipur", "Rajasthan"],
  ["Patna", "patna", "Bihar"],
  ["Bhopal", "bhopal", "Madhya Pradesh"],
  ["Indore", "indore", "Madhya Pradesh"],
  ["Ahmedabad", "ahmedabad", "Gujarat"],
  ["Surat", "surat", "Gujarat"],
  ["Chandigarh", "chandigarh", "Chandigarh"],
  ["Dehradun", "dehradun", "Uttarakhand"],
  ["Ranchi", "ranchi", "Jharkhand"],
  ["Raipur", "raipur", "Chhattisgarh"],
  ["Bhubaneswar", "bhubaneswar", "Odisha"],
  ["Guwahati", "guwahati", "Assam"],
  ["Kochi", "kochi", "Kerala"],
  ["Thiruvananthapuram", "thiruvananthapuram", "Kerala"],
  ["Amritsar", "amritsar", "Punjab"],
  ["Srinagar", "srinagar", "Jammu and Kashmir"],
].map(([name, slug, state]) => ({ name, slug, state }));

export const GOOGLE_SITE_VERIFICATION = "Pm8F-oArQzI_9IcX04bbRVturdPi1BUXxi2EmFRMDnk";
export const PRODUCTION_SITE_URL = "https://bharatnews48.info";

export function defaultSettings(): SettingsDTO {
  return {
    siteName: "Bharat News 48",
    tagline: "सच, सबसे पहले",
    logoUrl: "",
    faviconUrl: "",
    languageDefault: "hi",
    contactEmail: "",
    contactPhone: "",
    address: "",
    grievanceOfficer: "",
    editorName: "",
    ownerName: "",
    socials: {
      facebook: "https://www.facebook.com/share/1H3jhrWYsk/",
      twitter: "",
      instagram: "https://www.instagram.com/bharatnews48official",
      youtube: "https://www.youtube.com/@BharatNews48-l1e",
      whatsapp: "",
    },
    seo: {
      title: "Bharat News 48",
      description: "Bharat News 48 publishes national, international, state and city news in Hindi and English.",
      keywords: "Bharat News 48, Hindi news, India news",
      ogImage: "",
      googleVerification: GOOGLE_SITE_VERIFICATION,
      bingVerification: "",
    },
    gaMeasurementId: "",
    footerAbout:
      "Bharat News 48 is a digital newsroom publishing reports in Hindi and English. Publisher details are added from Website Settings.",
    homepageSections: DEFAULT_SECTIONS.map((section) => ({ ...section })),
  };
}

export function mergeSections(saved?: { key: string; visible: boolean; order: number }[]) {
  const defaults = defaultSettings().homepageSections;
  if (!saved?.length) return defaults;
  const map = new Map(saved.map((section) => [section.key, section]));
  return defaults
    .map((section) => {
      const current = map.get(section.key);
      return current ? { ...section, visible: current.visible, order: current.order } : section;
    })
    .sort((a, b) => a.order - b.order);
}

export function sectionOn(sections: { key: string; visible: boolean }[], key: string) {
  const found = sections.find((section) => section.key === key);
  return found ? found.visible : true;
}

export function cmsPath(slug: string) {
  return CMS_PATHS[slug] || `/page/${slug}`;
}
