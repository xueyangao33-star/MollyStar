(()=>{
'use strict';
const W=window.WORDS, app=document.querySelector('#app');
const rules=window.GameRules;
const KEY='little-word-train-v1';
const START=['cat','dog','pig','hen','sun','bus','fish','duck','ant','bee','apple','banana','lion','bear','tree','red','blue','shirt','shoes','nose','eyes','happy','rabbit','cow'];
let saved={words:{},rounds:0,stickers:[],rewardCursor:0};try{const raw=JSON.parse(localStorage.getItem(KEY));if(raw&&typeof raw.words==='object'&&raw.words&&!Array.isArray(raw.words))saved={...saved,...raw};if(!Array.isArray(saved.stickers))saved.stickers=[];}catch{}
if(!Number.isSafeInteger(saved.rewardCursor)||saved.rewardCursor<0)saved.rewardCursor=0;
saved.stickers=saved.stickers.map(sticker=>sticker&&typeof sticker==='object'&&sticker.name==='正正萌可'?{...rules.rewards[4]}:sticker);
let theme='starter',count=4,mode='learn',round=[],index=0,assisted=false,missed=false,locked=false,screen='home',viewToken=0;
const themes=[...new Set(W.map(w=>w.theme))];
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{toast('浏览器未能保存进度，本轮仍可继续玩。');}}
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){document.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.role='status';el.textContent=s;document.body.append(el);setTimeout(()=>el.remove(),4000)}
const voice = new window.WordAudio((state, message) => {
  const button = document.querySelector('#listen');
  if (button) {
    button.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
    button.textContent = state === 'loading' ? '🔊 加载声音…' : state === 'playing' ? '🔊 再听一次' : '🔊 ' + (mode === 'learn' ? '听一听' : '听提示');
  }
  if (state === 'error') toast(message);
});
function say(text){voice.play(text)}
function stop(){viewToken++;voice.stop()}
function top(right=''){return `<div class="top"><button class="brand secondary" id="home" style="padding:0;margin:0"><span>🚂</span>小火车单词乐园</button>${right}</div>`}
function bindHome(){document.querySelector('#home').onclick=home}
function pool(){return W.filter(w=>theme==='all'||theme==='starter'&&START.includes(w.id)||w.theme===theme)}
function home(){stop();screen='home';app.innerHTML=`<main class="shell">${top('<button class="quiet" id="parent">家长手册</button>')}<section class="hero"><div class="eyebrow">MOLLY’S MAGIC GARDEN</div><h1>坐上粉粉小火车</h1><p>和可爱的小伙伴一起，收集单词魔法。<br>慢慢来，每一次尝试都很棒。</p></section><div class="landscape" aria-hidden="true"><span class="cloud">☁</span><span class="sun">🎀</span><div class="train"><span class="engine">🚂</span><span class="carriage">🐰</span><span class="carriage">🧚‍♀️</span><span class="carriage">🦄</span></div></div><div class="controls"><select id="theme" aria-label="选择词库"><option value="starter">🌱 起步词库 · 24 个词</option><option value="all">🌈 全部词库 · ${W.length} 个词条</option>${themes.map(t=>`<option value="${t}">${t} · ${W.filter(w=>w.theme===t).length} 个</option>`).join('')}</select><select id="count" aria-label="每轮词数"><option value="4">每轮 4 个词</option><option value="6">每轮 6 个词</option></select></div><section class="cards">${[['learn','🌱','认识乘客','看一看、听一听，认识名字。','先认识'],['match','🎟️','给朋友发名牌','看图片，找一张正确的名牌。','图词配对'],['ride','🚂','小火车接乘客','看车票，请对的朋友上车。','文字挑战']].map(([id,icon,title,desc,label])=>`<button class="mode" data-mode="${id}"><span class="icon">${icon}</span><div><h2>${title}</h2><p>${desc}</p></div><span class="pill">${label}</span></button>`).join('')}</section><p class="footer">已经完成 ${saved.rounds} 趟旅行 · 收集 ${saved.stickers.length} 份奖励<br>每轮约 3–5 分钟 · 没有倒计时 · 随时可以听提示</p></main>`;bindHome();document.querySelector('#parent').onclick=parent;document.querySelector('#theme').value=theme;document.querySelector('#count').value=count;document.querySelector('#theme').onchange=e=>theme=e.target.value;document.querySelector('#count').onchange=e=>count=Number(e.target.value);document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>start(b.dataset.mode));}
function start(m,reuse=false){stop();mode=m;screen='game';if(!reuse)round=rules.selectBatch(shuffle(pool()),round.map(w=>w.id),saved.words,count);index=0;question();}
function options(w){let candidates=W.filter(x=>x.id!==w.id&&x.en!==w.en&&x.zh!==w.zh&&!(x.en==='bike'&&w.en==='bicycle')&&!(x.en==='bicycle'&&w.en==='bike'));let familiar=candidates.filter(x=>pool().some(p=>p.id===x.id));let same=familiar.filter(x=>x.theme===w.theme);return shuffle([w,...shuffle(same.length>=2?same:familiar.length>=2?familiar:candidates).slice(0,mode==='match'&&theme==='starter'?1:2)]);}
function question(){viewToken++;assisted=false;missed=false;locked=false;const w=round[index];let opts=options(w);app.innerHTML=`<main class="shell">${top('<button id="exit" class="quiet">休息一下</button>')}<section class="play"><div class="progress" aria-label="第 ${index+1} 题，共 ${round.length} 题">${round.map((_,i)=>`<span class="dot ${i<index?'done':i===index?'now':''}"></span>`).join('')}</div><div class="mini-train" aria-label="已接到 ${index} 位朋友">🚂 ${round.map((x,i)=>i<index?`<span class="mini-car"><img src="${x.image}" alt=""></span>`:`<span class="mini-car empty">·</span>`).join('')}</div><h1>${mode==='learn'?'认识今天的小乘客':mode==='match'?'哪张名牌是它的？':'谁拿着这张车票？'}</h1><div class="sub">${mode==='learn'?'点小耳朵听一听，也可以跟着说。':mode==='match'?'仔细看看名字，点一下就能送给它。':'看看单词，再请它上车。不会可以听提示。'}</div><div class="prompt-card ${mode==='ride'?'ticket':''}">${mode!=='ride'?`<img class="picture" src="${w.image}" alt="${mode==='learn'?esc(w.zh):'本题图片'}">`:''}${mode!=='match'?`<div class="word">${esc(w.en)}</div>`:''}${mode==='learn'?`<p class="sub">${esc(w.zh)}</p>`:''}<button id="listen" class="listen">🔊 ${mode==='learn'?'听一听':'听提示'}</button></div>${mode!=='learn'?`<div class="options" style="grid-template-columns:repeat(${opts.length},1fr)">${opts.map((x,i)=>`<button class="option" data-id="${x.id}" aria-label="${mode==='match'?esc(x.en):'图片选项 '+(i+1)}">${mode==='match'?esc(x.en):`<img src="${x.image}" alt="图片选项 ${i+1}">`}</button>`).join('')}</div>`:''}<div class="feedback" role="status" aria-live="polite">${mode==='learn'?'你好，'+esc(w.en)+'！':''}</div><button id="next" class="primary" ${mode!=='learn'?'hidden':''}>${index===round.length-1?'完成这一趟':'下一位朋友'}</button>${mode!=='learn'?'<button id="reveal" class="secondary">帮我认一认</button>':''}</section></main>`;bindHome();document.querySelector('#exit').onclick=home;document.querySelector('#listen').onclick=()=>{assisted=true;say(w.en)};document.querySelector('#next').onclick=next;document.querySelector('#reveal')?.addEventListener('click',()=>{assisted=true;document.querySelector('.feedback').textContent=`${w.en} · ${w.zh}，一起找找看。`;document.querySelector(`[data-id="${w.id}"]`).classList.add('correct');say(w.en)});document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>answer(b,w));voice.prepare(w.en);}
function answer(b,w){if(locked)return;if(b.dataset.id!==w.id){missed=true;assisted=true;b.classList.add('wrong');b.disabled=true;document.querySelector('.feedback').textContent='再看看，点小耳朵可以帮忙。';return;}locked=true;b.classList.add('correct','bounce');document.querySelectorAll('[data-id]').forEach(x=>x.disabled=true);const r=saved.words[w.id]||{seen:0,help:0,solo:0,match:0};if(assisted||missed)r.help++;else if(mode==='ride')r.solo++;else r.match++;saved.words[w.id]=r;persist();say(w.en);document.querySelector('.feedback').textContent=assisted?`一起找到啦！${w.en}，${w.zh}。`:`找对啦！${w.en}，欢迎上车！`;document.querySelector('#next').hidden=false;document.querySelector('#reveal').hidden=true;}
function next(){if(mode!=='learn'&&!locked)return;if(mode==='learn'){const w=round[index],r=saved.words[w.id]||{seen:0,help:0,solo:0,match:0};r.seen++;saved.words[w.id]=r;persist()}stop();index++;if(index<round.length)question();else finish()}
function finish(){
  screen='finish';
  saved.rounds++;
  const reward=rules.rewardAt(saved.rewardCursor++);
  const upcoming=rules.rewardAt(saved.rewardCursor);
  const nextStage=rules.nextStage(mode);
  saved.stickers.push(reward);
  persist();
  app.innerHTML=`<main class="shell">${top()}<section class="play">
    <div class="reward-icon bounce" aria-hidden="true">${rewardArt(reward)}</div>
    <h1>获得奖励：${esc(reward.name)}！</h1>
    <p class="sub">${mode==='ride'?'本站挑战完成啦！下一组从认识乘客开始。':`你和 ${round.length} 位单词朋友一起完成了这一关。`}<br>奖励已经放进收藏，下关奖励：${esc(upcoming.name)}。</p>
    <div class="collection">${round.map(w=>`<div class="prompt-card" style="margin:4px;padding:12px;width:120px"><img src="${w.image}" style="width:90px;height:75px;object-fit:contain" alt="${esc(w.zh)}"><div style="font-family:Arial;overflow-wrap:anywhere">${esc(w.en)}</div></div>`).join('')}</div>
    <button class="primary" id="again">${nextStage.label}</button><br>
    <button class="secondary" id="rest">收好奖励，休息一下</button>
  </section></main>`;
  window.scrollTo(0,0);
  bindHome();
  document.querySelector('#rest').onclick=home;
  document.querySelector('#again').onclick=()=>start(nextStage.mode,nextStage.reuse);
}
function rewardArt(sticker){
  const current=rules.rewards.find(r=>r.name===sticker.name)||sticker;
  return current.image?`<img class="reward-picture" src="${esc(current.image)}" alt="${esc(current.name)}">`:esc(current.icon||'⭐');
}
function rewardStamp(sticker){
  if(typeof sticker==='string')return `<span class="stamp" aria-label="以前收集的贴纸">${esc(sticker)}</span>`;
  return `<span class="reward-stamp"><span aria-hidden="true">${rewardArt(sticker)}</span><small>${esc(sticker.name)}</small></span>`;
}
function parent(){stop();screen='parent';const practiced=Object.keys(saved.words).length,independent=Object.values(saved.words).filter(r=>r.solo>0).length;app.innerHTML=`<main class="shell">${top('<button class="quiet" id="back">回到乐园</button>')}<section class="parent"><h1>每一步，都算数</h1><p class="sub">记录保存在当前设备、当前浏览器中，不上传孩子的信息。</p><div class="stats"><div class="stat"><strong>${W.length}</strong>课本词条</div><div class="stat"><strong>${practiced}</strong>已经接触</div><div class="stat"><strong>${independent}</strong>独立选图成功过</div></div><div class="note">建议先玩起步词库，再逐渐选择其他主题。每轮 4–6 个词，感到疲倦就休息。<br>“独立”表示看文字、未听提示且首次选对图片，不代表已经完全掌握。长词可以先听说，不急着拼写。<br>发音使用柔和美式女声，语速稍慢。音频随游戏提供，无需安装语音包；首次播放需要网络。</div><h2>我的闯关奖励</h2><div class="collection">${saved.stickers.length?saved.stickers.slice(-30).map(rewardStamp).join(''):'完成第一关，就会收到礼物盒。'}</div><p class="footer">奖励依次循环：${rules.rewards.map(r=>esc(r.name)).join('、')}。</p><h2>课本词库</h2><div class="controls"><select id="filter" aria-label="筛选词库"><option value="all">全部主题</option>${themes.map(t=>`<option>${t}</option>`).join('')}</select><button id="export" class="quiet">导出学习记录</button></div><div class="list" id="wordlist"></div><p class="footer">课本图片仅用于你的家庭学习。对外公开仓库前，请确认图片的使用权限。</p></section></main>`;bindHome();document.querySelector('#back').onclick=home;const show=filter=>{document.querySelector('#wordlist').innerHTML=W.filter(w=>filter==='all'||w.theme===filter).map(w=>{const r=saved.words[w.id]||{};return `<div class="word-row"><img src="${w.image}" alt=""><div><b>${esc(w.en)}</b> · ${esc(w.zh)}<small>认识 ${r.seen||0} · 配对 ${r.match||0} · 提示 ${r.help||0} · 独立选图 ${r.solo||0}</small></div></div>`}).join('')};show('all');document.querySelector('#filter').onchange=e=>show(e.target.value);document.querySelector('#export').onclick=()=>{const blob=new Blob([JSON.stringify(saved,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='单词乐园学习记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}
home();

})();
