/* ================= PERSISTENCE ================= */
function loadPersisted(){
  const s=loadJSON(LS_SRVR,null); if(s&&typeof s==='object') SERVERS=s;
  const m=loadJSON(LS_MSG,null); if(m&&typeof m==='object') MESSAGES=m;
  const d=loadJSON(LS_DMS,null); if(d&&typeof d==='object') DMS=d;
}
let _saveTimer=null;
function saveState(){
  clearTimeout(_saveTimer);
  _saveTimer=setTimeout(function(){
    try{
      localStorage.setItem(LS_SRVR,JSON.stringify(SERVERS));
      localStorage.setItem(LS_MSG,JSON.stringify(MESSAGES));
      localStorage.setItem(LS_DMS,JSON.stringify(DMS));
    }catch(e){ toast('Browser storage is full — image uploads may not persist.','err'); }
  },250);
}
