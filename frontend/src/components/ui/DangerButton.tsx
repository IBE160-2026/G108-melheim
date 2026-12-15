import type { ComponentProps } from "react";
import { PrimaryButton } from "./PrimaryButton";

/** The danger pressable (DESIGN.md, `button-danger`), such as «Slett». Rose fill. */
export function DangerButton(props: Omit<ComponentProps<typeof PrimaryButton>, "tone">) {
  return <PrimaryButton {...props} tone="danger" />;
}
