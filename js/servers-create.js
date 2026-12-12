/* ================= CREATE / EDIT SERVER ================= */
let CREATE_SRVR=null, EDIT_SRVR=null;
function serverIconHTML(s){
  if(s.iconImage) return '<img src="'+s.iconImage+'" alt="">';
  if(s.emoji) return '<span style="font-size:1.35rem">'+esc(s.emoji)+'</span>';
  return '<span>'+esc(s.icon||s.name.charAt(0))+'</span>';
}
function swatchesHTML(current,onClick){
  return '<div class="swatch-row">'+SERVER_GRADS.map(function(g,i){ return '<button class="swatch '+(g===current?'on':'')+'" data-grad="'+i+'" title="Theme color" style="background:'+g+'" onclick="'+onClick+'('+i+')"></button>'; }).join('')+'</div>';
}
function openCreateServer(){
  CREATE_SRVR={image:null,emoji:'',grad:SERVER_GRADS[0]};
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>Create Your Server</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'
    +'<p style="color:var(--muted);font-size:.9rem;line-height:1.55">Give your new server a name, an icon (upload any image!), and a vibe. You can change everything later.</p>'
    +'<div style="display:flex;gap:16px;align-items:center"><div class="icon-prev" id="csPrev" style="background:'+CREATE_SRVR.grad+'">?</div>'
    +'<div><button class="up-btn" onclick="pickFile(\'createServer\')">⬆ Upload icon image</button><p style="color:var(--muted2);font-size:.76rem;margin-top:7px">PNG/JPG — shown as a circle</p></div></div>'
    +'<div><label>Server name</label><input type="text" id="csName" placeholder="My Awesome Server" maxlength="60" oninput="syncCreateServerState()"></div>'
    +'<div><label>Emoji icon (optional)</label><input type="text" id="csEmoji" placeholder="🚀" maxlength="4" oninput="syncCreateServerState()"></div>'
    +'<div><label>Theme color</label>'+swatchesHTML(CREATE_SRVR.grad,'setCreateGrad')+'</div>'
    +'<div><label>Description (optional)</label><textarea id="csDesc" placeholder="What happens in this server?" maxlength="280"></textarea></div>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="createServer()">Create Server</button>'
    +'</div></div></div>';
  setTimeout(function(){const i=document.getElementById('csName'); if(i)i.focus();},50);
}
function setCreateGrad(i){ CREATE_SRVR.grad=SERVER_GRADS[i]; syncCreateServerState(); }
function syncCreateServerState(){
  const nameEl=document.getElementById('csName'), emojiEl=document.getElementById('csEmoji'), prev=document.getElementById('csPrev');
  if(emojiEl)CREATE_SRVR.emoji=emojiEl.value.trim();
  document.querySelectorAll('.swatch[data-grad]').forEach(function(el){ el.classList.toggle('on',SERVER_GRADS[+el.dataset.grad]===CREATE_SRVR.grad); });
  if(prev){
    if(CREATE_SRVR.image){ prev.style.background='#2b2d31'; prev.innerHTML='<img src="'+CREATE_SRVR.image+'" alt="">'; }
    else if(CREATE_SRVR.emoji){ prev.style.background=CREATE_SRVR.grad; prev.textContent=CREATE_SRVR.emoji; }
    else { prev.style.background=CREATE_SRVR.grad; prev.textContent=nameEl&&nameEl.value.trim()?nameEl.value.trim().charAt(0).toUpperCase():'?'; }
  }
}
function createServer(){
  const nameEl=document.getElementById('csName'); const name=nameEl?nameEl.value.trim():'';
  if(!name){ toast('Give your server a name first.','err'); nameEl&&nameEl.focus(); return; }
  const descEl=document.getElementById('csDesc');
  const id='s'+Date.now().toString(36);
  SERVERS[id]={name:name,icon:name.charAt(0).toUpperCase(),emoji:CREATE_SRVR.emoji||'',iconImage:CREATE_SRVR.image||null,grad:CREATE_SRVR.grad,description:descEl?descEl.value.trim():'',owner:YOU.username||'you',custom:true,unread:0,
    cats:[{label:'Text Channels',items:[{id:'general',name:'general',topic:(descEl&&descEl.value.trim())||'welcome in'}]},{label:'Voice Channels',items:[{id:'lounge',name:'Lounge',voice:true,users:[]}]}]};
  MESSAGES[id+':general']=[{id:'m'+(++idSeq),user:'you',time:nowTime(),text:'🎉 Welcome to '+name+'! This server was just created by '+YOU.name+'.',reactions:[]}];
  closeModal(); selectServer(id); auditLog('created the server'); toast('Server "'+name+'" created ✓','ok');
  if(typeof checkAchievement==='function')checkAchievement('server-made');
}
function openServerSettingsLegacy(){
  if(state.mode!=='server'){ toast('Open a server first.','err'); return; }
  const s=SERVERS[state.server];
  EDIT_SRVR={image:s.iconImage||null,emoji:s.emoji||'',grad:s.grad||SERVER_GRADS[0]};
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>Server Settings</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'
    +'<div style="display:flex;gap:16px;align-items:center"><div class="icon-prev" id="esPrev"></div><div><button class="up-btn" onclick="pickFile(\'editServer\')">⬆ Upload icon image</button><p style="color:var(--muted2);font-size:.76rem;margin-top:7px">Replaces emoji / letter icon</p></div></div>'
    +'<div><label>Server name</label><input type="text" id="esName" value="'+esc(s.name)+'" maxlength="60"></div>'
    +'<div><label>Emoji icon (optional)</label><input type="text" id="esEmoji" value="'+esc(s.emoji||'')+'" maxlength="4" oninput="syncEditServerState()"></div>'
    +'<div><label>Theme color</label>'+swatchesHTML(EDIT_SRVR.grad,'setEditGrad')+'</div>'
    +'<div><label>Description</label><textarea id="esDesc" maxlength="280">'+esc(s.description||'')+'</textarea></div>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="saveServerSettings()">Save changes</button>'
    +(s.custom?'<button class="danger-btn" id="delServerBtn" onclick="deleteServer()">Delete server</button>':'')
    +'<p style="color:var(--muted2);font-size:.78rem">Seeded community servers can be renamed/re-skinned here, but only servers you create can be deleted in this demo.</p>'
    +'</div></div></div>';
  updateEditPreview();
}
function setEditGrad(i){ EDIT_SRVR.grad=SERVER_GRADS[i]; syncEditServerState(); }
function syncEditServerState(){
  const emojiEl=document.getElementById('esEmoji'), nameEl=document.getElementById('esName'), prev=document.getElementById('esPrev');
  if(emojiEl)EDIT_SRVR.emoji=emojiEl.value.trim();
  document.querySelectorAll('.swatch[data-grad]').forEach(function(el){ el.classList.toggle('on',SERVER_GRADS[+el.dataset.grad]===EDIT_SRVR.grad); });
  if(prev){
    if(EDIT_SRVR.image){ prev.style.background='#2b2d31'; prev.innerHTML='<img src="'+EDIT_SRVR.image+'" alt="">'; }
    else if(EDIT_SRVR.emoji){ prev.style.background=EDIT_SRVR.grad; prev.textContent=EDIT_SRVR.emoji; }
    else { prev.style.background=EDIT_SRVR.grad; prev.textContent=nameEl&&nameEl.value.trim()?nameEl.value.trim().charAt(0).toUpperCase():'?'; }
  }
}
function updateEditPreview(){ syncEditServerState(); }
function saveServerSettings(){
  const s=SERVERS[state.server]; if(!s)return;
  const nameEl=document.getElementById('esName'), descEl=document.getElementById('esDesc');
  const name=nameEl?nameEl.value.trim():'';
  if(!name){ toast('Server name cannot be empty.','err'); return; }
  const oldName=s.name;
  s.name=name; s.description=descEl?descEl.value.trim():''; s.iconImage=EDIT_SRVR.image; s.emoji=EDIT_SRVR.emoji; s.grad=EDIT_SRVR.grad; s.icon=name.charAt(0).toUpperCase();
  if(oldName!==name)auditLog('renamed the server to '+name);
  closeModal(); renderAll(); toast('Server updated ✓','ok');
}
function deleteServer(){
  if(Object.keys(SERVERS).length<=1){ toast('Create another server first — you cannot delete your last one.','err'); return; }
  const btn=document.getElementById('delServerBtn');
  if(btn&&btn.dataset.arm!=='1'){ btn.dataset.arm='1'; btn.textContent='Click again to confirm delete'; return; }
  const id=state.server; const name=SERVERS[id]?SERVERS[id].name:'server';
  delete SERVERS[id];
  Object.keys(MESSAGES).forEach(function(k){ if(k.indexOf(id+':')===0)delete MESSAGES[k]; });
  closeModal(); selectServer('luavify'); toast('Server "'+name+'" deleted','err');
}
