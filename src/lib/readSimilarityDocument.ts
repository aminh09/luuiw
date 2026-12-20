import { normalizeDocument } from './similarityLimits.js'

const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024
const MAX_PDF_PAGES = 60

export type SimilarityDocument = {
  text: string
  textlessPages: number[]
}

export async function readSimilarityDocument(file: File, signal: AbortSignal): Promise<SimilarityDocument> {
  const extension = file.name.split('.').pop()?.toLowerCase()
  if (extension !== 'txt' && extension !== 'docx' && extension !== 'pdf') {
    throw new Error('Chọn tệp .txt, .docx hoặc .pdf.')
  }
  if (file.size > MAX_DOCUMENT_BYTES) throw new Error('Tệp phải nhỏ hơn hoặc bằng 5 MB.')
  const bytes = await file.arrayBuffer()
  signal.throwIfAborted()

  if (extension === 'txt') {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    return { text: normalizeDocument(text), textlessPages: [] }
  }

  if (extension === 'docx') {
    const { extractRawText } = await import('mammoth')
    signal.throwIfAborted()
    const result = await extractRawText({ arrayBuffer: bytes })
    return { text: normalizeDocument(result.value), textlessPages: [] }
  }

  const [pdf, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ])
  signal.throwIfAborted()
  pdf.GlobalWorkerOptions.workerSrc = worker.default
  const task = pdf.getDocument({
    data: bytes,
    disableFontFace: true,
    stopAtErrors: true,
    useSystemFonts: false,
  })
  const onAbort = () => { void task.destroy().catch(() => {}) }
  signal.addEventListener('abort', onAbort, { once: true })

  try {
    const document = await task.promise
    if (document.numPages > MAX_PDF_PAGES) {
      throw new Error('PDF có tối đa 60 trang mỗi lượt. Bạn có thể chọn phần cần kiểm tra và dán văn bản.')
    }

    const pages: string[] = []
    const textlessPages: number[] = []
    for (let number = 1; number <= document.numPages; number += 1) {
      signal.throwIfAborted()
      const page = await document.getPage(number)
      const content = await page.getTextContent()
      const text = normalizeDocument(content.items.map((item) => {
        if (!('str' in item)) return ''
        return item.str + (item.hasEOL ? '\n' : ' ')
      }).join(''))
      if (!text) textlessPages.push(number)
      pages.push(text)
      page.cleanup()
    }
    return { text: normalizeDocument(pages.join('\n\n')), textlessPages }
  } finally {
    signal.removeEventListener('abort', onAbort)
    if (!signal.aborted) await task.destroy()
  }
}

export async function documentDigest(text: string): Promise<string> {
  const buffer = new TextEncoder().encode(normalizeDocument(text))
  const digest = await window.crypto.subtle.digest('SHA-256', buffer)
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, '0')).join('')
}
