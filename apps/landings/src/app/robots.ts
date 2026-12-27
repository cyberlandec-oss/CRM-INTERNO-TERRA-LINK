import type { MetadataRoute } from "next";

/**
 * Los buscadores no rastrean nada de este dominio. Los lectores de vista previa de LinkedIn y Meta sí pueden leer
 * la página para armar la tarjeta del anuncio (título e imagen); igual no la indexan (X-Robots-Tag: noindex).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ["LinkedInBot", "facebookexternalhit", "Facebot"], allow: "/" },
      { userAgent: "*", disallow: "/" },
    ],
  };
}
