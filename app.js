/* One-time cleanup requested: discard all locally saved book versions and reading position. */
try{if(!localStorage.getItem('mydearpass-cleanup-2026-12-15')){localStorage.removeItem('mydearpass-book-v4');localStorage.removeItem('mydearpass-book-v3');localStorage.removeItem('mydearpass-reading-bookmark');localStorage.setItem('mydearpass-cleanup-2026-12-15','done')}}catch(e){}

const defaults={welcome:{kicker:"UN DETALLE HECHO PARA TI",title:"Feliz cumpleaños Pass!",message:"Esta página fue hecha especialmente para ti <3, te deseo un muy bonito feliz cumpleaños desde la distancia y no olvides que te amo linda. Pass, Ich liebe dich"},eyebrow:"UN PEQUEÑO LIBRO PARA UN AMOR INMENSO",title:"Feliz cumpleaños, mi amor.",subtitle:"Hay personas que son poesía. Y después estás tú.",footer:"Escrito con amor. Solo para ti.",cover:{title:"Todo lo bonito\nme lleva a ti.",subtitle:"Un pequeño universo de poemas, recuerdos y palabras que guardo para ti.",author:"CON TODO MI CARIÑO  ♡",backTitle:"Para cuando termines de leer",backText:"Ojalá estas páginas te recuerden lo especial que eres y todo lo bonito que despiertas en mí."},pages:[
{kicker:"I · PARA TI",title:"Mi lugar favorito",text:"No es un sitio en el mapa, ni una ciudad junto al mar. Mi lugar favorito es ese instante en que me abrazas y el mundo aprende a esperar.",signature:"♡"},
{kicker:"II · LO QUE ADMIRO DE TI",title:"Tu manera de ser",text:"Me gustan tus detalles, tu forma de mirar el mundo y esa manera tan tuya de convertir un día cualquiera en un recuerdo bonito."},
{kicker:"III · UN POEMA",title:"Si pudiera elegir",text:"Si pudiera elegir un paisaje,\nsería el brillo de tus ojos.\nSi pudiera elegir un refugio,\nsería quedarme entre tus brazos.\n\nY si pudiera elegir otra vez,\nvolvería a encontrarte.",signature:"Con todo mi cariño ♡"}]};
let data;try{const current=localStorage.getItem('mydearpass-book-v4');const previous=localStorage.getItem('mydearpass-book-v3');if(current){data=JSON.parse(current)}else if(previous){const oldData=JSON.parse(previous);const oldCover=(oldData.pages||[]).find(p=>p.type==='cover');data={...defaults,...oldData,cover:oldCover?{title:oldCover.title||defaults.cover.title,subtitle:oldCover.text||defaults.cover.subtitle,author:oldCover.signature||defaults.cover.author}:defaults.cover,pages:(oldData.pages||[]).filter(p=>p.type!=='cover')};localStorage.setItem('mydearpass-book-v4',JSON.stringify(data))}else{data=defaults}}catch(e){data=defaults}
if(!Array.isArray(data.pages)||!data.pages.length)data=JSON.parse(JSON.stringify(defaults));if(!data.cover)data.cover=JSON.parse(JSON.stringify(defaults.cover));data.cover={...defaults.cover,...data.cover};data.welcome={...defaults.welcome,...(data.welcome||{})};
let isOpen=false,showBack=false,spread=0,editing=false,selected=0,flipping=false,savedRange=null,pageDrag=null,suppressPageClick=false;
let savedBookmark=null;try{const mark=localStorage.getItem('mydearpass-reading-bookmark');if(mark!==null){const parsed=JSON.parse(mark);if(Number.isInteger(parsed)&&parsed>=0)savedBookmark=parsed}}catch(e){}
function updateBookmarkControl(){const b=el('resumeBookmark');if(!b)return;b.disabled=savedBookmark===null||!data.pages.length;b.textContent=savedBookmark===null?'↪ Retomar lectura':'↪ Retomar · pág. '+(savedBookmark+1)}
function saveReadingBookmark(){savedBookmark=Math.max(0,Math.min(spread,data.pages.length-1));try{localStorage.setItem('mydearpass-reading-bookmark',JSON.stringify(savedBookmark))}catch(e){}updateBookmarkControl()}
const el=id=>document.getElementById(id);
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function flowingHTML(html){
 const doc=new DOMParser().parseFromString(cleanHTML(html),'text/html');
 function flatten(parent){
  [...parent.childNodes].forEach(node=>{
   if(node.nodeType!==1)return;
   flatten(node);
   if(node.tagName==='DIV'||node.tagName==='P'){
    node.after(doc.createElement('br'));
    node.replaceWith(...node.childNodes);
   }
  });
 }
 flatten(doc.body);
 while(doc.body.firstChild?.nodeName==='BR')doc.body.firstChild.remove();
 while(doc.body.lastChild?.nodeName==='BR')doc.body.lastChild.remove();
 return cleanHTML(doc.body.innerHTML).trim();
}
function cleanHTML(html){const doc=new DOMParser().parseFromString(String(html??''),'text/html');const allowed=new Set(['B','STRONG','I','EM','U','SPAN','BR','DIV','P','IMG']);function walk(node){[...node.childNodes].forEach(n=>{if(n.nodeType===1){if(!allowed.has(n.tagName)){n.replaceWith(...n.childNodes);return;}const isImage=n.tagName==='IMG';const keep=['font-family','font-size','color','text-shadow','text-align','font-weight','font-style','text-decoration','width','height','max-width','display','margin-left','margin-right','vertical-align'];[...n.style].forEach(k=>{if(!keep.includes(k))n.style.removeProperty(k)});[...n.attributes].forEach(a=>{if(a.name==='style')return;if(isImage&&a.name==='src'&&(a.value.startsWith('data:image/')||/^https:\/\//i.test(a.value)))return;if(isImage&&a.name==='alt')return;n.removeAttribute(a.name)});if(isImage){n.setAttribute('draggable','false');n.style.maxWidth='100%';n.style.height='auto'}else walk(n)}else if(n.nodeType!==3)n.remove()})}walk(doc.body);return doc.body.innerHTML}
function persist(){localStorage.setItem('mydearpass-book-v4',JSON.stringify(data))}
function pageHtml(p,i){if(!p)return '<div class="paper-content"></div>';const editable=editing?'contenteditable="true" spellcheck="true"':'';const field=(name,tag,cls,txt)=>'<'+tag+' class="'+cls+'" '+editable+' data-page="'+i+'" data-field="'+name+'">'+cleanHTML(txt||'')+'</'+tag+'>';if(p.type==='spotify'){const raw=String(p.spotifyUrl||'').trim();const match=raw.match(/open\.spotify\.com\/(playlist|album|track|artist|episode)\/([A-Za-z0-9]+)/);const embed=match?'https://open.spotify.com/embed/'+match[1]+'/'+match[2]+'?utm_source=generator':'';const external=match?'https://open.spotify.com/'+match[1]+'/'+match[2]:'';return '<div class="spotify-full-page">'+(embed?'<iframe class="spotify-frame" src="'+embed+'" title="Playlist de Spotify" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>':'<div class="spotify-empty">Añade el enlace de tu playlist desde el editor.</div>')+'</div><div class="paper-number">'+String(i+1).padStart(2,'0')+'</div>'}return '<div class="paper-content">'+field('kicker','div','kicker',p.kicker)+field('title','h2','',p.title)+'<p '+editable+' data-page="'+i+'" data-field="text" style="width:100%;text-align:'+(p.textAlign||'center')+'">'+(p.textAlign==='justify'?flowingHTML(p.text||''):cleanHTML(p.text||''))+'</p>'+(p.signature!==undefined?field('signature','div','signature',p.signature):'')+'</div><div class="paper-number">'+String(i+1).padStart(2,'0')+'</div>'}
function editorHTML(value){const raw=String(value??'');if(/<(?:div|p|span|b|strong|i|em|u|br|img)\b/i.test(raw))return cleanHTML(raw);const box=document.createElement('div');box.textContent=raw;return box.innerHTML.replace(/\r?\n/g,'<br>')}
let selectedImage=null;
function syncRichEditor(){const editor=el('pageText');const p=data.pages[Number(editor.dataset.page)];if(p){p.text=cleanHTML(editor.innerHTML);persist()}}
function updateImageControls(){const img=selectedImage&&el('pageText').contains(selectedImage)?selectedImage:null;el('imageWidth').disabled=!img;el('removeImageButton').disabled=!img;if(img){const width=parseFloat(img.style.width)||60;el('imageWidth').value=String(Math.max(15,Math.min(100,width)));el('imageWidthValue').textContent=Math.round(width)+'%'}else el('imageWidthValue').textContent='—'}
function insertImageFile(file){if(!file||!file.type.startsWith('image/'))return;const reader=new FileReader();reader.onload=()=>{const img=document.createElement('img');img.src=reader.result;img.alt='Imagen insertada en el poema';img.style.width='60%';img.style.maxWidth='100%';img.style.height='auto';img.style.display='block';img.style.marginLeft='auto';img.style.marginRight='auto';const editor=el('pageText');editor.focus();const sel=window.getSelection();let range;if(sel&&sel.rangeCount&&editor.contains(sel.anchorNode))range=sel.getRangeAt(0);else{range=document.createRange();range.selectNodeContents(editor);range.collapse(false)}range.deleteContents();range.insertNode(img);range.setStartAfter(img);range.collapse(true);sel.removeAllRanges();sel.addRange(range);selectionRange=range.cloneRange();selectedImage=img;syncRichEditor();updateImageControls()};reader.readAsDataURL(file)}
function isMobileBook(){return window.matchMedia('(max-width: 760px), (pointer:coarse) and (max-height:600px)').matches}
function spreadForPage(i){return i<=0?0:(isMobileBook()?i:Math.ceil(i/2)*2)}
function bindPageDrag(page){
 page.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0||editing||flipping||e.target.closest('.tap-area,button,a,input,textarea,select,[contenteditable=true]'))return;
  const content=page.querySelector('.paper-content');
  const scroller=content&&content.scrollHeight>content.clientHeight+2?content:page;
  pageDrag={page,scroller,id:e.pointerId,startX:e.clientX,startY:e.clientY,lastY:e.clientY,active:false,cancelled:false,moved:false};
 };
}
function movePageDrag(e){
 if(!pageDrag||pageDrag.id!==e.pointerId)return;
 const dx=e.clientX-pageDrag.startX,dy=e.clientY-pageDrag.startY;
 if(!pageDrag.active&&!pageDrag.cancelled&&Math.hypot(dx,dy)>5){
  pageDrag.moved=true;
  if(Math.abs(dx)>Math.abs(dy)*1.15){pageDrag.cancelled=true;return}
  pageDrag.active=true;
  pageDrag.page.classList.add('page-dragging');
  document.body.classList.add('page-dragging');
 }
 if(pageDrag.active){
  e.preventDefault();
  pageDrag.scroller.scrollTop-=e.clientY-pageDrag.lastY;
  pageDrag.lastY=e.clientY;
 }
}
function finishPageDrag(e){
 if(!pageDrag||pageDrag.id!==e.pointerId)return;
 const page=pageDrag.page;
 if(pageDrag.moved){suppressPageClick=true;setTimeout(()=>{suppressPageClick=false},0)}
 page.classList.remove('page-dragging');
 document.body.classList.remove('page-dragging');
 pageDrag=null;
}
document.addEventListener('pointermove',movePageDrag,{passive:false});
document.addEventListener('pointerup',finishPageDrag);
document.addEventListener('pointercancel',finishPageDrag);
function fitPageContent(content){
 if(!content)return;
 const page=content.closest('.paper');
 if(!page)return;
 const levels=['','fit-compact-1','fit-compact-2','fit-compact-3','fit-compact-4','fit-compact-5'];
 content.classList.remove(...levels.slice(1));
 const mobile=isMobileBook();
 const textLength=(content.innerText||content.textContent||'').trim().length;
 const longText=textLength>(mobile?700:420);
 page.classList.toggle('dense-page',longText);
 for(let level=0;level<levels.length;level++){
  content.classList.remove(...levels.slice(1));
  if(level)content.classList.add(levels[level]);
  const room=content.clientHeight;
  const needed=content.scrollHeight;
  const overflowing=!!room&&needed>room+6;
  if(overflowing&&!page.classList.contains('dense-page')){
   page.classList.add('dense-page');
   continue;
  }
  if(!overflowing)break;
  if(level===levels.length-1)page.classList.add('dense-page');
 }
}
function fitVisiblePages(){
 document.querySelectorAll('#book .paper-content').forEach(content=>{
  fitPageContent(content);
  content.querySelectorAll('img').forEach(img=>{
   if(!img.complete)img.addEventListener('load',()=>fitPageContent(content),{once:true});
  });
 });
}
window.addEventListener('resize',()=>requestAnimationFrame(fitVisiblePages),{passive:true});
function renderBook(){const book=el('book');book.className='book '+(isOpen?'open':'closed');if(!isOpen){book.innerHTML='<div class="closed-cover" id="closedCover" role="button" tabindex="0" aria-label="'+(showBack?'Contraportada del libro':'Abrir el libro')+'">'+(showBack?'<div class="cover-copy"><div class="cover-back-copy" id="backText">'+safe(data.cover.backText||'')+'</div><div class="cover-author">'+safe(data.cover.backTitle||'')+'</div></div>':'<div class="cover-copy"><div class="cover-mark">✧</div><h2 class="cover-title" id="coverTitle">'+safe(data.cover.title)+'</h2><div class="cover-subtitle" id="coverSubtitle">'+safe(data.cover.subtitle)+'</div><div class="cover-author" id="coverAuthor">'+safe(data.cover.author)+'</div></div>')+'</div>';el('progress').textContent=showBack?'':'Portada';el('hint').textContent=showBack?'Has llegado al final. Toca la cubierta para volver a abrir el libro.':'Haz clic en la portada para abrir el libro.';el('closedCover').onclick=()=>{if(showBack)openBookFromBack();else openBook()};el('closedCover').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(showBack)openBookFromBack();else openBook()}};return}
const mobile=isMobileBook();const left=mobile?-1:spread-1,right=spread;book.innerHTML='<div class="open-book '+(mobile?'single-page':'')+'">'+'<section class="paper left" id="leftPage">'+(left>=0&&data.pages[left]?pageHtml(data.pages[left],left):'<div class="paper-content"></div>')+'</section><section class="paper right" id="rightPage">'+(right<data.pages.length?pageHtml(data.pages[right],right):'<div class="paper-content"></div>')+'</section><div class="flip-sheet"></div><div class="tap-area prev" id="tapPrev" aria-label="Página anterior"><span>‹</span></div><div class="tap-area next" id="tapNext" aria-label="Página siguiente"><span>›</span></div></div>';
if(editing){book.querySelectorAll('[data-page]').forEach(node=>node.contentEditable='true')}
el('tapPrev').onclick=e=>{e.stopPropagation();turn(-1)};el('tapNext').onclick=e=>{e.stopPropagation();turn(1)};
bindPageDrag(el('leftPage'));bindPageDrag(el('rightPage'));
[el('leftPage'),el('rightPage')].forEach((page,index)=>{page.onclick=e=>{
 if(editing||e.target.closest('button,a,input,textarea,select,[contenteditable=true],iframe'))return;
 if(suppressPageClick){e.preventDefault();e.stopPropagation();return}
 if(isMobileBook()){
  const rect=page.getBoundingClientRect();
  const x=e.clientX-rect.left;
  turn(x<rect.width/2?-1:1);
 }else turn(index===0?-1:1);
}});
el('progress').textContent=mobile?('Página '+Math.min(spread+1,data.pages.length)+' / '+data.pages.length):(spread===0?'1–1':spread+'–'+Math.min(spread+1,data.pages.length))+' / '+data.pages.length;
el('hint').textContent='Haz clic en cualquier zona lateral, usa las flechas del teclado o desliza en el móvil para pasar de página.';
requestAnimationFrame(()=>fitVisiblePages());
}
function startFloralIntro(){const intro=el('floralIntro');if(!intro)return;const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;const delay=reduced?250:4300;setTimeout(()=>{intro.classList.add('done');document.body.classList.add('floral-revealed');setTimeout(()=>intro.remove(),1250)},delay)}
function startCoverOpening(fromBack=false){const b=el('book');const duration=1480;b.classList.remove('opening','opening-from-back','opening-from-front');b.classList.add(fromBack?'opening-from-back':'opening-from-front');const leaf=document.createElement('div');leaf.className='opening-cover-leaf '+(fromBack?'back-leaf':'front-leaf');const copy=document.createElement('div');copy.className='opening-cover-copy';if(fromBack){const body=document.createElement('div');body.className='opening-cover-back-text';body.textContent=data.cover.backText||'';const author=document.createElement('div');author.className='opening-cover-author';author.textContent=data.cover.backTitle||'';copy.append(body,author)}else{const mark=document.createElement('div');mark.className='opening-cover-mark';mark.textContent='✧';const title=document.createElement('div');title.className='opening-cover-title';title.textContent=data.cover.title||'';const subtitle=document.createElement('div');subtitle.className='opening-cover-subtitle';subtitle.textContent=data.cover.subtitle||'';const author=document.createElement('div');author.className='opening-cover-author';author.textContent=data.cover.author||'';copy.append(mark,title,subtitle,author)}leaf.append(copy);b.append(leaf);setTimeout(()=>{leaf.remove();b.classList.remove('opening-from-front','opening-from-back')},duration+80)}
function openBook(){isOpen=true;showBack=false;spread=0;renderBook();startCoverOpening(false)}
function openBookFromBack(){el('welcomeScreen')?.classList.add('dismissed');isOpen=true;showBack=false;spread=isMobileBook()?Math.max(0,data.pages.length-1):Math.ceil(Math.max(0,data.pages.length-1)/2)*2;renderBook();startCoverOpening(true)}
function closeBook(toBack=false){if(flipping||!isOpen)return;flipping=true;const b=el('book');const duration=toBack?1650:850;const leaf=document.createElement('div');leaf.className='closing-cover-leaf simple-closing-cover '+(toBack?'back-leaf':'front-leaf');const copy=document.createElement('div');copy.className='closing-cover-copy';if(toBack){const body=document.createElement('div');body.className='closing-cover-back-text';body.textContent=data.cover.backText||'';const author=document.createElement('div');author.className='closing-cover-author';author.textContent=data.cover.backTitle||'';copy.append(body,author)}else{const mark=document.createElement('div');mark.className='closing-cover-mark';mark.textContent='✧';const title=document.createElement('div');title.className='closing-cover-title';title.textContent=data.cover.title||'';const subtitle=document.createElement('div');subtitle.className='closing-cover-subtitle';subtitle.textContent=data.cover.subtitle||'';const author=document.createElement('div');author.className='closing-cover-author';author.textContent=data.cover.author||'';copy.append(mark,title,subtitle,author)}leaf.append(copy);b.append(leaf);if(toBack){const finale=document.createElement('div');finale.className='floral-finale';for(let i=0;i<13;i++){const petal=document.createElement('span');petal.className='finale-petal';petal.textContent='✿';petal.style.setProperty('--i',String(i));finale.append(petal)}b.append(finale)}b.classList.add('closing','simple-closing',toBack?'closing-to-back':'closing-to-front');b.setAttribute('aria-label','Cerrando el libro');setTimeout(()=>{leaf.remove();isOpen=false;showBack=toBack;flipping=false;renderBook()},duration)}
function turn(dir){if(flipping)return;const mobile=isMobileBook();const step=mobile?1:2;const duration=mobile?950:1050;if(dir>0){const lastSpread=mobile?Math.max(0,data.pages.length-1):Math.ceil(Math.max(0,data.pages.length-1)/2)*2;if(spread>=lastSpread){closeBook(true);return}flipping=true;const b=el('book');b.classList.add('turning-next');setTimeout(()=>{spread=Math.min(spread+step,lastSpread);saveReadingBookmark();renderBook();flipping=false},duration)}else{if(spread===0){closeBook(false);return}flipping=true;const b=el('book');b.classList.add('turning-prev');setTimeout(()=>{spread=Math.max(0,spread-step);saveReadingBookmark();renderBook();flipping=false},duration)}}
function renderHeader(){el('eyebrow').textContent=data.eyebrow;el('mainTitle').textContent=data.title;el('subtitle').textContent=data.subtitle;const rawFooter=String(data.footer??'');const cleanFooter=rawFooter.split(String.fromCharCode(92)+'n').join(' ').split('/n').join(' ').split('&#x20;').join(' ').replace(/\s+/g,' ').trim()||'Escrito con amor. Solo para ti.';data.footer=cleanFooter;el('footer').textContent=cleanFooter}
function loadHeaderSettings(){[['eyebrowInput',data.eyebrow],['mainTitleInput',data.title],['subtitleInput',data.subtitle],['footerInput',data.footer]].forEach(([id,value])=>{const field=el(id);if(field)field.value=value??''})}
function saveHeaderSettings(showMessage=true){data.eyebrow=el('eyebrowInput').value;data.title=el('mainTitleInput').value;data.subtitle=el('subtitleInput').value;data.footer=el('footerInput').value;persist();renderHeader();if(showMessage)el('status').textContent='Encabezado y mensaje inferior guardados.'}
['eyebrowInput','mainTitleInput','subtitleInput','footerInput'].forEach(id=>el(id).addEventListener('input',()=>saveHeaderSettings(false)));
el('saveHeaderSettings').onclick=()=>saveHeaderSettings(true);
function renderList(){el('pageList').innerHTML=data.pages.map((p,i)=>'<button class="page-card '+(i===selected?'selected':'')+'" data-select="'+i+'"><span class="thumb">'+safe(p.title||'Sin título').slice(0,36)+'</span><span><span class="card-name">'+(i===0?'Primera página':'Página '+(i+1))+' · '+safe(p.title||'Sin título')+'</span><span class="card-meta">'+safe(p.kicker||'Sin sección')+'</span></span><span class="card-actions"><span>↕</span></span></button>').join('');el('pageList').querySelectorAll('[data-select]').forEach(b=>b.onclick=()=>selectPage(Number(b.dataset.select)))}
function selectPage(i){selected=Math.max(0,Math.min(data.pages.length-1,i));const p=data.pages[selected];el('selectedHeading').textContent='Página '+(selected+1)+' de '+data.pages.length;el('pageKicker').value=p.kicker||'';el('pageTitle').value=p.title||'';el('pageText').innerHTML=editorHTML(p.text||'');el('pageText').dataset.page=String(selected);el('pageText').dataset.field='text';selectedImage=null;updateImageControls();el('pageSignature').value=p.signature||'';el('pageTextAlign').value=p.textAlign||'center';el('toolbarTextAlign').value=p.textAlign||'center';el('pageType').value=p.type||'poem';el('spotifyUrl').value=p.spotifyUrl||'';renderList()}
function saveSelected(){const p=data.pages[selected];if(!p)return;p.kicker=el('pageKicker').value;p.title=el('pageTitle').value;p.text=cleanHTML(el('pageText').innerHTML);p.signature=el('pageSignature').value;p.textAlign=el('pageTextAlign').value;p.type=el('pageType').value;p.spotifyUrl=el('spotifyUrl').value;persist();renderList();renderBook();el('status').textContent='Página '+(selected+1)+' guardada.'}
// Guardar automáticamente los campos de texto del formulario de página.
function autosavePageField(id,key){const field=el(id);if(!field)return;const save=()=>{const p=data.pages[selected];if(!p)return;p[key]=field.value;persist();if(key==='title'||key==='kicker')renderList()};field.addEventListener('input',save);field.addEventListener('change',save)}
autosavePageField('pageTitle','title');
autosavePageField('pageKicker','kicker');
autosavePageField('pageSignature','signature');
autosavePageField('pageTextAlign','textAlign');
autosavePageField('pageType','type');
autosavePageField('spotifyUrl','spotifyUrl');
function toggleEdit(on){editing=on;el('editor').classList.toggle('hidden',!on);el('toggleEditor').textContent=on?'✎ Editor abierto':'✎ Editar libro';if(on){selectPage(selected)}renderBook();renderHeader()}
startFloralIntro();
function renderNavigator(){const grid=el('navigatorGrid');grid.innerHTML='<button type="button" class="navigator-card navigator-cover" data-special="front"><span class="navigator-page-no">00</span><small class="navigator-section">PORTADA</small></button>'+data.pages.map((p,i)=>'<button type="button" class="navigator-card" data-jump="'+i+'"><span class="navigator-page-no">'+String(i+1).padStart(2,'0')+'</span><small class="navigator-section">'+safe(p.type==='spotify'?'PLAYLIST':(p.kicker||'SIN SECCIÓN'))+'</small></button>').join('')+'<button type="button" class="navigator-card navigator-cover" data-special="back"><span class="navigator-page-no">FIN</span><small class="navigator-section">CONTRAPORTADA</small></button>';grid.querySelectorAll('[data-special]').forEach(btn=>btn.onclick=()=>{isOpen=false;showBack=btn.dataset.special==='back';el('welcomeScreen')?.classList.add('dismissed');el('pageNavigator').classList.add('hidden');el('pageNavigator').setAttribute('aria-hidden','true');renderBook()});grid.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.jump);spread=spreadForPage(i);isOpen=true;showBack=false;el('welcomeScreen')?.classList.add('dismissed');el('pageNavigator').classList.add('hidden');el('pageNavigator').setAttribute('aria-hidden','true');renderBook();el('hint').textContent='Página '+(i+1)+' seleccionada.'})}
updateBookmarkControl();
el('resumeBookmark').onclick=()=>{if(savedBookmark===null)return;isOpen=true;showBack=false;spread=Math.max(0,Math.min(savedBookmark,isMobileBook()?data.pages.length-1:Math.ceil(Math.max(0,data.pages.length-1)/2)*2));renderBook();el('hint').textContent='Has retomado tu lectura donde la dejaste.';document.querySelector('.book-stage').scrollIntoView({behavior:'smooth',block:'center'})};
document.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;const target=e.target;if(target&&(target.isContentEditable||target.closest('input,textarea,select,[contenteditable="true"]')))return;if(!isOpen||editing||flipping)return;e.preventDefault();turn(e.key==='ArrowRight'?1:-1)});
el('openPageNavigator').onclick=()=>{renderNavigator();el('pageNavigator').classList.remove('hidden');el('pageNavigator').setAttribute('aria-hidden','false')};
el('closePageNavigator').onclick=()=>{el('pageNavigator').classList.add('hidden');el('pageNavigator').setAttribute('aria-hidden','true')};
el('pageNavigator').addEventListener('click',e=>{if(e.target===el('pageNavigator'))el('closePageNavigator').click()});
el('fullscreenToggle').onclick=async()=>{const body=document.body;const nativeFullscreen=!!document.fullscreenElement;const fallbackFullscreen=body.classList.contains('reader-fullscreen');if(nativeFullscreen){try{await document.exitFullscreen()}catch(e){body.classList.remove('reader-fullscreen');el('fullscreenToggle').textContent='⛶ Pantalla completa';el('hint').textContent='Vista normal del libro.'}return}if(fallbackFullscreen){body.classList.remove('reader-fullscreen');el('fullscreenToggle').textContent='⛶ Pantalla completa';el('hint').textContent='Vista normal del libro.';return}if(isMobileBook()){body.classList.add('reader-fullscreen');el('fullscreenToggle').textContent='✕ Salir';el('hint').textContent='Lectura a página completa. Desliza o toca los laterales para cambiar de página.';return}const target=el('book').parentElement;try{await target.requestFullscreen();}catch(e){body.classList.add('reader-fullscreen');el('fullscreenToggle').textContent='✕ Salir';el('hint').textContent='Lectura a página completa. Desliza o toca los laterales para cambiar de página.';}};document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement||document.body.classList.contains('reader-fullscreen');el('fullscreenToggle').textContent=active?'✕ Salir de pantalla completa':'⛶ Pantalla completa';if(!active)el('hint').textContent='Vista normal del libro.'});
el('toggleEditor').onclick=()=>toggleEdit(!editing);el('finishEditing').onclick=()=>{saveSelected();saveCover();toggleEdit(false)};
el('addPage').onclick=()=>{saveSelected();data.pages.splice(selected+1,0,{kicker:'NUEVA PÁGINA',title:'Un nuevo recuerdo',text:'Escribe aquí tu poema o frase…',signature:'',textAlign:'center',type:'poem'});selectPage(selected+1);persist();renderBook();el('listStatus').textContent='Nueva página creada y seleccionada.'};
el('addSpotifyPage').onclick=()=>{saveSelected();data.pages.splice(selected+1,0,{type:'spotify',kicker:'UNA PLAYLIST PARA TI',title:'Canciones que me llevan a ti',text:'Preparé estas canciones pensando en ti.',spotifyUrl:''});selectPage(selected+1);persist();renderBook();el('listStatus').textContent='Página de Spotify creada y seleccionada.'};
el('duplicatePage').onclick=()=>{saveSelected();data.pages.splice(selected+1,0,JSON.parse(JSON.stringify(data.pages[selected])));selectPage(selected+1);persist();renderBook()};
el('deletePage').onclick=()=>{if(data.pages.length<=1){el('status').textContent='El libro debe conservar al menos una página.';return}if(!confirm('¿Eliminar la página '+(selected+1)+': “'+(data.pages[selected].title||'Sin título')+'”?'))return;data.pages.splice(selected,1);selected=Math.min(selected,data.pages.length-1);persist();selectPage(selected);renderBook();el('status').textContent='Página eliminada. La numeración se actualizó.'};
function move(dir){const to=selected+dir;if(to<0||to>=data.pages.length)return;saveSelected();[data.pages[selected],data.pages[to]]=[data.pages[to],data.pages[selected]];selectPage(to);persist();renderBook()}
el('moveUp').onclick=()=>move(-1);el('moveDown').onclick=()=>move(1);
el('savePage').onclick=saveSelected;
el('showPage').onclick=()=>{saveSelected();isOpen=true;spread=spreadForPage(selected);renderBook();document.querySelector('.book-stage').scrollIntoView({behavior:'smooth',block:'center'})};
function saveCover(){data.cover={...data.cover,title:el('coverTitleInput').value,subtitle:el('coverSubtitleInput').value,author:el('coverAuthorInput').value,backTitle:el('backTitleInput').value,backText:el('backTextInput').value};persist();renderBook();el('status').textContent='Portada y contraportada guardadas.'}
['coverTitleInput','coverSubtitleInput','coverAuthorInput','backTitleInput','backTextInput'].forEach((id,i)=>el(id).value=[data.cover.title,data.cover.subtitle,data.cover.author,data.cover.backTitle||'',data.cover.backText||''][i]);
el('saveCover').onclick=saveCover;el('closeBookPreview').onclick=()=>{saveSelected();saveCover();closeBook()};
let selectionRange=null;function rememberEditorSelection(){const s=window.getSelection();if(!editing||!s||!s.rangeCount||s.isCollapsed)return;const range=s.getRangeAt(0);const node=range.commonAncestorContainer;const host=node.nodeType===1?node:node.parentElement;if(host?.closest?.('[contenteditable=true]'))selectionRange=range.cloneRange()}document.addEventListener('selectionchange',rememberEditorSelection);el('toolbar').addEventListener('pointerdown',rememberEditorSelection,true);el('toolbar').addEventListener('mousedown',rememberEditorSelection,true);
document.addEventListener('input',e=>{if(!editing||!e.target.isContentEditable)return;const n=e.target;if(n.dataset.page!==undefined){const p=data.pages[Number(n.dataset.page)];if(p)p[n.dataset.field]=n.innerHTML}else if(n.id==='coverTitle')data.cover.title=n.innerHTML;persist()});
el('toolbar').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
function restoreSelection(){if(!selectionRange)return false;const s=window.getSelection();try{s.removeAllRanges();s.addRange(selectionRange);return true}catch(e){selectionRange=null;return false}}
function syncEditedDom(){const nodes=document.querySelectorAll('[data-page][contenteditable=true]');nodes.forEach(n=>{const p=data.pages[Number(n.dataset.page)];if(p)p[n.dataset.field]=n.innerHTML});persist()}
el('insertImageButton').onclick=()=>el('pageImageInput').click();
el('pageImageInput').onchange=e=>{const f=e.target.files[0];if(f)insertImageFile(f);e.target.value=''};
function getPlainClipboardText(html,plain){
 if(typeof plain==='string'&&plain.length)return plain;
 if(!html)return '';
 const doc=new DOMParser().parseFromString(String(html),'text/html');
 function read(node){
  if(node.nodeType===3)return node.nodeValue||'';
  if(node.nodeType!==1)return '';
  if(node.tagName==='BR')return '\n';
  const block=/^(P|DIV|LI|H[1-6]|TR)$/.test(node.tagName);
  const value=[...node.childNodes].map(read).join('');
  return block?value+'\n':value;
 }
 return [...doc.body.childNodes].map(read).join('').replace(/\n+$/,'');
}
function insertPastedText(html){
 const editor=el('pageText');
 editor.focus();
 const selection=window.getSelection();
 let range;
 if(selection&&selection.rangeCount&&editor.contains(selection.anchorNode))range=selection.getRangeAt(0);
 else{range=document.createRange();range.selectNodeContents(editor);range.collapse(false)}
 range.deleteContents();
 const fragment=range.createContextualFragment(html);
 const last=fragment.lastChild;
 range.insertNode(fragment);
 if(last){range.setStartAfter(last);range.collapse(true);selection.removeAllRanges();selection.addRange(range);selectionRange=range.cloneRange()}
 syncRichEditor();
 updateImageControls();
}
el('pageText').addEventListener('paste',e=>{
 const clipboard=e.clipboardData;
 const item=[...(clipboard?.items||[])].find(x=>x.type.startsWith('image/'));
 if(item){e.preventDefault();insertImageFile(item.getAsFile());return}
 const html=clipboard?.getData('text/html')||'';
 const plain=clipboard?.getData('text/plain')||'';
 if(!html&&!plain)return;
 e.preventDefault();
 const text=getPlainClipboardText(html,plain).replace(/\r\n?/g,'\n');
 const box=document.createElement('div');
 box.textContent=text;
 const normalized=box.innerHTML.replace(/\n/g,'<br>');
 insertPastedText(normalized);
});
el('pageText').addEventListener('click',e=>{selectedImage=e.target.tagName==='IMG'?e.target:null;updateImageControls()});
el('pageText').addEventListener('input',()=>{selectedImage=null;syncRichEditor();updateImageControls()});
el('imageWidth').oninput=e=>{if(selectedImage&&el('pageText').contains(selectedImage)){selectedImage.style.width=e.target.value+'%';selectedImage.style.maxWidth='100%';el('imageWidthValue').textContent=e.target.value+'%';syncRichEditor()}};
el('removeImageButton').onclick=()=>{if(selectedImage&&el('pageText').contains(selectedImage)){selectedImage.remove();selectedImage=null;syncRichEditor();updateImageControls()}};
el('toolbar').querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{restoreSelection();document.execCommand(b.dataset.cmd,false,null);syncEditedDom()});
function applyStyle(style){
 restoreSelection();
 const selection=window.getSelection();
 if(!selection||!selection.rangeCount||selection.isCollapsed){
  el('status').textContent='Selecciona primero el texto cuyo formato deseas cambiar.';
  return;
 }
 const range=selection.getRangeAt(0);
 const startNode=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement;
 const editable=startNode?.closest?.('[contenteditable="true"]');
 const pageIndex=editable?.dataset.page;
 if(!editable||pageIndex===undefined){
  el('status').textContent='Selecciona el texto dentro del editor o directamente en la página del libro.';
  return;
 }
 const span=document.createElement('span');
 Object.assign(span.style,style);
 try{range.surroundContents(span)}
 catch(e){span.appendChild(range.extractContents());range.insertNode(span)}
 const page=data.pages[Number(pageIndex)];
 if(page){
  page[editable.dataset.field]=cleanHTML(editable.innerHTML);
  persist();
 }
 selectionRange=null;
 renderBook();
 el('status').textContent=style.fontSize?'Tamaño de letra aplicado.':'Formato aplicado.';
}
function setPageAlignment(value){const p=data.pages[selected];if(!p)return;p.textAlign=value;el('pageTextAlign').value=value;el('toolbarTextAlign').value=value;persist();renderBook();el('status').textContent='Alineación de la página actualizada.'}el('pageTextAlign').onchange=e=>setPageAlignment(e.target.value);el('toolbarTextAlign').onchange=e=>setPageAlignment(e.target.value);el('fontFamily').onchange=e=>applyStyle({fontFamily:e.target.value});el('fontSize').onchange=e=>applyStyle({fontSize:e.target.value+'px'});el('fontColor').onchange=e=>applyStyle({color:e.target.value});el('shadow').onchange=e=>applyStyle({textShadow:e.target.value});
el('downloadBackup').onclick=()=>{saveSelected();saveCover();const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download='mydearpass-libro.json';a.click();URL.revokeObjectURL(u)};
el('uploadBackup').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const v=JSON.parse(await f.text());if(!Array.isArray(v.pages)||!v.pages.length)throw Error();data={...defaults,...v,cover:{...defaults.cover,...v.cover},welcome:{...defaults.welcome,...v.welcome}};selected=0;persist();renderHeader();renderBook();selectPage(0);el('status').textContent='Copia importada correctamente.'}catch(err){el('status').textContent='No se pudo importar el archivo.'}e.target.value=''};
let touchStart=null;
document.addEventListener('touchstart',e=>{
 const t=e.changedTouches[0];
 touchStart={x:t.clientX,y:t.clientY,target:e.target};
},{passive:true});
document.addEventListener('touchend',e=>{
 if(!touchStart||!isOpen||editing||flipping){touchStart=null;return}
 const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;
 const interactive=touchStart.target?.closest?.('button,a,input,textarea,select,[contenteditable=true],iframe');
 touchStart=null;
 if(interactive)return;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.2){
  suppressPageClick=true;
  setTimeout(()=>{suppressPageClick=false},350);
  turn(dx<0?1:-1);
 }
},{passive:true});
/* Full-book keyboard navigation: covers and interior pages */
document.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const target=e.target;
  if(target && (target.isContentEditable || target.closest('input,textarea,select,[contenteditable="true"],button,[role="textbox"]')))return;
  if(editing || flipping)return;
  e.preventDefault();
  if(!isOpen){
    if(!showBack && e.key==='ArrowRight'){
      el('welcomeScreen')?.classList.add('dismissed');
      openBook();
    }else if(showBack && e.key==='ArrowLeft'){
      openBookFromBack();
    }
    return;
  }
  turn(e.key==='ArrowRight'?1:-1);
}, true);
renderHeader();loadHeaderSettings();renderBook();renderList();selectPage(0);

// Cargar el libro maestro desde Supabase Storage para que todos los dispositivos
// lean el mismo contenido. El bucket es público y esta versión es solo lectura.
const CLOUD_BOOK_URL='https://falqlykjlqqdnbxfuiko.supabase.co/storage/v1/object/public/mydearpass-book/mydearpass-libro.json';
async function loadCloudBook(){
 try{
  const response=await fetch(CLOUD_BOOK_URL+'?v=20261220-1',{cache:'no-store'});
  if(!response.ok)throw new Error('No se pudo cargar el libro ('+response.status+').');
  const cloudData=await response.json();
  if(!cloudData||!Array.isArray(cloudData.pages)||!cloudData.pages.length)throw new Error('El archivo remoto no tiene una estructura de libro válida.');
  data={...defaults,...cloudData,cover:{...defaults.cover,...(cloudData.cover||{})},welcome:{...defaults.welcome,...(cloudData.welcome||{})}};
  selected=0;
  renderHeader();
  loadHeaderSettings();
  renderBook();
  renderList();
  selectPage(0);
  document.documentElement.classList.add('cloud-book-loaded');
 }catch(error){
  console.error('My Dear Pass: no se pudo cargar la versión en la nube.',error);
  document.documentElement.classList.add('cloud-book-load-error');
 }
}
loadCloudBook();
