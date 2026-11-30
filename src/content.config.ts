import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { z } from "astro/zod";
import { games, publishedGames } from "./games.mjs";

const hidden = games.filter((game) => !publishedGames.includes(game.id));
export const collections = {
  docs: defineCollection({
    loader: glob({
      base: "./src/content/docs",
      pattern: [
        "**/[^_]*.{md,mdx}",
        ...hidden.map(({ id }) => `!games/${id}/**`),
      ],
    }),
    schema: docsSchema({
      extend: ({ image }) =>
        z.object({
          // Social preview artwork; defaults to /og-image.png.
          shareImage: z
            .object({ file: image(), alt: z.string().min(1) })
            .optional(),
        }),
    }),
  }),
};
