import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { getImage } from "astro:assets";

const defaultImage = {
  src: "/og-image.png",
  alt: "CoD Xenon",
  width: 1200,
  height: 630,
  type: "image/png",
};

export const onRequest = defineRouteMiddleware(async (context) => {
  const { entry, head } = context.locals.starlightRoute;
  const artwork = entry.data.shareImage;
  let image = defaultImage;
  if (artwork) {
    // Social cards display around 1200px wide; larger sources only add weight.
    const width = Math.min(artwork.file.width, 1200);
    const optimized = await getImage({
      src: artwork.file,
      width,
      format: "jpeg",
      quality: 85,
    });
    image = {
      src: optimized.src,
      alt: artwork.alt,
      width,
      height: Math.round((artwork.file.height / artwork.file.width) * width),
      type: "image/jpeg",
    };
  }
  const imageUrl = new URL(image.src, context.site ?? context.url).href;
  const properties = {
    "og:image": imageUrl,
    "og:image:alt": image.alt,
    "og:image:width": String(image.width),
    "og:image:height": String(image.height),
    "og:image:type": image.type,
  };

  for (const [property, content] of Object.entries(properties)) {
    head.push({ tag: "meta", attrs: { property, content } });
  }
  head.push(
    { tag: "meta", attrs: { name: "twitter:image", content: imageUrl } },
    { tag: "meta", attrs: { name: "twitter:image:alt", content: image.alt } },
  );
});
