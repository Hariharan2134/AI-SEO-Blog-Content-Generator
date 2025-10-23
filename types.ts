
export interface TextContent {
  type: 'text';
  content: string;
}

export interface ImageContent {
  type: 'image';
  src: string;
  alt: string;
}

export type BlogContent = TextContent | ImageContent;
