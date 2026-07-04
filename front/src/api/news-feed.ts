import axios from 'axios';
import { useMemo } from 'react';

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

export function useNewsFeedApi() {
  return useMemo(() => {
    const client = axios.create({
      baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const newsFeedApi = {
      async queryNewsFeed(
        request: NewsFeedQueryRequest,
      ): Promise<NewsFeedQueryResponse> {
        // Каждый вызов queryNewsFeed получает параметры пагинации:
        // count = размер страницы (сколько строк хотим получить),
        // offset = с какого индекса начинать в общем списке.
        // Это и есть "окно" для бесконечного скролла.
        const response = await client.post<NewsFeedQueryResponse>(
          '/query-news-feed',
          request,
        );

        return response.data;
      },
    };

    return { newsFeedApi };
  }, []);
}
