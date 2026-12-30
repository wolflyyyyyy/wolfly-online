const $=(root,s)=>root.querySelector(s)
const scenes=[]
let livePlayer
document.addEventListener('stop-player',()=>livePlayer?.pause())
document.addEventListener('visibilitychange',()=>{if(document.hidden)livePlayer?.pause()})
window.addEventListener('pagehide',()=>livePlayer?.pause())
window.addEventListener('message',e=>{
 if(e.source===parent && e.data==='review-pause')document.dispatchEvent(new Event('stop-player'))
})
function diff(root){
 const tabs=[...root.querySelectorAll('.diffbar button')]
 const choices=[...root.querySelectorAll('.verdict button')]
 const votes=[]
 const result=$(root,'output')
 const summary=document.createElement('button')
 summary.className='summary'
 summary.hidden=true
 result.after(summary)
 function report(){
  return votes.map((v,i)=>v==null?null:tabs[i].textContent+' · '+choices[v].textContent).filter(Boolean)
 }
 function paint(i){
  root.dataset.step=i
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
  choices.forEach((b,k)=>b.setAttribute('aria-pressed',votes[i]===k))
  $(root,'.verdict span').textContent=tabs[i].textContent
  result.hidden=report().length>0
  summary.hidden=!result.hidden
  summary.textContent='复制清单 · '+report().length
 }
 summary.onclick=async()=>{
  const text=report().join('\n')
  try{await navigator.clipboard.writeText(text);summary.textContent='已复制 ✓'}
  catch{window.prompt('复制取舍',text)}
 }
 tabs.forEach((b,k)=>b.onclick=()=>paint(k))
 choices.forEach((b,k)=>b.onclick=()=>{
   const i=+root.dataset.step
   votes[i]=votes[i]===k?null:k
   paint(i)
 })
 paint(0)
 root.report=report
}
function spark(root){
 const $=s=>root.querySelector(s)
 const text=$('.capture textarea'),select=$('.filed select'),draft=$('.outline textarea')
 const saved=new Map()
 let project
 for(const key of Object.keys(flows))select.add(new Option(names[key],key))
 select.value='general'
 function open(target){
   for(const name of ['capture','filed','outline'])$('.'+name).hidden=target!==name
 }
 text.oninput=()=>$('.save-note').disabled=!text.value.trim()
 $('.save-note').onclick=()=>{
   if(!text.value.trim())return
   $('.slip').textContent=text.value.trim()
   open('filed')
 }
 $('.filed .rewrite').onclick=()=>open('capture')
 $('.filed .start').onclick=()=>{
   const title=text.value.trim()
   project=makeProject({id:'sample',title,type:select.value},'peek')
   $('.origin div').textContent=title
   $('.prompt').textContent=flows[project.type].questions[0]
   draft.value=saved.get(project.type+title)||''
   open('outline')
 }
 $('.outline .rewrite').onclick=()=>{
   saved.set(project.type+project.title,draft.value)
   open('filed')
 }
}
function feature(root){
 const box=$(root,'.packing')
 for(const name of ['带上桌游和骰子','拿上充电宝','把地址发到群里']){
   const label=document.createElement('label')
   const input=document.createElement('input')
   input.type='checkbox'
   const span=document.createElement('span')
   span.textContent=name
   label.append(input,span)
   box.append(label)
   input.onchange=update
 }
 function update(){
   const n=box.querySelectorAll(':checked').length
   $(root,'meter').value=n
   $(root,'.count').textContent='已完成 '+n+' / 3'
 }
 update()
}
function attach(article){
 const id=article.id
 const original=$(article,'.panel')
 const blank=original.cloneNode(true)
 const shell=document.createElement('div')
 shell.className='screen peek'
 shell.innerHTML='<div class="window"></div><div class="transport"><span></span><button hidden class="restore">返回试用</button><button class="playback">暂停</button></div>'
 original.replaceWith(shell)
 const win=$(shell,'.window'),caption=$(shell,'.transport span'),restore=$(shell,'.restore'),control=$(shell,'.playback')
 const pointer=document.createElement('div')
 pointer.className='pointer'
 pointer.innerHTML='<svg viewBox="0 0 22 27" width="21" aria-hidden="true"><path d="M2 2L20 15L12 16L16 24L12 26L8 17L2 22Z" fill="#232325" stroke="white" stroke-width="1.7" stroke-linejoin="round"/></svg>'
 win.append(pointer)
 let ui,keep,mode,player,scene,stepText
 function mount(root){
  ui=root
  win.prepend(root)
  root.classList.remove('peek')
  if(root.hydrated){if(id==='canto')livePlayer=player=root.player;return}
  root.hydrated=true
  if(id==='wolfdiff'){
   $(root,'.cycle').remove()
   diff(root)
  }
  if(id==='canto'){
   livePlayer=player=root.player=canto(root,sample)
   player.cue(0)
   $(root,'.loop').onclick()
  }
  if(id==='spark')spark(root)
  if(id==='workbench'){
   workbench(root)
   $(root,'.searchbox input').placeholder='搜标题或备注'
  }
  if(id==='showcase')feature(root)
 }
 mount(blank.cloneNode(true))
 const get=s=>$(ui,s)
 const hint=t=>{stepText=t;caption.textContent=t}
 function point(s,label,ratio=.63){
   hint(label)
   const t=get(s).getBoundingClientRect(),r=win.getBoundingClientRect()
   const a=win.offsetWidth/r.width
   pointer.style.transform='translate('+((t.left-r.left+t.width*ratio)*a)+'px,'+((t.top-r.top+t.height*.6)*a)+'px)'
   pointer.classList.add('shown')
 }
 function touch(s){
   const el=get(s)
   ui.auto=true
   try{el.onclick()}finally{ui.auto=false}
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{opacity:.5},{opacity:1}],{duration:240})
 }
 function hide(){pointer.classList.remove('shown')}
 function key(s,value){
   const el=get(s)
   el.value=value
   el.oninput()
 }
 const clips={
  wolfdiff:[
   [850,()=>point('.diffbar button:last-child','同步定位两版目录')],
   [680,()=>touch('.diffbar button:last-child')],
   [1250,()=>point('.verdict button:nth-of-type(2)','新版多了阅读时间')],
   [650,()=>touch('.verdict button:nth-of-type(2)')],
   [680,()=>point('.diffbar button:first-of-type','标题也可以单独选')],
   [630,()=>touch('.diffbar button:first-of-type')],
   [980,()=>point('.verdict button:first-of-type','标题沿用原版')],
   [650,()=>{touch('.verdict button:first-of-type');hide();hint('标题留原版，目录留新版')}],
   [1500,()=>{}]
  ],
  canto:[
   [740,()=>point('.line:nth-child(2)','选中第二句')],
   [740,()=>player.cue(1)],
   [460,()=>point('.rate','速度降到 0.75 倍')],
   [680,()=>{get('.rate').value='.75';get('.rate').onchange()}],
   [440,()=>point('.loop','开启单句循环')],
   [690,()=>{touch('.loop');hide();hint('静音预览 · 点击句子试听')}],
   ...Array.from({length:81},(_,i)=>[48,()=>{player.sampleAt(i%40/40);if(i===40)hint('回到第二句开头') }])
  ],
  spark:[
   [900,()=>point('.save-note','先记下原话')],
   [690,()=>{touch('.save-note');hide()}],
   [940,()=>point('.filed select','发展模板选「应用」')],
   [660,()=>{get('.filed select').value='app'}],
   [620,()=>point('.filed .start','开始推进')],
   [720,()=>{touch('.filed .start');hide();hint('原话留在起点，从第一个问题开始写')}],
   [2000,()=>{}]
  ],
  workbench:[
   [820,()=>point('input','在三份资料里找「复盘」',.16)],
   [680,()=>key('input','复')],
   [280,()=>key('input','复盘')],
   [640,()=>point('.pin','把找到的复盘置顶')],
   [640,()=>touch('.pin')],
   [660,()=>point('.entry button','看看当时怎么做的',.34)],
   [670,()=>{touch('.entry button');hide();hint('打开项目复盘提纲')}],
   [1800,()=>{}]
  ],
  showcase:[
   [900,()=>point('.packing input','演示时可以随时接手')],
   [750,()=>{get('.packing input').checked=true;get('.packing input').onchange()}],
   [970,()=>point('.packing label:nth-child(2) input','勾选一项，进度跟着变')],
   [720,()=>{get('.packing label:nth-child(2) input').checked=true;get('.packing input').onchange();hide();hint('最后一项，留给你试试')}],
   [2050,()=>{}]
  ]
 }
 const names={wolfdiff:'原版和新版，逐项选',canto:'选句 · 慢放 · 循环',spark:'从想法到作品',workbench:'找到项目复盘',showcase:'随时可以接手'}
 function render(state){
   mode=state
   shell.dataset.mode=state
   if(state!=='playing')hide()
   if(state==='manual'&&player)player.sync()
   caption.textContent=({manual:'试用中',paused:'已暂停',done:stepText,ready:names[id],playing:stepText})[state]||names[id]
   control.textContent=({playing:'Ⅱ  暂停',paused:'▶  继续',ready:'▶  演示'})[state]||'↻  重播'
 }
 scene=peekScene(win,clips[id],render)
 scenes.push({id,scene,win,get mode(){return mode}})
 control.onclick=()=>{
   if(['playing','paused'].includes(mode))return scene.toggle()
   if(mode==='manual'&&!keep){keep=ui;restore.hidden=false}
   player?.pause()
   ui.remove()
   mount(blank.cloneNode(true))
   stepText=''
   scene.start()
 }
 restore.onclick=()=>{
   player?.pause()
   ui.remove()
   mount(keep)
   keep=null
   restore.hidden=true
   scene.take()
   control.focus({preventScroll:true})
 }
 if(id==='workbench')$(article,'.try').onclick=()=>{
   scene.take()
   if(!get('#read').hidden)get('#back').onclick()
   get('input').select()
 }
}
const embedId=new URLSearchParams(location.search).get('embed')
const pieces=[...document.querySelectorAll('main article')]
const embedded=pieces.find(item=>item.id===embedId)
if(embedded){
  document.body.className='solo'
  document.body.replaceChildren(embedded)
  document.documentElement.classList.add('embed')
  document.title=embedded.querySelector('h2').textContent.trim()+' · 演示'
  attach(embedded)
}else{
  pieces.forEach(attach)
  const anchors=[...document.querySelectorAll('.jump a')]
  let ticking=false
  function track(){
    ticking=false
    const active=pieces.filter(el=>el.getBoundingClientRect().top<Math.min(innerHeight*.42,320)).pop()||pieces[0]
    const selected=scrollY+innerHeight>=document.documentElement.scrollHeight-4?pieces.at(-1):active
    anchors.forEach(a=>{
      if(a.hash==='#'+selected.id)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(track)}},{passive:true})
  addEventListener('resize',track)
  track()
}
document.addEventListener('keydown',e=>{
 if(!embedded&&e.key==='/'&&!e.target.matches('input,textarea,select')&&!document.querySelector('dialog[open]')){
   e.preventDefault()
   document.querySelector('#workbench .try')?.click()
 }
})
