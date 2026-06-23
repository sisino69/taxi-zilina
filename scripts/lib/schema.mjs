import { config, locations, siteUrl, pageUrl } from "./utils.mjs";

export function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.schemaUrl ?? pageUrl(item.href.replace(/^\//, "")),
    })),
  };
}

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "TaxiService"],
    name: config.siteName,
    url: siteUrl,
    telephone: config.phone,
    email: config.email,
    priceRange: `${config.priceFrom} ${config.priceUnit}`,
    image: `${siteUrl}/assets/og-default.svg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: config.address.street,
      addressLocality: config.address.city,
      postalCode: config.address.postalCode,
      addressCountry: config.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: config.geo.latitude,
      longitude: config.geo.longitude,
    },
    openingHours: config.openingHours,
    areaServed: locations.map((loc) => ({ "@type": "City", name: loc.name })),
    sameAs: [],
  };
}

export function faqSchema(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

export function serviceSchema(name, description) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    provider: {
      "@type": "TaxiService",
      name: config.siteName,
      telephone: config.phone,
    },
    areaServed: { "@type": "AdministrativeArea", name: "Žilinský kraj" },
  };
}
