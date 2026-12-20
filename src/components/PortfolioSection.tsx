import { useState } from 'react'
import { portfolioItems } from '../config/portfolio'
import { sampleContent } from '../config/sampleContent'
import { externalSamples } from '../config/sampleSources'
import { siteHref } from '../lib/siteRoutes'
import type { PortfolioItem } from '../types'
import { Icon } from './Icon'
import { PortfolioVisual } from './PortfolioVisual'

const categories = [...new Set(portfolioItems.map((item) => item.category))]

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').trim()
}

function downloadSample(sample: PortfolioItem) {
  const headings = sampleContent[sample.id] ?? []
  const content = ['# ' + sample.title, 'Mẫu minh họa · Luuiw Student Lab', ...headings.map(({ heading, text }) => '## ' + heading + '\n\n' + text)].join('\n\n')
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = sample.id + '.md'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function PortfolioSection({ library = false, sample }: { library?: boolean; sample?: PortfolioItem }) {
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const search = normalizeSearch(query)
  const visibleItems = library
    ? portfolioItems.filter((item) => (!category || item.category === category) &&
      normalizeSearch([item.title, item.description, ...item.tags].join(' ')).includes(search))
    : portfolioItems.filter((item) => item.download)

  if (sample) {
    return (
      <section className="section">
        <div className="container narrow">
          <a className="back-link" href={siteHref('bai-mau/')}><Icon name="arrow-right" size={17} /> Thư viện bài mẫu</a>
          <article className="detail-card sample-detail">
            <p className="eyebrow">Mẫu Luuiw · {sample.category}</p>
            <h1>{sample.title}</h1>
            <p className="detail-summary">{sample.description}</p>
            <div className="sample-sections">
              {sampleContent[sample.id]?.map(({ heading, text }) => <section key={heading}><h2>{heading}</h2><p>{text}</p></section>)}
            </div>
            {sample.download && <p className="sample-download-note">Tệp chỉnh sửa được, dùng dữ liệu giả lập để minh họa.</p>}
            <div className="modal-actions">
              {sample.download && <a className="button button--primary" download href={siteHref('tai-lieu/' + sample.download.file)}>Tải tệp {sample.download.format}</a>}
              <button className={sample.download ? 'button button--ghost' : 'button button--primary'} onClick={() => downloadSample(sample)} type="button">Tải bản văn bản (.md)</button>
              <button className="button button--ghost" onClick={() => window.print()} type="button">In hoặc lưu PDF</button>
              <a className="button button--ghost" href={siteHref('#gui-yeu-cau')}>Đăng ký hỗ trợ</a>
            </div>
          </article>
        </div>
      </section>
    )
  }

  return (
    <section className="section samples-section" id="san-pham">
      <div className="container">
        <div className="section-top">
          <div>
            <p className="eyebrow"><span className="eyebrow-rule" /> Bài mẫu</p>
            {library ? <h1>Thư viện bài mẫu</h1> : <h2>Xem cách một bài được trình bày</h2>}
            <p>{library ? 'Các mẫu do Luuiw biên soạn để bạn tham khảo bố cục và cách trình bày.' : 'Mở mẫu để xem nội dung, bố cục và các phần bạn có thể áp dụng.'}</p>
          </div>
          {!library && <a className="button button--ghost" href={siteHref('bai-mau/')}>Xem tất cả bài mẫu <Icon name="arrow-right" size={18} /></a>}
        </div>
        {library && <div className="category-pills-bar" aria-label="Lọc bài mẫu">
          <button type="button" className="category-pill" aria-pressed={!category} onClick={() => setCategory('')}>Tất cả</button>
          {categories.map((item) => <button key={item} type="button" className="category-pill" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
        </div>}
        {library && <div className="service-tools">
          <label className="search-field">
            <span className="sr-only">Tìm bài mẫu</span><Icon name="search" size={19} />
            <input type="search" placeholder="Tìm theo tên, chủ đề hoặc định dạng" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <p aria-live="polite">{visibleItems.length} bài mẫu phù hợp</p>
        </div>}
        {library && visibleItems.length === 0 && <div className="empty-state"><p>Chưa tìm thấy bài mẫu phù hợp.</p><button className="text-button" type="button" onClick={() => { setQuery(''); setCategory('') }}>Xóa bộ lọc</button></div>}
        <div className="portfolio-grid">
          {visibleItems.map((item) => (
            <article className="portfolio-card" key={item.id}>
              <a href={siteHref('bai-mau/' + item.id + '/')}>
                <div className={'portfolio-frame portfolio-frame--' + item.kind}>
                  <PortfolioVisual kind={item.kind} title={item.id === 'word-report' ? undefined : item.title} description={item.description} />
                </div>
                <div className="portfolio-content">
                  <p className="sample-category">{item.category}</p>
                  <h3>{item.title}</h3>
                  <p className="portfolio-description">{item.description}</p>
                  <span className="sample-link">{item.download ? 'Xem mẫu và tải ' + item.download.format : 'Xem mẫu'} <Icon name="arrow-right" size={17} /></span>
                </div>
              </a>
            </article>
          ))}
        </div>
        {library && (
          <aside className="external-samples">
            <h2>Mẫu tài liệu từ nguồn tham khảo</h2>
            <div className="external-sample-grid">
              {externalSamples.map(({ url, title, publisher }) => <a href={url} key={url} rel="noopener noreferrer" target="_blank"><Icon name="document" size={20} /><span><strong>{title}</strong><small>{publisher} · Mở tài liệu tại nguồn</small></span><Icon name="external" size={17} /></a>)}
            </div>
          </aside>
        )}
      </div>
    </section>
  )
}
