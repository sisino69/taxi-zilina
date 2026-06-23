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
  const sameAs = [...(config.sameAs || [])];
  if (config.googleMapsUrl && !sameAs.includes(config.googleMapsUrl)) {
    sameAs.push(config.googleMapsUrl);
  }

  const schema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "TaxiService"],
    name: config.siteName,
    legalName: config.business?.legalName || config.siteName,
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
    sameAs: sameAs.filter(Boolean),
  };

  if (config.business?.ico) {
    schema.identifier = {
      "@type": "PropertyValue",
      name: "IČO",
      value: config.business.ico,
    };
  }

  const reviews = (config.reviews || []).filter((r) => r.author && r.text);
  if (reviews.length) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: (
        reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length
      ).toFixed(1),
      reviewCount: reviews.length,
    };
    schema.review = reviews.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      reviewRating: { "@type": "Rating", ratingValue: r.rating || 5 },
      reviewBody: r.text,
    }));
  }

  return schema;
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

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: config.siteName,
    url: siteUrl,
    description: config.tagline,
    inLanguage: "sk-SK",
    publisher: { "@type": "Organization", name: config.siteName },
  };
}
