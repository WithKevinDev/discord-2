/* Discord² profile effects v2 — original particle + SVG decoration engine.
   Inspired by effect types from DTACat's Discord-Profiles-Plus (elements,
   vortex/rocks/mastery, animated gradients). Written from scratch:
   no code or artwork copied from that repo or from Discord's collectibles. */

/* ---------- particle effects (full-card layer) ---------- */
function _pfHash(s){ let h=0; const str=String(s); for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0; return h||1; }
function _pfRng(seed){ let x=seed; return function(){ x=(x*1103515245+12345)%2147483648; return x/2147483648; }; }
const PARTICLE_FX = {
  sparkles:{glyphs:['✦','✧','✨','★'],cls:'rise',n:16,size:[10,18],dur:[5,9],colors:['#ffe29a','#ffffff','#c4b5fd']},
  hearts:{glyphs:['❤','💗','💖','💕'],cls:'rise',n:14,size:[12,20],dur:[6,10],colors:['#fb7185','#f472b6','#fda4af']},
  flames:{glyphs:['🔥','✨','•'],cls:'rise',n:18,size:[10,20],dur:[3,6],colors:['#ff9100','#ffc400','#ff6a00']},
  bubbles:{glyphs:[''],cls:'bub',n:14,size:[8,22],dur:[6,11],colors:['#ffffff']},
  snow:{glyphs:['❄','•','❅'],cls:'fall',n:18,size:[8,16],dur:[6,11],colors:['#ffffff','#e0f2fe']},
  leaves:{glyphs:['🍃','🍂','🍁'],cls:'fall',n:12,size:[13,20],dur:[7,12],colors:['#86efac','#fbbf24','#fb923c']},
  rocks:{glyphs:['🪨','◆','●'],cls:'fall',n:12,size:[9,16],dur:[2.4,4.2],colors:['#a8a29e','#78716c','#d6d3d1']},
  stars:{glyphs:['★','✦','✧'],cls:'twk',n:22,size:[7,14],dur:[1.6,3],colors:['#ffffff','#c4b5fd','#93c5fd']},
  mastery:{glyphs:['◆','✦','◇'],cls:'twk',n:16,size:[8,15],dur:[1.8,3.2],colors:['#67e8f9','#22d3ee','#a5f3fc']},
  butterflies:{glyphs:['🦋','🦋','✨'],cls:'rise',n:7,size:[15,22],dur:[8,13],colors:['#f9a8d4','#93c5fd','#ffffff']},
  petals:{glyphs:['🌸','🌺','•'],cls:'fall',n:16,size:[11,18],dur:[7,12],colors:['#fbcfe8','#f9a8d4','#ffffff']},
  coins:{glyphs:['🪙','💰','✨'],cls:'rise',n:12,size:[12,19],dur:[4.5,8],colors:['#fbbf24','#f59e0b','#fde68a']},
  lightning:{glyphs:['⚡','•'],cls:'fall',n:9,size:[13,20],dur:[1.8,3.2],colors:['#fde047','#fef08a']},
  fireflies:{glyphs:['✦','•','✧'],cls:'twk',n:18,size:[7,12],dur:[2.6,4.6],colors:['#bef264','#fde68a','#86efac']},
  nebula:{glyphs:['★','✦','•'],cls:'twk',n:24,size:[7,16],dur:[2,3.6],colors:['#e9d5ff','#f9a8d4','#93c5fd','#ffffff']},
  storm:{glyphs:['•','⚡','•'],cls:'fall',n:20,size:[9,16],dur:[1.2,2.4],colors:['#bfdbfe','#fde047','#93c5fd']},
};
const EFFECT_PARTICLES = { sparkles:'sparkles', hearts:'hearts', fire:'flames', bubbles:'bubbles', snow:'snow', leaves:'leaves', rocks:'rocks', stars:'stars', mastery:'mastery', butterflies:'butterflies', petals:'petals', coins:'coins', lightning:'lightning', fireflies:'fireflies', nebula:'nebula', storm:'storm' };
function particlesHTML(effect,uid){
  const key=EFFECT_PARTICLES[effect]; if(!key)return '';
  const fx=PARTICLE_FX[key]; if(!fx)return '';
  const rand=_pfRng(_pfHash((uid||'x')+':'+key));
  let html='<div class="pf-particles" aria-hidden="true">';
  for(let i=0;i<fx.n;i++){
    const x=(rand()*96+2).toFixed(1);
    const dur=(fx.dur[0]+rand()*(fx.dur[1]-fx.dur[0])).toFixed(2);
    const del=(-rand()*parseFloat(dur)).toFixed(2);
    const size=Math.round(fx.size[0]+rand()*(fx.size[1]-fx.size[0]));
    const col=fx.colors[Math.floor(rand()*fx.colors.length)];
    const sw=Math.round(10+rand()*26);
    const glyph=fx.glyphs[Math.floor(rand()*fx.glyphs.length)];
    if(fx.cls==='twk'){
      const y=(rand()*92+3).toFixed(1);
      html+='<i class="twk" style="left:'+x+'%;top:'+y+'%;font-size:'+size+'px;color:'+col+';--dur:'+dur+'s;animation-delay:'+del+'s">'+glyph+'</i>';
    } else if(fx.cls==='bub'){
      html+='<i class="bub" style="left:'+x+'%;width:'+size+'px;height:'+size+'px;--sw:'+sw+'px;animation-duration:'+dur+'s;animation-delay:'+del+'s"></i>';
    } else {
      html+='<i class="'+fx.cls+'" style="left:'+x+'%;font-size:'+size+'px;color:'+col+';--sw:'+sw+'px;animation-duration:'+dur+'s;animation-delay:'+del+'s">'+glyph+'</i>';
    }
  }
  return html+'</div>';
}

/* ---------- SVG avatar decorations ---------- */
function decoSVG(id){
  const HEART='M12 21s-8-5.4-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.6-8 11-8 11Z';
  const FLAME='M14 80c-4-8 1-13 4-19 1.5 5 4.5 6.5 6.5 4.5C28 61 26 55 30.5 49c1.2 9 8 12.5 7 21 .8 8-4.5 14-12 14-7 0-11-4-11.5-4Z';
  const S = {
    orbit:'<g class="spin-a"><circle cx="50" cy="50" r="45" fill="none" stroke="#c4b5fd" stroke-width="2" stroke-dasharray="6 7"/></g><g class="spin-b"><circle cx="50" cy="50" r="40" fill="none" stroke="#67e8f9" stroke-width="1.6" stroke-dasharray="2 9"/></g>',
    aurora:'<g class="spin-a"><circle cx="50" cy="50" r="45" fill="none" stroke="#9b5cff" stroke-width="3.4" stroke-dasharray="46 30" stroke-linecap="round" opacity="0.9"/></g><g class="spin-b"><circle cx="50" cy="50" r="45" fill="none" stroke="#00d4ff" stroke-width="3.4" stroke-dasharray="46 30" stroke-dashoffset="76" stroke-linecap="round" opacity="0.9"/></g>',
    rainbow:'<g class="spin-a"><circle cx="50" cy="50" r="45" fill="none" stroke="#ff5b8a" stroke-width="3" stroke-dasharray="10 8"/></g>',
    sparkles:'<g fill="#ffe29a"><text x="7" y="24" font-size="14" class="twk2">✦</text><text x="84" y="34" font-size="11" fill="#c4b5fd" class="twk2" style="animation-delay:-.6s">✦</text><text x="76" y="86" font-size="13" class="twk2" style="animation-delay:-1.1s">✧</text><text x="12" y="84" font-size="10" fill="#ffffff" class="twk2" style="animation-delay:-1.6s">★</text><text x="47" y="3" font-size="10" fill="#fda4af" class="twk2" style="animation-delay:-.3s">✦</text></g>',
    snow:'<g fill="#e0f2fe"><text x="8" y="26" font-size="15" class="bob">❄</text><text x="82" y="30" font-size="12" class="bob2">❄</text><text x="72" y="88" font-size="14" class="bob" style="animation-delay:-1s">❅</text><text x="14" y="90" font-size="11" class="bob2" style="animation-delay:-.5s">❄</text></g>',
    hearts:'<g fill="#fb7185"><g class="bob" transform="translate(0,6) scale(0.85)"><path d="'+HEART+'"/></g><g class="bob2" transform="translate(68,10) scale(0.7)"><path d="'+HEART+'" fill="#f472b6"/></g><g class="bob" style="animation-delay:-1.3s" transform="translate(72,68) scale(0.8)"><path d="'+HEART+'" fill="#fda4af"/></g><g class="bob2" style="animation-delay:-.7s" transform="translate(4,66) scale(0.62)"><path d="'+HEART+'" fill="#ff5b8a"/></g></g>',
    electric:'<g fill="#fde047"><path class="flash" d="M30 2 12 48h11l-6 24L38 34H26l9-32Z"/><path class="flash" style="animation-delay:-1.2s" d="M78 58 64 88h9l-5 16 15-26h-9l6-20Z" opacity="0.9"/></g>',
    flames:'<g><path class="flick" d="'+FLAME+'" fill="#ff6a00"/><path class="flick" style="animation-delay:-.5s" transform="translate(52,64) scale(0.8)" d="'+FLAME+'" fill="#ff9100"/><path class="flick" style="animation-delay:-.9s" transform="translate(26,-14) scale(0.62)" d="'+FLAME+'" fill="#ffc400"/></g>',
    galaxy:'<g class="spin-a"><ellipse cx="50" cy="50" rx="47" ry="15" fill="none" stroke="#a5b4fc" stroke-width="2" transform="rotate(-18 50 50)"/></g><g fill="#ffffff"><text x="10" y="22" font-size="11" class="twk2">★</text><text x="84" y="66" font-size="10" class="twk2" style="animation-delay:-.8s">✦</text><text x="44" y="4" font-size="9" class="twk2" style="animation-delay:-1.4s">✧</text></g><circle cx="86" cy="20" r="4" fill="#c4b5fd" class="bob"/>',
    butterflies:'<g><g class="flap-l"><ellipse cx="30" cy="18" rx="13" ry="8" fill="#f472b6" opacity="0.92" transform="rotate(-24 30 18)"/><ellipse cx="32" cy="27" rx="10" ry="6" fill="#c084fc" opacity="0.85" transform="rotate(20 32 27)"/></g><g class="flap-r"><ellipse cx="70" cy="18" rx="13" ry="8" fill="#93c5fd" opacity="0.92" transform="rotate(24 70 18)"/><ellipse cx="68" cy="27" rx="10" ry="6" fill="#67e8f9" opacity="0.85" transform="rotate(-20 68 27)"/></g><ellipse cx="50" cy="22" rx="2.2" ry="8" fill="#1f2937"/></g><text x="8" y="88" font-size="12" fill="#fbcfe8" class="bob">🦋</text>',
    wings:'<g fill="#f8fafc" opacity="0.95"><g class="wing-l"><path d="M42 30C26 14 10 12 2 18c8 3 12 7 13 11-6-1-11 1-13 5 8 2 14 5 18 10 3 4 8 7 14 7 5 0 9-3 10-8l2-9c.5-3-1-5-4-4Z"/></g><g class="wing-r"><path d="M58 30c16-16 32-18 40-12-8 3-12 7-13 11 6-1 11 1 13 5-8 2-14 5-18 10-3 4-8 7-14 7-5 0-9-3-10-8l-2-9c-.5-3 1-5 4-4Z"/></g></g>',
    halo:'<g class="bob"><ellipse cx="50" cy="7" rx="17" ry="5" fill="none" stroke="#fbbf24" stroke-width="3"/><ellipse cx="50" cy="7" rx="17" ry="5" fill="none" stroke="#fde68a" stroke-width="1.2"/></g><text x="16" y="16" font-size="11" fill="#fde68a" class="twk2">✦</text><text x="80" y="14" font-size="10" fill="#ffffff" class="twk2" style="animation-delay:-.9s">✦</text>',
    horns:'<g fill="#ef4444"><path d="M18 22c-5-10-3-17 3-21 1 6 4 10 8 12-4 1-8 4-11 9Z"/><path d="M82 22c5-10 3-17-3-21-1 6-4 10-8 12 4 1 8 4 11 9Z"/></g><g fill="#fca5a5"><circle cx="24" cy="8" r="2.4"/><circle cx="76" cy="8" r="2.4"/></g>',
    starorbit:'<g class="spin-a" fill="#fde68a"><text x="46" y="10" font-size="13">★</text><text x="84" y="54" font-size="11">✦</text><text x="46" y="97" font-size="12">★</text><text x="8" y="54" font-size="11">✧</text></g><g class="spin-b" fill="#ffffff"><text x="74" y="22" font-size="9">✦</text><text x="16" y="80" font-size="9">★</text></g>',
    leavesring:'<g><text x="44" y="9" font-size="14" class="bob">🍃</text><text x="82" y="34" font-size="12" class="bob2">🍂</text><text x="76" y="86" font-size="13" class="bob" style="animation-delay:-.8s">🍃</text><text x="12" y="82" font-size="12" class="bob2" style="animation-delay:-1.4s">🍁</text><text x="6" y="38" font-size="11" class="bob" style="animation-delay:-.4s">🍂</text></g>',
    bubblesring:'<g fill="none" stroke="#bae6fd" stroke-width="1.8"><circle cx="14" cy="26" r="5" class="bob"/><circle cx="86" cy="20" r="4" class="bob2"/><circle cx="90" cy="74" r="6" class="bob" style="animation-delay:-1s"/><circle cx="10" cy="80" r="4" class="bob2" style="animation-delay:-.6s"/><circle cx="50" cy="4" r="3" class="bob" style="animation-delay:-1.7s"/></g>',
  };
  let inner=S[id]||'';
  if(id==='fire')inner=S.flames;
  if(!inner)return '';
  const cls=id==='rainbow'?' hue-rot':'';
  return '<svg class="deco-svg'+cls+'" viewBox="0 0 100 100" aria-hidden="true">'+inner+'</svg>';
}

/* ================= CONFETTI / ACHIEVEMENTS / AMBIENT FX ================= */
function confettiBurst(x,y,count){
  count=count||60;
  const colors=['#5865f2','#9b5cff','#00d4ff','#f472b6','#fbbf24','#4ade80','#ffffff'];
  for(let i=0;i<count;i++){
    const el=document.createElement('span');
    el.className='confetti-piece';
    el.style.left=x+'px'; el.style.top=y+'px';
    el.style.background=colors[Math.floor(Math.random()*colors.length)];
    if(Math.random()<.3)el.style.borderRadius='50%';
    document.body.appendChild(el);
    const ang=Math.random()*Math.PI*2;
    const vel=120+Math.random()*280;
    const dx=Math.cos(ang)*vel;
    const dy=Math.sin(ang)*vel-180;
    const rot=(Math.random()*720-360)+'deg';
    const dur=1100+Math.random()*700;
    if(el.animate){
      const anim=el.animate([
        {transform:'translate(0,0) rotate(0deg)',opacity:1},
        {transform:'translate('+dx+'px,'+(dy+360)+'px) rotate('+rot+')',opacity:0}
      ],{duration:dur,easing:'cubic-bezier(.17,.84,.44,1)'});
      if(anim&&anim.finished)anim.finished.then(function(){el.remove();}).catch(function(){el.remove();});
      else setTimeout(function(){el.remove();},dur+200);
    } else {
      el.style.transition='transform '+dur+'ms cubic-bezier(.17,.84,.44,1),opacity '+dur+'ms';
      requestAnimationFrame(function(){ el.style.transform='translate('+dx+'px,'+(dy+360)+'px) rotate('+rot+')'; el.style.opacity='0'; });
      setTimeout(function(){el.remove();},dur+100);
    }
  }
}
function centerConfetti(n){ confettiBurst(window.innerWidth/2,window.innerHeight/3,n||60); }
const ACHIEVEMENT_LABELS={
  'first-message':'First Words 💬','msg-10':'Chatterbox (10 messages) 🗨️','msg-50':'Social Butterfly (50 messages) 🦋',
  'server-made':'Server Creator 🏠','channel-made':'Channel Architect 🔧','poll-made':'Pollster 📊',
  'voice-joined':'Voice Regular 🎙️','quest-claimed':'Quest Complete 🎯','shopper':'Shopper 🛒',
  'nitro':'Nitro² Member 💎','boost':'Server Booster 🚀','poll-voted':'Democracy 🗳️',
  'profile-styled':'Profile Tailor 👗','first-react':'Reaction Giver 😀','secret-word':'Secret Word Hunter 🔑'
};
function checkAchievement(id){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  if(!Array.isArray(prefs.achievements))prefs.achievements=[];
  if(prefs.achievements.indexOf(id)>-1)return;
  prefs.achievements.push(id); saveCurrentAccount();
  toast('🏆 Achievement unlocked: '+(ACHIEVEMENT_LABELS[id]||id),'ok');
  try{ centerConfetti(45); }catch(e){}
  if(typeof playPop==='function')playPop();
}
function playTone(kind){
  let ctx=null;
  try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
  function tone(freq,type,dur,delay,slideTo){
    const o=ctx.createOscillator(), g=ctx.createGain();
    const t=ctx.currentTime+(delay||0);
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
    g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t+dur+.05);
  }
  if(kind==='airhorn'){ tone(185,'sawtooth',.45,0); tone(185,'sawtooth',.45,.06); tone(233,'square',.4,.02); }
  else if(kind==='party'){ [523,659,784,1046].forEach(function(f,i){ tone(f,'triangle',.28,i*.13); }); }
  else if(kind==='bruh'){ tone(210,'triangle',.5,0,85); }
  else if(kind==='record'){ tone(1200,'square',.07,0); tone(300,'square',.12,.09); }
  else { tone(660,'sine',.18,0); }
}
function toggleShareTile(){
  const tile=document.getElementById('stageMyTile');
  if(tile)tile.classList.toggle('sharing');
}
function toggleCam(btn){
  const tile=document.getElementById('stageMyTile');
  if(tile)tile.classList.toggle('cam-on');
  if(btn)btn.classList.toggle('off');
  toast(tile&&tile.classList.contains('cam-on')?'Camera on 📷 (demo)':'Camera off');
}
let _pitchIdx=0;
function cyclePitch(btn){
  const modes=[['🗣️','Normal voice'],['🤖','Robot voice (demo)'],['👹','Deep voice (demo)']];
  _pitchIdx=(_pitchIdx+1)%modes.length;
  if(btn)btn.textContent=modes[_pitchIdx][0];
  toast(modes[_pitchIdx][1]);
  playTone(_pitchIdx===1?'record':(_pitchIdx===2?'bruh':'pop'));
}
function stageBurst(){
  const grid=document.getElementById('stageGrid'); if(!grid)return;
  const emojis=['🎉','✨','🔥','💖','🚀','🎊','⭐','💯'];
  for(let i=0;i<14;i++){
    const s=document.createElement('span');
    s.className='stage-emoji'; s.textContent=emojis[Math.floor(Math.random()*emojis.length)];
    s.style.left=(8+Math.random()*84)+'%'; s.style.bottom='18px';
    grid.appendChild(s);
    const dx=(Math.random()*160-80), dy=-(180+Math.random()*220);
    if(s.animate){ s.animate([{transform:'translate(0,0) scale(.6)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(1.25) rotate(24deg)',opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.17,.84,.44,1)'}); }
    setTimeout(function(){s.remove();},2100);
  }
  playTone('party');
}
function spawnReactBurst(x,y,emoji){
  const s=document.createElement('span');
  s.className='stage-emoji'; s.textContent=emoji; s.style.fontSize='22px';
  s.style.position='fixed'; s.style.left=x+'px'; s.style.top=y+'px'; s.style.zIndex=650;
  document.body.appendChild(s);
  if(s.animate)s.animate([{transform:'translate(0,0) scale(.7)',opacity:1},{transform:'translate(0,-56px) scale(1.25)',opacity:0}],{duration:850,easing:'ease-out'});
  setTimeout(function(){s.remove();},900);
}
/* cursor sparkle trail (Appearance pref) */
let _trailLast=0;
document.addEventListener('mousemove',function(e){
  if(!(YOU.prefs&&YOU.prefs.cursorTrail))return;
  const now=Date.now(); if(now-_trailLast<70)return; _trailLast=now;
  const s=document.createElement('span');
  s.className='trail-star';
  s.textContent=['✦','✧','★'][Math.floor(Math.random()*3)];
  s.style.left=e.clientX+'px'; s.style.top=e.clientY+'px';
  s.style.color=['#ffe29a','#c4b5fd','#67e8f9','#f9a8d4'][Math.floor(Math.random()*4)];
  document.body.appendChild(s);
  setTimeout(function(){s.remove();},780);
});
/* live clock in headers */
setInterval(function(){
  const el=document.getElementById('liveClock'); if(!el)return;
  try{ el.textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}); }catch(e){}
},1000);
/* slowmode countdown in the message input placeholder */
setInterval(function(){
  const inp=document.getElementById('msgInput'); if(!inp||document.activeElement===inp)return;
  const left=(typeof slowmodeBlockLeft==='function')?slowmodeBlockLeft():0;
  if(left>0){ inp.placeholder='⏳ Slowmode — wait '+left+'s'; }
  else if(inp.placeholder.indexOf('⏳')===0){ if(typeof renderMessages==='function')renderMessages(); }
},1000);
/* live poll votes trickling in */
setInterval(function(){
  if(state.mode!=='server'||!SERVERS[state.server])return;
  const list=currentList(); const polls=list.filter(function(m){return m.poll;}); if(!polls.length)return;
  if(Math.random()>0.45)return;
  const poll=polls[polls.length-1];
  const opt=poll.poll.opts[Math.floor(Math.random()*poll.poll.opts.length)]; opt.v++;
  const box=document.querySelector('[data-poll-for="'+poll.id+'"]'); if(!box)return;
  const total=poll.poll.opts.reduce(function(a,o){return a+o.v;},0);
  box.querySelectorAll('.poll-opt').forEach(function(el,i){
    const o=poll.poll.opts[i]; const pct=Math.round(o.v/total*100);
    const bar=el.querySelector('.poll-bar'); if(bar)bar.style.width=pct+'%';
    const pctEl=el.querySelector('.poll-pct'); if(pctEl&&poll.poll.voted!=null)pctEl.textContent=pct+'%';
  });
  const tot=box.querySelector('.poll-total');
  if(tot)tot.textContent=total.toLocaleString()+' votes · poll ends Friday';
},7000);
/* double-click a message to drop a heart on it */
document.addEventListener('dblclick',function(e){
  const el=e.target.closest&&e.target.closest('.msg[data-mid]');
  if(!el)return;
  addReactEmoji(el.dataset.mid,'❤️');
  spawnReactBurst(e.clientX,e.clientY,'❤️');
});
/* ---- GIF picker (animated gradient tiles) ---- */
const GIF_PRESETS=[
  {e:'🔥',g:'linear-gradient(135deg,#f59e0b,#ef4444,#7f1d1d)'},
  {e:'🌊',g:'linear-gradient(135deg,#0ea5e9,#2563eb,#082f49)'},
  {e:'🌸',g:'linear-gradient(135deg,#f9a8d4,#ec4899,#831843)'},
  {e:'⚡',g:'linear-gradient(135deg,#facc15,#a855f7,#581c87)'},
  {e:'🐸',g:'linear-gradient(135deg,#22c55e,#15803d,#052e16)'},
  {e:'🦋',g:'linear-gradient(135deg,#c084fc,#6366f1,#312e81)'},
  {e:'🎮',g:'linear-gradient(135deg,#334155,#0f172a,#000000)'},
  {e:'🍩',g:'linear-gradient(135deg,#f9a8d4,#b45309,#451a03)'},
];
function openGifModal(){
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>🎬 GIFs</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body"><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px">'
    +GIF_PRESETS.map(function(p,i){return '<button class="gif-tile" style="background:'+p.g+'" onclick="sendGif('+i+')">'+p.e+'</button>';}).join('')
    +'</div><p style="color:var(--muted2);font-size:.8rem">Animated tiles — or upload a real GIF with 🖼️ / drag &amp; drop / paste.</p></div></div></div>';
}
function sendGif(i){
  if(state.mode==='server'){
    const sl=slowmodeBlockLeft();
    if(sl>0){ closeModal(); toast('⏳ Slowmode — wait '+sl+'s','err'); return; }
    const s=ensureServerMgmt(SERVERS[state.server]); const left=mutedRemainingSec(s);
    if(left>0){ closeModal(); toast('🛡️ You are timed out — '+left+'s left','err'); return; }
  }
  const p=GIF_PRESETS[i]; if(!p)return;
  closeModal();
  currentList().push({id:'m'+(++idSeq),user:'you',time:nowTime(),text:'',gif:p,reactions:[]});
  markSentNow(); renderMessages(); saveState(); botReply();
  checkAchievement('first-message');
}
/* ---- group DMs ---- */
function openGroupDMModal(){
  const ids=Object.keys(USERS).filter(function(k){return k!=='modbot';}).concat(accountUsernames());
  const rows=ids.map(function(uid){ const u=userOf(uid); if(!u)return '';
    return '<label style="display:flex;align-items:center;gap:12px;padding:9px 6px;cursor:pointer;font-size:.92rem"><input type="checkbox" class="grp-member" value="'+uid+'" style="width:17px;height:17px;accent-color:var(--accent)">'+avatarHTML(uid)+'<b style="color:'+u.color+'">'+esc(u.name)+'</b><span style="color:var(--muted2);font-size:.8rem">@'+esc(uid)+'</span></label>';
  }).join('');
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>👥 New Group DM</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body"><label>Pick at least 2 people</label><div style="max-height:46vh;overflow-y:auto">'+rows+'</div>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="createGroupDM()">Create Group DM</button></div></div></div>';
}
function createGroupDM(){
  const selected=Array.from(document.querySelectorAll('.grp-member:checked')).map(function(i){return i.value;});
  if(selected.length<2){ toast('Pick at least 2 people.','err'); return; }
  const key='grp_'+selected.join('_')+'_'+Date.now().toString(36);
  DMS[key]=[];
  const firstBot=selected.find(function(id){return USERS[id];});
  if(firstBot)DMS[key].push({id:'m'+(++idSeq),user:firstBot,time:nowTime(),text:'👥 group dm created — say hi everyone!',reactions:[]});
  closeModal(); saveState(); openDM(key);
  toast('Group DM created 👥','ok');
}
