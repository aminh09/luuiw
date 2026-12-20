export type ServiceGroup =
  | 'Học thuật'
  | 'Trình bày'
  | 'Dữ liệu'
  | 'Lập trình'
  | 'Mô hình hệ thống'
  | 'Nghề nghiệp'
  | 'Ôn tập'

export interface Service {
  id: string
  name: string
  group: ServiceGroup
  summary: string
  deliverables: string[]
  requirements: string[]
  turnaround: string
  preparationGuide: string
  keywords: string[]
  icon: IconName
}

export type PortfolioKind =
  | 'document'
  | 'slides'
  | 'diagram'
  | 'website'
  | 'resume'
  | 'spreadsheet'

export interface PortfolioItem {
  id: string
  title: string
  category: string
  description: string
  tags: string[]
  kind: PortfolioKind
  download?: { file: string; format: 'DOCX' | 'PPTX' | 'XLSX' }
}

export type IconName =
  | 'alert'
  | 'arrow-right'
  | 'book'
  | 'briefcase'
  | 'calculator'
  | 'chart'
  | 'check'
  | 'chevron-down'
  | 'clock'
  | 'close'
  | 'code'
  | 'copy'
  | 'database'
  | 'document'
  | 'external'
  | 'facebook'
  | 'filter'
  | 'instagram'
  | 'mail'
  | 'menu'
  | 'message'
  | 'palette'
  | 'quote'
  | 'refresh'
  | 'scan'
  | 'search'
  | 'send'
  | 'shield'
  | 'sparkle'
  | 'table'
  | 'user'
  | 'zalo'
  | 'zap'
