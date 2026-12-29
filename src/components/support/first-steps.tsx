"use client";

import { useTranslations } from "next-intl";
import { useRegion } from "./use-region";

/** Where to go for help that isn't urgent, for the chosen country. */
export function FirstSteps() {
  const t = useTranslations("ProfessionalHelp.where");
  const { region } = useRegion();
  const steps = region.firstSteps ?? [{ title: t("doctor"), body: t("doctorBody") }];
  return (
    <ul className="space-y-4">
      {steps.map((step) => (
        <li key={step.title}>
          <h3 className="text-lg font-bold">{step.title}</h3>
          <p>{step.body}</p>
          {"link" in step && step.link ? (
            <a href={step.link.url} className="link inline-flex min-h-11 items-center">
              {step.link.label}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
