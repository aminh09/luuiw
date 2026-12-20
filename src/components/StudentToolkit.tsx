import { useId, useMemo, useState } from 'react'
import { services } from '../config/services'
import { studyTools, type StudyToolTab } from '../config/studyTools'
import { citationUrl, formatCitation, type CitationFormat, type SourceType } from '../lib/citations'
import { siteHref } from '../lib/siteRoutes'
import type { Service } from '../types'
import { Icon } from './Icon'
import { WritingReview } from './WritingReview'

interface StudentToolkitProps {
  initialTab?: StudyToolTab
  dedicated?: boolean
  onApplyServiceEstimator?: (service: Service, budget: string, deadlineDays: number) => void
}

interface CourseItem {
  id: string
  name: string
  credits: number
  gradeLetter: string
  score10: string
}

const GRADE_POINTS: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'B+': 3.5,
  B: 3.0,
  'C+': 2.5,
  C: 2.0,
  'D+': 1.5,
  D: 1.0,
  F: 0.0,
}

const DEFAULT_COURSES: CourseItem[] = [
  { id: '1', name: 'Triết học Mác - Lênin', credits: 3, gradeLetter: 'B+', score10: '' },
  { id: '2', name: 'Toán cao cấp', credits: 3, gradeLetter: 'A', score10: '' },
  { id: '3', name: 'Lập trình căn bản', credits: 4, gradeLetter: 'A+', score10: '' },
  { id: '4', name: 'Cơ sở dữ liệu', credits: 3, gradeLetter: 'B', score10: '' },
]

const DEFAULT_SERVICE: Service = services[0] as Service

export function StudentToolkit({ initialTab = 'plagiarism', dedicated = false, onApplyServiceEstimator }: StudentToolkitProps) {
  const [activeTab, setActiveTab] = useState<StudyToolTab>(initialTab)
  const activeTool = studyTools.find(({ tab }) => tab === activeTab)
  const baseId = useId()

  // ==================== TOOL 2: GPA CALCULATOR ====================
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES)
  const [targetGpa, setTargetGpa] = useState<number>(3.6)
  const [remainingCredits, setRemainingCredits] = useState<number>(15)

  const gpaStats = useMemo(() => {
    let totalCredits = 0
    let totalPoints = 0
    let totalPoints10 = 0
    let allScores10Entered = true
    courses.forEach((c) => {
      const credits = Number.isInteger(c.credits) && c.credits >= 1 && c.credits <= 10 ? c.credits : 0
      if (!credits) return
      const pts = GRADE_POINTS[c.gradeLetter] ?? 0
      totalCredits += credits
      totalPoints += pts * credits
      const score10 = Number(c.score10)
      if (c.score10.trim() === '' || !Number.isFinite(score10) || score10 < 0 || score10 > 10) {
        allScores10Entered = false
      } else {
        totalPoints10 += score10 * credits
      }
    })
    const currentGpa = totalCredits > 0 ? totalPoints / totalCredits : 0
    const academicStanding = totalCredits === 0 ? 'Chưa xác định'
      : currentGpa >= 3.6 ? 'Xuất sắc (tham khảo)'
      : currentGpa >= 3.2 ? 'Giỏi (tham khảo)'
      : currentGpa >= 2.5 ? 'Khá (tham khảo)'
      : currentGpa >= 2.0 ? 'Trung bình (tham khảo)'
      : 'Dưới trung bình (tham khảo)'

    const canForecast = totalCredits > 0 && targetGpa >= 0 && targetGpa <= 4 &&
      Number.isInteger(remainingCredits) && remainingCredits >= 1 && remainingCredits <= 120
    const neededPoints = targetGpa * (totalCredits + remainingCredits) - totalPoints
    const requiredGpa = canForecast ? neededPoints / remainingCredits : NaN

    return {
      totalCredits,
      currentGpa: Number(currentGpa.toFixed(2)),
      gpa10: allScores10Entered && totalCredits > 0 ? (totalPoints10 / totalCredits).toFixed(2) : null,
      academicStanding,
      requiredGpa,
    }
  }, [courses, remainingCredits, targetGpa])

  const addCourse = () => {
    const nextNum = courses.length + 1
    setCourses([
      ...courses,
      {
        id: String(Date.now()),
        name: `Học phần ${nextNum}`,
        credits: 3,
        gradeLetter: 'A',
        score10: '',
      },
    ])
  }

  const removeCourse = (id: string) => {
    if (courses.length <= 1) return
    setCourses(courses.filter((c) => c.id !== id))
  }

  const updateCourse = (id: string, field: keyof CourseItem, value: string | number) => {
    setCourses(
      courses.map((c) => {
        if (c.id !== id) return c
        return { ...c, [field]: value }
      }),
    )
  }

  // ==================== TOOL 3: CITATION GENERATOR ====================
  const [citeFormat, setCiteFormat] = useState<CitationFormat>('apa')
  const [sourceType, setSourceType] = useState<SourceType>('article')
  const [citeAuthor, setCiteAuthor] = useState('')
  const [citeYear, setCiteYear] = useState('')
  const [citeTitle, setCiteTitle] = useState('')
  const [citeContainer, setCiteContainer] = useState('')
  const [citeUrl, setCiteUrl] = useState('')
  const [citeVolume, setCiteVolume] = useState('')
  const [citeIssue, setCiteIssue] = useState('')
  const [citePages, setCitePages] = useState('')
  const [copiedCitation, setCopiedCitation] = useState(false)

  const formattedCitation = formatCitation({
    format: citeFormat, type: sourceType, author: citeAuthor, year: citeYear,
    title: citeTitle, container: citeContainer, url: citeUrl, volume: citeVolume,
    issue: citeIssue, pages: citePages,
  })

  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(formattedCitation)
      setCopiedCitation(true)
      setTimeout(() => setCopiedCitation(false), 2000)
    } catch {
      // Fallback
    }
  }

  // ==================== TOOL 4: SPEECH ESTIMATOR ====================
  const [speechText, setSpeechText] = useState('')
  const speechStats = useMemo(() => {
    const words = speechText.trim() ? speechText.trim().split(/\s+/).length : 0
    const chars = speechText.length
    const speechMinutes = words > 0 ? (words / 130).toFixed(1) : '0'
    const readingMinutes = words > 0 ? (words / 220).toFixed(1) : '0'
    const suggestedSlides = Math.ceil(words / 130 / 2)
    return { words, chars, speechMinutes, readingMinutes, suggestedSlides }
  }, [speechText])

  // ==================== TOOL 5: COST & TIME ESTIMATOR ====================
  const [selectedServiceId, setSelectedServiceId] = useState(DEFAULT_SERVICE.id)
  const [complexity, setComplexity] = useState<'basic' | 'standard' | 'advanced'>('standard')
  const [urgency, setUrgency] = useState<'normal' | 'rush'>('normal')

  const estimatedOutcome = useMemo(() => {
    const svc: Service = services.find((s) => s.id === selectedServiceId) ?? DEFAULT_SERVICE
    let baseMin = 150
    let baseMax = 350
    let days = 4

    if (svc.group === 'Lập trình' || svc.group === 'Dữ liệu') {
      baseMin = 250
      baseMax = 600
      days = 5
    } else if (svc.group === 'Mô hình hệ thống') {
      baseMin = 200
      baseMax = 450
      days = 3
    } else if (svc.group === 'Học thuật') {
      baseMin = 200
      baseMax = 500
      days = 4
    } else if (svc.group === 'Trình bày' || svc.group === 'Nghề nghiệp') {
      baseMin = 120
      baseMax = 300
      days = 3
    }

    if (complexity === 'basic') {
      baseMin = Math.round(baseMin * 0.8)
      baseMax = Math.round(baseMax * 0.8)
      days = Math.max(2, days - 1)
    } else if (complexity === 'advanced') {
      baseMin = Math.round(baseMin * 1.5)
      baseMax = Math.round(baseMax * 1.6)
      days = days + 2
    }

    if (urgency === 'rush') {
      baseMin = Math.round(baseMin * 1.3)
      baseMax = Math.round(baseMax * 1.35)
      days = Math.max(1, Math.round(days / 2))
    }

    const priceRange = `${baseMin}.000đ – ${baseMax}.000đ`
    const timeText = urgency === 'rush' ? `${days} ngày (Hỏa tốc)` : `${days}–${days + 2} ngày (Tiêu chuẩn)`

    return { service: svc, priceRange, timeText, days }
  }, [complexity, selectedServiceId, urgency])

  return (
    <section className="section toolkit-section" id="cong-cu">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow"><span className="eyebrow-rule" /> Tiện ích miễn phí</p>
          <h1>{dedicated ? studyTools.find(({ tab }) => tab === initialTab)?.title : 'Công cụ học tập'}</h1>
          <p>{dedicated ? studyTools.find(({ tab }) => tab === initialTab)?.description : 'Rà soát cách viết, tính GPA, tạo trích dẫn, ước tính thời lượng thuyết trình và dự toán chi phí.'}</p>
          <a className="back-link toolkit-similarity-link" href={siteHref('#/kiem-tra-tuong-dong')}>Kiểm tra tương đồng với nguồn trực tuyến <Icon name="arrow-right" size={18} /></a>
        </div>

        {/* Tab switcher */}
        <div aria-label="Chọn công cụ học tập" className="toolkit-tabs" role="tablist">
          <button
            aria-selected={activeTab === 'plagiarism'}
            className={`toolkit-tab-btn ${activeTab === 'plagiarism' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('plagiarism')}
            role="tab"
            type="button"
          >
            <Icon name="scan" size={19} />
            <span>Rà soát văn bản học thuật</span>
          </button>
          <button
            aria-selected={activeTab === 'gpa'}
            className={`toolkit-tab-btn ${activeTab === 'gpa' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('gpa')}
            role="tab"
            type="button"
          >
            <Icon name="calculator" size={19} />
            <span>Tính GPA & Xếp loại</span>
          </button>
          <button
            aria-selected={activeTab === 'citation'}
            className={`toolkit-tab-btn ${activeTab === 'citation' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('citation')}
            role="tab"
            type="button"
          >
            <Icon name="quote" size={19} />
            <span>Tạo trích dẫn APA, IEEE & Harvard</span>
          </button>
          <button
            aria-selected={activeTab === 'speech'}
            className={`toolkit-tab-btn ${activeTab === 'speech' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('speech')}
            role="tab"
            type="button"
          >
            <Icon name="clock" size={19} />
            <span>Thời lượng thuyết trình</span>
          </button>
          <button
            aria-selected={activeTab === 'estimator'}
            className={`toolkit-tab-btn ${activeTab === 'estimator' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('estimator')}
            role="tab"
            type="button"
          >
            <Icon name="chart" size={19} />
            <span>Dự toán chi phí & Hạn nộp</span>
          </button>
        </div>
        {activeTool && activeTool.tab !== 'plagiarism' && (!dedicated || activeTool.tab !== initialTab) && <a className="back-link toolkit-similarity-link" href={siteHref('cong-cu/' + activeTool.slug + '/')}>Mở riêng công cụ {activeTool.title.toLowerCase()} <Icon name="arrow-right" size={17} /></a>}

        <div hidden={activeTab !== 'plagiarism'}><WritingReview /></div>

        {/* ==================== TAB 2: GPA CALCULATOR ==================== */}
        {activeTab === 'gpa' && (
          <div className="toolkit-card view-fade-in" role="tabpanel">
            <div className="toolkit-grid">
              <div className="toolkit-main-panel">
                <div className="toolkit-panel-header">
                  <div>
                    <h3>Danh sách học phần kỳ này</h3>
                    <p>4 học phần ban đầu là dữ liệu mẫu. Hãy sửa theo bảng điểm thật; điểm chữ và tín chỉ dùng tính hệ 4, điểm hệ 10 chỉ được tính khi bạn nhập đầy đủ số điểm thực tế.</p>
                  </div>
                  <button className="button button--small button--ghost" onClick={addCourse} type="button">
                    + Thêm môn học
                  </button>
                </div>

                <p className="gpa-scroll-note" id={`${baseId}-gpa-scroll`}>Trên màn hình nhỏ, cuộn ngang trong bảng để nhập đủ các cột.</p>
                <div aria-describedby={`${baseId}-gpa-scroll`} aria-label="Bảng điểm học phần" className="gpa-table-wrapper" role="region" tabIndex={0}>
                  <table className="gpa-table">
                    <thead>
                      <tr>
                        <th>Tên môn học</th>
                        <th style={{ width: '90px' }}>Số TC</th>
                        <th style={{ width: '110px' }}>Điểm chữ</th>
                        <th style={{ width: '90px' }}>Hệ 4</th>
                        <th style={{ width: '110px' }}>Hệ 10</th>
                        <th style={{ width: '60px' }}>Xóa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map((course) => (
                        <tr key={course.id}>
                          <td>
                            <input
                              aria-label="Tên môn học"
                              className="table-input"
                              onChange={(e) => updateCourse(course.id, 'name', e.target.value)}
                              value={course.name}
                            />
                          </td>
                          <td>
                            <input
                              aria-label="Số tín chỉ"
                              className="table-input"
                              max={10}
                              min={1}
                              onChange={(e) => updateCourse(course.id, 'credits', Number(e.target.value) || 1)}
                              type="number"
                              value={course.credits}
                            />
                          </td>
                          <td>
                            <select
                              aria-label="Điểm chữ"
                              className="table-select"
                              onChange={(e) => updateCourse(course.id, 'gradeLetter', e.target.value)}
                              value={course.gradeLetter}
                            >
                              {Object.keys(GRADE_POINTS).map((g) => (
                                <option key={g} value={g}>
                                  {g} ({(GRADE_POINTS[g] ?? 0).toFixed(1)})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <strong className="gpa-point-badge">
                              {(GRADE_POINTS[course.gradeLetter] ?? 0).toFixed(1)}
                            </strong>
                          </td>
                          <td>
                            <input
                              aria-label={`Điểm hệ 10 của ${course.name}`}
                              className="table-input"
                              max={10}
                              min={0}
                              onChange={(e) => updateCourse(course.id, 'score10', e.target.value)}
                              placeholder="Chưa có"
                              step={0.1}
                              type="number"
                              value={course.score10}
                            />
                          </td>
                          <td>
                            <button
                              aria-label={`Xóa môn ${course.name}`}
                              className="icon-delete-btn"
                              disabled={courses.length <= 1}
                              onClick={() => removeCourse(course.id)}
                              type="button"
                            >
                              <Icon name="close" size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Target GPA Planner */}
                <div className="gpa-target-box">
                  <h4>Dự phóng nâng hạng bằng tốt nghiệp</h4>
                  <div className="gpa-target-controls">
                    <div>
                      <label htmlFor={`${baseId}-target-gpa`}>GPA mục tiêu trên toàn bộ tín chỉ nhập:</label>
                      <input
                        id={`${baseId}-target-gpa`}
                        max={4.0}
                        min={0}
                        onChange={(e) => setTargetGpa(Number(e.target.value))}
                        step={0.05}
                        type="number"
                        value={targetGpa}
                      />
                    </div>
                    <div>
                      <label htmlFor={`${baseId}-rem-creds`}>Số tín chỉ còn lại:</label>
                      <input
                        id={`${baseId}-rem-creds`}
                        max={120}
                        min={0}
                        onChange={(e) => setRemainingCredits(Math.max(0, Number(e.target.value) || 0))}
                        type="number"
                        value={remainingCredits}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar result */}
              <div className="toolkit-sidebar-panel">
                <div className="gpa-result-card">
                    <span className="result-label">GPA theo học phần đã nhập (Hệ 4)</span>
                  <div className="gpa-big-number">{gpaStats.currentGpa.toFixed(2)}</div>
                  <div className="gpa-sub-score">Điểm trung bình hệ 10: <strong>{gpaStats.gpa10 === null ? 'Chưa đủ dữ liệu' : `${gpaStats.gpa10} / 10`}</strong></div>

                  <div className="gpa-meta-group">
                    <div className="gpa-meta-item">
                      <span>Tổng tín chỉ:</span>
                      <strong>{gpaStats.totalCredits} TC</strong>
                    </div>
                    <div className="gpa-meta-item">
                      <span>Xếp loại học lực:</span>
                      <strong className="highlight-tag">{gpaStats.academicStanding}</strong>
                    </div>
                    <div className="gpa-meta-item">
                      <span>GPA cần đạt kỳ tới:</span>
                      <strong className={gpaStats.requiredGpa > 4 ? 'danger-tag' : 'highlight-tag'}>
                        {!Number.isFinite(gpaStats.requiredGpa) ? 'Chưa đủ dữ liệu hợp lệ' : gpaStats.requiredGpa > 4 ? 'Vượt quá 4.0' : `${Math.max(0, gpaStats.requiredGpa).toFixed(2)} / 4.0`}
                      </strong>
                    </div>
                  </div>
                  <p className="gpa-note">
                    {gpaStats.requiredGpa > 4
                      ? '⚠️ Số tín chỉ còn lại không đủ để đạt mục tiêu này, bạn cần kéo thêm tín chỉ hoặc cải thiện môn cũ.'
                      : '💡 Kết quả là dự báo theo dữ liệu đã nhập. Điểm hệ 10 cần nhập từ bảng điểm thật và thang quy đổi/xếp loại tùy theo trường.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: CITATION GENERATOR ==================== */}
        {activeTab === 'citation' && (
          <div className="toolkit-card view-fade-in" role="tabpanel">
            <div className="toolkit-grid">
              <div className="toolkit-main-panel">
                <div className="toolkit-panel-header">
                  <div>
                    <h3>Trình tạo trích dẫn tài liệu tham khảo</h3>
                    <p>Tạo bản nháp APA 7, IEEE hoặc Harvard từ thông tin nguồn có thật do bạn cung cấp; cần tự kiểm tra chi tiết.</p>
                  </div>
                </div>

                <div className="citation-format-selector">
                  <div className="selector-group">
                    <span className="group-label">Định dạng:</span>
                    <button
                      className={`pill-btn ${citeFormat === 'apa' ? 'is-active' : ''}`}
                      onClick={() => setCiteFormat('apa')}
                      type="button"
                    >
                      APA 7th
                    </button>
                    <button
                      className={`pill-btn ${citeFormat === 'ieee' ? 'is-active' : ''}`}
                      onClick={() => setCiteFormat('ieee')}
                      type="button"
                    >
                      IEEE
                    </button>
                    <button
                      className={`pill-btn ${citeFormat === 'harvard' ? 'is-active' : ''}`}
                      onClick={() => setCiteFormat('harvard')}
                      type="button"
                    >
                      Harvard
                    </button>
                  </div>
                  <div className="selector-group">
                    <span className="group-label">Loại nguồn:</span>
                    <button
                      className={`pill-btn ${sourceType === 'article' ? 'is-active' : ''}`}
                      onClick={() => setSourceType('article')}
                      type="button"
                    >
                      Bài báo / Tạp chí
                    </button>
                    <button
                      className={`pill-btn ${sourceType === 'book' ? 'is-active' : ''}`}
                      onClick={() => setSourceType('book')}
                      type="button"
                    >
                      Sách giáo trình
                    </button>
                    <button
                      className={`pill-btn ${sourceType === 'website' ? 'is-active' : ''}`}
                      onClick={() => setSourceType('website')}
                      type="button"
                    >
                      Trang web / Báo điện tử
                    </button>
                  </div>
                </div>

                <div className="citation-inputs-grid">
                  <div className="field">
                    <label htmlFor={`${baseId}-cite-author`}>Tác giả theo thứ tự của nguồn</label>
                    <input
                      id={`${baseId}-cite-author`}
                      onChange={(e) => setCiteAuthor(e.target.value)}
                      placeholder="Nguyễn Văn A, & Trần Thị B"
                      value={citeAuthor}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`${baseId}-cite-year`}>Năm xuất bản:</label>
                    <input
                      id={`${baseId}-cite-year`}
                      onChange={(e) => setCiteYear(e.target.value)}
                      placeholder="2024 hoặc n.d."
                      value={citeYear}
                    />
                    {citeYear.trim() && !/^(?:\d{4}|n\.d\.)$/.test(citeYear.trim()) && <span className="field-error">Nhập năm có 4 chữ số hoặc n.d. nếu không rõ năm.</span>}
                  </div>
                  <div className="field field--wide">
                    <label htmlFor={`${baseId}-cite-title`}>Tiêu đề bài viết / Công trình:</label>
                    <input
                      id={`${baseId}-cite-title`}
                      onChange={(e) => setCiteTitle(e.target.value)}
                      placeholder="Tiêu đề nghiên cứu hoặc tên sách..."
                      value={citeTitle}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`${baseId}-cite-container`}>
                      {sourceType === 'book' ? 'Nhà xuất bản' : sourceType === 'website' ? 'Tên Website / Tổ chức' : 'Tên Tạp chí / Kỷ yếu'}:
                    </label>
                    <input
                      id={`${baseId}-cite-container`}
                      onChange={(e) => setCiteContainer(e.target.value)}
                      placeholder="Ví dụ: Tạp chí Kinh tế & Phát triển"
                      value={citeContainer}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor={`${baseId}-cite-url`}>DOI hoặc URL liên kết:</label>
                    <input
                      id={`${baseId}-cite-url`}
                      onChange={(e) => setCiteUrl(e.target.value)}
                      placeholder="https://..."
                      value={citeUrl}
                    />
                    {citationUrl(citeUrl) === null && <span className="field-error">Nhập DOI hoặc một liên kết HTTP(S) hợp lệ.</span>}
                  </div>
                  {sourceType === 'article' && <>
                    <label className="field"><span>Tập</span><input value={citeVolume} onChange={(event) => setCiteVolume(event.target.value)} /></label>
                    <label className="field"><span>Số</span><input value={citeIssue} onChange={(event) => setCiteIssue(event.target.value)} /></label>
                    <label className="field"><span>Trang</span><input placeholder="12–20" value={citePages} onChange={(event) => setCitePages(event.target.value)} /></label>
                  </>}
                </div>
              </div>

              <div className="toolkit-sidebar-panel">
                <div className="citation-result-card">
                  <span className="result-label">Kết quả trích dẫn ({citeFormat.toUpperCase()})</span>
                  <div className="citation-output-box">
                    <p>{formattedCitation || 'Nhập tác giả, năm, tiêu đề và tên nguồn thật để tạo trích dẫn.'}</p>
                  </div>
                  <button className="button button--primary button--full" disabled={!formattedCitation} onClick={copyCitation} type="button">
                    <Icon name={copiedCitation ? 'check' : 'copy'} size={18} />
                    <span>{copiedCitation ? 'Đã sao chép vào Clipboard!' : 'Sao chép trích dẫn'}</span>
                  </button>
                  <p className="citation-tip">
                    💡 Đây chỉ là bản nháp định dạng từ thông tin bạn nhập. Hãy xác minh nguồn thật và kiểm tra quy định cụ thể của trường (tên tác giả, trang, số tập, DOI...) trước khi nộp.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: SPEECH ESTIMATOR ==================== */}
        {activeTab === 'speech' && (
          <div className="toolkit-card view-fade-in" role="tabpanel">
            <div className="toolkit-grid">
              <div className="toolkit-main-panel">
                <div className="toolkit-panel-header">
                  <div>
                    <h3>Ước tính thời lượng thuyết trình & Phân tích văn bản</h3>
                    <p>Dán bài báo cáo hoặc kịch bản thuyết trình để tính thời gian nói, đọc thầm và số slide PowerPoint tương ứng.</p>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor={`${baseId}-speech-text`}>Nội dung kịch bản hoặc văn bản thuyết trình:</label>
                  <textarea
                    id={`${baseId}-speech-text`}
                    onChange={(e) => setSpeechText(e.target.value)}
                    placeholder="Dán văn bản bài thuyết trình vào đây..."
                    rows={8}
                    value={speechText}
                  />
                </div>
              </div>

              <div className="toolkit-sidebar-panel">
                <div className="speech-result-card">
                  <span className="result-label">Thông số thuyết trình</span>
                  <div className="speech-big-time">
                    {speechStats.speechMinutes} <small>phút</small>
                  </div>
                  <span className="speech-badge">Tốc độ thuyết trình chuẩn (130 từ/phút)</span>

                  <div className="speech-stats-list">
                    <div className="speech-stat-row">
                      <span>Số từ (Words):</span>
                      <strong>{speechStats.words} từ</strong>
                    </div>
                    <div className="speech-stat-row">
                      <span>Số ký tự:</span>
                      <strong>{speechStats.chars} ký tự</strong>
                    </div>
                    <div className="speech-stat-row">
                      <span>Thời gian đọc thầm:</span>
                      <strong>~{speechStats.readingMinutes} phút</strong>
                    </div>
                    <div className="speech-stat-row">
                      <span>Số slide gợi ý:</span>
                      <strong className="highlight-tag">~{speechStats.suggestedSlides} slide</strong>
                    </div>
                  </div>
                  <p className="speech-note">
                    📌 Lưu ý: Mỗi slide nên trình bày từ 1.5 - 2.5 phút để người nghe kịp theo dõi nội dung và đặt câu hỏi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: COST & TIME ESTIMATOR ==================== */}
        {activeTab === 'estimator' && (
          <div className="toolkit-card view-fade-in" role="tabpanel">
            <div className="toolkit-grid">
              <div className="toolkit-main-panel">
                <div className="toolkit-panel-header">
                  <div>
                    <h3>Bảng dự toán chi phí & thời gian tham khảo</h3>
                    <p>Ước lượng minh họa theo nhóm dịch vụ và mức độ phức tạp, không phải báo giá hay cam kết tiến độ chính thức.</p>
                  </div>
                </div>

                <div className="estimator-controls">
                  <div className="field">
                    <label htmlFor={`${baseId}-sel-service`}>Dịch vụ mong muốn:</label>
                    <select
                      id={`${baseId}-sel-service`}
                      onChange={(e) => setSelectedServiceId(e.target.value)}
                      value={selectedServiceId}
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.group})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>Mức độ phức tạp:</label>
                    <div className="radio-group-cool">
                      <label className={`radio-pill ${complexity === 'basic' ? 'is-selected' : ''}`}>
                        <input
                          checked={complexity === 'basic'}
                          name="complexity"
                          onChange={() => setComplexity('basic')}
                          type="radio"
                        />
                        <span>Cơ bản (Đơn giản, sẵn tài liệu)</span>
                      </label>
                      <label className={`radio-pill ${complexity === 'standard' ? 'is-selected' : ''}`}>
                        <input
                          checked={complexity === 'standard'}
                          name="complexity"
                          onChange={() => setComplexity('standard')}
                          type="radio"
                        />
                        <span>Tiêu chuẩn (Có rà soát & định dạng)</span>
                      </label>
                      <label className={`radio-pill ${complexity === 'advanced' ? 'is-selected' : ''}`}>
                        <input
                          checked={complexity === 'advanced'}
                          name="complexity"
                          onChange={() => setComplexity('advanced')}
                          type="radio"
                        />
                        <span>Chuyên sâu (Cần nghiên cứu / code phức tạp)</span>
                      </label>
                    </div>
                  </div>

                  <div className="field">
                    <label>Thời hạn tiến độ:</label>
                    <div className="radio-group-cool">
                      <label className={`radio-pill ${urgency === 'normal' ? 'is-selected' : ''}`}>
                        <input
                          checked={urgency === 'normal'}
                          name="urgency"
                          onChange={() => setUrgency('normal')}
                          type="radio"
                        />
                        <span>Tiến độ tiêu chuẩn (3 – 7 ngày)</span>
                      </label>
                      <label className={`radio-pill ${urgency === 'rush' ? 'is-selected' : ''}`}>
                        <input
                          checked={urgency === 'rush'}
                          name="urgency"
                          onChange={() => setUrgency('rush')}
                          type="radio"
                        />
                        <span>Hỏa tốc / Ưu tiên cao (24h – 48h)</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="toolkit-sidebar-panel">
                <div className="estimator-result-card">
                  <span className="result-label">Dự toán tham khảo</span>
                  <div className="estimator-price">{estimatedOutcome.priceRange}</div>
                  <p className="toolkit-footnote">Con số được tính từ mức tham khảo trong công cụ, cần trao đổi trực tiếp để xác nhận chi phí và thời gian.</p>
                  <div className="estimator-time">
                    <Icon name="clock" size={17} />
                    <span>Thời gian: {estimatedOutcome.timeText}</span>
                  </div>

                  <div className="estimator-summary">
                    <p>
                      Dịch vụ: <strong>{estimatedOutcome.service.name}</strong>
                    </p>
                    <p>
                      Bàn giao: <span>{estimatedOutcome.service.deliverables.slice(0, 2).join(', ')}...</span>
                    </p>
                  </div>

                  {onApplyServiceEstimator && (
                    <button
                      className="button button--primary button--full"
                      onClick={() =>
                        onApplyServiceEstimator(
                          estimatedOutcome.service,
                          estimatedOutcome.priceRange,
                          estimatedOutcome.days,
                        )
                      }
                      type="button"
                    >
                      <span>Áp dụng vào Form yêu cầu</span>
                      <Icon name="arrow-right" size={18} />
                    </button>
                  )}

                  <p className="estimator-footnote">
                    * Mức giá mang tính tham khảo để sinh viên dễ dự trù ngân sách. Chi phí chính xác sẽ được trao đổi sau khi Luuiw đọc đề bài chi tiết.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
