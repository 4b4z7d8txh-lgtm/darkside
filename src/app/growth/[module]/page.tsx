import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GrowthLink } from "@/components/growth/growth-link";
import { ModuleView } from "@/components/growth/module-view";
import { Container, PageHeader } from "@/components/ui/page";
import { getModule } from "@/content";
import { findModule } from "@/lib/growth/modules";
import { getCitations } from "@/lib/instruments/registry";

type Props = PageProps<"/growth/[module]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = findModule((await params).module);
  if (!found) return {};
  const text = getModule(found.id);
  return { title: text.title, description: text.summary };
}

export default async function ModulePage({ params }: Props) {
  const found = findModule((await params).module);
  if (!found) notFound();
  const text = getModule(found.id);
  return (
    <Container>
      <GrowthLink />
      <PageHeader title={text.title} intro={text.summary} />
      <ModuleView module={found.id} citations={getCitations()} />
    </Container>
  );
}
