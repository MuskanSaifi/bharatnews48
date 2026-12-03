import { StoryEditor } from "@/app/admin/(desk)/news/editor";

export const metadata = { title: "Edit story" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StoryEditor id={id} />;
}
