(() => {
  const t=CI18n.t, box=document.createElement('div'), button=document.createElement('button'), status=document.createElement('span');
  box.className='offline-row';button.type='button';button.className='btn';status.className='note';status.setAttribute('role','status');
  box.append(button,status);document.getElementById('pane-settings').append(box);
  let label='Download for offline', msg='Preparing offline files…', args={}, busy=false;
  const draw=()=>{button.textContent=t(label);status.textContent=t(msg,args);};
  const show=(m,a={})=>{msg=m;args=a;draw();};
  document.addEventListener('cons:language',draw);draw();
  if(!('serviceWorker' in navigator)||!window.isSecureContext){button.disabled=true;show('Offline download requires HTTPS.');return;}
  const svc=navigator.serviceWorker;
  const reg=svc.register('./sw.js',{updateViaCache:'none'}).catch(()=>null);
  function message(type){return new Promise((resolve,reject)=>{
    let timer, channel, expired=false;
    function finish(error,data){expired=true;clearTimeout(timer);channel?.port1.close();error?reject(error):resolve(data);}
    function wait(){clearTimeout(timer);timer=setTimeout(()=>finish(Error('Offline setup timed out. Reload online and retry.')),35000);}
    wait(); reg.then(async r=>{
      if(!r)throw Error('Reload online once and retry.'); await svc.ready;
      if(expired)return;
      if(!svc.controller)throw Error('Reload online once and retry.');
      channel=new MessageChannel();
      channel.port1.onmessage=({data:m})=>{
        if(m.progress){wait();show('Downloading {done}/{total} files…',m);}
        else if(m.failed)finish(Object.assign(Error(m.failed),{file:m.failed}));
        else finish(null,m);
      };
      svc.controller.postMessage({type},[channel.port2]);
    }).catch(e=>finish(e));
  });}
  function result(m){const ready=m.done===m.total;label=ready?'Check offline files':'Download for offline';show(ready?'Offline ready · 5 instruments':'Saved {done}/{total} files',m);}
  async function check(){if(busy)return;try{const r=await message('C44_STATUS');if(!busy)result(r);}catch{if(!busy)show('Offline status unavailable. Reload online and retry.');}}
  button.onclick=async()=>{
    busy=true;button.disabled=true;show('Preparing offline files…');
    try{result(await message('C44_DOWNLOAD'));}
    catch(e){label='Retry offline download';show('Not ready · {error}',{error:e.file?t('Download failed: {file}',{file:e.file}):t(e.message)});}
    finally{busy=false;button.disabled=false;}
  };
  svc.addEventListener('controllerchange',check);window.addEventListener('pageshow',check);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
})();
