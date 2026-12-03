import { Header, Footer } from "@/components/site/chrome";
import { sectionOn } from "@/lib/constants";
import { isStaff } from "@/lib/permissions";
import { sessionUser } from "@/server/guard";
import { getBreakingTicker, getFooterPages, getLang, getMenuCategories, getSettings } from "@/server/queries";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, lang, categories, breaking, pages, user] = await Promise.all([
    getSettings(),
    getLang(),
    getMenuCategories(),
    getBreakingTicker(),
    getFooterPages(),
    sessionUser(),
  ]);
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header
        settings={settings}
        lang={lang}
        categories={categories}
        breaking={breaking}
        showTicker={sectionOn(settings.homepageSections, "ticker")}
        role={user && isStaff(user.role) ? user.role : user?.role}
      />
      <main id="content" className="flex-1">{children}</main>
      <Footer settings={settings} lang={lang} pages={pages} />
    </div>
  );
}
