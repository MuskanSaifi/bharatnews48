import { notFound } from "next/navigation";
import { ArticleForm } from "@/components/admin/article-form";
import { Forbidden } from "@/components/admin/shell";
import { CITIES, STATES } from "@/lib/constants";
import { requireStaffPage } from "@/server/guard";
import { adminArticle, getCategories, listUsers } from "@/server/queries";

export async function StoryEditor({ id }: { id?: string }) {
  const access = await requireStaffPage(["news.create", "news.edit", "news.edit.own", "news.seo"]);
  if (access.forbidden) return <Forbidden />;
  const article = id ? await adminArticle(id) : null;
  if (id && !article) notFound();
  if (article && access.user.role === "reporter" && article.authorId !== access.user.id) return <Forbidden />;
  const [categories, users] = await Promise.all([getCategories(), listUsers()]);
  const authors = users.filter((user) => ["reporter", "editor", "admin", "superadmin"].includes(user.role));
  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xs font-bold tracking-[0.16em] text-signal uppercase">Story desk</p>
        <h1 className="mt-1 font-serif text-4xl">{article ? "Edit story" : "New story"}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">Save keeps a private draft. The website shows the story only after Publish. Fill the headline, a short description, the full story, and a category first.</p>
      </div>
      <ArticleForm
        article={article}
        categories={categories}
        authors={authors}
        role={access.user.role}
        states={STATES.map((state) => state.name)}
        cities={CITIES.map((city) => city.name)}
      />
    </div>
  );
}
