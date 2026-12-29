(async () => {
  const feed = document.querySelector('#local-posts')
  const shelf = document.querySelector('#shelves')
  const article = document.querySelector('#full-post')
  const el = (tag, text, cls) => {
    const n = document.createElement(tag)
    if (text) n.textContent = text
    if (cls) n.className = cls
    return n
  }
  const orgs = ['字节跳动','魅 KTV','新华社','工作之外']
  try {
    const response = await fetch((feed ? '' : '../')+'journal.txt',{cache:'no-cache'})
    if (!response.ok) throw Error('feed')
    const raw = await response.text()
    const used = new Set()
    const posts = raw.replace(/\r/g,'').split(/^## +(?=\d{4}-\d\d-\d\d)/m).slice(1).map(block=>{
      const [head,...lines] = block.split('\n')
      const [date,title,section,topic,short] = head.split('|').map(s=>s.trim())
      const body = lines.join('\n').trim()
      const id = date.replace(/[^0-9]/g,'')
      if (!body || used.has(id)) return
      used.add(id)
      return {date:date.slice(0,10),id,title,section,topic,short,body}
    }).filter(Boolean)
    if (feed) {
      const rows = posts.map(({date,id,title,section,body})=>{
        const row = el('article','','post')
        const stamp = el('time',date.replaceAll('-','.'))
        stamp.dateTime = date
        const block = el('div')
        const long = title || body.length > 110 || section
        if (long) {
          const link = el('a','','read-post')
          link.href='books/article.html#'+id
          link.append(el('strong',title || body.slice(0,20)+'…'),el('p',body.slice(0,85)+(body.length>85?'…':'')),el('span','阅读全文 ↗'))
          block.append(link)
        } else block.append(el('p',body))
        row.append(stamp,block)
        return row
      })
      feed.replaceChildren(...rows)
    }
    if (article) {
      const show = ()=>{
        const post=posts.find(p=>p.id===location.hash.slice(1))
        if (!post) return article.replaceChildren(el('p','这条记录已移走。'))
        const title=post.title||post.body.slice(0,20)+'…'
        document.title=title+' · Wolfly'
        article.replaceChildren(el('small',[post.date,post.section,post.topic].filter(Boolean).join('　/　')),el('h1',title))
        for (const line of post.body.split(/\n{2,}/)) {
          article.append(line.startsWith('### ')?el('h2',line.slice(4)):el('p',line))
        }
        document.querySelector('.back').search=location.search
      }
      show()
      window.addEventListener('hashchange',show)
    }
    if (shelf) {
      posts.forEach((p,i)=>{
        if (!p.section) return
        const org=orgs.includes(p.section)?p.section:'工作之外'
        const row=shelf.querySelector('[data-org="'+org+'"]').closest('section')
        const title=p.title||p.body.slice(0,20)+'…'
        const spine=el('a','','spine')
        const entry=el('a','','entry')
        entry.href=spine.href='article.html#'+p.id
        entry.dataset.key=spine.id='post-'+p.id
        entry.dataset.org=org
        entry.dataset.tag=p.topic||'学习随笔'
        spine.setAttribute('aria-label',title)
        spine.style.cssText='--bg:#9b392e;--fg:#fff2dc;--h:201px;--w:55px'
        const num=String(17+i)
        spine.append(el('span',(p.short||title).slice(0,5)),el('i',num))
        entry.append(el('i',num),title)
        row.querySelector('.stack').prepend(spine)
        row.querySelector('h2').after(entry)
      })
    }
  } catch {
    if (feed || article) (feed||article).textContent='暂时没能加载，刷新再试试。'
  } finally {
    if(shelf) {
      const script=el('script')
      script.src='shelf.js'
      document.body.append(script)
    }
  }
})()
