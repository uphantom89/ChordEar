(() => {
  const locales=window.CLocales, key='cons.ui.language'; let lang='en';
  try { const chosen=localStorage.getItem(key); if(Object.hasOwn(locales,chosen)) lang=chosen; } catch {}
  const t=(id,args={}) => (locales[lang].messages[id] ?? id).replace(/\{([a-z][a-z0-9]*)\}/gi,(m,k)=>Object.hasOwn(args,k)?String(args[k]):m);
  const texts=[], attrs=[];
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let node; (node=walker.nextNode());){
    const el=node.parentElement;
    if(!node.data.trim()||el.closest('script,textarea,#score,#title,#badge,#meta,#audioStatus')) continue;
    if(el.tagName==='OPTION'&&!el.hasAttribute('value')) el.value=el.text;
    texts.push([node,node.data]);
  }
  for(const el of document.querySelectorAll('[aria-label],[placeholder]'))
    for(const a of ['aria-label','placeholder']) if(el.hasAttribute(a)) attrs.push([el,a,el.getAttribute(a)]);
  const render=()=>{
    document.documentElement.lang=lang; document.documentElement.dir=locales[lang].dir||'ltr';
    for(const [node,src] of texts) if(node.isConnected) node.data=src.replace(/^\s*([\s\S]*?)\s*$/,(_,s)=>src.replace(s,t(s)));
    for(const [el,a,src] of attrs) el.setAttribute(a,t(src));
  };
  window.CI18n={t,locales,get language(){return lang;},set(next){if(!Object.hasOwn(locales,next))return;lang=next;try{localStorage.setItem(key,lang);}catch{}render();document.dispatchEvent(new Event('cons:language'));}};
  render();
})();
