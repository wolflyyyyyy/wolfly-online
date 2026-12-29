const list=document.querySelector('#shelves'), search=document.querySelector('input'), buttons=document.querySelectorAll('button');
const books=[...document.querySelectorAll('.entry')].map(a=>({a,spine:document.getElementById(a.dataset.key),...a.dataset}));
function render(){
 const params=new URLSearchParams(location.search);
 const tech=params.get('by')==='tech';
 search.value=params.get('q')||'';
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(tech))));
 const groups=new Map();
 for(const book of books){
  const {a,spine,org,tag}=book;
  if(![org,tag,book.project,a.textContent,spine.textContent].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))continue;
  const label=tech?tag:org;
  if(!groups.has(label)){
   const section=document.createElement('section');
   section.innerHTML='<div class="stack"></div><div class="list"><h2></h2></div>';
   section.querySelector('h2').textContent=label;
   groups.set(label,section);
  }
  const section=groups.get(label);
  for(const link of [spine,a])link.search=params.toString();
  section.firstChild.append(spine);section.lastChild.append(a);
 }
 list.replaceChildren(...groups.values());
 if(!groups.size)list.textContent='没找到相关笔记，换个词试试。';
}
function change(tech){
 const params=new URLSearchParams();
 if(tech)params.set('by','tech');
 if(search.value)params.set('q',search.value);
 const url=new URL(location.href);url.search=params.toString();
 history.replaceState(null,'',url);
 render();
}
buttons.forEach((b,i)=>b.onclick=()=>change(i===1));
search.addEventListener('input',()=>change(buttons[1].getAttribute('aria-pressed')==='true'));
for(const {a,spine} of books)for(const link of [a,spine]){
 const pair=link===a?spine:a;
 for(const action of ['pointerenter','focus'])link.addEventListener(action,()=>pair.classList.add('active'));
 for(const action of ['pointerleave','blur'])link.addEventListener(action,()=>pair.classList.remove('active'));
}
render();
