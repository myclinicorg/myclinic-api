import { createHash, timingSafeEqual } from 'node:crypto';
import { normalizeIp } from '@nestjs/throttler';

interface ProxiedRequest {
  ip?: string;
  headers?: Record<string, string | string[] | undefined>;
}

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

function isTrustedProxy(req: ProxiedRequest, secret: string | undefined) {
  const header = req.headers?.['x-proxy-secret'];
  return (
    !!secret &&
    typeof header === 'string' &&
    timingSafeEqual(digest(header), digest(secret))
  );
}

export function clientIp(
  req: ProxiedRequest,
  secret = process.env.PROXY_SECRET,
): string {
  const forwardedFor = req.headers?.['x-forwarded-for'];
  if (isTrustedProxy(req, secret) && typeof forwardedFor === 'string') {
    const [first] = forwardedFor.split(',');
    if (first.trim()) {
      return normalizeIp(first.trim());
    }
  }
  return normalizeIp(req.ip ?? '');
}
