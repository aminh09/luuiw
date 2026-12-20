import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { siteHref } from '../lib/siteRoutes'

const navItems = [
  { label: 'Dịch vụ', href: 'dich-vu/', matches: (route: string) => route === '#/dich-vu' || route === '#dich-vu' || route.startsWith('#/dich-vu/') },
  { label: 'Bài mẫu', href: 'bai-mau/', matches: (route: string) => route.startsWith('#/bai-mau') || route === '#san-pham' },
  { label: 'Công cụ học tập', href: 'cong-cu/', matches: (route: string) => route.startsWith('#/cong-cu') || ['#cong-cu', '#gpa', '#dao-van'].includes(route) },
  { label: 'Liên hệ', href: '#lien-he', matches: () => false },
]

export function Header({ route }: { route: string }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a aria-label="Luuiw — về đầu trang" className="brand" href={siteHref('#top')} onClick={() => setMenuOpen(false)}>
          <span aria-hidden="true" className="brand-mark">L<span>.</span></span>
          <span className="brand-text"><strong>luuiw</strong><small>STUDENT LAB</small></span>
        </a>
        <nav aria-label="Điều hướng chính" className={menuOpen ? 'primary-nav is-open' : 'primary-nav'} id="primary-navigation">
          <ul>
            {navItems.map(({ label, href, matches }) => (
              <li key={href}><a aria-current={route === href || matches(route) ? 'location' : undefined} href={siteHref(href)} onClick={() => setMenuOpen(false)}>{label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="header-actions">
          <a className="button button--primary header-cta" href={siteHref('#gui-yeu-cau')} onClick={() => setMenuOpen(false)}>
            Đăng ký dịch vụ <Icon name="arrow-right" size={18} />
          </a>
          <button aria-controls="primary-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'} className="menu-toggle" onClick={() => setMenuOpen((current) => !current)} type="button">
            <Icon name={menuOpen ? 'close' : 'menu'} size={23} />
          </button>
        </div>
      </div>
    </header>
  )
}
