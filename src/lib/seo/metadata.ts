import type { Metadata } from "next";
import { siteUrl } from "@/lib/config";

export interface PageMetadataInput {
  title: string;
  description: string;
  /** Route path, e.g. "/condominios/reserva-manaca/" (trailing slash optional). */
  path: string;
}

const SITE_NAME = "Jardim das Perdizes Broker";
/**
 * Metadata factory: title + description + a single absolute canonical
 * assembled from siteUrl() (plan 01-01), plus OpenGraph + Twitter cards and
 * crawlable robots defaults. Trailing-slash-safe join.
 */
export function buildPageMetadata({
  title,
  description,
  path,
}: PageMetadataInput): Metadata {
  const base = siteUrl().replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const canonical = cleanPath === "/" ? `${base}/` : `${base}/${cleanPath.replace(/^\/+|\/+$/g, "")}/`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "pt_BR",
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}
