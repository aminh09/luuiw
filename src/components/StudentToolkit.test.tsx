import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StudentToolkit } from './StudentToolkit'

describe('StudentToolkit', () => {
  it('rà soát nội bộ, không giả định điểm Turnitin hay phần trăm nguyên bản', async () => {
    const user = userEvent.setup()
    render(<StudentToolkit />)
    expect(screen.getByLabelText(/Nội dung bài viết cần kiểm tra/)).toHaveValue('')
    await user.type(
      screen.getByLabelText(/Nội dung bài viết cần kiểm tra/),
      'Trong bối cảnh hội nhập quốc tế, chúng ta cần xem xét đề tài trong bối cảnh thực tế.',
    )
    await user.click(screen.getByRole('button', { name: 'Rà soát văn bản' }))
    expect(screen.getByRole('heading', { name: 'Kết quả rà soát' })).toBeInTheDocument()
    expect(screen.getByText(/không tính tỷ lệ tương đồng/)).toBeInTheDocument()
    expect(screen.queryByText(/Đạt ngưỡng an toàn/)).not.toBeInTheDocument()
  })

  it('lọc gợi ý, chọn câu trong bài, sửa khoảng trắng và hoàn tác', async () => {
    const user = userEvent.setup()
    render(<StudentToolkit />)
    const input = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Nội dung bài viết cần kiểm tra' })
    await user.click(screen.getByRole('button', { name: 'Dán văn bản mẫu' }))
    const original = input.value
    await user.click(screen.getByRole('button', { name: 'Rà soát văn bản' }))
    await user.click(screen.getByRole('button', { name: /Dẫn nguồn 1/ }))
    expect(screen.getByRole('heading', { name: 'Kiểm tra nguồn dẫn' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Câu lặp trong bài' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Chọn trong bài' }))
    expect(input.value.slice(input.selectionStart, input.selectionEnd)).toMatch(/^Theo nhiều báo cáo/)
    await user.click(screen.getByRole('button', { name: /Trình bày 1/ }))
    await user.click(screen.getByRole('button', { name: 'Sửa khoảng trắng' }))
    expect(input.value).toContain('Kết quả được trình bày')
    await user.click(screen.getByRole('button', { name: 'Hoàn tác' }))
    expect(input).toHaveValue(original)
    await user.click(screen.getByRole('tab', { name: /Tính GPA/ }))
    await user.click(screen.getByRole('tab', { name: /Rà soát văn bản học thuật/ }))
    expect(input).toHaveValue(original)
  })

  it('đọc văn bản tiếng Việt từ TXT và giữ bản đang sửa khi tệp mới không đọc được', async () => {
    const user = userEvent.setup()
    render(<StudentToolkit />)
    const fileInput = screen.getByLabelText('Tệp văn bản cần rà soát')
    const text = 'Nghiên cứu thói quen tự học của sinh viên.'
    const file = new File([text], 'bai-mau.txt', { type: 'text/plain' })
    Object.defineProperty(file, 'arrayBuffer', {
      value: async () => new TextEncoder().encode(text.normalize('NFD')).buffer,
    })
    await user.upload(fileInput, file)
    expect(await screen.findByText(/Đã đọc tệp/)).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nội dung bài viết cần kiểm tra' })).toHaveValue(text)

    const invalid = new File([new Uint8Array([255])], 'tep-loi.txt', { type: 'text/plain' })
    Object.defineProperty(invalid, 'arrayBuffer', { value: async () => new Uint8Array([255]).buffer })
    await user.upload(fileInput, invalid)
    expect(await screen.findByText(/Không đọc được tệp/)).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Nội dung bài viết cần kiểm tra' })).toHaveValue(text)
  })

  it('không giả quy đổi hệ 10 từ GPA chữ và bắt buộc nguồn thật để tạo trích dẫn', async () => {
    const user = userEvent.setup()
    render(<StudentToolkit />)
    await user.click(screen.getByRole('tab', { name: /Tính GPA/ }))
    expect(screen.getByText('Chưa đủ dữ liệu')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: /Tạo trích dẫn/ }))
    expect(screen.getByText(/Nhập tác giả, năm, tiêu đề và tên nguồn thật/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sao chép trích dẫn' })).toBeDisabled()
  })
})
