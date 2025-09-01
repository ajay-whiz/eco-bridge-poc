export default ({ env }) => ({
  // Other admin-related configurations go here
  // (see docs.strapi.io/cms/configurations/admin-panel)
'preview-button': {
    config: {
      contentTypes: [
        {
          uid: 'api::page-info.page-info',
          draft: {
            url: env('UI_ENDPOINT')+'/preview',
            query: {
              documentId: '{documentId}',
              moduleType: 'Page info',
              secret: env('STRAPI_PREVIEW_SECRET'),
              urlType:'draft',
              locale: '{locale}'
            },
          },
          published: {
            url: env('UI_ENDPOINT')+'/preview',
            query: {
              documentId: '{documentId}',
              moduleType: 'Page info',
              urlType:'live',
              locale: '{locale}'
            },
          }
        }
      ],
    },
  },
  'auto-slug-manager': {
    enabled: true,
    config: {
      enabled: true,                    // Enable/disable plugin globally
      sourceField: 'title',             // Primary field to generate slug from
      fallbackField: 'name',            // Fallback field if primary is empty
      handleRichText: true,             // Process Rich Text (blocks) fields
      addSuffixForUnique: true,         // Add suffixes for uniqueness
      supportCyrillic: true,            // Support Cyrillic transliteration
      updateExistingSlugs: true,        // Update existing slugs when title changes
      slugifyOptions: {
        lower: true,
        strict: true,
        locale: 'ru'
      }
    }
  },
    'sw-content-manager': {
    enabled: true,
    resolve: './src/plugins/sw-content-manager'
  }

});