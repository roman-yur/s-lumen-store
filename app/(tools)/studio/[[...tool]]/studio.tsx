"use client";

import { NextStudio } from "next-sanity/studio";
import config from "@/sanity/sanity.config";

/**
 * Client wrapper: the Studio config imports `sanity`, which must not be pulled
 * into the server component graph.
 */
export function Studio() {
  return <NextStudio config={config} />;
}
