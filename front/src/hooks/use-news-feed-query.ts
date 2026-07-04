import { useInfiniteQuery } from '@tanstack/react-query';
import { useNewsFeedApi } from '../api/news-feed';

export const NEWS_FEED_PAGE_SIZE = 20;

export function useNewsFeedQuery() {
  const { newsFeedApi } = useNewsFeedApi();

  // useInfiniteQuery строит непрерывный список страниц:
  // initialPageParam = 0 -> первый offset.
  // queryFn запрашивает страницу по offset/pageParam.
  // getNextPageParam возвращает offset для следующей порции или undefined, если данных больше нет.
  return useInfiniteQuery({
    queryKey: ['news-feed'],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      newsFeedApi.queryNewsFeed({
        from: null,
        to: null,
        count: NEWS_FEED_PAGE_SIZE,
        offset: pageParam,
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.items.length < NEWS_FEED_PAGE_SIZE) {
        return undefined;
      }

      return allPages.length * NEWS_FEED_PAGE_SIZE;
    },
  });
}
