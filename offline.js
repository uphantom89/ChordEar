/* Load after app.js in the Conservatoire v4.2 index. */
(() => {
  const pane=document.getElementById('pane-settings'); if(!pane) return;
  const box=document.createElement('div');box.className='btns';
  const button=document.createElement('button');button.type='button';button.className='btn';button.textContent='Download for offline';
  const status=document.createElement('span');status.className='note';status.setAttribute('role','status');status.style.flexBasis='100%';
  box.append(button,status);pane.append(box);
  if(!('serviceWorker' in navigator) || !window.isSecureContext){button.disabled=true;status.textContent='Offline download requires HTTPS.';return;}
  const svc=navigator.serviceWorker;
  const reg=svc.register('./sw.js',{updateViaCache:'none'});
  function message(type){return new Promise(async (resolve,reject)=>{
    let timer, channel;
    const wait=()=>{clearTimeout(timer);timer=setTimeout(()=>{channel?.port1.close();reject(Error('Offline setup timed out. Reload the app online and retry.'));},35000);};
    try {
      wait();await reg;await svc.ready;
      const worker=svc.controller;
      if(!worker) throw Error('Reload the app online once, then try again.');
      channel=new MessageChannel();
      channel.port1.onmessage=({data:m})=>{
        if(m.progress){wait();status.textContent=`Downloading ${m.done}/${m.total} files…`;return;}
        clearTimeout(timer);channel.port1.close();
        if(m.error)reject(Error(m.error));else resolve(m);
      };
      worker.postMessage({type},[channel.port2]);
    }catch(e){clearTimeout(timer);reject(e);}
  });}
  function display(m){status.textContent=m.done===m.total?'Offline ready · Nylon Guitar + Grand Piano':`Not downloaded · ${m.done}/${m.total} files saved`;button.textContent=m.done===m.total?'Check offline files':'Download for offline';}
  let busy=false;
  async function check(){if(busy)return;try{display(await message('C-OFFLINE-STATUS'));}catch{if(!busy)status.textContent='Offline status unavailable · reload online if needed.';}}
  button.onclick=async()=>{
    busy=true;button.disabled=true;status.textContent='Preparing offline files…';
    try{display(await message('C-OFFLINE-DOWNLOAD'));}
    catch(e){status.textContent='Not ready · '+e.message+' Retry while online.';button.textContent='Retry offline download';}
    finally{busy=false;button.disabled=false;}
  };
  svc.addEventListener('controllerchange',check);window.addEventListener('pageshow',check);document.addEventListener('visibilitychange',()=>{if(!document.hidden) check();});
})();
