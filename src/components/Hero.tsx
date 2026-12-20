import { siteConfig } from '../config/site'
import { Icon } from './Icon'
import { PortfolioVisual } from './PortfolioVisual'
import { siteHref } from '../lib/siteRoutes'

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-rule" /> Hỗ trợ học tập cho sinh viên</p>
          <h1>Hỗ trợ học tập và sản phẩm số <span>dành cho sinh viên.</span></h1>
          <p className="hero-description">
            Từ báo cáo, slide đến đồ án, Luuiw giúp bạn sắp xếp nội dung, trình bày rõ ràng và hoàn thiện phần kỹ thuật.
          </p>
          <div className="hero-actions">
            <a className="button button--primary" href="#gui-yeu-cau">Đăng ký dịch vụ <Icon name="arrow-right" size={20} /></a>
            <a className="button button--secondary" href="#san-pham">Xem bài mẫu</a>
          </div>
          <div className="hero-contact">
            <a href={siteConfig.zaloUrl} rel="noopener noreferrer" target="_blank"><Icon name="message" size={17} /> Nhắn Zalo <Icon name="external" size={14} /></a>
            <a href={siteHref('cong-cu/ra-soat-van-ban/')}><Icon name="scan" size={17} /> Rà soát cách viết miễn phí</a>
            <span><Icon name="clock" size={16} /> Phản hồi {siteConfig.responseHours}</span>
          </div>
        </div>
        <a className="hero-art" href={siteHref('bai-mau/word-report/')} aria-label="Xem mẫu báo cáo Word">
          <span className="hero-art-label"><Icon name="document" size={17} /> Tài liệu mẫu</span>
          <div className="hero-paper hero-paper--back"><PortfolioVisual kind="slides" /></div>
          <div className="hero-paper hero-paper--front"><PortfolioVisual kind="document" /></div>
          <span className="hero-art-caption"><span><strong>Báo cáo nghiên cứu</strong><small>Từ bố cục đến trình bày dữ liệu</small></span><Icon name="external" size={19} /></span>
        </a>
      </div>
    </section>
  )
}
