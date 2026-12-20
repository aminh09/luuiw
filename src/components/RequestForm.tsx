import { useEffect, useMemo, useRef, useState } from 'react'
import { services } from '../config/services'
import { siteConfig } from '../config/site'
import {
  emptyRequestForm,
  getTodayInVietnam,
  resolvePreferredContact,
  validateRequestForm,
  type FormErrors,
  type FormField,
  type RequestFormData,
} from '../lib/formValidation'
import { isAppsScriptEndpoint, submitRequest } from '../lib/submitRequest'
import { siteHref } from '../lib/siteRoutes'
import type { Service } from '../types'
import { Icon } from './Icon'

const DRAFT_KEY = 'luuiw-request-draft-v1'

interface RequestFormProps {
  selectedService: Service | null
  onServiceChange: (service: Service | null) => void
  estimatorBudget?: { value: string } | null
}

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; requestId: string; preferredContact: string }
  | { status: 'error'; message: string }

export function RequestForm({
  selectedService,
  onServiceChange,
  estimatorBudget,
}: RequestFormProps) {
  // Xóa mọi bản nháp cũ trên localStorage để form luôn làm mới khi reload/mở lại trang
  useEffect(() => {
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {
      // ignore
    }
  }, [])

  const [data, setData] = useState<RequestFormData>(() => ({
    ...emptyRequestForm,
    service: selectedService?.id ?? '',
    ...(estimatorBudget ? { budget: estimatorBudget.value } : {}),
  }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' })
  const [copyStatus, setCopyStatus] = useState('')
  const statusRef = useRef<HTMLDivElement>(null)
  const submittingRef = useRef(false)
  const isSubmitting = submitState.status === 'submitting'
  const isConfigured = isAppsScriptEndpoint(siteConfig.appsScriptUrl)

  const selectedServiceName = useMemo(
    () => services.find((service) => service.id === data.service)?.name,
    [data.service],
  )

  const setField = <K extends FormField>(field: K, value: RequestFormData[K]) => {
    const nextData = { ...data, [field]: value }
    setData(nextData)
    setCopyStatus('')
    setErrors((current) => {
      const fields = Object.keys(current) as FormField[]
      if (!fields.length) return current
      const validation = validateRequestForm(nextData)
      const updated = { ...current }
      for (const name of fields) {
        const error = validation[name]
        if (error) updated[name] = error
        else delete updated[name]
      }
      return updated
    })
    if (submitState.status !== 'idle' && submitState.status !== 'submitting') {
      setSubmitState({ status: 'idle' })
    }
  }

  const validateField = (field: FormField) => {
    setErrors((current) => ({
      ...current,
      [field]: validateRequestForm(data)[field],
    }))
  }

  const getErrorProps = (field: FormField) => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  })

  useEffect(() => {
    if (submitState.status === 'success' || submitState.status === 'error') {
      statusRef.current?.focus()
    }
  }, [submitState.status])

  const copyText = async (value: string, successMessage: string, failureMessage: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopyStatus(successMessage)
    } catch {
      setCopyStatus(failureMessage)
    }
  }

  const copyRequest = () => {
    const details = [
      selectedServiceName && 'Dịch vụ: ' + selectedServiceName,
      data.fullName.trim() && 'Họ tên: ' + data.fullName.trim(),
      data.subject.trim() && 'Chủ đề: ' + data.subject.trim(),
      data.description.trim(),
      data.deadline && 'Thời hạn: ' + data.deadline,
      data.budget.trim() && 'Ngân sách: ' + data.budget.trim(),
      data.attachmentUrl.trim() && 'Tài liệu: ' + data.attachmentUrl.trim(),
    ].filter(Boolean)
    void copyText(details.join('\n'), 'Đã sao chép. Dán nội dung vào Zalo hoặc Messenger.', 'Bạn có thể chọn và sao chép nội dung trực tiếp từ biểu mẫu.')
  }

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isConfigured || submittingRef.current || submitState.status === 'success') return

    const nextErrors = validateRequestForm(data)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const formElement = event.currentTarget
      window.requestAnimationFrame(() => {
        formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }

    const preferredContact = resolvePreferredContact(data)
    submittingRef.current = true
    setCopyStatus('')
    setSubmitState({ status: 'submitting' })
    try {
      const result = await submitRequest(siteConfig.appsScriptUrl, {
        ...data,
        service: selectedServiceName ?? data.service,
        preferredContact,
      })
      setSubmitState({ status: 'success', requestId: result.requestId, preferredContact })
      setErrors({})
      setData({ ...emptyRequestForm })
      onServiceChange(null)
    } catch (error) {
      setSubmitState({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Không thể gửi yêu cầu. Nội dung của bạn vẫn được giữ lại.',
      })
    } finally {
      submittingRef.current = false
    }
  }

  return (
    <section className="section request-section" id="gui-yeu-cau">
      <div className="container request-layout">
        <div className="request-intro">
          <p className="eyebrow"><span className="eyebrow-rule" /> Tiếp nhận yêu cầu</p>
          <h1>Đăng ký dịch vụ</h1>
          <p className="request-lead">Cho Luuiw biết bạn cần hỗ trợ phần nào và thời hạn dự kiến. Hai bên sẽ thống nhất phạm vi và báo giá trước khi bắt đầu.</p>
          <div className="request-side-card">
            <Icon name="shield" size={22} />
            <div>
              <strong>Tài liệu được xem là riêng tư</strong>
              <p>Hãy dùng link có quyền truy cập phù hợp. File riêng có thể gửi sau qua Zalo hoặc Messenger.</p>
            </div>
          </div>
          <div className="request-side-card">
            <Icon name="clock" size={22} />
            <div>
              <strong>Phản hồi {siteConfig.responseHours}</strong>
              <p>Cần hỏi trước khi điền form? <a href={siteConfig.zaloUrl} rel="noopener noreferrer" target="_blank">Nhắn Zalo</a> hoặc <a href={siteConfig.messengerUrl} rel="noopener noreferrer" target="_blank">Messenger</a>.</p>
            </div>
          </div>
        </div>

        <form aria-labelledby="request-form-title" className="request-form" noValidate onSubmit={onSubmit}>
          <h2 id="request-form-title">Thông tin yêu cầu</h2>
          <p className="request-form-help">Điền họ tên và ít nhất một cách liên hệ: email hoặc số điện thoại.</p>
          {selectedServiceName && (
            <div className="selected-service-note">
              <Icon name="check" size={18} />
              <span>Đã chọn: <strong>{selectedServiceName}</strong></span>
            </div>
          )}

          {submitState.status === 'success' && (
            <div className="form-status form-status--success" ref={statusRef} role="status" tabIndex={-1}>
              <Icon name="check" size={22} />
              <div>
                <strong>Luuiw đã tiếp nhận yêu cầu</strong>
                <p>Mã yêu cầu <b>{submitState.requestId}</b></p>
                <p>Luuiw sẽ phản hồi qua {submitState.preferredContact === 'Điện thoại' ? 'điện thoại' : submitState.preferredContact}. Bạn có thể dùng mã này khi liên hệ lại.</p>
                <button className="text-button" type="button" onClick={() => void copyText(submitState.requestId, 'Đã sao chép mã yêu cầu.', 'Hãy chọn và sao chép mã yêu cầu ở trên.')}>Sao chép mã yêu cầu</button>
              </div>
            </div>
          )}

          {submitState.status === 'error' && (
            <div className="form-status form-status--error" ref={statusRef} role="alert" tabIndex={-1}>
              <Icon name="close" size={21} />
              <div>
                <strong>Chưa có mã xác nhận</strong>
                <p>{submitState.message}</p>
                <div className="status-links">
                  <a href={siteConfig.zaloUrl} rel="noopener noreferrer" target="_blank">Thử Zalo</a>
                  <a href={siteConfig.messengerUrl} rel="noopener noreferrer" target="_blank">Thử Messenger</a>
                  <button className="text-button" type="button" onClick={copyRequest}>Sao chép nội dung</button>
                </div>
              </div>
            </div>
          )}

          {copyStatus && <p className="form-copy-status" role="status">{copyStatus}</p>}
          <fieldset className="request-fields" disabled={isSubmitting}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="fullName">Họ tên <span aria-hidden="true">*</span></label>
              <input {...getErrorProps('fullName')} autoComplete="name" id="fullName" maxLength={100} onBlur={() => validateField('fullName')} onChange={(event) => setField('fullName', event.target.value)} placeholder="Nguyễn Văn A" value={data.fullName} />
              {errors.fullName && <span className="field-error" id="fullName-error">{errors.fullName}</span>}
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input {...getErrorProps('email')} autoComplete="email" id="email" maxLength={150} onBlur={() => validateField('email')} onChange={(event) => setField('email', event.target.value)} placeholder="ban@example.com" type="email" value={data.email} />
              {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="phone">Số điện thoại</label>
              <input {...getErrorProps('phone')} autoComplete="tel" id="phone" maxLength={20} onBlur={() => validateField('phone')} onChange={(event) => setField('phone', event.target.value)} placeholder="0986 876 541" type="tel" value={data.phone} />
              {errors.phone && <span className="field-error" id="phone-error">{errors.phone}</span>}
            </div>

            <div className="field">
              <label htmlFor="service">Dịch vụ cần hỗ trợ <span aria-hidden="true">*</span></label>
              <select
                {...getErrorProps('service')}
                id="service"
                onBlur={() => validateField('service')}
                onChange={(event) => {
                  const value = event.target.value
                  setField('service', value)
                  onServiceChange(
                    services.find((service) => service.id === value) ?? null,
                  )
                }}
                value={data.service}
              >
                <option value="">Chọn một dịch vụ</option>
                {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
              </select>
              {errors.service && <span className="field-error" id="service-error">{errors.service}</span>}
            </div>

            <div className="field field--wide">
              <label htmlFor="subject">Môn học hoặc chủ đề</label>
              <input {...getErrorProps('subject')} id="subject" maxLength={150} onBlur={() => validateField('subject')} onChange={(event) => setField('subject', event.target.value)} placeholder="Ví dụ: Hệ quản trị cơ sở dữ liệu" value={data.subject} />
              {errors.subject && <span className="field-error" id="subject-error">{errors.subject}</span>}
            </div>

            <div className="field field--wide">
              <div className="label-row">
                <label htmlFor="description">Mô tả yêu cầu <span aria-hidden="true">*</span></label>
                <span>{data.description.length}/3000</span>
              </div>
              <textarea {...getErrorProps('description')} id="description" maxLength={3000} onBlur={() => validateField('description')} onChange={(event) => setField('description', event.target.value)} placeholder="Mô tả đề bài, phần bạn đã làm, kết quả mong muốn và yêu cầu định dạng..." rows={6} value={data.description} />
              {errors.description && <span className="field-error" id="description-error">{errors.description}</span>}
            </div>

            <div className="field">
              <label htmlFor="deadline">Thời hạn cần hoàn thành</label>
              <input {...getErrorProps('deadline')} id="deadline" min={getTodayInVietnam()} onBlur={() => validateField('deadline')} onChange={(event) => setField('deadline', event.target.value)} type="date" value={data.deadline} />
              {errors.deadline && <span className="field-error" id="deadline-error">{errors.deadline}</span>}
            </div>

            <div className="field">
              <label htmlFor="budget">Ngân sách dự kiến</label>
              <input {...getErrorProps('budget')} id="budget" maxLength={100} onBlur={() => validateField('budget')} onChange={(event) => setField('budget', event.target.value)} placeholder="Có thể ghi: chưa xác định" value={data.budget} />
              {errors.budget && <span className="field-error" id="budget-error">{errors.budget}</span>}
            </div>

            <div className="field">
              <label htmlFor="preferredContact">Muốn được liên hệ qua</label>
              <select {...getErrorProps('preferredContact')} id="preferredContact" onChange={(event) => setField('preferredContact', event.target.value)} value={data.preferredContact}>
                <option value="">Tự chọn theo thông tin đã điền</option>
                <option>Zalo</option><option>Email</option><option>Điện thoại</option>
              </select>
              {errors.preferredContact && <span className="field-error" id="preferredContact-error">{errors.preferredContact}</span>}
            </div>

            <div className="field">
              <label htmlFor="attachmentUrl">Link Google Drive/Figma/tài liệu</label>
              <input {...getErrorProps('attachmentUrl')} id="attachmentUrl" maxLength={500} onBlur={() => validateField('attachmentUrl')} onChange={(event) => setField('attachmentUrl', event.target.value)} placeholder="https://..." type="url" value={data.attachmentUrl} />
              {errors.attachmentUrl && <span className="field-error" id="attachmentUrl-error">{errors.attachmentUrl}</span>}
            </div>
          </div>

          <div className="honeypot" aria-hidden="true">
            <label htmlFor="website">Không điền trường này</label>
            <input autoComplete="off" id="website" name="website" onChange={(event) => setField('website', event.target.value)} tabIndex={-1} value={data.website} />
          </div>

          <div className="consent-field">
            <input {...getErrorProps('consent')} checked={data.consent} id="consent" onChange={(event) => setField('consent', event.target.checked)} type="checkbox" />
            <label htmlFor="consent">Tôi đồng ý với <a href={siteHref('#/privacy')} rel="noopener noreferrer" target="_blank">chính sách quyền riêng tư</a> và cho phép Luuiw liên hệ về yêu cầu này.</label>
          </div>
          {errors.consent && <span className="field-error consent-error" id="consent-error">{errors.consent}</span>}
          </fieldset>

          {isConfigured ? (
            <button className="button button--primary submit-button" disabled={isSubmitting || submitState.status === 'success'} type="submit">
              {isSubmitting ? <><span className="spinner" aria-hidden="true" /> Đang gửi yêu cầu...</> : <>Gửi yêu cầu <Icon name="send" size={18} /></>}
            </button>
          ) : (
            <div className="unconfigured-submit">
              <p>Bạn có thể sao chép nội dung đã điền và gửi trực tiếp qua Zalo hoặc Messenger.</p>
              <div className="status-links">
                <a href={siteConfig.zaloUrl} rel="noopener noreferrer" target="_blank">Gửi yêu cầu qua Zalo</a>
                <a href={siteConfig.messengerUrl} rel="noopener noreferrer" target="_blank">Gửi yêu cầu qua Messenger</a>
              </div>
              <button className="text-button" disabled={!selectedServiceName && !data.description.trim()} type="button" onClick={copyRequest}>Sao chép nội dung</button>
            </div>
          )}
          <p className="form-footnote">Website không tải file trực tiếp. Khi tải lại trang hoặc thoát website, biểu mẫu sẽ được làm mới tự động. Không gửi mật khẩu, thông tin tài chính hoặc dữ liệu nhạy cảm trong mô tả.</p>
          <button
            className="text-button"
            disabled={isSubmitting}
            onClick={() => {
              setData({ ...emptyRequestForm })
              setErrors({})
              setSubmitState({ status: 'idle' })
              setCopyStatus('')
              onServiceChange(null)
              try {
                localStorage.removeItem(DRAFT_KEY)
              } catch {
                // ignore
              }
            }}
            type="button"
          >
            Làm mới biểu mẫu
          </button>
        </form>
      </div>
    </section>
  )
}
