
export  interface CMSPayload{
    "populate": string;
    "filters[category]": string;
    "filters[url_slug]": string;
    "filters[publishedAt][$notNull]":boolean;
    "publicationState": string;
    "filters[url_slug][$ne]": string
}