'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { escapeHTML } = require('hexo-util')

// Keep the Butterfly layout, header, archive and post templates intact.
hexo.extend.filter.register('before_generate', () => {
  // Only the local layout preview skips production comments and visitor counters.
  if (hexo.env.cmd === 'server' && hexo.env.args.preview) {
    hexo.theme.config.comments.use = false
    hexo.theme.config.busuanzi = { site_uv: false, site_pv: false, page_pv: false }
  }
  const view = name => fs.readFileSync(path.join(hexo.base_dir, 'layout', name + '.pug'), 'utf8')
  hexo.theme.setView('index.pug', view('home'))
  hexo.theme.setView('includes/widget/card_author.pug', view('author'))
  hexo.theme.setView('coast-about.pug', view('about'))
  hexo.theme.setView('coast-notes.pug', view('notes'))
  if (hexo.theme.config.comments.use?.[0] === 'Twikoo') {
    hexo.theme.setView('includes/third-party/comments/twikoo.pug', view('comments'))
  }
})

// Count Han characters and other words separately, excluding highlight line numbers.
function readingStats (html) {
  const text = html.replace(/<td class="gutter">[\s\S]*?<\/td>/g, '').replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#\d+|#x[\da-f]+|\w+);/gi, ' ')
  const cn = (text.match(/\p{Script=Han}/gu) || []).length
  const en = (text.replace(/\p{Script=Han}/gu, ' ').match(/[\p{L}\p{N}]+/gu) || []).length
  return { cn, en }
}
hexo.extend.helper.register('wordcount', html => {
  const { cn, en } = readingStats(html)
  return cn + en
})
hexo.extend.helper.register('min2read', (html, speed) => {
  const { cn, en } = readingStats(html)
  return Math.max(1, Math.ceil(cn / speed.cn + en / speed.en))
})

// Render a static subtitle without Butterfly's Typed.js teardown on PJAX navigation.
hexo.extend.filter.register('after_render:html', html => {
  if (!hexo.config.subtitle || hexo.theme.config.subtitle.enable || !html.includes('id="site-info"')) return html
  return html.replace(/<div id="site-info"><h1 id="site-title">.*?<\/h1>/, heading =>
    heading + '<div id="site-subtitle"><span id="subtitle">' + escapeHTML(hexo.config.subtitle) + '</span></div>')
})

// Filter before pagination, without removing starter posts from archives or search.
hexo.once('ready', () => {
  const index = hexo.extend.generator.get('index')
  hexo.extend.generator.register('index', function (locals) {
    const posts = locals.posts.filter(post => post.show_on_home !== false)
    return index.call(this, { ...locals, posts })
  })
})
