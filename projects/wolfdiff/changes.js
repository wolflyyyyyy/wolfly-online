function installChanges({groups, panels, navigate, current}) {
  const style = document.createElement('style')
  style.textContent = `
  .updates{display:flex;align-items:center;gap:10px;padding:0 2%;min-height:45px;background:#f6f3ec;border-bottom:1px solid #ddd7cc;font-size:14px}
  .updates button,.updateList button{font:inherit;background:none;color:inherit;border:0;cursor:pointer;padding:8px;min-height:44px}
  .updates .openUpdates{font-weight:600;color:#9e301f}
  .updates output{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#5a544b}
  .updates button:hover,.updateList button:hover,.updateList [aria-current=true]{background:#efe6d9;color:#9e301f}
  .updateList{width:min(510px,95vw);max-height:82dvh;background:#fffefa;color:#2c2923;padding:0 20px 16px;overflow:auto;border:0;border-radius:12px}
  .updateList h2{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;background:#fffefa;padding:8px 0;margin:0;font-size:19px}
  .updateList h3{border-top:1px solid #ded9cf;font-size:14px;color:#94311e;padding-top:14px;margin:8px 0 4px}
  .updateList button{display:flex;align-items:center;justify-content:space-between;text-align:left;gap:8px;white-space:normal;width:100%}
  .updateList h2 button{width:44px;justify-content:center}
  .updateList button[data-id]:after{content:'↗';color:#99614d}
  @media(max-width:680px){.updates{font-size:13px;gap:2px}.updates button{padding:5px}.updates .step{width:34px}.updates .step span{display:none}}
  `
  document.head.append(style)
  const entries = groups.flatMap(group => (group.items||[]).map(item => ({...item,group})))
  if (!entries.length) return
  const bar = document.createElement('div')
  bar.className = 'updates'
  bar.innerHTML = '<button class="openUpdates" aria-haspopup="dialog">改了哪里 · '+entries.length+' ▾</button><output aria-live="polite">按页面查看改动</output><button class="step" aria-label="上一处">← <span>上一处</span></button><button class="step" aria-label="下一处"><span>下一处</span> →</button>'
  document.querySelector('header').after(bar)
  const dialog = document.createElement('dialog')
  dialog.className = 'updateList'
  dialog.setAttribute('aria-label','全部改动')
  dialog.innerHTML = '<h2>这次改了什么<button aria-label="关闭改动清单">×</button></h2>'
  document.body.append(dialog)
  dialog.querySelector('button').onclick = () => dialog.close()
  let active = -1, generation = 0
  const info = bar.querySelector('output')
  let group
  entries.forEach((item,i)=>{
    if(group!==item.group){
      group=item.group
      const title=document.createElement('h3')
      title.textContent=group.label
      dialog.append(title)
    }
    const btn=document.createElement('button')
    btn.dataset.id=item.id
    btn.textContent=item.label
    btn.onclick=()=>{dialog.close();jump(i)}
    dialog.append(btn)
  })
  bar.firstChild.onclick=()=>{
    dialog.showModal()
    const target=dialog.querySelector('[aria-current=true]')||dialog.querySelector('[data-id]')
    target.focus({preventScroll:true})
    target.scrollIntoView({block:'center'})
  }
  function move(delta){
    const first=entries.findIndex(item=>item.group.id===current())
    const next=active<0 ? Math.max(0,first)+(delta<0?-1:0) : active+delta
    jump((next+entries.length)%entries.length)
  }
  bar.children[2].onclick=()=>move(-1)
  bar.children[3].onclick=()=>move(1)
  function jump(index){
    active=index
    const item=entries[index]
    navigate(item.group,item)
    dialog.querySelectorAll('[data-id]').forEach((b,i)=>b.setAttribute('aria-current',i===index))
    info.textContent=(index+1)+' / '+entries.length+'　'+item.group.label+' · '+item.label
    locate()
  }
  function locate(){
    const token=++generation
    const item=entries[active]
    if(!item)return
    for(const panel of panels){
      const {frame,side,root}=panel
      const path=item.group.paths[side]
      if(!path||panel.section.hidden)continue
      const expected=new URL(path,root)
      const selector=item.targets?.[side]||item.target||'main'
      let tries=0
      function send(){
        if(token!==generation||panel.section.hidden)return
        frame.contentWindow.postMessage({type:'review-jump',token,selector,path:expected.pathname},expected.protocol==='file:'?'*':expected.origin)
        if(++tries<25)panel.retry=setTimeout(send,120)
        else info.textContent='未找到 '+side+' 版对应位置，请单独打开查看'
      }
      clearTimeout(panel.retry)
      send()
    }
  }
  window.addEventListener('message',e=>{
    const panel=panels.find(p=>p.frame.contentWindow===e.source)
    if(!panel||e.data?.type!=='review-located'||e.data.token!==generation)return
    if(panel.root.protocol!=='file:'&&e.origin!==panel.root.origin)return
    clearTimeout(panel.retry)
  })
  function reset(){
    generation++
    active=-1
    info.textContent='按页面查看改动'
    dialog.querySelector('[aria-current=true]')?.removeAttribute('aria-current')
  }
  document.querySelector('nav').addEventListener('click',reset)
  document.querySelectorAll('[data-v],[data-mode]').forEach(btn=>btn.addEventListener('click',()=>{
    if(active>=0&&entries[active].group.id===current())locate()
    else reset()
  }))
}
