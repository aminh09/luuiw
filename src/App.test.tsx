import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

vi.mock('./config/site', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./config/site')>()
  return { ...actual, siteConfig: { ...actual.siteConfig, appsScriptUrl: '' } }
})

describe('App', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
    localStorage.clear()
  })

  it('hiển thị trang chủ và toàn bộ dịch vụ', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Hỗ trợ học tập và sản phẩm số dành cho sinh viên.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('13 dịch vụ phù hợp')).toBeInTheDocument()
  })

  it('tìm dịch vụ và mở, đóng chi tiết bằng bàn phím', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByRole('searchbox'), 'MongoDB')
    const serviceHeading = screen.getByRole('heading', {
      name: 'SQL Server, MySQL và MongoDB',
    })
    expect(serviceHeading).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Báo cáo và tiểu luận' }),
    ).not.toBeInTheDocument()

    const card = serviceHeading.closest('article')
    expect(card).not.toBeNull()
    await user.click(within(card!).getByRole('button', { name: 'Xem chi tiết' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('mở khu vực chính sách quyền riêng tư', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('link', { name: 'Chính sách quyền riêng tư' }))
    expect(
      await screen.findByRole('heading', { name: 'Chính sách quyền riêng tư' }),
    ).toBeInTheDocument()
  })

  it('chọn dịch vụ vào form và dùng fallback khi Apps Script chưa cấu hình', async () => {
    const user = userEvent.setup()
    render(<App />)

    const card = screen
      .getByRole('heading', { name: 'Báo cáo và tiểu luận' })
      .closest('article')
    await user.click(within(card!).getByRole('button', { name: 'Chọn dịch vụ' }))

    expect(screen.getByLabelText(/Dịch vụ cần hỗ trợ/)).toHaveValue(
      'bao-cao-tieu-luan',
    )
    expect(
      screen.getByRole('link', { name: /Gửi yêu cầu qua Messenger/ }),
    ).toHaveAttribute('target', '_blank')
  })

  it('áp dụng dự toán vào form qua state và giữ dữ liệu khi chuyển tab', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Mở bộ công cụ sinh viên' }))
    await user.click(screen.getByRole('tab', { name: /Dự toán chi phí/ }))
    const estimate = screen.getByText(/đ – /).textContent
    await user.click(screen.getByRole('button', { name: 'Áp dụng vào Form yêu cầu' }))
    expect(screen.getByLabelText('Ngân sách dự kiến')).toHaveValue(estimate)
  })

  it('mở trang chi tiết có thể chia sẻ và cho phép đổi dịch vụ đã điền sẵn', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/dich-vu/co-so-du-lieu'
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: /SQL Server/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Mẫu liên quan/ })).toHaveAttribute('href', '/bai-mau/excel-analysis/')

    await user.click(screen.getByRole('button', { name: 'Đăng ký dịch vụ' }))
    const service = await screen.findByLabelText(/Dịch vụ cần hỗ trợ/)
    expect(service).toHaveValue('co-so-du-lieu')
    await user.selectOptions(service, 'slide-thuyet-trinh')
    expect(service).toHaveValue('slide-thuyet-trinh')
  })

  it('lọc thư viện bài mẫu và mở nội dung mẫu riêng', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/bai-mau'
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Dữ liệu' }))
    expect(screen.queryByRole('heading', { name: 'Báo cáo nghiên cứu' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Bảng phân tích Excel/ })).toHaveAttribute('href', '/bai-mau/excel-analysis/')
  })

  it('mở bài mẫu trực tiếp bằng đường dẫn riêng', () => {
    window.history.replaceState(null, '', '/bai-mau/excel-analysis/')
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Công thức mẫu' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Tải bản văn bản/ })).toBeInTheDocument()
  })

  it('mở menu và đóng bảng liên hệ bằng Escape', async () => {
    const user = userEvent.setup()
    render(<App />)

    const menuButton = screen.getByRole('button', { name: 'Mở menu' })
    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')

    await user.click(screen.getByRole('button', { name: 'Mở lựa chọn liên hệ' }))
    expect(screen.getByRole('link', { name: /Gửi yêu cầu mới/ })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('link', { name: /Gửi yêu cầu mới/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mở lựa chọn liên hệ' })).toHaveFocus()
  })

  it('đưa khách từ câu hỏi báo giá đến đúng trang dự toán', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByText('Luuiw báo giá như thế nào?'))
    expect(screen.getByRole('link', { name: 'Dùng công cụ dự toán' })).toHaveAttribute('href', '/cong-cu/du-toan/')
  })
})
