export interface StoryCardsConfig {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  sub_category:string;
  featured_image:Image;
  author: AuthorConfig;
}

export interface Image {
    url : string
}
export interface AuthorConfig {
  name: string;
  bio: string;
  avatar: Image;
  credentials:string
}
