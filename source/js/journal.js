/* Butterfly replaces #body-wrap during PJAX navigation. Bind page controls after each swap. */
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)')
  const root = document.documentElement
  const currentPreference = () => btf.saveToLocal.get('theme') || 'system'

  function applyTheme () {
    const choice = currentPreference()
    const dark = choice === 'system' ? system.matches : choice === 'dark'
    if (dark) btf.activateDarkMode()
    else btf.activateLightMode()
    const control = document.querySelector('.appearance select')
    if (control) control.value = choice
  }
  system.addEventListener('change', applyTheme)

  function navigation () {
    const nav = document.querySelector('#nav #menus')
    if (!nav || nav.querySelector('.appearance')) return
    const mode = document.createElement('label')
    mode.className = 'appearance'
    mode.innerHTML = '<i class="fa-regular fa-moon" aria-hidden="true"></i><i class="fa-regular fa-sun" aria-hidden="true"></i><select aria-label="外观"><option value="system">跟随系统</option><option value="light">浅色</option><option value="dark">深色</option></select>'
    nav.append(mode)
    mode.querySelector('select').addEventListener('change', e => {
      if (e.target.value === 'system') localStorage.removeItem('theme')
      else btf.saveToLocal.set('theme', e.target.value, 365)
      applyTheme()
    })
    applyTheme()
    for (const link of nav.querySelectorAll('.menus_item a')) {
      if (link.pathname === location.pathname) link.setAttribute('aria-current', 'page')
    }
    makeButton(nav.querySelector('#search-button .search'), '搜索文章')
    makeButton(nav.querySelector('#toggle-menu .site-page'), '打开菜单')
    document.querySelector('#local-search input')?.setAttribute('aria-label', '搜索文章')
    document.querySelector('#local-search .search-close-button')?.setAttribute('aria-label', '关闭搜索')
  }

  function makeButton (element, label) {
    if (!element || element.hasAttribute('role')) return
    element.role = 'button'
    element.tabIndex = 0
    element.setAttribute('aria-label', label)
    element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        element.click()
      }
    })
  }

  let article
  let progress
  let frame
  const resize = new ResizeObserver(updateProgress)
  function updateProgress () {
    if (!article || frame) return
    frame = requestAnimationFrame(() => {
      frame = null
      if (!article) return
      const end = scrollY + article.getBoundingClientRect().bottom - innerHeight
      const fraction = Math.max(0, Math.min(1, scrollY / Math.max(1, end)))
      progress.style.transform = 'scaleX(' + fraction + ')'
    })
  }
  window.addEventListener('scroll', updateProgress, { passive: true })
  window.addEventListener('resize', updateProgress)

  function openPhoto (img) {
    const modal = document.createElement('dialog')
    modal.className = 'coast-viewer'
    modal.setAttribute('aria-label', '查看文章图片')
    modal.innerHTML = '<button type="button" aria-label="关闭大图" autofocus>×</button><img>'
    const photo = modal.querySelector('img')
    photo.src = img.currentSrc || img.src
    photo.alt = img.alt
    document.body.append(modal)
    modal.addEventListener('click', e => {
      if (e.target === photo) modal.classList.toggle('actual')
      else modal.close()
    })
    modal.addEventListener('close', () => modal.remove(), { once: true })
    modal.showModal()
  }

  function reader () {
    resize.disconnect()
    article = document.querySelector('#post #article-container')
    if (!article) return
    progress = document.createElement('div')
    progress.className = 'reading-line'
    progress.setAttribute('aria-hidden', 'true')
    document.querySelector('#body-wrap').append(progress)
    resize.observe(article)
    updateProgress()
    article.querySelectorAll('img:not(.no-lightbox)').forEach(img => {
      if (img.closest('a, button')) return
      makeButton(img, '查看大图 ' + img.alt)
      img.addEventListener('click', () => openPhoto(img))
    })
    for (const [selector, label] of [['.copy-button','复制代码'],['.fullpage-button','全屏显示代码'],['.expand','收起或展开代码']]) {
      article.querySelectorAll('.highlight-tools ' + selector).forEach(el => makeButton(el, label))
    }
  }

  // Do not contact the production comment service until the reader opts in.
  function comments () {
    const config = document.querySelector('.coast-comment-config')
    const wrap = document.querySelector('#twikoo-wrap')
    if (!config || !wrap || wrap.children.length) return
    const { endpoint, client } = config.dataset
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = '查看或发表评论'
    const status = document.createElement('span')
    status.setAttribute('role','status')
    wrap.append(button, status)
    button.onclick = async () => {
      button.disabled = true
      status.textContent = '正在连接评论服务…'
      const mount = document.createElement('div')
      wrap.append(mount)
      let timer
      try {
        const start = async () => {
          if (!window.twikoo) await btf.getScript(client)
          if (!mount.isConnected) return
          await new Promise((resolve, reject) => {
            const init = window.twikoo.init({ el: mount, envId: endpoint, path: location.pathname, onCommentLoaded: resolve })
            Promise.resolve(init).catch(reject)
          })
        }
        const timeout = new Promise((_, reject) => { timer = setTimeout(reject, 12000) })
        await Promise.race([start(), timeout])
        button.remove()
        status.remove()
      } catch {
        mount.remove()
        button.disabled = false
        button.textContent = '重试'
        status.textContent = '评论暂时无法加载，请稍后再试。'
      } finally {
        clearTimeout(timer)
      }
    }
  }
  function setup () {
    navigation()
    reader()
    comments()
  }
  document.addEventListener('DOMContentLoaded', setup)
  document.addEventListener('pjax:send', () => document.querySelector('.coast-viewer')?.close())
  document.addEventListener('pjax:complete', () => queueMicrotask(setup))
})()
