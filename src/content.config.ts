import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { projectSchema } from "./lib/schemas.js";

// The schema lives in src/lib/schemas.js, where the unit tests can reach it.
const projects = defineCollection({
  loader: glob({ pattern: "*/*.md", base: "./src/content/projects" }),
  schema: projectSchema,
});

export const collections = { projects };
