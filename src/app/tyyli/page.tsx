import type { Metadata } from "next";
import { StyleGuide } from "@/features/styleguide/StyleGuide";

export const metadata: Metadata = { title: "Tyyliopas", robots: { index: false } };

export default function StylePage() {
  return <StyleGuide />;
}
