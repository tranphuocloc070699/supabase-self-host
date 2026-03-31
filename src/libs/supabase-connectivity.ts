type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return typeof value === "object" && value !== null
    ? (value as UnknownRecord)
    : null;
}

function hasCode(error: unknown, expected: string): boolean {
  const record = asRecord(error);
  if (!record) return false;

  if (record.code === expected) return true;

  const cause = record.cause;
  if (Array.isArray(cause)) {
    return cause.some((item) => hasCode(item, expected));
  }

  if (cause instanceof AggregateError) {
    return cause.errors.some((item) => hasCode(item, expected));
  }

  return hasCode(cause, expected);
}

function hasMessage(error: unknown, expected: string): boolean {
  const record = asRecord(error);
  if (!record) return false;

  const message = record.message;
  if (typeof message === "string" && message.includes(expected)) return true;

  const cause = record.cause;
  if (Array.isArray(cause)) {
    return cause.some((item) => hasMessage(item, expected));
  }

  if (cause instanceof AggregateError) {
    return cause.errors.some((item) => hasMessage(item, expected));
  }

  return hasMessage(cause, expected);
}

export function isSupabaseConnectivityError(error: unknown): boolean {
  const record = asRecord(error);
  console.log({record})
  if (!record) return false;

  const isAuthRetryable = record.__isAuthError === true && record.status === 0;
  return (
    isAuthRetryable ||
    hasCode(error, "ECONNREFUSED") ||
    hasMessage(error, "fetch failed")
  );
}
