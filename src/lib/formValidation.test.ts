import {
  emptyRequestForm,
  getTodayInVietnam,
  isValidHttpUrl,
  resolvePreferredContact,
  validateRequestForm,
  type RequestFormData,
} from './formValidation'

function validData(): RequestFormData {
  return {
    ...emptyRequestForm,
    fullName: 'Nguyễn Văn A',
    email: 'student@example.com',
    service: 'bao-cao-tieu-luan',
    description:
      'Tôi cần hỗ trợ rà soát bố cục và định dạng báo cáo theo rubric của môn học.',
    consent: true,
  }
}

describe('validateRequestForm', () => {
  it('chấp nhận dữ liệu hợp lệ', () => {
    expect(validateRequestForm(validData())).toEqual({})
  })

  it('yêu cầu họ tên, một kênh liên hệ, dịch vụ, mô tả và đồng ý chính sách', () => {
    const errors = validateRequestForm({ ...emptyRequestForm })

    expect(errors.fullName).toBeDefined()
    expect(errors.email).toBeDefined()
    expect(errors.phone).toBeDefined()
    expect(errors.service).toBeDefined()
    expect(errors.description).toBeDefined()
    expect(errors.consent).toBeDefined()
  })

  it('phát hiện email, điện thoại, URL và ngày quá khứ không hợp lệ', () => {
    const errors = validateRequestForm({
      ...validData(),
      email: 'email-sai',
      phone: '123',
      attachmentUrl: 'khong-phai-url',
      deadline: '2000-01-01',
    })

    expect(errors.email).toBe('Email chưa đúng định dạng.')
    expect(errors.phone).toBe('Số điện thoại chưa đúng định dạng.')
    expect(errors.attachmentUrl).toBeDefined()
    expect(errors.deadline).toBeDefined()
  })

  it('cho phép dùng số điện thoại thay cho email', () => {
    const data = validData()
    data.email = ''
    data.phone = '0986 876 541'

    expect(validateRequestForm(data).email).toBeUndefined()
    expect(validateRequestForm(data).phone).toBeUndefined()
  })

  it('chọn email hoặc điện thoại khi khách để kênh liên hệ tự động', () => {
    expect(resolvePreferredContact(validData())).toBe('Email')
    expect(resolvePreferredContact({ ...validData(), email: '', phone: '0986876541' })).toBe('Điện thoại')
  })

  it('đếm chữ số thật trong số điện thoại có định dạng', () => {
    expect(validateRequestForm({ ...validData(), phone: '0-------' }).phone).toBeDefined()
    expect(validateRequestForm({ ...validData(), phone: '+84 986 876 541' }).phone).toBeUndefined()
  })

  it('yêu cầu số điện thoại khi khách muốn được liên hệ qua Zalo', () => {
    const data = { ...validData(), preferredContact: 'Zalo' }
    expect(validateRequestForm(data).phone).toBeDefined()
    expect(validateRequestForm({ ...data, phone: '0986876541' }).phone).toBeUndefined()
  })
})

describe('URL và ngày', () => {
  it('chỉ nhận URL HTTP(S)', () => {
    expect(isValidHttpUrl('https://drive.google.com/file/123')).toBe(true)
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)
  })

  it('so hạn nộp theo ngày Việt Nam và từ chối ngày không tồn tại', () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date('2026-12-20T18:00:00Z'))
      expect(getTodayInVietnam()).toBe('2026-12-21')
      expect(validateRequestForm({ ...validData(), deadline: '2026-12-21' }).deadline).toBeUndefined()
      expect(validateRequestForm({ ...validData(), deadline: '2026-12-20' }).deadline).toMatch(/quá khứ/)
      expect(validateRequestForm({ ...validData(), deadline: '2027-02-29' }).deadline).toBe('Nhập ngày hoàn thành hợp lệ.')
    } finally {
      vi.useRealTimers()
    }
  })
})
