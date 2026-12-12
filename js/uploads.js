/* ================= FILE / IMAGE UPLOADS ================= */
let filePurpose=null;
function pickFile(purpose){ filePurpose=purpose; const inp=document.getElementById('fileInput'); inp.value=''; inp.click(); }
function fileToResizedDataURL(file,maxW){
  maxW=maxW||900;
  return new Promise(function(resolve,reject){
    const img=new Image(); const url=URL.createObjectURL(file);
    img.onload=function(){
      const scale=Math.min(1,maxW/img.width);
      const c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(img.width*scale)); c.height=Math.max(1,Math.round(img.height*scale));
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg',0.82));
    };
    img.onerror=function(e){ URL.revokeObjectURL(url); reject(e); };
    img.src=url;
  });
}
document.getElementById('fileInput').addEventListener('change',async function(e){
  const file=e.target.files&&e.target.files[0]; if(!file)return;
  try{
    const data=await fileToResizedDataURL(file, filePurpose==='attach'?1000:600);
    if(filePurpose==='avatar'){ YOU.avatarImage=data; saveCurrentAccount(); updateMyAvatarUI(); const p=document.getElementById('setAvatarPrev'); if(p){p.style.background='transparent'; p.innerHTML=avatarInner('you');} refreshProfilePreview(); toast('Avatar updated ✓','ok'); }
    else if(filePurpose==='banner'){ YOU.profile.bannerImage=await fileToResizedDataURL(file,1200); saveCurrentAccount(); refreshProfilePreview(); toast('Banner updated ✓','ok'); }
    else if(filePurpose==='serverBanner'){ const srv=SERVERS[state.server]; if(srv){ srv.bannerImage=await fileToResizedDataURL(file,1200); saveState(); renderAll(); if(document.getElementById('srvSetContent'))renderServerSettings(); toast('Server banner updated ✓','ok'); } }
    else if(filePurpose==='createServer'){ CREATE_SRVR.image=data; syncCreateServerState(); }
    else if(filePurpose==='editServer'){ EDIT_SRVR.image=data; syncEditServerState(); updateEditPreview(); }
    else if(filePurpose==='attach'){ addImageMessage(data); }
  }catch(err){ toast('Could not read that image.','err'); }
  filePurpose=null;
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
  markSentNow();
  renderMessages(); saveState(); botReply();
}
const chatColEl=document.getElementById('chatCol');
chatColEl.addEventListener('dragover',function(e){ e.preventDefault(); });
chatColEl.addEventListener('drop',async function(e){
  e.preventDefault();
  const file=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];
  if(file&&file.type.indexOf('image/')===0){ try{ addImageMessage(await fileToResizedDataURL(file,1000)); }catch(err){ toast('Could not read that image.','err'); } }
});
