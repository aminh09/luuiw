import { useEffect, useRef, useState } from 'react'
import { ContactWidget } from './components/ContactWidget'
import { FaqSection } from './components/FaqSection'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Icon } from './components/Icon'
import { PolicyView } from './components/PolicyView'
import { PortfolioSection } from './components/PortfolioSection'
import { ProcessSection } from './components/ProcessSection'
import { RequestForm } from './components/RequestForm'
import { ServiceModal } from './components/ServiceModal'
import { ServicesSection } from './components/ServicesSection'
import { SimilarityCheck } from './components/SimilarityCheck'
import { StudentToolkit } from './components/StudentToolkit'
import { portfolioItems } from './config/portfolio'
import { policies } from './config/policies'
import { services } from './config/services'
import { studyTools } from './config/studyTools'
import { getSiteRoute, siteHref } from './lib/siteRoutes'
import type { Service } from './types'

const homeTitle = 'Luuiw Student Lab — Hỗ trợ học tập dành cho sinh viên'

function App() {
  const [hash, setHash] = useState(getSiteRoute)
  const [activeService, setActiveService] = useState<Service | null>(null)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [estimatorBudget, setEstimatorBudget] = useState<{ value: string } | null>(null)
  const mainRef = useRef<HTMLElement>(null)

  const route = hash.split('?')[0] ?? ''
  const service = services.find((item) => route === '#/dich-vu/' + item.id)
  const sample = portfolioItems.find((item) => route === '#/bai-mau/' + item.id)
  const isRequest = ['#gui-yeu-cau', '#dat-yeu-cau', '#/dang-ky'].includes(route)
  const studyTool = studyTools.find(({ slug }) => route === '#/cong-cu/' + slug)
  const isTools = Boolean(studyTool) || ['#cong-cu', '#dao-van', '#gpa', '#/cong-cu'].includes(route)
  const isLibrary = route === '#/bai-mau'
  const isCatalog = route === '#/dich-vu'
  const isSimilarity = route === '#/kiem-tra-tuong-dong'
  const policy = route === '#/privacy' ? 'privacy' : route === '#/terms' ? 'terms' : null
  const serviceParam = new URLSearchParams(hash.split('?')[1]).get('dich-vu')
  const linkedService = services.find((item) => item.id === serviceParam) ?? null

  useEffect(() => {
    const updateHash = () => {
      const nextHash = getSiteRoute()
      const nextRoute = nextHash.split('?')[0]
      if (nextRoute === '#main-content') return
      setHash(nextHash)
      setActiveService(null)
    }
    window.addEventListener('hashchange', updateHash)
    return () => window.removeEventListener('hashchange', updateHash)
  }, [])

  useEffect(() => {
    const sectionId = route.startsWith('#/') ? '' : route.slice(1)
    const frame = window.requestAnimationFrame(() => {
      const section = sectionId ? document.getElementById(sectionId) : null
      if (section) section.scrollIntoView()
      else window.scrollTo({ top: 0, behavior: 'instant' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [route])

  useEffect(() => {
    const title = service?.name ?? sample?.title ?? studyTool?.title ?? (policy ? policies[policy].title : null) ??
      (isRequest ? 'Đăng ký dịch vụ' : isTools ? 'Công cụ học tập' : isLibrary ? 'Thư viện bài mẫu' : isCatalog ? 'Danh mục dịch vụ' : isSimilarity ? 'Kiểm tra tương đồng' : null)
    document.title = title ? title + ' | Luuiw Student Lab' : homeTitle
  }, [service, sample, studyTool, policy, isRequest, isTools, isLibrary, isCatalog, isSimilarity])

  const selectService = (nextService: Service) => {
    const target = '#gui-yeu-cau?dich-vu=' + nextService.id
    if (window.location.pathname !== siteHref()) {
      window.location.assign(siteHref(target))
      return
    }
    setSelectedService(nextService)
    setEstimatorBudget(null)
    setActiveService(null)
    window.location.hash = target
  }

  const applyEstimate = (nextService: Service, budget: string) => {
    setSelectedService(nextService)
    setEstimatorBudget({ value: budget })
    window.location.hash = '#gui-yeu-cau?dich-vu=' + nextService.id
  }

  if (policy) return <PolicyView type={policy} />

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault()
        mainRef.current?.focus()
      }}>Đến nội dung</a>
      <Header route={route} />
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        {isRequest ? (
          <RequestForm
            key={hash}
            estimatorBudget={linkedService?.id === selectedService?.id ? estimatorBudget : null}
            onServiceChange={setSelectedService}
            selectedService={linkedService ?? selectedService}
          />
        ) : isTools ? (
          <StudentToolkit key={route} dedicated={Boolean(studyTool) || route === '#gpa'} initialTab={studyTool?.tab ?? (route === '#gpa' ? 'gpa' : 'plagiarism')} onApplyServiceEstimator={applyEstimate} />
        ) : isSimilarity ? (
          <SimilarityCheck />
        ) : service ? (
          <ServiceModal service={service} onSelect={selectService} standalone />
        ) : sample ? (
          <PortfolioSection sample={sample} />
        ) : isLibrary ? (
          <PortfolioSection library />
        ) : isCatalog ? (
          <ServicesSection onOpenDetails={setActiveService} onSelect={selectService} standalone />
        ) : (
          <>
            <Hero />
            <PortfolioSection />
            <ServicesSection onOpenDetails={setActiveService} onSelect={selectService} />
            <ProcessSection />
            <FaqSection />
            <section className="section closing-section">
              <div className="container closing-panel">
                <div>
                  <h2>Bạn đang cần hỗ trợ việc gì?</h2>
                  <p>Gửi đề bài và thời hạn để Luuiw xem phạm vi và tư vấn trước khi báo giá.</p>
                </div>
                <div className="closing-actions">
                  <a className="button button--primary" href="#gui-yeu-cau">Đăng ký dịch vụ <Icon name="arrow-right" size={19} /></a>
                  <button className="button button--ghost" type="button" onClick={() => {
                    setEstimatorBudget(null)
                    window.location.hash = '#cong-cu'
                  }}>Mở bộ công cụ sinh viên</button>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
      {activeService && <ServiceModal service={activeService} onClose={() => setActiveService(null)} onSelect={selectService} />}
      <ContactWidget />
    </>
  )
}

export default App
