"use client";

/**
 * Embedded Sanity Studio, mounted at /studio-admin (brief §10.1).
 * "use client" lets the Next.js route pass this config to <NextStudio />.
 */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId, studioBasePath } from "./lib/sanity/env";
import { SINGLETONS, schemaTypes } from "./lib/sanity/schemas";
import { structure } from "./lib/sanity/structure";

const singletons = new Set<string>(SINGLETONS);

export default defineConfig({
  name: "beazyn",
  title: "Beazyn",
  basePath: studioBasePath,
  // A syntactically valid stand-in keeps the build working before a project exists.
  projectId: projectId || "unconfigured",
  dataset,
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
  schema: {
    types: schemaTypes,
    // Singletons can't be created from "New document".
    templates: (templates) => templates.filter(({ schemaType }) => !singletons.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      singletons.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
});
