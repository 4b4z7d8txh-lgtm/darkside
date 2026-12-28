import type { Metadata, Route } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ExerciseView } from "@/components/growth/exercise-view";
import { GrowthLink } from "@/components/growth/growth-link";
import { Container, PageHeader } from "@/components/ui/page";
import { getExercise, getModule } from "@/content";
import { findExercise } from "@/lib/growth/modules";
import { getCitations } from "@/lib/instruments/registry";

type Props = PageProps<"/growth/[module]/[exercise]">;

async function load({ params }: Props) {
  const { module, exercise } = await params;
  const found = findExercise(exercise);
  return found?.module.id === module ? found : undefined;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await load(props);
  if (!found) return {};
  const text = getExercise(found.exercise.id);
  return { title: text.title, description: text.intro };
}

export default async function ExercisePage(props: Props) {
  const found = await load(props);
  if (!found) notFound();
  const t = await getTranslations("Growth.exercise");
  const { module, exercise } = found;
  const text = getExercise(exercise.id);
  return (
    <Container>
      <GrowthLink href={`/growth/${module.id}` as Route}>{getModule(module.id).title}</GrowthLink>
      <PageHeader title={text.title} intro={text.intro}>
        <p className="mt-2 text-muted">
          {t(`kind.${exercise.kind}`)}.{" "}
          {t("length", { minutes: exercise.minutes, days: exercise.days ?? 1 })}.
        </p>
      </PageHeader>
      <ExerciseView module={module.id} exercise={exercise.id} citations={getCitations()} />
    </Container>
  );
}
