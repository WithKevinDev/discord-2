/* ================= CREATE CHANNEL ================= */
function openCreateChannel(catIdx){
  if(state.mode!=='server'){ toast('Open a server first.','err'); return; }
  const s=SERVERS[state.server];
  const opts=s.cats.map(function(c,i){ return '<option value="'+i+'" '+(i===catIdx?'selected':'')+'>'+esc(c.label)+'</option>'; }).join('');
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>Create Channel</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'
    +'<div><label>Channel type</label><div class="type-row" id="ccTypes">'
    +'<button class="type-opt on" data-type="text" onclick="setChannelType(\'text\')"># Text</button>'
    +'<button class="type-opt" data-type="voice" onclick="setChannelType(\'voice\')">🔊 Voice</button></div></div>'
    +'<div><label>Channel name</label><input type="text" id="ccName" placeholder="new-channel" maxlength="40"></div>'
    +'<div><label>Category</label><select id="ccCat">'+opts+'</select></div>'
    +'<div><label>New category (optional, overrides above)</label><input type="text" id="ccNewCat" placeholder="e.g. Announcements" maxlength="40"></div>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="createChannel()">Create Channel</button>'
    +'</div></div></div>';
  window._ccType='text';
  setChannelType(s.cats[catIdx]&&s.cats[catIdx].items[0]&&s.cats[catIdx].items[0].voice?'voice':'text');
  setTimeout(function(){const i=document.getElementById('ccName'); if(i)i.focus();},50);
}
function setChannelType(t){
  window._ccType=t;
  document.querySelectorAll('#ccTypes .type-opt').forEach(function(el){ el.classList.toggle('on',el.dataset.type===t); });
}
function createChannel(){
  const s=SERVERS[state.server];
  const nameRaw=document.getElementById('ccName').value.trim();
  if(!nameRaw){ toast('Give the channel a name.','err'); return; }
  const isVoice=window._ccType==='voice';
  const slug=nameRaw.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'channel';
  let id=slug, n=1;
  const allIds=s.cats.flatMap(function(c){return c.items;}).map(function(c){return c.id;});
  while(allIds.indexOf(id)>-1){ id=slug+'-'+(++n); }
  const newCatName=document.getElementById('ccNewCat').value.trim();
  let cat;
  if(newCatName){ cat={label:newCatName,items:[]}; s.cats.push(cat); }
  else { const idx=+document.getElementById('ccCat').value; cat=s.cats[idx]; }
  const ch=isVoice?{id:id,name:nameRaw,voice:true,users:[]}:{id:id,name:slug,topic:''};
  cat.items.push(ch);
  auditLog('created channel '+ch.name+(isVoice?' (voice)':''));
  if(!isVoice) MESSAGES[state.server+':'+id]=[{id:'m'+(++idSeq),user:'you',time:nowTime(),text:'Welcome to #'+slug+' — created by '+YOU.name+' ✨',reactions:[]}];
  closeModal(); renderAll();
  if(!isVoice) selectChannel(id); else toast('Voice channel "'+nameRaw+'" created 🔊','ok');
}
