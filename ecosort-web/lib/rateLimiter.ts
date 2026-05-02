const ipMap = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for') ?? 'unknown';
  return forwarded.split(',')[0].trim() || 'unknown';
}

export function checkRateLimit(
  request: Request,
  maxRequests: number,
  windowMs = 60 * 60 * 1000
): { allowed: boolean; remaining: number } {
  const ip = getClientIp(request);
  const now = Date.now();
  const entry = ipMap.get(ip);

  if (!entry || now > entry.resetAt) {
    ipMap.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: maxRequests - entry.count };
}
