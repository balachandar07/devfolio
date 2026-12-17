import { primaryButtonClass, renderButton, type ButtonComponentProps } from "@/components/ui/button";

export function PrimaryButton(props: ButtonComponentProps) {
  return renderButton(primaryButtonClass, props);
}
