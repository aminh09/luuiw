import { createHmac } from 'node:crypto'
import { ORDER_RETENTION_DAYS } from '../src/lib/similarityLimits.js'

const ttl = ORDER_RETENTION_DAYS * 86_400
const checkoutOrigin = 'https://pay.payos.vn'
const paymentEndpoint = 'https://api-merchant.payos.vn/v2/payment-requests'

export function loadSimilarityConfig(env) {
  const price = Number(env.SIMILARITY_PRICE_VND)
  const required = [
    env.SIMILARITY_ORIGIN, env.PAYOS_CLIENT_ID, env.PAYOS_API_KEY, env.PAYOS_CHECKSUM_KEY,
    env.COPYLEAKS_EMAIL, env.COPYLEAKS_API_KEY, env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN,
  ]
  if (env.SIMILARITY_ENABLED !== 'true' || required.some((value) => !value?.trim()) ||
    !Number.isSafeInteger(price) || price < 2_000 || env.COPYLEAKS_SANDBOX !== 'false') return null

  try {
    const origin = new URL(env.SIMILARITY_ORIGIN)
    const store = new URL(env.UPSTASH_REDIS_REST_URL)
    if (origin.protocol !== 'https:' || store.protocol !== 'https:' || !store.hostname.endsWith('.upstash.io')) return null
    return { ...env, origin: origin.origin, price }
  } catch {
    return null
  }
}

async function jsonRequest(url, init) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(12_000) })
  if (!response.ok) throw new Error('Upstream status ' + response.status)
  return response.json()
}

export function makeRedisStore(config) {
  async function redis(...command) {
    const result = await jsonRequest(config.UPSTASH_REDIS_REST_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + config.UPSTASH_REDIS_REST_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    })
    if (result.error) throw new Error('Redis command failed')
    return result.result
  }

  const prefix = 'luuiw:similarity:'
  const storeKey = (key) => prefix + key
  return {
    async get(key) {
      const raw = await redis('GET', storeKey(key))
      return raw ? JSON.parse(raw) : null
    },
    async create(key, value) {
      return await redis('SET', storeKey(key), JSON.stringify(value), 'NX', 'EX', ttl) === 'OK'
    },
    async replace(key, current, next) {
      const script = "if redis.call('GET', KEYS[1]) == ARGV[1] then redis.call('SET', KEYS[1], ARGV[2], 'KEEPTTL'); return 1 else return 0 end"
      return await redis('EVAL', script, 1, storeKey(key), JSON.stringify(current), JSON.stringify(next)) === 1
    },
    async allowNewCheckout() {
      const script = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], 60) end; return n"
      return Number(await redis('EVAL', script, 1, storeKey('checkout-limit'))) <= 40
    },
  }
}

function payOsCheckoutUrl(data) {
  const candidate = data.checkoutUrl ||
    (typeof data.paymentLinkId === 'string' && /^[0-9a-f]{32}$/i.test(data.paymentLinkId)
      ? checkoutOrigin + '/web/' + data.paymentLinkId : '')
  if (!candidate) return ''
  const url = new URL(candidate)
  return url.origin === checkoutOrigin && !url.username && !url.password ? url.href : ''
}

export function makePaymentProvider(config) {
  async function payOs(path, method, data) {
    const payload = await jsonRequest(paymentEndpoint + path, {
      method,
      headers: {
        'x-client-id': config.PAYOS_CLIENT_ID,
        'x-api-key': config.PAYOS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: data && JSON.stringify(data),
    })
    if (payload.code !== '00' || !payload.data) throw new Error('payOS rejected request')
    return payload.data
  }

  return {
    async create(order, token) {
      const returnUrl = config.origin + '/#/kiem-tra-tuong-dong?don=' + token
      const description = 'LUUIW ' + order.orderCode
      const data = {
        orderCode: order.orderCode,
        amount: order.amount,
        description,
        returnUrl,
        cancelUrl: returnUrl,
        expiredAt: Math.floor(Date.now() / 1_000) + 30 * 60,
      }
      const signatureInput = ['amount', 'cancelUrl', 'description', 'orderCode', 'returnUrl']
        .map((key) => key + '=' + data[key]).join('&')
      const signature = createHmac('sha256', config.PAYOS_CHECKSUM_KEY).update(signatureInput).digest('hex')
      const link = await payOs('', 'POST', { ...data, signature })
      const checkoutUrl = payOsCheckoutUrl(link)
      if (!checkoutUrl || link.orderCode !== order.orderCode || link.amount !== order.amount) throw new Error('Unexpected payment link')
      return checkoutUrl
    },
    async status(order) {
      const status = await payOs('/' + order.orderCode, 'GET')
      if (status.orderCode !== order.orderCode || status.amount !== order.amount) {
        throw new Error('Unexpected payment amount or code')
      }
      if (status.status === 'PAID' && status.amountPaid === order.amount && status.amountRemaining === 0) {
        return { state: 'paid' }
      }
      if (['CANCELLED', 'EXPIRED'].includes(status.status)) return { state: 'cancelled' }
      return { state: 'awaiting-payment', checkoutUrl: payOsCheckoutUrl(status) || order.checkoutUrl }
    },
  }
}

export function makeScanner(config) {
  return {
    async submit({ scanId, callbackSecret, text }) {
      const auth = await jsonRequest('https://id.copyleaks.com/v3/account/login/api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: config.COPYLEAKS_EMAIL, key: config.COPYLEAKS_API_KEY }),
      })
      if (typeof auth.access_token !== 'string' || !auth.access_token) throw new Error('Missing Copyleaks access token')

      const response = await fetch('https://api.copyleaks.com/v3/scans/submit/file/' + scanId, {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + auth.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64: Buffer.from(text, 'utf8').toString('base64'),
          filename: 'luuiw-document.txt',
          properties: {
            developerPayload: callbackSecret,
            webhooks: { status: config.origin + '/api/similarity?action=callback&event={STATUS}' },
            scanning: { internet: true },
            sandbox: false,
          },
        }),
        signal: AbortSignal.timeout(12_000),
      })
      // A conflict for the same scan ID can happen if the preceding attempt was accepted before a timeout.
      if (!response.ok && response.status !== 409) throw new Error('Copyleaks submit status ' + response.status)
    },
  }
}
