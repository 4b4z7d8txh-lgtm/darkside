import {
  Compass,
  Eye,
  Handshake,
  HeartHandshake,
  MessagesSquare,
  Waves,
  type LucideIcon,
} from "lucide-react";
import type { ComponentProps } from "react";
import type { ModuleId } from "@/lib/growth/modules";

const ICONS: Record<ModuleId, LucideIcon> = {
  perspective: Eye,
  emotions: Waves,
  repair: Handshake,
  communication: MessagesSquare,
  values: Compass,
  "self-compassion": HeartHandshake,
};

/** Always next to the module's name, so it never has to carry the meaning alone. */
export function ModuleIcon({
  module,
  ...props
}: { module: ModuleId } & ComponentProps<LucideIcon>) {
  const Icon = ICONS[module];
  return <Icon aria-hidden="true" {...props} />;
}
