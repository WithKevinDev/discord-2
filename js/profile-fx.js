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
};
const EFFECT_PARTICLES = { sparkles:'sparkles', hearts:'hearts', fire:'flames', bubbles:'bubbles', snow:'snow', leaves:'leaves', rocks:'rocks', stars:'stars', mastery:'mastery' };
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
  };
  let inner=S[id]||'';
  if(id==='fire')inner=S.flames;
  if(!inner)return '';
  const cls=id==='rainbow'?' hue-rot':'';
  return '<svg class="deco-svg'+cls+'" viewBox="0 0 100 100" aria-hidden="true">'+inner+'</svg>';
}
