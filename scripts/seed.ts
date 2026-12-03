import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import sharp from "sharp";
import { CITIES, CMS_PATHS, STATES, defaultSettings } from "../src/lib/constants";
import { db } from "../src/lib/db";
import {
  Advertisement,
  Article,
  BreakingItem,
  Category,
  CmsPage,
  Comment,
  Location,
  Media,
  SiteSettings,
  User,
} from "../src/models";
import { loadEnv } from "./env";

loadEnv();

const staff = [
  { name: "Newsroom Admin", email: "admin@bharatnews48.local", password: "Admin@48News", role: "superadmin", designation: "Super Admin", city: "New Delhi", state: "Delhi" },
  { name: "Desk Editor", email: "editor@bharatnews48.local", password: "Editor@48News", role: "editor", designation: "Editor", city: "New Delhi", state: "Delhi" },
  { name: "Field Reporter", email: "reporter@bharatnews48.local", password: "Reporter@48News", role: "reporter", designation: "Reporter", city: "Lucknow", state: "Uttar Pradesh" },
  { name: "SEO Desk", email: "seo@bharatnews48.local", password: "Seo@48News", role: "seo", designation: "SEO Manager", city: "New Delhi", state: "Delhi" },
  { name: "Ads Desk", email: "ads@bharatnews48.local", password: "Ads@48News", role: "ads", designation: "Advertisement Manager", city: "Gurugram", state: "Haryana" },
];

const categories = [
  ["National", "राष्ट्रीय", "national", "News from across India.", 1, true],
  ["International", "अंतरराष्ट्रीय", "international", "Reports from outside India.", 2, true],
  ["Uttar Pradesh", "उत्तर प्रदेश", "uttar-pradesh", "News from Uttar Pradesh.", 3, true],
  ["Delhi NCR", "दिल्ली एनसीआर", "delhi-ncr", "Delhi, Noida, Gurugram, Ghaziabad and Faridabad.", 4, true],
  ["Politics", "राजनीति", "politics", "Politics and public affairs.", 5, true],
  ["Crime", "अपराध", "crime", "Crime reports.", 6, false],
  ["Business", "कारोबार", "business", "Markets, companies and the economy.", 7, true],
  ["Education", "शिक्षा", "education", "Schools, universities and exams.", 8, false],
  ["Sports", "खेल", "sports", "Sport from India and abroad.", 9, true],
  ["Entertainment", "मनोरंजन", "entertainment", "Films, television and culture.", 10, false],
  ["Technology", "टेक्नोलॉजी", "technology", "Technology and digital policy.", 11, false],
  ["Lifestyle", "जीवनशैली", "lifestyle", "Lifestyle and culture.", 12, false],
] as const;

const pages: Record<string, { title: string; group: string; body: string }> = {
  about: {
    title: "About Us",
    group: "company",
    body: "<p>Bharat News 48 is a digital newsroom that publishes reports in Hindi and English. This page is edited from the admin panel.</p><p>Add the real editor, owner and contact details in Website Settings. This software does not invent registration numbers or publisher credentials.</p>",
  },
  contact: {
    title: "Contact Us",
    group: "company",
    body: "<p>Use the form on this page to reach the newsroom. Messages are stored in the admin inbox.</p>",
  },
  "privacy-policy": {
    title: "Privacy Policy",
    group: "policy",
    body: "<p>Bharat News 48 stores account details, comments and newsletter addresses so the site can operate. Page-view counts are stored without the raw IP address.</p><p>Replace this text with a policy reviewed for your organisation before a public launch.</p>",
  },
  terms: {
    title: "Terms and Conditions",
    group: "policy",
    body: "<p>Stories on this site are for general information. Have a lawyer review these terms before you publish them as your own.</p>",
  },
  disclaimer: {
    title: "Disclaimer",
    group: "policy",
    body: "<p>Sample stories shipped with the software are marked as sample and are not reporting. Remove them before launch.</p>",
  },
  grievance: {
    title: "Grievance Redressal",
    group: "policy",
    body: "<p>Write to the grievance contact saved in Website Settings. Add the officer's name only when you have appointed one.</p>",
  },
  advertise: {
    title: "Advertise With Us",
    group: "company",
    body: "<p>Advertising enquiries sent from this page arrive in the newsroom inbox. Campaigns are managed from Advertisements in the admin panel.</p>",
  },
  "editorial-policy": {
    title: "Editorial Policy",
    group: "policy",
    body: "<p>Reporters file drafts. Editors review, request corrections, approve or reject, and publish. Corrections that readers should see are stored on the story.</p>",
  },
  "corrections-policy": {
    title: "Corrections Policy",
    group: "policy",
    body: "<p>If a published story needs a correction, an editor adds a public correction on that story. The original publication time stays, and the update time changes.</p>",
  },
  "fact-check-policy": {
    title: "Fact-checking Policy",
    group: "policy",
    body: "<p>Editors check names, places and claims before publishing. This page should describe your own process. It is not a certification.</p>",
  },
};

async function image(name: string, color: string, alt: string) {
  const dir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${name}.webp`;
  const full = path.join(dir, filename);
  if (!fs.existsSync(full)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><rect width="1200" height="675" fill="${color}"/><rect width="20" height="675" fill="#c41230"/></svg>`;
    await sharp(Buffer.from(svg)).webp({ quality: 78 }).toFile(full);
  }
  const url = `/uploads/${filename}`;
  await Media.updateOne(
    { url },
    { $setOnInsert: { url, filename, mime: "image/webp", size: fs.statSync(full).size, width: 1200, height: 675, alt, type: "image", showInGallery: true } },
    { upsert: true },
  );
  return { url, alt, width: 1200, height: 675 };
}

async function main() {
  await db();
  await Article.collection.dropIndex("ArticleText").catch(() => undefined);
  await Article.syncIndexes();
  for (const person of staff) {
    const slug = person.email.split("@")[0];
    const exists = await User.findOne({ email: person.email });
    if (exists) continue;
    await User.create({
      ...person,
      passwordHash: await bcrypt.hash(person.password, 12),
      slug,
      active: true,
      bio: `${person.designation} at Bharat News 48. This is a development account.`,
    });
  }

  for (const [name, nameHi, slug, description, order, showOnHomepage] of categories) {
    await Category.updateOne(
      { slug },
      { $setOnInsert: { name, nameHi, slug, description, order, showOnHomepage, showInMenu: true, seoTitle: name, seoDescription: description } },
      { upsert: true },
    );
  }
  const politics = await Category.findOne({ slug: "politics" });
  const sports = await Category.findOne({ slug: "sports" });
  const business = await Category.findOne({ slug: "business" });
  const subs = [
    { name: "Elections", nameHi: "चुनाव", slug: "elections", parent: politics?._id },
    { name: "Cricket", nameHi: "क्रिकेट", slug: "cricket", parent: sports?._id },
    { name: "Markets", nameHi: "बाज़ार", slug: "markets", parent: business?._id },
  ];
  for (const sub of subs) {
    if (!sub.parent) continue;
    await Category.updateOne({ slug: sub.slug }, { $setOnInsert: { ...sub, showInMenu: false, showOnHomepage: false, order: 1 } }, { upsert: true });
  }

  for (const state of STATES) {
    await Location.updateOne({ type: "state", slug: state.slug }, { $setOnInsert: { type: "state", name: state.name, slug: state.slug } }, { upsert: true });
  }
  for (const city of CITIES) {
    await Location.updateOne({ type: "city", slug: city.slug }, { $setOnInsert: { type: "city", name: city.name, slug: city.slug, state: city.state } }, { upsert: true });
  }

  for (const [slug, page] of Object.entries(pages)) {
    if (!CMS_PATHS[slug]) continue;
    await CmsPage.updateOne(
      { slug },
      {
        $setOnInsert: {
          title: page.title,
          slug,
          content: page.body,
          seoTitle: page.title,
          seoDescription: page.title,
          showInFooter: true,
          footerGroup: page.group,
          status: "published",
        },
      },
      { upsert: true },
    );
  }

  if (!(await SiteSettings.exists({ key: "site" }))) {
    await SiteSettings.create({ key: "site", ...defaultSettings() });
  }

  const articleCount = await Article.countDocuments();
  const reporter = await User.findOne({ email: "reporter@bharatnews48.local" });
  const editor = await User.findOne({ email: "editor@bharatnews48.local" });
  const bySlug = async (slug: string) => Category.findOne({ slug });
  const pics = {
    red: await image("sample-red", "#8d0d22", "Sample news photograph"),
    ink: await image("sample-ink", "#12151a", "Sample news photograph"),
    city: await image("sample-city", "#3d342c", "Sample city photograph"),
    field: await image("sample-field", "#1f3d32", "Sample field photograph"),
  };
  const adImage = await image("sample-ad", "#c41230", "Advertise with Bharat News 48");

  const now = Date.now();
  const published = (hoursAgo: number) => new Date(now - hoursAgo * 60 * 60 * 1000);
  type SeedStory = {
    slug: string;
    headline: string;
    excerpt: string;
    language: string;
    category: string;
    subcategory?: string;
    state: string;
    city: string;
    flags: { isFeatured?: boolean; isBreaking?: boolean; isTrending?: boolean; isEditorsPick?: boolean };
    hours: number;
    image: { url: string; alt: string; width: number; height: number };
    tags: string[];
  };
  const stories: SeedStory[] = [
    { slug: "sample-lucknow-traffic-plan", headline: "सैंपल: लखनऊ में यातायात योजना पर संवाद", excerpt: "यह विकास के लिए रखा गया नमूना लेख है। प्रकाशन से पहले इसे हटा दें।", language: "hi", category: "uttar-pradesh", state: "Uttar Pradesh", city: "Lucknow", flags: { isFeatured: true, isBreaking: true }, hours: 2, image: pics.city, tags: ["लखनऊ", "यातायात"] },
    { slug: "sample-delhi-ncr-weather-desk", headline: "सैंपल: दिल्ली एनसीआर मौसम डेस्क", excerpt: "यह नमूना बताता है कि शहर और राज्य किसी लेख से कैसे जुड़ते हैं।", language: "hi", category: "delhi-ncr", state: "Delhi", city: "New Delhi", flags: { isFeatured: true, isTrending: true }, hours: 4, image: pics.ink, tags: ["दिल्ली", "मौसम"] },
    { slug: "sample-parliament-briefing", headline: "Sample: a parliament briefing for the desk", excerpt: "Development sample showing a national politics story, not a real report.", language: "en", category: "politics", subcategory: "elections", state: "Delhi", city: "New Delhi", flags: { isFeatured: true, isEditorsPick: true }, hours: 6, image: pics.red, tags: ["parliament", "politics"] },
    { slug: "sample-up-schools-calendar", headline: "सैंपल: उत्तर प्रदेश स्कूल कैलेंडर", excerpt: "शिक्षा श्रेणी का नमूना लेख। आंकड़े काल्पनिक हैं।", language: "hi", category: "education", state: "Uttar Pradesh", city: "Prayagraj", flags: { isEditorsPick: true }, hours: 8, image: pics.field, tags: ["शिक्षा"] },
    { slug: "sample-market-open", headline: "Sample: how a markets brief is filed", excerpt: "Development sample for the business desk. Figures are invented.", language: "en", category: "business", subcategory: "markets", state: "Maharashtra", city: "Mumbai", flags: { isTrending: true }, hours: 10, image: pics.ink, tags: ["markets", "mumbai"] },
    { slug: "sample-cricket-preview", headline: "सैंपल: क्रिकेट प्रीव्यू डेस्क", excerpt: "खेल उपश्रेणी का नमूना। यह मैच रिपोर्ट नहीं है।", language: "hi", category: "sports", subcategory: "cricket", state: "Maharashtra", city: "Mumbai", flags: { isTrending: true, isBreaking: true }, hours: 12, image: pics.field, tags: ["क्रिकेट"] },
    { slug: "sample-world-desk", headline: "Sample: an international desk note", excerpt: "Development sample for the international section.", language: "en", category: "international", state: "", city: "", flags: {}, hours: 14, image: pics.red, tags: ["world"] },
    { slug: "sample-tech-policy", headline: "सैंपल: तकनीक नीति पर नोट", excerpt: "टेक्नोलॉजी श्रेणी का नमूना लेख।", language: "hi", category: "technology", state: "Karnataka", city: "Bengaluru", flags: {}, hours: 16, image: pics.ink, tags: ["तकनीक"] },
    { slug: "sample-film-desk", headline: "Sample: entertainment desk copy", excerpt: "Development sample for the entertainment section.", language: "en", category: "entertainment", state: "Maharashtra", city: "Mumbai", flags: {}, hours: 18, image: pics.city, tags: ["films"] },
    { slug: "sample-city-crime-note", headline: "सैंपल: शहर अपराध डेस्क नोट", excerpt: "अपराध श्रेणी का नमूना। इसमें कोई वास्तविक मामला नहीं है।", language: "hi", category: "crime", state: "Uttar Pradesh", city: "Kanpur", flags: {}, hours: 20, image: pics.ink, tags: ["कानपुर"] },
    { slug: "sample-lifestyle-column", headline: "Sample: a lifestyle column", excerpt: "Development sample for the lifestyle section.", language: "en", category: "lifestyle", state: "Rajasthan", city: "Jaipur", flags: {}, hours: 22, image: pics.field, tags: ["jaipur"] },
    { slug: "sample-national-roundup", headline: "सैंपल: राष्ट्रीय राउंडअप", excerpt: "राष्ट्रीय खंड का नमूना लेख।", language: "hi", category: "national", state: "", city: "", flags: { isFeatured: false }, hours: 26, image: pics.red, tags: ["भारत"] },
  ];

  const body = (title: string) =>
    `<h1>${title}</h1><p>This is sample copy created so the newsroom, search and sitemaps can be tried during development. It is not a report of a real event. Remove sample stories from the dashboard before a public launch.</p><h2>What an editor checks</h2><h3>Desk notes</h3><h4>Place and category</h4><h5>Language</h5><h6>Headline style</h6><ul><li>Headline, place and category</li><li>Short description</li><li>Whether the story should be featured, breaking or an editor's pick</li></ul><blockquote><p>Corrections, when needed, are written on the story itself.</p></blockquote>`;

  const extras = [
    ["national", "सैंपल: राष्ट्रीय डेस्क नोट दो", "hi"],
    ["national", "सैंपल: राष्ट्रीय डेस्क नोट तीन", "hi"],
    ["national", "Sample: national desk note four", "en"],
    ["national", "सैंपल: राष्ट्रीय डेस्क नोट पाँच", "hi"],
    ["national", "Sample: national desk note six", "en"],
    ["international", "सैंपल: अंतरराष्ट्रीय डेस्क नोट दो", "hi"],
    ["international", "Sample: international desk note three", "en"],
    ["international", "सैंपल: अंतरराष्ट्रीय डेस्क नोट चार", "hi"],
    ["international", "Sample: international desk note five", "en"],
    ["international", "सैंपल: अंतरराष्ट्रीय डेस्क नोट छह", "hi"],
    ["uttar-pradesh", "सैंपल: उत्तर प्रदेश डेस्क नोट दो", "hi"],
    ["uttar-pradesh", "सैंपल: उत्तर प्रदेश डेस्क नोट तीन", "hi"],
    ["uttar-pradesh", "Sample: Uttar Pradesh desk note four", "en"],
    ["uttar-pradesh", "सैंपल: उत्तर प्रदेश डेस्क नोट पाँच", "hi"],
    ["delhi-ncr", "सैंपल: दिल्ली डेस्क नोट दो", "hi"],
    ["delhi-ncr", "Sample: Delhi desk note three", "en"],
    ["delhi-ncr", "सैंपल: दिल्ली डेस्क नोट चार", "hi"],
    ["delhi-ncr", "सैंपल: दिल्ली डेस्क नोट पाँच", "hi"],
    ["politics", "सैंपल: राजनीति डेस्क नोट दो", "hi"],
    ["politics", "Sample: politics desk note three", "en"],
    ["politics", "सैंपल: राजनीति डेस्क नोट चार", "hi"],
    ["politics", "सैंपल: राजनीति डेस्क नोट पाँच", "hi"],
    ["business", "सैंपल: कारोबार डेस्क नोट दो", "hi"],
    ["business", "Sample: business desk note three", "en"],
    ["business", "सैंपल: कारोबार डेस्क नोट चार", "hi"],
    ["business", "सैंपल: कारोबार डेस्क नोट पाँच", "hi"],
    ["sports", "सैंपल: खेल डेस्क नोट दो", "hi"],
    ["sports", "Sample: sports desk note three", "en"],
    ["sports", "सैंपल: खेल डेस्क नोट चार", "hi"],
    ["sports", "सैंपल: खेल डेस्क नोट पाँच", "hi"],
  ] as const;
  const swatches = [pics.red, pics.ink, pics.city, pics.field];
  extras.forEach((item, index) => {
    const [category, headline, language] = item;
    stories.push({
      slug: `sample-fill-${category}-${index + 1}`,
      headline,
      excerpt: language === "hi" ? "यह विकास के लिए रखा गया नमूना लेख है। प्रकाशन से पहले इसे हटा दें।" : "Development sample so the section looks full. Remove it before a public launch.",
      language,
      category,
      subcategory: "",
      state: "",
      city: "",
      flags: {},
      hours: 30 + index,
      image: swatches[index % swatches.length],
      tags: ["sample"],
    });
  });

  let added = 0;
  for (const story of stories) {
    if (await Article.exists({ slug: story.slug })) continue;
    const category = await bySlug(story.category);
    const subcategory = story.subcategory ? await bySlug(story.subcategory) : null;
    await Article.create({
      headline: story.headline,
      slug: story.slug,
      excerpt: story.excerpt,
      content: body(story.headline),
      contentText: `${story.excerpt} This is sample copy created so the newsroom, search and sitemaps can be tried during development. It is not a report of a real event.`,
      featuredImage: { ...story.image, alt: story.headline },
      gallery: [story.image],
      category: category?._id,
      subcategory: subcategory?._id || null,
      state: story.state,
      city: story.city,
      author: reporter?._id,
      editor: editor?._id,
      tags: story.tags,
      seoTitle: story.headline.slice(0, 70),
      seoDescription: story.excerpt.slice(0, 160),
      focusKeyword: story.tags[0] || "",
      language: story.language,
      status: "published",
      publishedAt: published(story.hours),
      isFeatured: Boolean(story.flags.isFeatured),
      isBreaking: Boolean(story.flags.isBreaking),
      isTrending: Boolean(story.flags.isTrending),
      isEditorsPick: Boolean(story.flags.isEditorsPick),
      views: 20 + story.hours,
      readingTime: 2,
      isSample: true,
    });
    added += 1;
  }

  if (!(await Article.exists({ slug: "sample-reporter-draft" }))) await Article.create({
    headline: "सैंपल ड्राफ्ट: रिपोर्टर की अधूरी खबर",
    slug: "sample-reporter-draft",
    excerpt: "यह ड्राफ्ट समीक्षा में नहीं गया है।",
    content: "<p>Reporter draft used to try the submit button.</p>",
    contentText: "Reporter draft used to try the submit button.",
    category: (await bySlug("national"))?._id,
    author: reporter?._id,
    language: "hi",
    status: "draft",
    isSample: true,
    readingTime: 1,
  });
  if (!(await Article.exists({ slug: "sample-pending-review" }))) await Article.create({
    headline: "Sample: story waiting for an editor",
    slug: "sample-pending-review",
    excerpt: "This sample is in the review queue.",
    content: body("Sample: story waiting for an editor"),
    contentText: "This sample is in the review queue. This is sample copy created so the newsroom can be tried.",
    category: (await bySlug("politics"))?._id,
    author: reporter?._id,
    language: "en",
    status: "pending_review",
    isSample: true,
    readingTime: 2,
    featuredImage: { ...pics.red, alt: "Sample: story waiting for an editor" },
  });
  if (!(await Article.exists({ slug: "sample-scheduled-story" }))) await Article.create({
    headline: "Sample: scheduled for tomorrow morning",
    slug: "sample-scheduled-story",
    excerpt: "This sample should publish itself once the scheduled time passes.",
    content: body("Sample: scheduled for tomorrow morning"),
    contentText: "This sample should publish itself once the scheduled time passes. This is sample copy.",
    category: (await bySlug("business"))?._id,
    author: editor?._id,
    language: "en",
    status: "scheduled",
    scheduledAt: new Date(now + 26 * 60 * 60 * 1000),
    isSample: true,
    readingTime: 2,
    featuredImage: { ...pics.ink, alt: "Sample: scheduled for tomorrow morning" },
  });

  const ticker = await Article.find({ slug: { $in: ["sample-lucknow-traffic-plan", "sample-cricket-preview", "sample-delhi-ncr-weather-desk"] } });
  for (const [index, article] of ticker.entries()) {
    const href = `/news/${article.slug}`;
    if (await BreakingItem.exists({ href })) continue;
    await BreakingItem.create({ headline: article.headline, href, priority: 30 - index, active: true, language: article.language });
  }

  const first = await Article.findOne({ slug: "sample-lucknow-traffic-plan" });
  if (first) {
    await Comment.create({ article: first._id, name: "Reader", email: "reader@example.com", body: "Sample comment waiting for moderation.", status: "pending" });
  }
  if (!(await Advertisement.exists({}))) {
    await Advertisement.create({
      name: "House ad: advertise",
      placement: "homepage_sidebar",
      imageUrl: adImage.url,
      linkUrl: "/advertise",
      alt: "Advertise with Bharat News 48",
      active: true,
    });
  }
  console.log(`Sample newsroom is ready. Added ${added} stories. Articles before this run: ${articleCount}.`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
