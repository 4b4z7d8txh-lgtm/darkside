"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { Select } from "@/components/ui/field";
import { REGIONS } from "@/lib/support/regions";
import { useRegion } from "./use-region";

export function RegionSelect() {
  const t = useTranslations("Support");
  const { ready, region, choose } = useRegion();
  const id = useId();
  return (
    <div className="max-w-sm">
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {t("country")}
      </label>
      <Select
        id={id}
        value={region.id}
        // A choice made before the page is ready would be lost.
        disabled={!ready}
        onChange={(event) => choose(event.target.value)}
      >
        {REGIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
