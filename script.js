const legacyPosts=[{id:1,ref:'SALMOS 46:10',verse:'Aquietai-vos e sabei que eu sou Deus.'},{id:2,ref:'PROVÉRBIOS 3:5',verse:'Confia no Senhor de todo o teu coração.'},{id:3,ref:'MATEUS 6:34',verse:'Não vos inquieteis, pois, pelo dia de amanhã.'}];
const dailyPool=[];
window.BIBLIA.books.forEach((book,bi)=>book.chapters.forEach((chapter,ci)=>chapter.verses.forEach((verse,vi)=>{
  if(verse.text.length>=45&&verse.text.length<=210)dailyPool.push({id:'daily-'+bi+'-'+ci+'-'+vi,ref:book.name.toUpperCase()+' '+chapter.chapter+':'+verse.verse,verse:verse.text});
})));
const dailyById=new Map(dailyPool.map(post=>[post.id,post]));
function localDayNumber(date){return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)}
function makeDailyPosts(date){const day=localDayNumber(date),themes=['sage','sand','blue'];return themes.map((theme,i)=>{const index=((day*3+i)*37%dailyPool.length+dailyPool.length)%dailyPool.length;return {...dailyPool[index],theme,topic:'Leitura de hoje',caption:'Reserve um instante para refletir sobre esta passagem. ✨'}})}
let dailyDate=localDayNumber(new Date()),posts=makeDailyPosts(new Date());
let saved=JSON.parse(localStorage.getItem('verbo-saved')||'[]'),liked=JSON.parse(localStorage.getItem('verbo-liked')||'[]');
const feed=document.querySelector('#feed'),overlay=document.querySelector('#overlay'),content=document.querySelector('#sheet-content'),title=document.querySelector('#sheet-title');
function render(){feed.innerHTML=posts.map(p=>`<article class="post"><div class="post-head"><div class="avatar">✳</div><div class="post-author"><strong>Palavra do dia</strong><small>Um momento com Deus · ${p.topic}</small></div><button class="dots" aria-label="Mais opções">···</button></div><div class="verse-art ${p.theme}"><span class="art-label">UM MOMENTO DE FÉ</span><span class="art-star">✳</span><p class="verse">“${p.verse}”</p><span class="reference">${p.ref}</span></div><div class="post-actions"><button class="action ${liked.includes(p.id)?'liked':''}" data-like="${p.id}" aria-label="Curtir">${liked.includes(p.id)?'♥':'♡'}</button><button class="action" data-share="${p.id}" aria-label="Compartilhar">↗</button><button class="action save ${saved.includes(p.id)?'saved':''}" data-save="${p.id}" aria-label="Salvar">${saved.includes(p.id)?'▣':'♧'}</button></div><div class="caption"><strong>palavra do dia</strong><p>${p.caption}</p></div></article>`).join('')}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function openSheet(name,html){title.textContent=name;content.innerHTML=html;overlay.hidden=false}
function showSaved(){
  const items=saved.map(id=>dailyById.get(id)||legacyPosts.find(p=>p.id===id)).filter(Boolean);let reading={};try{reading=JSON.parse(localStorage.getItem('verbo-reading-saved')||'{}')||{}}catch{}
  openSheet('Seus salvos','');const container=document.querySelector('#sheet-content');
  const passages=Object.values(reading);
  if(!items.length&&!passages.length){const p=document.createElement('p');p.className='empty';p.textContent='Seus versículos favoritos vão aparecer aqui. Toque em Salvar em uma publicação para guardá-la. ♡';container.appendChild(p);return}
  passages.forEach(passage=>{const row=document.createElement('div');row.className='result';const title=document.createElement('strong');title.textContent=passage.reference;row.appendChild(title);passage.verses.forEach(verse=>{const p=document.createElement('p');p.textContent=verse.number+'  '+verse.text;row.appendChild(p)});container.appendChild(row)});
  items.forEach(item=>{const row=document.createElement('div');row.className='result';const title=document.createElement('strong');title.textContent=item.ref;const p=document.createElement('p');p.textContent='“'+item.verse+'”';row.append(title,p);container.appendChild(row)});
}
function explore(){
  openSheet('Explore a Palavra','<p>Busque uma palavra, frase ou referência na Bíblia.</p><input id="search" placeholder="Ex.: amor, esperança, João 3:16" autocomplete="off" autofocus><div id="results"><p>Digite para encontrar versículos.</p></div>');
  const input=document.querySelector('#search'),results=document.querySelector('#results');let timer;
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  input.addEventListener('input',()=>{clearTimeout(timer);const raw=input.value.trim(),query=normalize(raw);if(!query){results.innerHTML='<p>Digite para encontrar versículos.</p>';return}results.innerHTML='<p>Buscando...</p>';timer=setTimeout(()=>{
    if(!window.BIBLIA){results.textContent='Não foi possível carregar o texto da Bíblia.';return}
    const terms=query.split(/\s+/),matches=[];
    for(const book of window.BIBLIA.books)for(const chapter of book.chapters)for(const verse of chapter.verses){
      const ref=book.name+' '+chapter.chapter+':'+verse.verse, refNorm=normalize(ref), textNorm=normalize(verse.text), combined=refNorm+' '+textNorm;
      const found=terms.filter(term=>combined.includes(term)).length;if(!found)continue;
      let score=found*10+(found===terms.length?30:0)+(textNorm.includes(query)?40:0)+(refNorm===query?100:0)+(refNorm.includes(query)?30:0);
      matches.push({ref,text:verse.text,score});
    }
    matches.sort((a,b)=>b.score-a.score);results.replaceChildren();
    if(!matches.length){const p=document.createElement('p');p.textContent='Nenhum versículo encontrado. Tente outra palavra ou referência.';results.appendChild(p);return}
    const summary=document.createElement('p');summary.className='search-summary';summary.textContent=matches.length+' '+(matches.length===1?'versículo encontrado':'versículos encontrados')+(matches.length>50?' · mostrando os 50 mais relevantes':'');results.appendChild(summary);
    matches.slice(0,50).forEach(match=>{const item=document.createElement('div');item.className='result';const ref=document.createElement('strong');ref.textContent=match.ref;const text=document.createElement('p');text.textContent='“'+match.text+'”';item.append(ref,text);results.appendChild(item)});
  },180)});
}
feed.addEventListener('click',async e=>{let b=e.target.closest('button');if(!b)return;let id=b.dataset.like||b.dataset.save||b.dataset.share;if(b.dataset.like){liked=liked.includes(id)?liked.filter(x=>x!==id):[...liked,id];localStorage.setItem('verbo-liked',JSON.stringify(liked));render()}if(b.dataset.save){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];localStorage.setItem('verbo-saved',JSON.stringify(saved));render();toast(saved.includes(id)?'Versículo salvo ♡':'Removido dos salvos')}if(b.dataset.share){const p=posts.find(x=>x.id===id);const text=`“${p.verse}” — ${p.ref}`;if(navigator.share){try{await navigator.share({text})}catch{}}else if(navigator.clipboard){await navigator.clipboard.writeText(text);toast('Versículo copiado!')}else toast('Compartilhamento disponível no celular')}if(b.classList.contains('dots'))toast('Mais opções em breve')});
document.querySelector('#close').onclick=()=>overlay.hidden=true;overlay.onclick=e=>{if(e.target===overlay)overlay.hidden=true};document.querySelector('#search-open').onclick=explore;document.querySelector('#saved-open').onclick=showSaved;document.querySelector('#filter').onclick=()=>toast('Novos filtros em breve');document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>{const nav=b.dataset.nav;if(nav==='inicio'){overlay.hidden=true;window.scrollTo({top:0,behavior:'smooth'})}if(nav==='explorar')explore();if(nav==='salvos')showSaved();if(nav==='perfil')window.openProfile()});render();
function refreshDailyPosts(){const now=new Date(),day=localDayNumber(now);if(day!==dailyDate){dailyDate=day;posts=makeDailyPosts(now);render()}const next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);clearTimeout(window.verboDailyTimer);window.verboDailyTimer=setTimeout(refreshDailyPosts,Math.max(1000,next-now+100));}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDailyPosts()});
refreshDailyPosts();
