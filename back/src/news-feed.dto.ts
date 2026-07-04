export interface NewsFeedQueryRequest {
  from: string | null;
  to: string | null;
  count: number;
  offset: number;
}

export interface NewsFeedItemDto {
  id: string;
  date: string | null;
  content: string;
}

export interface NewsFeedQueryResponse {
  items: NewsFeedItemDto[];
}
