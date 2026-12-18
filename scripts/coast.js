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
