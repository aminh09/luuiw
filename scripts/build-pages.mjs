import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { portfolioItems } from '../src/config/portfolio.ts'
import { sampleContent } from '../src/config/sampleContent.ts'
import { externalSamples } from '../src/config/sampleSources.ts'
import { services } from '../src/config/services.ts'
import { studyTools } from '../src/config/studyTools.ts'

const dist = 'dist'
const canonicalOrigin = 'https://luuiw.vercel.app'
const siteName = 'Luuiw Student Lab'
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character])
const list = (items) => '<ul>' + items.map((item) => '<li>' + escape(item) + '</li>').join('') + '</ul>'
const link = (href, title) => '<a href="' + escape(href) + '">' + escape(title) + '</a>'
const sampleLinks = (prefix) => '<ul>' + portfolioItems.map(({ id, title }) => '<li>' + link(prefix + 'bai-mau/' + id + '/', title) + '</li>').join('') + '</ul>'

const homeTitle = 'Luuiw Student Lab — Hỗ trợ học tập dành cho sinh viên'
const pages = [
  {
    path: '',
    title: homeTitle,
    description: 'Luuiw hỗ trợ sinh viên rà soát báo cáo, làm slide và hoàn thiện đồ án. Xem bài mẫu, dùng công cụ học tập và đăng ký tư vấn.',
    render: (prefix) => '<p>' + link(prefix + '#gui-yeu-cau', 'Đăng ký dịch vụ') + '</p><h2>Dịch vụ</h2><ul>' +
      services.map(({ id, name }) => '<li>' + link(prefix + 'dich-vu/' + id + '/', name) + '</li>').join('') +
      '</ul><h2>Bài mẫu</h2>' + sampleLinks(prefix) + '<p>' + link(prefix + 'cong-cu/', 'Công cụ học tập') + '</p>',
  },
  {
    path: 'bai-mau/',
    title: 'Thư viện bài mẫu',
    description: 'Mẫu bố cục báo cáo, slide, CV, Excel và UML do Luuiw biên soạn, kèm nguồn tham khảo chính thức.',
    render: (prefix) => sampleLinks(prefix) + '<h2>Nguồn tham khảo</h2><ul>' +
      externalSamples.map(({ url, title, publisher }) => '<li>' + link(url, title) + ' · ' + escape(publisher) + '</li>').join('') + '</ul>',
  },
  {
    path: 'cong-cu/',
    title: 'Công cụ học tập',
    description: 'Năm công cụ miễn phí để rà soát cách viết, tính GPA, tạo trích dẫn, chuẩn bị thuyết trình và dự toán chi phí.',
    render: (prefix) => '<ul>' + studyTools.map(({ slug, title }) => '<li>' + link(prefix + 'cong-cu/' + slug + '/', title) + '</li>').join('') + '</ul>',
  },
  ...studyTools.map(({ slug, title, description }) => ({
    path: 'cong-cu/' + slug + '/',
    title,
    description,
    render: (prefix) => '<p>' + link(prefix + 'cong-cu/', 'Xem tất cả công cụ học tập') + '</p>',
  })),
  ...services.map((service) => ({
    path: 'dich-vu/' + service.id + '/',
    title: service.name,
    description: service.summary,
    render: (prefix) => '<h2>Bạn sẽ nhận được</h2>' + list(service.deliverables) +
      '<h2>Bạn cần chuẩn bị</h2>' + list(service.requirements) +
      '<p>' + link(prefix + '#gui-yeu-cau?dich-vu=' + service.id, 'Đăng ký dịch vụ') + '</p>',
  })),
  ...portfolioItems.map((sample) => ({
    path: 'bai-mau/' + sample.id + '/',
    title: sample.title,
    description: sample.description,
    render: (prefix) => (sampleContent[sample.id] ?? []).map(({ heading, text }) =>
      '<section><h2>' + escape(heading) + '</h2><p>' + escape(text) + '</p></section>'
    ).join('') + '<p>' + link(prefix + 'bai-mau/', 'Về thư viện bài mẫu') + '</p>',
  })),
]

const shell = await readFile(join(dist, 'index.html'), 'utf8')
for (const page of pages) {
  const title = page.path ? page.title + ' | ' + siteName : page.title
  const canonical = new URL(page.path, canonicalOrigin + '/').href
  const depth = page.path.split('/').filter(Boolean).length
  const prefix = depth ? '../'.repeat(depth) : './'
  const main = '<main class="container section"><h1>' + escape(page.title) + '</h1><p>' +
    escape(page.description) + '</p>' + page.render(prefix) + '</main>'
  const meta = '<link rel="canonical" href="' + canonical + '">' +
    '<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN">' +
    '<meta property="og:title" content="' + escape(title) + '"><meta property="og:description" content="' +
    escape(page.description) + '"><meta property="og:url" content="' + canonical + '">'
  const html = shell
    .replace(/\b(src|href)="\.\//g, (_, attribute) => attribute + '="' + prefix)
    .replace(/(<meta name="luuiw-base" content=")\.\//, (_, start) => start + prefix)
    .replace(/<title>[^<]*<\/title>/, '<title>' + escape(title) + '</title>')
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/, '<meta name="description" content="' + escape(page.description) + '">')
    .replace('</head>', meta + '\n</head>')
    .replace('<div id="root"></div>', '<div id="root">' + main + '</div>')

  const directory = join(dist, page.path)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), html)
}

await writeFile(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  pages.map(({ path }) => '<url><loc>' + escape(new URL(path, canonicalOrigin + '/')) + '</loc></url>').join('') +
  '</urlset>\n')
await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + canonicalOrigin + '/sitemap.xml\n')
console.log('Generated ' + pages.length + ' indexable pages and sitemap.')
