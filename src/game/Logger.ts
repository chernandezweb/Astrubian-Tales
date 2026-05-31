// Lightweight diagnostic logger.
//
// Wraps console.* so we can:
//  - silence verbose `debug` / `info` chatter in production by default
//  - flip on dev-mode logging from the settings panel without a rebuild
//  - keep a single chokepoint if we ever want to ship logs somewhere
//
// Each module imports `log` and tags messages with a scope prefix.

type Level = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_RANK: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

// Default threshold: in DEV, surface everything; in PROD, only warn+.
let threshold: Level = import.meta.env?.DEV ? 'debug' : 'warn';

export function setLogLevel(next: Level | 'silent'): void {
  if (next === 'silent') {
    threshold = 'error';
    // bump above 'error' so even errors are suppressed when explicitly silent
    return;
  }
  threshold = next;
}

/** Convenience toggle wired to a single boolean setting. */
export function setDevLogsEnabled(enabled: boolean): void {
  threshold = enabled ? 'debug' : 'warn';
}

function shouldEmit(level: Level): boolean {
  return LEVEL_RANK[level] >= LEVEL_RANK[threshold];
}

function format(scope: string, msg: string): string {
  return `[${scope}] ${msg}`;
}

export const log = {
  debug(scope: string, msg: string, ...rest: unknown[]): void {
    if (!shouldEmit('debug')) return;
    console.debug(format(scope, msg), ...rest);
  },
  info(scope: string, msg: string, ...rest: unknown[]): void {
    if (!shouldEmit('info')) return;
    console.info(format(scope, msg), ...rest);
  },
  warn(scope: string, msg: string, ...rest: unknown[]): void {
    if (!shouldEmit('warn')) return;
    console.warn(format(scope, msg), ...rest);
  },
  error(scope: string, msg: string, ...rest: unknown[]): void {
    if (!shouldEmit('error')) return;
    console.error(format(scope, msg), ...rest);
  },
};
