export const DOCUMENT_MAX_BYTES: number
export const DOCUMENT_MAX_WORDS: number
export const DOCUMENT_MIN_WORDS: number
export const ORDER_RETENTION_DAYS: number
export function normalizeDocument(text: string): string
export function documentWordCount(text: string): number
export function documentError(text: unknown): string
