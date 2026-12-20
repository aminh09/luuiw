import { createSimilarityService } from '../server/similarity.js'
import { loadSimilarityConfig, makePaymentProvider, makeRedisStore, makeScanner } from '../server/similarityProviders.js'

const config = loadSimilarityConfig(process.env)
const handle = config && createSimilarityService({
  config,
  store: makeRedisStore(config),
  payment: makePaymentProvider(config),
  scanner: makeScanner(config),
})

export default async function similarity(request, response) {
  response.setHeader('Cache-Control', 'private, no-store')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  const action = typeof request.query?.action === 'string' ? request.query.action : ''
  if (!handle) {
    if (request.method === 'GET' && !action) return response.status(200).json({ enabled: false })
    return response.status(503).json({ message: 'Luuiw chưa mở nhận đơn kiểm tra tương đồng.' })
  }

  try {
    const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body
    const [status, result] = await handle({
      method: request.method,
      action,
      event: request.query?.event,
      origin: request.headers.origin,
      body,
    })
    return response.status(status).json(result)
  } catch {
    return response.status(503).json({ message: 'Hệ thống chưa phản hồi. Hãy lưu mã đơn và kiểm tra lại trạng thái.' })
  }
}
