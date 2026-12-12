/* ================= STATE ================= */
let state = { server:'luavify', channel:'general', mode:'home', view:'friends', viewTab:'online', dmUser:null, myStatus:'online', muted:false, deafened:false, voice:null, search:'', pinned:{}, replyTo:null, revealed:{}, mutedUsers:{} };
let idSeq = 100;
const $ = s=>document.querySelector(s);
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function initialsOf(name){ const parts=String(name||'?').trim().split(/\s+/); return ((parts[0]&&parts[0][0]||'')+(parts[1]?parts[1][0]:'')).toUpperCase()||'?'; }
function gradForKey(key){ let h=0; const s=String(key||'?'); for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0; return SERVER_GRADS[h%SERVER_GRADS.length]; }
function profileOf(u){ const usr=userOf(u); return Object.assign(defaultProfile(), usr&&usr.profile||{}); }
function dnsClass(u){ const p=profileOf(u); return 'dns dns-'+(p.nameStyle||'basic'); }
function npClass(u){ const p=profileOf(u); return p.nameplate&&p.nameplate!=='none' ? 'npname-'+p.nameplate : ''; }
function decoClass(u){ const p=profileOf(u); return p.decoration&&p.decoration!=='none' ? ' deco-'+p.decoration : ''; }
function userOf(u){
  if(u==='you') return {name:YOU.name, grad:'linear-gradient(135deg,#5865f2,#00a8fc)', ini:YOU.ini, status:state.myStatus, color:'#c9d1ff', avatarImage:YOU.avatarImage, profile:YOU.profile, activity:YOU.customStatus||'Playing Discord²', idnum:YOU.idnum};
  if(String(u).indexOf('grp_')===0){
    const members=String(u).slice(4).split('_').filter(function(t){return USERS[t]||ACCOUNTS[t];});
    const names=members.map(function(id){ const x=userOf(id); return x?x.name:id; });
    return {name:names.join(', ')||'Group DM', grad:'linear-gradient(135deg,#ec4899,#8b5cf6)', ini:'👥', status:'online', color:'#ffffff', avatarImage:null, activity:members.length+' members', members:members, profile:defaultProfile()};
  }
  if(USERS[u]){ const b=USERS[u]; return Object.assign({},b,{profile:Object.assign(defaultProfile(),BOT_PROFILES[u]||{})}); }
  const a=ACCOUNTS[u]; if(!a) return null;
  return {name:a.displayName||u, grad:a.grad||gradForKey(u), ini:initialsOf(a.displayName||u), status:a.status||'online', color:'#dbdee1', avatarImage:a.avatar||null, activity:a.customStatus||'Discord² member', email:a.email, idnum:a.idnum, profile:Object.assign(defaultProfile(),a.profile||{})};
}
function avatarInner(u){ const usr=userOf(u); if(!usr) return '';
  const deco=(typeof decoSVG==='function')?decoSVG(profileOf(u).decoration):'';
  return deco+(usr.avatarImage?'<img src="'+usr.avatarImage+'" alt="">':esc(usr.ini))+'<span class="dot" style="background:'+(STATUS_COLOR[usr.status]||STATUS_COLOR.online)+'"></span>'; }
function avatarHTML(u,size){ const usr=userOf(u); if(!usr) return '';
  return '<div class="av'+decoClass(u)+'" style="background:'+(usr.avatarImage?'transparent':usr.grad)+(size?';width:'+size+'px;height:'+size+'px':'')+'">'+avatarInner(u)+'</div>'; }
function accountUsernames(){ return Object.keys(ACCOUNTS).filter(function(u){return u!==YOU.username;}); }
function updateMyAvatarUI(){
  const el=document.getElementById('myAvatar'); if(!el) return;
  el.className='av'+decoClass('you');
  el.style.background=YOU.avatarImage?'transparent':'linear-gradient(135deg,#5865f2,#00a8fc)';
  el.innerHTML=avatarInner('you');
  const nm=document.getElementById('myName'); if(nm){ nm.textContent=YOU.name; nm.className=dnsClass('you'); }
}
function toast(msg,type){ const t=document.createElement('div'); t.className='toast'+(type?' '+type:''); t.textContent=msg; $('#toasts').appendChild(t);
  setTimeout(()=>{ t.style.transition='.3s'; t.style.opacity='0'; setTimeout(()=>t.remove(),320); },3200); }
function nowTime(){ const d=new Date(); let h=d.getHours(); const ap=h>=12?'PM':'AM'; h=h%12||12; return 'Today at '+h+':'+String(d.getMinutes()).padStart(2,'0')+' '+ap; }
