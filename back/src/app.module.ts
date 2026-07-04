import { Module } from '@nestjs/common';
import { NewsFeedController } from './news-feed.controller.js';
import { NewsFeedService } from './news-feed.service.js';

@Module({
  controllers: [NewsFeedController],
  providers: [NewsFeedService],
})
export class AppModule {}
