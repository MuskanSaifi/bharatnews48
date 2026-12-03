import { CategoryManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { getCategories } from "@/server/queries";

export const metadata = { title: "Categories" };

export default async function Page() {
  const access = await requireStaffPage(["categories.view", "categories.edit", "categories.create"]);
  if (access.forbidden) return <Forbidden />;
  const categories = await getCategories();
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Categories</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
