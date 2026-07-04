import { useEffect, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Loader2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './components/ui/card';
import { useNewsFeedQuery } from './hooks/use-news-feed-query';

const CARD_HEIGHT = 132;
const CARD_GAP = 12;
const PREFETCH_FROM_END = 5;

function formatDate(value: string | null) {
  if (!value) {
    return 'Без даты';
  }

  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function App() {
  const parentRef = useRef<HTMLDivElement>(null);
  // 1) InfiniteQuery даёт состояние списка и управление пагинацией:
  // - data: уже загруженные страницы
  // - fetchNextPage/hasNextPage: запуск и контроль следующего запроса
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isError,
    isFetchingNextPage,
    isLoading,
  } = useNewsFeedQuery();

  // 2) Объединяем все загруженные страницы в единый массив.
  // В памяти у нас есть весь полученный контент, но дальше будем отрисовывать его частями.
  const items = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) ?? [];
  }, [data]);

  // 3) Virtualizer строит логическое представление списка.
  //    Он не рендерит все элементы, а отдаёт только "видимые + запас" (overscan).
  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? items.length + 1 : items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => CARD_HEIGHT + CARD_GAP,
    overscan: 5,
  });

  // 4) virtualItems = список индексов/позиций, которые нужно отрисовать сейчас.
  const virtualItems = rowVirtualizer.getVirtualItems();

  // 5) Триггер подгрузки:
  // - смотрим последний элемент в виртуальном окне;
  // - если он близко к концу уже загруженных данных и страница ещё есть -> fetchNextPage().
  useEffect(() => {
    const lastItem = virtualItems[virtualItems.length - 1];

    if (!lastItem || !hasNextPage || isFetchingNextPage) {
      return;
    }

    if (lastItem.index >= items.length - PREFETCH_FROM_END) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, items.length, virtualItems]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8">
        <div
          ref={parentRef}
          className="h-[708px] overflow-auto rounded-lg border border-border bg-muted/35 p-3"
        >
          {isLoading ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Загрузка
            </div>
          ) : isError ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {error instanceof Error ? error.message : 'Ошибка загрузки'}
            </div>
          ) : (
            <div
              className="relative w-full"
              // 6) Высота контейнера — "виртуальная" общая высота списка.
              // Без этой высоты скролл не знает, где находится низ и высота всех элементов.
              style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
            >
              {/* 7) Рендерим только virtualItems, а не весь items.
                  Для каждого виртуального слота находим конкретный data-элемент по индексу. */}
              {virtualItems.map((virtualItem) => {
                const item = items[virtualItem.index];

                return (
                  <div
                    key={item?.id ?? 'loader'}
                    className="absolute left-0 top-0 w-full"
                    style={{
                      height: `${CARD_HEIGHT}px`,
                      // 8) Позиция берётся из virtualizer и ставит элемент через translateY.
                      transform: `translateY(${virtualItem.start}px)`,
                    }}
                  >
                    {/* 9) Если элемент существует в items -> карточка новости,
                        иначе это технический слот для лоадера. */}
                    {item ? (
                      <Card className="h-full">
                        <CardHeader>
                          <CardTitle>{item.content}</CardTitle>
                          <CardDescription>{formatDate(item.date)}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm leading-6 text-muted-foreground">
                            ID: {item.id}
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                        {isFetchingNextPage ? 'Загрузка' : 'Конец ленты'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
