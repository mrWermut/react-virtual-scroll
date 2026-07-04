import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  NewsFeedItemDto,
  NewsFeedQueryRequest,
  NewsFeedQueryResponse,
} from './news-feed.dto.js';

const CONTENT_WORDS = [
  'market',
  'release',
  'team',
  'update',
  'product',
  'signal',
  'research',
  'platform',
  'launch',
  'report',
  'feature',
  'client',
  'growth',
  'design',
  'system',
  'preview',
];

@Injectable()
export class NewsFeedService {
  private readonly items: NewsFeedItemDto[] = this.generateItems();

  queryNewsFeed(
    request: Partial<NewsFeedQueryRequest> | null | undefined,
  ): NewsFeedQueryResponse {
    const requestedCount = request?.count;
    const requestedOffset = request?.offset;
    const count =
      typeof requestedCount === 'number' && Number.isFinite(requestedCount)
        ? Math.max(0, Math.min(requestedCount, 100))
        : 20;
    const offset =
      typeof requestedOffset === 'number' && Number.isFinite(requestedOffset)
        ? Math.max(0, requestedOffset)
        : 0;
    const fromTime = this.parseTime(request?.from);
    const toTime = this.parseTime(request?.to);

    const filtered = this.items.filter((item) => {
      const itemTime = item.date ? Date.parse(item.date) : Number.NaN;

      if (!Number.isFinite(itemTime)) {
        return false;
      }

      if (fromTime !== null && itemTime < fromTime) {
        return false;
      }

      if (toTime !== null && itemTime > toTime) {
        return false;
      }

      return true;
    });

    return {
      items: filtered.slice(offset, offset + count),
    };
  }

  private generateItems(): NewsFeedItemDto[] {
    const now = Date.now();
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
    const start = twoMonthsAgo.getTime();
    const items = Array.from({ length: 240 }, () => {
      const date = new Date(start + Math.random() * (now - start));

      return {
        id: randomUUID(),
        date: date.toISOString(),
        content: this.randomContent(),
      };
    });

    return items.sort((a, b) => {
      const left = a.date ? Date.parse(a.date) : 0;
      const right = b.date ? Date.parse(b.date) : 0;

      return right - left;
    });
  }

  private randomContent(): string {
    const length = Math.random() > 0.5 ? 4 : 3;
    const words = Array.from({ length }, () => {
      return CONTENT_WORDS[Math.floor(Math.random() * CONTENT_WORDS.length)];
    });

    return words.join(' ');
  }

  private parseTime(value: string | null | undefined): number | null {
    if (!value) {
      return null;
    }

    const time = Date.parse(value);

    return Number.isFinite(time) ? time : null;
  }
}
