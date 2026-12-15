import type { ComponentProps } from "react";
import { PrimaryButton } from "./PrimaryButton";

/** The secondary pressable (DESIGN.md, `button-secondary`), such as «Avbryt». */
export function SecondaryButton(props: Omit<ComponentProps<typeof PrimaryButton>, "tone">) {
  return <PrimaryButton {...props} tone="secondary" />;
}
