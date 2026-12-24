type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

/**
 * Small in-memory fixed-window limiter for public form endpoints.
 * Per server instance — enough to blunt scripted spam on a single deployment.
 */
export function checkRateLimit(key: string, limit = 8, windowMs = 10 * 60 * 1000) {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true }
  }
  if (bucket.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) }
  }
  bucket.count += 1
  return { allowed: true }
}

export function clientKey(request: Request, scope: string) {
  const forwarded = request.headers.get('x-forwarded-for') ?? ''
  const ip = forwarded.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
  return `${scope}:${ip}`
}
