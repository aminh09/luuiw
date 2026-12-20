import type { PortfolioKind } from '../types'

export function PortfolioVisual({ kind, title, description }: { kind: PortfolioKind; title?: string; description?: string }) {
  if (kind === 'document') {
    if (title) {
      return (
        <div className="portfolio-art document-art" aria-hidden="true">
          <span className="paper-kicker">LUUIW STUDENT LAB / TÀI LIỆU MẪU</span>
          <strong>{title}</strong>
          <span className="paper-rule" />
          <b>Giới thiệu</b>
          <p>{description}</p>
        </div>
      )
    }
    return (
      <div className="portfolio-art document-art" aria-hidden="true">
        <span className="paper-kicker">LUUIW STUDENT LAB / BÁO CÁO MẪU</span>
        <strong>Không gian tự học<br />của sinh viên</strong>
        <span className="paper-rule" />
        <b>01 / Mục tiêu nghiên cứu</b>
        <p>Khảo sát cách sinh viên lựa chọn nơi tự học và những yếu tố ảnh hưởng đến mức độ tập trung.</p>
        <div className="paper-chart"><i /><i /><i /><i /></div>
        <small>Hình 1. Dữ liệu khảo sát minh họa</small>
      </div>
    )
  }
  if (kind === 'slides') {
    return (
      <div className="portfolio-art slides-art" aria-hidden="true">
        <span>LUUIW / MẪU THUYẾT TRÌNH</span>
        <strong>Thiết kế<br />cho việc học</strong>
        <div className="slide-plot"><i /><i /><i /><i /></div>
        <small>Kết quả khảo sát · Một thông điệp mỗi slide</small>
      </div>
    )
  }
  if (kind === 'diagram') {
    return (
      <div className="portfolio-art diagram-art" aria-hidden="true">
        <span className="paper-kicker">MÔ HÌNH DỮ LIỆU / THƯ VIỆN</span>
        <div className="diagram-flow"><b>Sinh viên</b><span>1 → n</span><b>Phiếu mượn</b><span>n ← 1</span><b>Cuốn sách</b></div>
        <small>Theo dõi mỗi lần mượn và ngày hẹn trả.</small>
      </div>
    )
  }
  if (kind === 'website') {
    return (
      <div className="portfolio-art website-art" aria-hidden="true">
        <div className="browser-bar"><i /><i /><i /><span>study-planner</span></div>
        <div className="web-layout"><strong>Kế hoạch học tập</strong><span>Hôm nay</span><p>☐ Đọc chương 3 · Cơ sở dữ liệu</p><p>☑ Gửi dàn ý cho nhóm</p></div>
      </div>
    )
  }
  if (kind === 'resume') {
    return (
      <div className="portfolio-art resume-art" aria-hidden="true">
        <span className="paper-kicker">CV MẪU / ỨNG TUYỂN THỰC TẬP</span>
        <strong>Nguyễn An</strong><span>Sinh viên phân tích dữ liệu</span>
        <b>DỰ ÁN HỌC TẬP</b><p>Phân tích dữ liệu mượn sách bằng Excel và SQL.</p>
        <b>KỸ NĂNG</b><p>SQL · Excel · Trình bày dữ liệu</p>
      </div>
    )
  }
  return (
    <div className="portfolio-art sheet-art" aria-hidden="true">
      <span className="paper-kicker">EXCEL / DỮ LIỆU GIẢ LẬP</span>
      <strong>Khảo sát không gian tự học</strong>
      <div className="sheet-table"><b>Địa điểm</b><b>Lượt chọn</b><b>Tỷ lệ</b><span>Thư viện</span><span>18</span><span>45%</span><span>Ở nhà</span><span>14</span><span>35%</span><span>Nơi khác</span><span>8</span><span>20%</span></div>
    </div>
  )
}
