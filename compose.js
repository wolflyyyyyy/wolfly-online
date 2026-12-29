(()=>{
 const open=document.querySelector('#compose')
 const modal=document.createElement('dialog')
 modal.id='diary'
 modal.setAttribute('aria-label','编辑碎碎念')
 modal.innerHTML='<button class="shut" aria-label="关闭">×</button><form id="unlock"><div class="hello"><img src="assets/desk.webp" alt="工位上的 Wolfly"><strong>只有输入密码<br>才能编辑哦<span>。</span></strong></div><input name="password" autocomplete="current-password" type="password" required aria-label="编辑密码" placeholder="输入编辑密码"><button class="go-edit">解锁</button></form><form id="compose-form" hidden><h2>碎碎念<span>.</span></h2><select name="entry" aria-label="新建或编辑"></select><input name="title" maxlength="90" placeholder="标题（写短帖可以不填）" aria-label="标题"><textarea required name="body" placeholder="今天想说点什么？" aria-label="正文"></textarea><label><input name="shelf" type="checkbox"> 同时放进书架</label><div class="options" hidden><select name="section" aria-label="经历"><option>工作之外</option><option>字节跳动</option><option>魅 KTV</option><option>新华社</option></select><input name="topic" placeholder="技术分类" aria-label="技术分类" maxlength="25"><input name="short" maxlength="5" placeholder="书脊名" aria-label="书脊名"></div><button class="go-edit">公开发布</button></form><p role="status"></p>'
 document.body.append(modal)
 const $=s=>modal.querySelector(s)
 const login=$('#unlock'),form=$('#compose-form'),msg=$('[role=status]'),f=form.elements
 let token='',posts=[],sha='',dirty=false
 async function request(action,data={}){
   const res=await fetch('http://127.0.0.1:46837/'+action,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(data),referrerPolicy:'no-referrer',signal:AbortSignal.timeout(65000)})
   const json=await res.json()
   if(!res.ok)throw new Error(json.error||'请稍后再试。')
   return json
 }
 function close(){
   if(dirty&&!confirm('放弃未发布的修改？'))return
   if(token)request('lock').catch(()=>{})
   token='';posts=[];dirty=false;form.reset();login.reset();f.entry.replaceChildren();modal.close()
 }
 $('.shut').onclick=close
 modal.oncancel=e=>{e.preventDefault();close()}
 open.onclick=()=>{
   msg.textContent=''
   login.hidden=false;form.hidden=true
   modal.showModal()
   if(location.origin!=='https://wolfly.online'){
     login.querySelector('input').disabled=true
     login.querySelector('button').disabled=true
     msg.textContent='请从 https://wolfly.online 安全进入。'
   }else login.elements.password.focus()
 }
 function load(){
   const post=posts.find(p=>p.date===f.entry.value)
   for(const k of ['title','body','topic','short'])f[k].value=post?.[k]||''
   f.shelf.checked=Boolean(post?.section)
   f.section.value=post?.section||'工作之外'
   $('.options').hidden=!f.shelf.checked
   dirty=false
   msg.textContent='发布后所有人都能看到。'
 }
 let selected=''
 f.entry.onchange=()=>{
   if(dirty&&!confirm('放弃未发布的修改？')){f.entry.value=selected;return}
   selected=f.entry.value;load()
 }
 form.oninput=e=>{if(e.target!==f.entry)dirty=true}
 f.shelf.onchange=()=>$('.options').hidden=!f.shelf.checked
 function busy(on){
   for(const control of modal.querySelectorAll('button,input,select,textarea'))control.disabled=on
   modal.oncancel=e=>{e.preventDefault();if(!on)close()}
 }
 function error(e){msg.textContent=e instanceof TypeError?'仅站主电脑可编辑。请启动本机发帖助手，并允许访问本地网络。':e.message}
 login.onsubmit=async e=>{
   e.preventDefault()
   const password=login.elements.password.value
   login.reset();busy(true);msg.textContent='正在解锁…'
   try{
     const data=await request('login',{password})
     token=data.token;posts=data.posts;sha=data.sha
     f.entry.replaceChildren(new Option('＋ 写一条',''),...posts.map(p=>new Option(p.date.slice(0,10)+'　'+(p.title||p.body.slice(0,20)),p.date)))
     selected='';login.hidden=true;form.hidden=false;load()
   }catch(e){error(e)}finally{busy(false)}
 }
 form.onsubmit=async e=>{
   e.preventDefault()
   const data={sha,date:f.entry.value,title:f.title.value,body:f.body.value}
   if(f.shelf.checked)for(const k of ['section','topic','short'])data[k]=f[k].value
   if(!confirm('确认公开发布这条内容？'))return
   busy(true);msg.textContent='正在提交…'
   try{
     await request('publish',data)
     dirty=false;form.hidden=true;form.reset()
     msg.textContent='已提交，网站更新后刷新就能看到。'
   }catch(e){error(e)}finally{busy(false)}
 }
})()
