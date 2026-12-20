import { contactEmail } from './policies'

export interface SocialLink {
  label: string
  url: string
  icon: 'facebook' | 'message' | 'zalo' | 'instagram' | 'mail'
}

// This Web App URL is already shipped in the public GitHub Pages build.
const productionReceiver = 'https://script.google.com/macros/s/AKfycbxkN3u9B3vcGxAtZzyv6YQeEhGx__f3F4Bbl3NTYkse_kEvsRIew6SjSKu-pkimE-gi/exec'
const isProductionHost = typeof window !== 'undefined' && window.location.origin === 'https://luuiw.vercel.app'

export const siteConfig = {
  brand: 'Luuiw',
  owner: 'Anh Minh',
  email: contactEmail,
  responseHours: '8:00–24:00',
  githubUrl: 'https://github.com/aminh09',
  repositoryName: 'luuiw',
  facebookUrl:
    'https://www.facebook.com/share/1DvhyxmkCJ/?mibextid=wwXIfr',
  messengerUrl:
    'https://m.me/aqeoiterz3.006?hash=FQAsR-lEo32TAhrV&source_id=8585216',
  zaloUrl: 'https://zalo.me/0986876541',
  instagramUrl: 'https://www.instagram.com/_aqueooo.iterz3/',
  appsScriptUrl: (import.meta.env.VITE_APPS_SCRIPT_URL ?? (isProductionHost ? productionReceiver : '')).trim(),
} as const

function isValidPublicUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'mailto:'
  } catch {
    return false
  }
}

const candidateSocialLinks: SocialLink[] = [
  { label: 'Zalo', url: siteConfig.zaloUrl, icon: 'zalo' },
  { label: 'Messenger', url: siteConfig.messengerUrl, icon: 'message' },
  { label: 'Facebook', url: siteConfig.facebookUrl, icon: 'facebook' },
  { label: 'Instagram', url: siteConfig.instagramUrl, icon: 'instagram' },
  {
    label: 'Email',
    url: `mailto:${siteConfig.email}`,
    icon: 'mail',
  },
]

export const socialLinks = candidateSocialLinks.filter((link) =>
  isValidPublicUrl(link.url),
)
