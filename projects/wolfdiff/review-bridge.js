(() => {
  const script = document.currentScript;
  if (parent === window || !script?.dataset.reviewRoot) return;

  const root = new URL(script.dataset.reviewRoot, location.href);
  const targetOrigin = root.protocol === 'file:' ? '*' : root.origin;

  function send(stateOnly = false) {
    if (!location.pathname.startsWith(root.pathname)) return;
    const relative = location.pathname.slice(root.pathname.length);
    const path = !relative || relative.endsWith('/') ? relative + 'index.html' : relative;
    parent.postMessage({
      type: 'review-route',
      path,
      suffix: location.search + location.hash,
      stateOnly,
    }, targetOrigin);
  }

  send();
  addEventListener('pageshow', () => send());
  addEventListener('hashchange', () => send());
  addEventListener('popstate', () => send());
  addEventListener('review-route-change', event => send(Boolean(event.detail?.stateOnly)));
  addEventListener('message', event => {
    if (event.source !== parent || event.data !== 'review-pause') return;
    const allowedOrigin = root.protocol === 'file:'
      ? ['null', 'file://'].includes(event.origin)
      : event.origin === root.origin;
    if (!allowedOrigin) return;
    document.dispatchEvent(new Event('review-pause'));
  });
})();

// Scroll only the registered preview frame. Never activate links or submit forms.
;(()=>{
  if(parent===window)return
  let marked, timer
  function clear(){
    marked?.removeAttribute('data-review-focus')
    clearTimeout(timer)
  }
  addEventListener('message',event=>{
    const msg=event.data
    if(event.source!==parent||msg?.type!=='review-jump'||msg.path!==location.pathname)return
    if(location.protocol==='file:'?!['null','file://'].includes(event.origin):event.origin!==location.origin)return
    if(typeof msg.selector!=='string'||msg.selector.length>240)return
    let node
    try{node=document.querySelector(msg.selector)}catch{return}
    if(!node)return
    for(let el=node;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
    if(!node.getClientRects().length)return
    if(!document.querySelector('#review-highlight')){
      const style=document.createElement('style')
      style.id='review-highlight'
      style.textContent='[data-review-focus]{outline:3px solid #c13620!important;outline-offset:-2px!important;box-shadow:inset 0 0 0 6px #df4a2324!important}'
      document.head.append(style)
    }
    clear()
    marked=node
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollIntoView({block:'center',inline:'nearest',behavior:reduced?'instant':'smooth'})
    node.dataset.reviewFocus=''
    timer=setTimeout(clear,2600)
    parent.postMessage({type:'review-located',token:msg.token},location.protocol==='file:'?'*':location.origin)
  })
})()
