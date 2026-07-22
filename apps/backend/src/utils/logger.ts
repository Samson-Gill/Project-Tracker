type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
}

type LogContext = Record<string, unknown>;

class Logger {
  constructor(private readonly context: LogContext = {}) {}

  child(context: LogContext): Logger {
    return new Logger({ ...this.context, ...context });
  }

  private write(level: LogLevel, message: string, args: unknown[]): void {
    if (level === 'debug' && process.env.NODE_ENV !== 'development') {
      return;
    }

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
    };

    if (Object.keys(this.context).length > 0) {
      entry.context = this.context;
    }

    if (args.length > 0) {
      entry.context = {
        ...entry.context,
        meta: args.length === 1 ? args[0] : args,
      };
    }

    const output =
      process.env.NODE_ENV === 'production'
        ? JSON.stringify(entry)
        : this.formatPretty(entry);

    const writer =
      level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;

    writer(output);
  }

  private formatPretty(entry: LogEntry): string {
    const contextStr = entry.context ? ` ${JSON.stringify(entry.context)}` : '';
    return `[${entry.timestamp}] [${entry.level.toUpperCase()}] ${entry.message}${contextStr}`;
  }

  info(message: string, ...args: unknown[]): void {
    this.write('info', message, args);
  }

  warn(message: string, ...args: unknown[]): void {
    this.write('warn', message, args);
  }

  error(message: string, ...args: unknown[]): void {
    this.write('error', message, args);
  }

  debug(message: string, ...args: unknown[]): void {
    this.write('debug', message, args);
  }
}

export const logger = new Logger();
