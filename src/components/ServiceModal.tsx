import { useEffect, useRef } from 'react'
import { getEstimate } from '../config/estimates'
import { portfolioItems } from '../config/portfolio'
import { siteHref } from '../lib/siteRoutes'
import type { Service } from '../types'
import { Icon } from './Icon'

type ServiceDetailsProps = {
  service: Service
  onClose?: () => void
  onSelect: (service: Service) => void
  standalone?: boolean
}

const sampleByGroup = {
  'Học thuật': 'word-report',
  'Trình bày': 'research-slides',
  'Dữ liệu': 'excel-analysis',
  'Lập trình': 'student-website',
  'Mô hình hệ thống': 'uml-erd',
  'Nghề nghiệp': 'student-cv',
  'Ôn tập': 'study-notes',
} satisfies Record<Service['group'], string>

export function ServiceModal({ service, onClose, onSelect, standalone = false }: ServiceDetailsProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (standalone) return
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose?.()
      if (event.key !== 'Tab') return
      const controls = closeButtonRef.current?.closest('[role="dialog"]')?.querySelectorAll<HTMLElement>('button, a[href]')
      const first = controls?.[0]
      const last = controls?.[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus()
    }
  }, [onClose, standalone])

  const sample = portfolioItems.find((item) => item.id === sampleByGroup[service.group])
  const Heading = standalone ? 'h2' : 'h3'
  const content = (
    <>
      <div className="detail-heading">
        <span className="service-icon"><Icon name={service.icon} size={24} /></span>
        <p className="eyebrow">{service.group}</p>
        {standalone ? <h1>{service.name}</h1> : <h2 id="service-dialog-title">{service.name}</h2>}
        <p className="detail-summary">{service.summary}</p>
      </div>
      <div className="modal-columns">
        <div>
          <Heading>Bạn sẽ nhận được</Heading>
          <ul className="check-list">{service.deliverables.map((item) => <li key={item}><Icon name="check" size={17} /> {item}</li>)}</ul>
        </div>
        <div>
          <Heading>Bạn cần chuẩn bị</Heading>
          <ul className="check-list">{service.requirements.map((item) => <li key={item}><Icon name="arrow-right" size={17} /> {item}</li>)}</ul>
        </div>
      </div>
      {standalone && <section className="service-preparation"><h2>Gửi thông tin gì để Luuiw xem đề bài?</h2><p>{service.preparationGuide}</p></section>}
      <div className="modal-meta">
        <div><span>Thời gian tham khảo</span><strong>{service.turnaround}</strong></div>
        <div>
          <span>Dự toán cho một yêu cầu tiêu chuẩn</span>
          <strong>{getEstimate(service.group).priceRange}</strong>
          <span>Báo giá sau khi xem tài liệu và thời hạn.</span>
        </div>
      </div>
      {standalone && sample && (
        <a className="related-sample" href={siteHref('bai-mau/' + sample.id + '/')}>
          <Icon name="document" size={21} /><span><small>Mẫu liên quan</small><strong>{sample.title}</strong></span><Icon name="arrow-right" size={18} />
        </a>
      )}
      <div className="modal-actions">
        <button className="button button--primary" onClick={() => onSelect(service)} type="button">Đăng ký dịch vụ <Icon name="arrow-right" size={18} /></button>
        {standalone && <a className="button button--ghost" href={siteHref('cong-cu/du-toan/?dich-vu=' + service.id)}>Tính dự toán</a>}
        {!standalone && <a className="button button--ghost" href={siteHref('dich-vu/' + service.id + '/')} onClick={onClose}>Mở trang dịch vụ</a>}
      </div>
    </>
  )

  if (standalone) {
    return <section className="section"><div className="container narrow"><a className="back-link" href={siteHref('dich-vu/')}><Icon name="arrow-right" size={17} /> Danh mục dịch vụ</a><article className="detail-card">{content}</article></div></section>
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.() }}>
      <section aria-labelledby="service-dialog-title" aria-modal="true" className="service-modal detail-card" role="dialog">
        <button aria-label="Đóng chi tiết dịch vụ" className="icon-button modal-close" onClick={onClose} ref={closeButtonRef} type="button"><Icon name="close" /></button>
        {content}
      </section>
    </div>
  )
}
