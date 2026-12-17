import { renderButton, secondaryButtonClass, type ButtonComponentProps } from "@/components/ui/button";

export function SecondaryButton(props: ButtonComponentProps) {
  return renderButton(secondaryButtonClass, props);
}
