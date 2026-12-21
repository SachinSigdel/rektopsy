import { SITE_URL } from "@/lib/site";

// Small builders for schema.org structured data (JSON-LD), shared by the pages that
// don't have their own. Only facts that are also on the page go in here.
export const ORG = { "@type": "Organization", name: "Rektopsy", url: SITE_URL };

export function breadcrumb(name: string, path: string) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Rektopsy", item: SITE_URL },
      { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
    ],
  };
}

export const FREE = { "@type": "Offer", price: "0", priceCurrency: "USD" };
