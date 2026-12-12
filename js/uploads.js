/* ================= FILE / IMAGE UPLOADS =================
   GIFs stay animated (read as-is), PNG/WebP keep transparency when small,
   only oversized photos are downscaled via canvas. Supports picker
   (multi-file), drag & drop anywhere, and paste (see features.js). */
let filePurpose=null;
function pickFile(purpose){
  filePurpose=purpose;
  const inp=document.getElementById('fileInput');
  inp.multiple = (purpose==='attach');
  inp.value='';
  inp.click();
}
function readAsDataURL(file){
  return new Promise(function(resolve,reject){
    const r=new FileReader();
    r.onload=function(){ resolve(r.result); };
    r.onerror=function(e){ reject(e); };
    r.readAsDataURL(file);
  });
}
/* Core converter: returns a data URL that renders everywhere.
   - GIF / SVG: returned untouched so animation & vectors survive
   - Small images (<= maxW on both axes): returned untouched (PNG/WebP kept)
   - Oversized: downscaled on canvas (JPEG for photos, PNG for PNG/WebP) */
function fileToDataURL(file,maxW){
  maxW=maxW||1000;
  if(!file||file.type.indexOf('image/')!==0) return Promise.reject(new Error('Not an image file'));
  if(file.type==='image/gif'||file.type==='image/svg+xml') return readAsDataURL(file);
  return readAsDataURL(file).then(function(data){
    return new Promise(function(resolve){
      const img=new Image();
      let settled=false;
      function done(v){ if(settled)return; settled=true; resolve(v); }
      img.onload=function(){
        try{
          if(!img.width||!img.height||(img.width<=maxW&&img.height<=maxW)){ done(data); return; }
          const scale=Math.min(1,maxW/Math.max(img.width,img.height));
          const c=document.createElement('canvas');
          c.width=Math.max(1,Math.round(img.width*scale)); c.height=Math.max(1,Math.round(img.height*scale));
          const ctx=c.getContext('2d');
          if(!ctx){ done(data); return; }
          ctx.drawImage(img,0,0,c.width,c.height);
          const isPng=file.type==='image/png'||file.type==='image/webp';
          done(isPng?c.toDataURL('image/png'):c.toDataURL('image/jpeg',0.82));
        }catch(e){ done(data); }
      };
      img.onerror=function(){ done(data); };
      img.src=data;
      setTimeout(function(){ done(data); },4000);
    });
  });
}
/* Backwards-compatible name used by paste handler in features.js */
function fileToResizedDataURL(file,maxW){ return fileToDataURL(file,maxW); }

async function handleFiles(fileList,purpose){
  const files=Array.from(fileList||[]);
  if(!files.length)return;
  const maxForPurpose = purpose==='banner'||purpose==='serverBanner' ? 1400 : (purpose==='attach' ? 1100 : 700);
  let done=0;
  for(const file of files){
    if(!file||file.type.indexOf('image/')!==0){ toast('Skipped "'+(file&&file.name||'?')+'" — not an image.','err'); continue; }
    if(file.size>8*1024*1024){ toast('"'+file.name+'" is over 8 MB — too big for this demo.','err'); continue; }
    try{
      const data=await fileToDataURL(file,maxForPurpose);
      if(purpose==='avatar'){ YOU.avatarImage=data; saveCurrentAccount(); updateMyAvatarUI(); const p=document.getElementById('setAvatarPrev'); if(p){p.style.background='transparent'; p.innerHTML=avatarInner('you');} if(typeof refreshProfilePreview==='function')refreshProfilePreview(); toast('Avatar updated ✓','ok'); }
      else if(purpose==='banner'){ YOU.profile.bannerImage=data; saveCurrentAccount(); if(typeof refreshProfilePreview==='function')refreshProfilePreview(); toast('Banner updated ✓','ok'); }
      else if(purpose==='serverBanner'){ const srv=SERVERS[state.server]; if(srv){ srv.bannerImage=data; saveState(); renderAll(); if(document.getElementById('srvSetContent'))renderServerSettings(); toast('Server banner updated ✓','ok'); } }
      else if(purpose==='createServer'){ if(typeof CREATE_SRVR!=='undefined'&&CREATE_SRVR){ CREATE_SRVR.image=data; syncCreateServerState(); } }
      else if(purpose==='editServer'){ if(typeof EDIT_SRVR!=='undefined'&&EDIT_SRVR){ EDIT_SRVR.image=data; syncEditServerState(); updateEditPreview(); } }
      else if(purpose==='attach'){ addImageMessage(data); }
      else { addImageMessage(data); }
      done++;
    }catch(err){ toast('Could not read "'+file.name+'".','err'); }
  }
  if(done>1&&purpose==='attach')toast(done+' images sent 🖼️','ok');
  return done;
}
document.getElementById('fileInput').addEventListener('change',function(e){
  const files=e.target.files;
  const purpose=filePurpose||'attach';
  filePurpose=null;
  handleFiles(files,purpose);
});
function addImageMessage(data){
  if(state.mode==='server'&&SERVERS[state.server]){
    const s=ensureServerMgmt(SERVERS[state.server]);
    const left=mutedRemainingSec(s);
    if(left>0){ toast('🛡️ You are timed out — '+left+'s left','err'); return; }
    const sl=slowmodeBlockLeft();
    if(sl>0){ toast('⏳ Slowmode is on — wait '+sl+'s','err'); return; }
  }
  currentList().push({id:'m'+(++idSeq),user:'you',time:nowTime(),text:'',img:data,reactions:[]});
  if(typeof markSentNow==='function')markSentNow();
  renderMessages(); saveState(); botReply();
}
/* Drag & drop anywhere in the window, with a full-screen drop overlay */
let _dragDepth=0;
function _dropOverlay(show){
  const el=document.getElementById('dropOverlay');
  if(el)el.classList.toggle('hidden',!show);
}
window.addEventListener('dragenter',function(e){
  if(e.dataTransfer&&Array.from(e.dataTransfer.types||[]).indexOf('Files')>-1){ _dragDepth++; _dropOverlay(true); }
});
window.addEventListener('dragover',function(e){ e.preventDefault(); });
window.addEventListener('dragleave',function(e){ _dragDepth=Math.max(0,_dragDepth-1); if(_dragDepth===0)_dropOverlay(false); });
window.addEventListener('drop',function(e){
  e.preventDefault(); _dragDepth=0; _dropOverlay(false);
  const files=e.dataTransfer&&e.dataTransfer.files;
  if(files&&files.length){
    if(document.getElementById('authView')&&!document.getElementById('authView').classList.contains('hidden')){ toast('Log in first, then drop images in chat.','err'); return; }
    handleFiles(files,'attach');
  }
});
