import type { Route } from "next";
import Link from "next/link";
import type { Finding } from "@/content/en-GB/constructs";
import type { Citations } from "@/lib/instruments/registry";

/** A short citation that leads to the full source on the Methods page. */
export function Cite({ source, citations }: { source: string; citations: Citations }) {
  return (
    <Link href={`/methods#ref-${source}` as Route} className="link whitespace-nowrap">
      {citations[source] ?? source}
    </Link>
  );
}

export function FindingList({
  findings,
  citations,
}: {
  findings: readonly Finding[];
  citations: Citations;
}) {
  return (
    <ul className="space-y-3">
      {findings.map((finding) => (
        <li key={finding.text}>
          {finding.text} (<Cite source={finding.source} citations={citations} />)
        </li>
      ))}
    </ul>
  );
}
