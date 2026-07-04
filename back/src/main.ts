import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { LoggingExceptionFilter } from './logging-exception.filter.js';
import { FileLogger } from './file-logger.js';

interface RequestLogRequest {
  method: string;
  originalUrl?: string;
  url: string;
}

interface RequestLogResponse {
  statusCode: number;
  on(event: 'finish', listener: () => void): void;
}

const localOriginPattern =
  /^https?:\/\/(localhost|127(?:\.\d{1,3}){3}|\[::1\])(?::\d+)?$/;
const httpLogger = new FileLogger('HTTP');

async function bootstrap() {
  const fileLogger = new FileLogger();
  const app = await NestFactory.create(AppModule, { logger: fileLogger });

  process.on('unhandledRejection', (reason) => {
    fileLogger.error(
      'Unhandled rejection',
      reason instanceof Error ? reason.stack : String(reason),
    );
  });

  process.on('uncaughtException', (error) => {
    fileLogger.error('Uncaught exception', error.stack ?? String(error));
  });

  app.use(
    (
      request: RequestLogRequest,
      response: RequestLogResponse,
      next: () => void,
    ) => {
      const startedAt = Date.now();

      response.on('finish', () => {
        httpLogger.log(
          `${request.method} ${request.originalUrl ?? request.url} ${response.statusCode} ${Date.now() - startedAt}ms`,
        );
      });

      next();
    },
  );
  app.useGlobalFilters(new LoggingExceptionFilter());
  app.enableCors({
    origin(
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void,
    ) {
      if (!origin || localOriginPattern.test(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
  });
  await app.listen(3000);
}

void bootstrap();
