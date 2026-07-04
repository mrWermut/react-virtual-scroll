import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { ConsoleLogger } from '@nestjs/common';

const LOG_FILE_PATH = resolve(__dirname, '..', 'logs', 'backend.log');
const FILE_ENCODINGS: NodeJS.BufferEncoding = 'utf8';

mkdirSync(dirname(LOG_FILE_PATH), { recursive: true });

export class FileLogger extends ConsoleLogger {
  private static formatMessage(message: unknown): string {
    if (typeof message === 'string') {
      return message;
    }

    return JSON.stringify(message);
  }

  private static write(level: string, context: string | undefined, payload: string): void {
    const contextText = context ? ` [${context}]` : '';
    appendFileSync(
      LOG_FILE_PATH,
      `[${new Date().toISOString()}] [${level}]${contextText} ${payload}\n`,
      FILE_ENCODINGS,
    );
  }

  log(message: unknown, context?: string): void {
    super.log(message, context);
    FileLogger.write('LOG', context, FileLogger.formatMessage(message));
  }

  error(message: unknown, trace?: string, context?: string): void {
    super.error(message, trace, context);
    const payload = [FileLogger.formatMessage(message), trace]
      .filter(Boolean)
      .join('\n');
    FileLogger.write('ERROR', context, payload);
  }

  warn(message: unknown, context?: string): void {
    super.warn(message, context);
    FileLogger.write('WARN', context, FileLogger.formatMessage(message));
  }

  debug(message: unknown, context?: string): void {
    super.debug(message, context);
    FileLogger.write('DEBUG', context, FileLogger.formatMessage(message));
  }

  verbose(message: unknown, context?: string): void {
    super.verbose(message, context);
    FileLogger.write('VERBOSE', context, FileLogger.formatMessage(message));
  }
}
