export interface RequestFormData {
  fullName: string
  email: string
  phone: string
  service: string
  subject: string
  description: string
  deadline: string
  budget: string
  preferredContact: string
  attachmentUrl: string
  consent: boolean
  website: string
}

export type FormField = keyof RequestFormData
export type FormErrors = Partial<Record<FormField, string>>

export const emptyRequestForm: RequestFormData = {
  fullName: '',
  email: '',
  phone: '',
  service: '',
  subject: '',
  description: '',
  deadline: '',
  budget: '',
  preferredContact: '',
  attachmentUrl: '',
  consent: false,
  website: '',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?\d[\d\s().-]*$/
const vietnamDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function getTodayInVietnam(): string {
  const parts = vietnamDate.formatToParts(new Date())
  const year = parts.find(({ type }) => type === 'year')?.value
  const month = parts.find(({ type }) => type === 'month')?.value.padStart(2, '0')
  const day = parts.find(({ type }) => type === 'day')?.value.padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function resolvePreferredContact(data: RequestFormData): string {
  if (data.preferredContact) return data.preferredContact
  return data.email.trim() ? 'Email' : 'Điện thoại'
}

export function validateRequestForm(data: RequestFormData): FormErrors {
  const errors: FormErrors = {}
  const fullName = data.fullName.trim()
  const email = data.email.trim()
  const phone = data.phone.trim()
  const description = data.description.trim()

  if (!fullName) errors.fullName = 'Vui lòng nhập họ tên.'
  else if (fullName.length < 2) errors.fullName = 'Họ tên cần có ít nhất 2 ký tự.'
  else if (fullName.length > 100) errors.fullName = 'Họ tên không vượt quá 100 ký tự.'

  if (!email && !phone) {
    const message = 'Vui lòng nhập ít nhất email hoặc số điện thoại.'
    errors.email = message
    errors.phone = message
  }
  if (email && !emailPattern.test(email)) errors.email = 'Email chưa đúng định dạng.'
  if (phone) {
    const digits = phone.replace(/\D/g, '').length
    if (!phonePattern.test(phone) || digits < 8 || digits > 15) errors.phone = 'Số điện thoại chưa đúng định dạng.'
  }
  if (data.preferredContact === 'Email' && !email) errors.email = 'Nhập email để Luuiw có thể phản hồi qua email.'
  if (data.preferredContact === 'Điện thoại' && !phone) errors.phone = 'Nhập số điện thoại để Luuiw có thể gọi lại.'
  if (data.preferredContact === 'Zalo' && !phone) errors.phone = 'Nhập số điện thoại bạn dùng cho Zalo.'

  if (!data.service) errors.service = 'Vui lòng chọn dịch vụ cần hỗ trợ.'
  if (data.subject.length > 150) errors.subject = 'Chủ đề không vượt quá 150 ký tự.'

  if (!description) errors.description = 'Vui lòng mô tả yêu cầu.'
  else if (description.length < 30) {
    errors.description = 'Hãy mô tả ít nhất 30 ký tự để Luuiw hiểu yêu cầu.'
  } else if (description.length > 3000) {
    errors.description = 'Mô tả không vượt quá 3.000 ký tự.'
  }

  if (data.deadline) {
    const date = new Date(data.deadline + 'T00:00:00Z')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.deadline) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== data.deadline) {
      errors.deadline = 'Nhập ngày hoàn thành hợp lệ.'
    } else if (data.deadline < getTodayInVietnam()) {
      errors.deadline = 'Thời hạn không được ở trong quá khứ theo giờ Việt Nam.'
    }
  }

  if (data.budget.length > 100) errors.budget = 'Ngân sách không vượt quá 100 ký tự.'
  if (data.attachmentUrl && !isValidHttpUrl(data.attachmentUrl)) {
    errors.attachmentUrl = 'Đường dẫn phải bắt đầu bằng http:// hoặc https://.'
  }

  if (!data.consent) errors.consent = 'Bạn cần đồng ý với chính sách quyền riêng tư.'
  return errors
}
