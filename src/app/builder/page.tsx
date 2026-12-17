import type { Metadata } from "next";
import { BuilderApp } from "@/components/builder/BuilderApp";
import { getApiUrl } from "@/lib/api-url";

export const metadata: Metadata = {
  title: "Builder",
  robots: { index: false, follow: false },
};

export default function BuilderPage() {
  return <BuilderApp apiUrl={getApiUrl()} />;
}
