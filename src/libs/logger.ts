import { Env } from '@/src/libs/env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

interface LogContext {
  userId?:    string;
  requestId?: string;
  error?:     unknown;
  [key: string]: any;
}

const IS_PROD    = Env.NODE_ENV === 'production';
const IS_BROWSER = typeof window !== 'undefined';

// Numeric priority — only logs at or above the configured level are emitted
const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info:  1,
  warn:  2,
  error: 3,
  fatal: 4,
};

const CONFIGURED_LEVEL = Env.NEXT_PUBLIC_LOGGING_LEVEL as LogLevel;

function isLevelEnabled(level: LogLevel): boolean {
  return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[CONFIGURED_LEVEL];
}

// Map our levels to Sentry severity
const SENTRY_LEVEL_MAP = {
  debug: 'debug',
  info:  'info',
  warn:  'warning',
  error: 'error',
  fatal: 'fatal',
} as const;

async function getSentry() {
  const Sentry = await import('@sentry/nextjs');
  return Sentry;
}

async function log(level: LogLevel, event: string, context?: LogContext) {
  // Respect configured log level — skip if below threshold
  if (!isLevelEnabled(level)) return;

  const { userId, requestId, error, ...rest } = context ?? {};

  const entry = {
    level,
    event,
    context:     rest,
    user_id:     userId    ?? null,
    request_id:  requestId ?? null,
    environment: IS_PROD ? 'production' : 'local',
    created_at:  new Date().toISOString(),
  };

  // Always log to console
  const consoleFn = level === 'error' || level === 'fatal'
      ? console.error
      : level === 'warn'
          ? console.warn
          : console.log;

  consoleFn(JSON.stringify(entry));

  // Skip Sentry in dev or for debug level
  if (!IS_PROD || level === 'debug') return;

  const Sentry = await getSentry();

  if (userId) {
    Sentry.setUser({ id: userId });
  }

  Sentry.addBreadcrumb({
    category: 'app',
    message:  event,
    level:    SENTRY_LEVEL_MAP[level],
    data: {
      ...rest,
      request_id: requestId,
    },
  });

  if (level === 'error' || level === 'fatal') {
    if (error instanceof Error) {
      Sentry.captureException(error, {
        level: SENTRY_LEVEL_MAP[level],
        tags:  { layer: IS_BROWSER ? 'client' : 'server' },
        extra: { event, ...rest, request_id: requestId },
      });
    } else {
      Sentry.captureEvent({
        message: event,
        level:   SENTRY_LEVEL_MAP[level],
        tags:    { layer: IS_BROWSER ? 'client' : 'server' },
        extra:   { ...rest, request_id: requestId, raw_error: error },
      });
    }
    return;
  }

  if (level === 'warn' || level === 'info') {
    Sentry.captureEvent({
      message: event,
      level:   SENTRY_LEVEL_MAP[level],
      tags:    { layer: IS_BROWSER ? 'client' : 'server' },
      extra:   { ...rest, request_id: requestId },
    });
  }
}

export const logger = {
  debug: (event: string, ctx?: LogContext) => log('debug', event, ctx),
  info:  (event: string, ctx?: LogContext) => log('info',  event, ctx),
  warn:  (event: string, ctx?: LogContext) => log('warn',  event, ctx),
  error: (event: string, ctx?: LogContext) => log('error', event, ctx),
  fatal: (event: string, ctx?: LogContext) => log('fatal', event, ctx),
};