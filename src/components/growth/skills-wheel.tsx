import type { ModuleProgress } from "@/lib/growth/progress";
import { ModuleIcon } from "./module-icon";

const SIZE = 320;
const CENTRE = SIZE / 2;
const INNER = 30;
const OUTER = 122;
/** Gap between cells, in the same units as the drawing. */
const GAP = 4;
const OPACITY = [1, 0.8, 0.6];

const point = (radius: number, angle: number) =>
  `${(CENTRE + radius * Math.sin(angle)).toFixed(2)} ${(CENTRE - radius * Math.cos(angle)).toFixed(2)}`;

/** One cell: a slice of a ring, with an even gap on every side. */
function cellPath(from: number, to: number, inner: number, outer: number): string {
  const trim = (radius: number) => GAP / 2 / radius;
  const [a, b] = [from + trim(outer), to - trim(outer)];
  const [c, d] = [to - trim(inner), from + trim(inner)];
  return [
    `M ${point(outer, a)}`,
    `A ${outer} ${outer} 0 0 1 ${point(outer, b)}`,
    `L ${point(inner, c)}`,
    `A ${inner} ${inner} 0 0 0 ${point(inner, d)}`,
    "Z",
  ].join(" ");
}

/**
 * A round window with one pane per exercise. Panes fill from the middle and stay filled. The
 * same numbers are written on the module cards, so this drawing is hidden from screen readers.
 */
export function SkillsWheel({ progress }: { progress: ModuleProgress[] }) {
  const slice = (2 * Math.PI) / progress.length;
  return (
    <svg viewBox={`0 20 ${SIZE} ${SIZE - 40}`} aria-hidden="true" className="mx-auto w-full max-w-72">
      {progress.map(({ module, tried, total }, i) => {
        const depth = (OUTER - INNER) / total;
        const middle = (i + 0.5) * slice;
        const [x, y] = point(141, middle).split(" ").map(Number);
        return (
          <g key={module}>
            {Array.from({ length: total }, (_, ring) => (
              <path
                key={ring}
                d={cellPath(
                  i * slice,
                  (i + 1) * slice,
                  INNER + ring * depth + GAP / 2,
                  INNER + (ring + 1) * depth - GAP / 2,
                )}
                fill={ring < tried ? "var(--chart-you)" : "var(--sunken)"}
                fillOpacity={ring < tried ? OPACITY[ring % OPACITY.length] : 1}
                stroke={ring < tried ? "none" : "var(--line)"}
                className="transition-[fill] duration-500"
              />
            ))}
            <ModuleIcon
              module={module}
              x={(x ?? 0) - 11}
              y={(y ?? 0) - 11}
              width={22}
              height={22}
              className="text-muted"
            />
          </g>
        );
      })}
    </svg>
  );
}
