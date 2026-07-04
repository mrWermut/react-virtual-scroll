import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FileLogger } from './file-logger.js';

interface ExceptionRequest {
  method: string;
  originalUrl?: string;
  url: string;
}

interface ExceptionResponse {
  headersSent: boolean;
  status(statusCode: number): {
    json(body: unknown): void;
  };
}

@Catch()
export class LoggingExceptionFilter implements ExceptionFilter {
  private readonly logger = new FileLogger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const request = context.getRequest<ExceptionRequest>();
    const response = context.getResponse<ExceptionResponse>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const message =
      exception instanceof Error ? exception.message : String(exception);
    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error(
      `${request.method} ${request.originalUrl ?? request.url} ${status} - ${message}`,
      stack,
    );

    if (response.headersSent) {
      return;
    }

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      response.status(status).json(
        typeof body === 'string'
          ? {
              statusCode: status,
              message: body,
            }
          : body,
      );
      return;
    }

    response.status(status).json({
      statusCode: status,
      message: 'Internal server error',
    });
  }
}
