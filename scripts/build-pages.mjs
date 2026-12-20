import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { faqs } from '../src/config/content.ts'
import { getEstimate } from '../src/config/estimates.ts'
import { contactEmail, policies } from '../src/config/policies.ts'
import { portfolioItems } from '../src/config/portfolio.ts'
import { sampleContent } from '../src/config/sampleContent.ts'
import { externalSamples } from '../src/config/sampleSources.ts'
import { services } from '../src/config/services.ts'
import { studyTools } from '../src/config/studyTools.ts'

const dist = 'dist'
const base = process.env.LUUIW_SITE_BASE || '/'
const canonicalOrigin = 'https://luuiw.vercel.app'
const siteName = 'Luuiw Student Lab'
const revisedOn = '2026-12-20'
const socialImage = canonicalOrigin + '/luuiw-share.png'
const socialImageAlt = 'Luuiw Student Lab · Hỗ trợ học tập dành cho sinh viên'
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character])
const list = (items) => '<ul>' + items.map((item) => '<li>' + escape(item) + '</li>').join('') + '</ul>'
const link = (href, title) => '<a href="' + escape(href) + '">' + escape(title) + '</a>'
const sampleLinks = (prefix) => '<ul>' + portfolioItems.map(({ id, title }) => '<li>' + link(prefix + 'bai-mau/' + id + '/', title) + '</li>').join('') + '</ul>'
const serviceLinks = (prefix) => '<ul>' + services.map(({ id, name }) => '<li>' + link(prefix + 'dich-vu/' + id + '/', name) + '</li>').join('') + '</ul>'
const policyLinks = (prefix) => '<p>' + link(prefix + 'privacy/', policies.privacy.title) + ' · ' + link(prefix + 'terms/', policies.terms.title) + '</p>'

const homeTitle = 'Luuiw Student Lab — Hỗ trợ học tập dành cho sinh viên'
const pages = [
  {
    path: '',
    title: homeTitle,
    lastmod: revisedOn,
    description: 'Luuiw hỗ trợ sinh viên rà soát báo cáo, làm slide và hoàn thiện đồ án. Xem bài mẫu, dùng công cụ học tập và đăng ký tư vấn.',
    render: (prefix) => '<p>' + link(prefix + '#gui-yeu-cau', 'Đăng ký dịch vụ') + '</p><h2>Dịch vụ</h2><p>' +
      link(prefix + 'dich-vu/', 'Danh mục dịch vụ') + '</p>' + serviceLinks(prefix) +
      '<h2>Bài mẫu</h2>' + sampleLinks(prefix) + '<p>' + link(prefix + 'cong-cu/', 'Công cụ học tập') +
      '</p><h2>Câu hỏi thường gặp</h2>' + faqs.map(({ question, answer, action }) =>
        '<details><summary>' + escape(question) + '</summary><p>' + escape(answer) +
        (action ? ' ' + link(prefix + action.path, action.label) : '') + '</p></details>',
      ).join(''),
    schema: {
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ question, answer }) => ({
        '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  },
  {
    path: 'dich-vu/',
    title: 'Danh mục dịch vụ',
    lastmod: revisedOn,
    description: 'Xem nội dung bàn giao, tài liệu cần chuẩn bị và thời gian dự kiến của từng dịch vụ.',
    render: serviceLinks,
  },
  {
    path: 'bai-mau/',
    title: 'Thư viện bài mẫu',
    lastmod: revisedOn,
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
    lastmod: revisedOn,
    description: service.summary,
    render: (prefix) => '<h2>Bạn sẽ nhận được</h2>' + list(service.deliverables) +
      '<h2>Bạn cần chuẩn bị</h2>' + list(service.requirements) +
      '<h2>Gửi thông tin gì để Luuiw xem đề bài?</h2><p>' + escape(service.preparationGuide) + '</p>' +
      '<p>Dự toán cho một yêu cầu tiêu chuẩn ' + escape(getEstimate(service.group).priceRange) +
      '. Báo giá sau khi xem tài liệu và thời hạn.</p><p>' +
      link(prefix + '#gui-yeu-cau?dich-vu=' + service.id, 'Đăng ký dịch vụ') + ' · ' +
      link(prefix + 'cong-cu/du-toan/?dich-vu=' + service.id, 'Tính dự toán') + '</p>',
    schema: {
      '@type': 'Service',
      name: service.name,
      description: service.summary,
      serviceType: service.group,
      provider: { '@type': 'Organization', name: siteName, url: canonicalOrigin + '/' },
    },
  })),
  ...portfolioItems.map((sample) => ({
    path: 'bai-mau/' + sample.id + '/',
    title: sample.title,
    description: sample.description,
    lastmod: sample.download ? revisedOn : undefined,
    render: (prefix) => (sampleContent[sample.id] ?? []).map(({ heading, text }) =>
      '<section><h2>' + escape(heading) + '</h2><p>' + escape(text) + '</p></section>'
    ).join('') + (sample.download ? '<p>Tệp chỉnh sửa được, dùng dữ liệu giả lập để minh họa. <a download href="' +
      escape(prefix + 'tai-lieu/' + sample.download.file) + '">Tải tệp ' + sample.download.format + '</a></p>' : '') +
      '<p>' + link(prefix + 'bai-mau/', 'Về thư viện bài mẫu') + '</p>',
  })),
  ...Object.entries(policies).map(([path, policy]) => ({
    path: path + '/',
    title: policy.title,
    description: policy.description,
    lastmod: revisedOn,
    render: (prefix) => policy.sections.map(({ heading, text }) =>
      '<section><h2>' + escape(heading) + '</h2><p>' + escape(text) + '</p></section>',
    ).join('') + '<p>Liên hệ với Luuiw ' + link('mailto:' + contactEmail, contactEmail) + '</p><p>' +
      link(prefix, 'Về trang chủ') + '</p>',
  })),
]

const shell = await readFile(join(dist, 'index.html'), 'utf8')
const renderShell = (title, description, meta, main) => shell
  .replace(/\b(src|href)="\.\//g, (_, attribute) => attribute + '="' + base)
  .replace(/(<meta name="luuiw-base" content=")\.\//, (_, start) => start + base)
  .replace(/<title>[^<]*<\/title>/, '<title>' + escape(title) + '</title>')
  .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/, '<meta name="description" content="' + escape(description) + '">')
  .replace('</head>', meta + '\n</head>')
  .replace('<div id="root"></div>', '<div id="root">' + main + '</div>')

for (const page of pages) {
  const title = page.path ? page.title + ' | ' + siteName : page.title
  const canonical = new URL(page.path, canonicalOrigin + '/').href
  const main = '<main class="container section"><h1>' + escape(page.title) + '</h1><p>' +
    escape(page.description) + '</p>' + page.render(base) + '</main><footer class="container">' + policyLinks(base) + '</footer>'
  const schema = page.schema ? '<script type="application/ld+json">' + JSON.stringify({
    '@context': 'https://schema.org', ...page.schema, url: canonical,
  }).replace(/</g, '\\u003c') + '</script>' : ''
  const meta = '<link rel="canonical" href="' + canonical + '">' +
    '<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN">' +
    '<meta property="og:title" content="' + escape(title) + '"><meta property="og:description" content="' +
    escape(page.description) + '"><meta property="og:url" content="' + canonical + '">' +
    '<meta property="og:site_name" content="' + siteName + '"><meta property="og:image" content="' + socialImage + '">' +
    '<meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200">' +
    '<meta property="og:image:height" content="630"><meta property="og:image:alt" content="' + escape(socialImageAlt) + '">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="' + socialImage + '">' +
    '<meta name="twitter:image:alt" content="' + escape(socialImageAlt) + '">' + schema

  const directory = join(dist, page.path)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), renderShell(title, page.description, meta, main))
}

const errorTitle = 'Không tìm thấy trang'
const errorDescription = 'Đường dẫn có thể đã thay đổi hoặc bị nhập sai.'
const errorContent = '<main class="container narrow section"><article class="detail-card">' +
  '<h1>' + errorTitle + '</h1><p class="detail-summary">' + errorDescription + '</p><nav aria-label="Lối tắt" class="modal-actions">' +
  '<a class="button button--primary" href="' + base + '">Về trang chủ</a>' +
  '<a class="button button--ghost" href="' + base + 'dich-vu/">Xem dịch vụ</a>' +
  '<a class="button button--ghost" href="' + base + 'bai-mau/">Xem bài mẫu</a></nav></article></main>'
const errorHtml = renderShell(errorTitle + ' | ' + siteName, errorDescription, '<meta name="robots" content="noindex">', errorContent)
  .replace(/<script\b[^>]*type="module"[^>]*><\/script>/g, '')
await writeFile(join(dist, '404.html'), errorHtml)

await writeFile(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  pages.map(({ path, lastmod }) => '<url><loc>' + escape(new URL(path, canonicalOrigin + '/')) + '</loc>' +
    (lastmod ? '<lastmod>' + lastmod + '</lastmod>' : '') + '</url>').join('') +
  '</urlset>\n')
await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + canonicalOrigin + '/sitemap.xml\n')
console.log('Generated ' + pages.length + ' indexable pages and sitemap.')
