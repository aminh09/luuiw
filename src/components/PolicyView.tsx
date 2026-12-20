import { contactEmail, policies, type PolicyType } from '../config/policies'
import { siteHref } from '../lib/siteRoutes'
import { Icon } from './Icon'

export function PolicyView({ type }: { type: PolicyType }) {
  const policy = policies[type]

  return (
    <div className="policy-page">
      <header className="policy-header">
        <div className="container header-inner">
          <a className="brand" href={siteHref()}>
            <span className="brand-mark" aria-hidden="true">L</span>
            <span>Luuiw</span>
          </a>
          <a className="button button--ghost button--small" href={siteHref()}>
            <Icon name="arrow-right" className="icon-flip" size={17} /> Về trang chủ
          </a>
        </div>
      </header>
      <main className="container policy-content">
        <h1>{policy.title}</h1>
        <p className="detail-summary">{policy.description}</p>
        {policy.sections.map(({ heading, text }) => (
          <section key={heading}><h2>{heading}</h2><p>{text}</p></section>
        ))}
        <section><h2>Liên hệ với Luuiw</h2><p><a href={`mailto:${contactEmail}`}>{contactEmail}</a></p></section>
      </main>
    </div>
  )
}
