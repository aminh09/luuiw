import { useMemo, useState } from 'react'
import { serviceGroups, services } from '../config/services'
import { getEstimate } from '../config/estimates'
import type { Service } from '../types'
import { Icon } from './Icon'
import { SectionHeading } from './SectionHeading'
import { siteHref } from '../lib/siteRoutes'

interface ServicesSectionProps {
  onOpenDetails: (service: Service) => void
  onSelect: (service: Service) => void
  standalone?: boolean
}

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
}

export function ServicesSection({
  onOpenDetails,
  onSelect,
  standalone = false,
}: ServicesSectionProps) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('Tất cả')

  const filteredServices = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim())
    return services.filter((service) => {
      const matchesGroup = group === 'Tất cả' || service.group === group
      const searchable = normalizeText(
        [
          service.name,
          service.group,
          service.summary,
          ...service.keywords,
        ].join(' '),
      )
      return matchesGroup && (!normalizedQuery || searchable.includes(normalizedQuery))
    })
  }, [group, query])

  return (
    <section className="section services-section" id="dich-vu">
      <div className="container">
        <SectionHeading
          description="Xem nội dung bàn giao, tài liệu cần chuẩn bị và thời gian dự kiến của từng dịch vụ."
          eyebrow="Hỗ trợ học tập"
          title={standalone ? 'Danh mục dịch vụ' : 'Bạn cần hỗ trợ phần nào?'}
          level={standalone ? 'h1' : 'h2'}
        />

        {/* Category Pills Bar (Quick 1-click filter) */}
        <div aria-label="Lọc theo nhóm dịch vụ" className="category-pills-bar" role="group">
          <button
            aria-pressed={group === 'Tất cả'}
            className={`category-pill ${group === 'Tất cả' ? 'is-active' : ''}`}
            onClick={() => setGroup('Tất cả')}
            type="button"
          >
            <span>Tất cả</span>
            <small>({services.length})</small>
          </button>
          {serviceGroups.map((g) => {
            const count = services.filter((s) => s.group === g).length
            return (
              <button
                aria-pressed={group === g}
                className={`category-pill ${group === g ? 'is-active' : ''}`}
                key={g}
                onClick={() => setGroup(g)}
                type="button"
              >
                <span>{g}</span>
                <small>({count})</small>
              </button>
            )
          })}
        </div>

        <div className="service-tools">
          <label className="search-field">
            <span className="sr-only">Tìm kiếm dịch vụ</span>
            <Icon name="search" size={19} />
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm dịch vụ, ví dụ: báo cáo, SQL, slide"
              type="search"
              value={query}
            />
          </label>

          <div className="service-results" aria-live="polite">
            <span className="results-badge">
              <Icon name="check" size={15} />
              <strong>{filteredServices.length} dịch vụ phù hợp</strong>
              {group !== 'Tất cả' && <small>({group})</small>}
            </span>
            {(query || group !== 'Tất cả') && (
              <button
                className="text-button"
                onClick={() => {
                  setQuery('')
                  setGroup('Tất cả')
                }}
                type="button"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>

        {filteredServices.length > 0 ? (
          <div className="service-grid">
            {filteredServices.map((service) => (
              <article className="service-card" key={service.id}>
                <div className="service-card-top">
                  <span className="service-icon">
                    <Icon name={service.icon} size={23} />
                  </span>
                  <span className="service-group">{service.group}</span>
                </div>
                <h3><a className="service-title-link" href={siteHref('dich-vu/' + service.id + '/')}>{service.name}</a></h3>
                <p>{service.summary}</p>
                <div className="service-time">
                  <Icon name="clock" size={16} />
                  <span>{service.turnaround}</span>
                </div>
                <div className="service-price">Dự toán {getEstimate(service.group).priceRange} / yêu cầu</div>
                <div className="service-actions">
                  <button
                    className="button button--small button--primary"
                    onClick={() => onSelect(service)}
                    type="button"
                  >
                    Chọn dịch vụ
                  </button>
                  <button
                    className="button button--small button--ghost"
                    onClick={() => onOpenDetails(service)}
                    type="button"
                  >
                    Xem chi tiết
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Icon name="search" size={28} />
            <h3>Chưa tìm thấy dịch vụ phù hợp</h3>
            <p>Thử từ khóa ngắn hơn hoặc chọn lại nhóm dịch vụ.</p>
          </div>
        )}
      </div>
    </section>
  )
}
