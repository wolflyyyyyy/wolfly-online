(()=>{
const root=document.querySelector('#wolfdiff .diff')
if(!root)return
const buttons=[...root.querySelectorAll('.diffbar button:not(.cycle)')]
const choices=[...root.querySelectorAll('.verdict button')]
const cycle=root.querySelector('.cycle')
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const votes=[]
let current=0, playing=!motion.matches, visible=false, timer
function paint(i){
 current=i
 root.dataset.step=i
 buttons.forEach((btn,n)=>btn.setAttribute('aria-pressed',n===i))
 choices.forEach((btn,n)=>btn.setAttribute('aria-pressed',votes[i]===n))
 root.querySelector('.verdict span').textContent=buttons[i].textContent
 root.querySelector('output').textContent='已选 '+votes.filter(v=>v!=null).length+' / 3'
}
function play(on){
 playing=on
 clearInterval(timer)
 if(visible&&on&&!document.hidden)timer=setInterval(()=>paint((current+1)%3),2900)
 cycle.textContent=on?'Ⅱ':'▶'
 cycle.setAttribute('aria-label',on?'暂停演示':'播放演示')
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play(playing)},{threshold:.25}).observe(root)
document.addEventListener('visibilitychange',()=>play(playing))
motion.addEventListener('change',()=>play(!motion.matches))
cycle.onclick=()=>play(!playing)
buttons.forEach((btn,i)=>btn.onclick=()=>{play(false);paint(i)})
choices.forEach((btn,i)=>btn.onclick=()=>{play(false);votes[current]=votes[current]===i?null:i;paint(current)})
root.addEventListener('focusin',e=>{if(e.target!==cycle)play(false)})
document.querySelector('.try').onclick=()=>document.querySelector('#workbench input').focus()
})()
