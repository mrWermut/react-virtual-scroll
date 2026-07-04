import { Body, Controller, Inject, Post } from '@nestjs/common';
import { NewsFeedQueryRequest, NewsFeedQueryResponse } from './news-feed.dto.js';
import { NewsFeedService } from './news-feed.service.js';

@Controller()
export class NewsFeedController {
  constructor(
    @Inject(NewsFeedService)
    private readonly newsFeedService: NewsFeedService,
  ) {}

  @Post('/query-news-feed')
  queryNewsFeed(
    @Body() request: NewsFeedQueryRequest,
  ): NewsFeedQueryResponse {
    return this.newsFeedService.queryNewsFeed(request);
  }
}
