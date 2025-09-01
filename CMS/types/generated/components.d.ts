import type { Schema, Struct } from '@strapi/strapi';

export interface SharedStoryAuthor extends Struct.ComponentSchema {
  collectionName: 'components_shared_story_authors';
  info: {
    displayName: 'Story Author';
  };
  attributes: {
    author_introduction: Schema.Attribute.RichText;
    desgination: Schema.Attribute.String;
    name: Schema.Attribute.String;
    profile_image: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
  };
}

export interface TemplatesCards extends Struct.ComponentSchema {
  collectionName: 'components_templates_cards';
  info: {
    displayName: 'Cards';
  };
  attributes: {};
}

export interface TemplatesEditor extends Struct.ComponentSchema {
  collectionName: 'components_templates_editors';
  info: {
    displayName: 'Editor';
  };
  attributes: {
    editor: Schema.Attribute.RichText &
      Schema.Attribute.CustomField<
        'plugin::ckeditor5.CKEditor',
        {
          preset: 'defaultMarkdown';
        }
      >;
  };
}

export interface TemplatesImage extends Struct.ComponentSchema {
  collectionName: 'components_templates_images';
  info: {
    displayName: 'Image';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
  };
}

export interface TemplatesVideo extends Struct.ComponentSchema {
  collectionName: 'components_templates_videos';
  info: {
    displayName: 'Video';
  };
  attributes: {
    video: Schema.Attribute.Media<'videos', true>;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'shared.story-author': SharedStoryAuthor;
      'templates.cards': TemplatesCards;
      'templates.editor': TemplatesEditor;
      'templates.image': TemplatesImage;
      'templates.video': TemplatesVideo;
    }
  }
}
