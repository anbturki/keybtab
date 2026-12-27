import { LessonRoute } from "@/components/lessons/lesson-route";
import { LESSON_IDS } from "@/lib/lessons/curriculum";

export const dynamicParams = false;

export function generateStaticParams() {
  return LESSON_IDS.map((id) => ({ id }));
}

export default async function LessonPage({
  params,
}: PageProps<"/lesson/[id]">) {
  const { id } = await params;
  return <LessonRoute id={id} />;
}
