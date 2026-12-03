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
      <h1 className="font-serif text-4xl">{article ? "Edit story" : "New story"}</h1>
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
