"use client";
import Link from "next/link";
import { useBeta } from "./hooks";

/** Header link to the JoJo's list; only with the beta on. */
export function OwnListLink() {
  if (!useBeta()) return null;
  return <Link href="/oma" className="flex h-11 items-center text-small font-bold text-accent">Oma lista</Link>;
}
