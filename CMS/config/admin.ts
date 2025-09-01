export default ({ env }) => ({
  auth: {
    secret: env('ADMIN_JWT_SECRET'),
  },
  apiToken: {
    salt: env('API_TOKEN_SALT'),
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT'),
    },
  },
  secrets: {
    encryptionKey: env('ENCRYPTION_KEY'),
  },
  flags: {
    nps: env.bool('FLAG_NPS', true),
    promoteEE: env.bool('FLAG_PROMOTE_EE', true),
  },
  preview: {
    enabled: true,
    config: {
      allowedOrigins: [env("UI_ENDPOINT")], // e.g. http://localhost:4000
      async handler(uid, { documentId, locale, status }) {
        const document = await strapi.documents(uid).findOne({ documentId });
        const pathname = getPreviewPathname(uid, { locale, document });
        if (!pathname) return null;

        // const previewUrl = `${env("UI_ENDPOINT")}/preview?secret=${env("PREVIEW_SECRET")}&status=${status}&path=${pathname}`;
        const previewUrl = `${env("UI_ENDPOINT")}/wp-cms/magazine-story`;
        console.log("Generated preview URL:", previewUrl);
        return previewUrl;
      }
    },
  },
});

const getPreviewPathname = (uid, { locale, document }) => {
  switch (uid) {
    case "api::story.story":
      return document.slug === "homepage"
        ? `/${locale}`
        : `/${document.slug}`;
    case "api::author.author":
      return `/blog/${document.slug}`;
    default:
      return null;
  }
};
