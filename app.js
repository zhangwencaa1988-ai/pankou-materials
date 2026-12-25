'use strict';
const $=id=>document.getElementById(id);
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const pack=c=>'<a class="pack" href="packs/'+c.id+'.zip" download="'+c.label+'-'+c.title+'-创作素材.zip" aria-label="下载'+c.title+'素材包，'+c.size+'">'+icon('dl')+'下载素材包<span>'+c.size+'</span></a>';
const original=f=>'<a class="save" href="'+f.file+'" download="'+f.name+'" aria-label="下载'+f.title+'原图">'+icon('dl')+'下载原图</a>';
const cardArts=['1-02','2-01','3-01','4-07'];
function courseCard(c){
 return `<article class="lesson c${c.id}" id="lesson-${c.id}">
 <button class="peek" data-preview="${c.id}-01" aria-label="查看${c.title}的${c.files.length}张素材">
 <span class="thumb"><img src="art/${cardArts[c.id-1]}.webp" alt=""><span class="lessonNo">${c.label}</span><span class="magnify">${icon('zoom')}</span></span>
 <span class="titleLine"><b>${c.title}</b><span>${c.files.length} 张原图 ${icon('next')}</span></span>
 </button>${pack(c)}</article>`;
}
function fileCard(f){
 return `<article class="single"><button class="peek" data-preview="${f.id}" aria-label="查看${f.title}"><span class="thumb"><img loading="lazy" src="art/${f.id}.webp" alt=""><span class="magnify">${icon('zoom')}</span></span><b>${f.title}</b></button>
 <div class="row fileInfo"><small>${f.fmt} · ${f.size}</small>${original(f)}</div></article>`;
}
function render(single){
 $('byLesson').setAttribute('aria-pressed',!single);
 $('byFile').setAttribute('aria-pressed',single);
 $('gallery').innerHTML=single?catalog.map(c=>`<section class="group" id="part-${c.id}"><h3>${c.label}　${c.title}</h3><div class="grid">${c.files.map(fileCard).join('')}</div></section>`).join(''):'<div class="grid">'+catalog.map(courseCard).join('')+'</div>';
}
$('total').textContent='ZIP · '+totalSize;
$('byLesson').onclick=()=>render(false);
$('byFile').onclick=()=>render(true);
const dialog=$('detail');
let active=null;
function show(title,body){
 $('dialogTitle').textContent=title;
 $('content').innerHTML=body;
 if(!dialog.open)dialog.showModal();
}
function preview(id){
 const previous=document.activeElement;
 const target=previous?.dataset?.step;
 const fromStrip=previous?.closest('.strip');
 const c=catalog[Number(id[0])-1], i=c.files.findIndex(f=>f.id===id);
 if(i<0)return;
 const f=c.files[i], many=c.files.length>1;
 active={c,i};
 const thumbnails=c.files.map((item,n)=>`<button data-preview="${item.id}" aria-label="${item.title}" aria-pressed="${i===n}"><img src="art/${item.id}.webp" alt=""></button>`).join('');
 show(c.label+'　'+c.title,`<div class="stage">
 <img id="original" src="${f.file}" alt="${f.title}">
 ${many?'<button class="prev" aria-label="上一张" data-step="-1">'+icon('next')+'</button><button class="next" aria-label="下一张" data-step="1">'+icon('next')+'</button>':''}</div>
 <div class="row caption"><div aria-live="polite"><strong>${f.title}</strong><small>${i+1} / ${c.files.length}　${f.fmt} · ${f.size}</small></div>${original(f)}</div>
 ${many?'<div class="strip">'+thumbnails+'</div>':''}
 <div class="hint">手机可长按上方图片保存。需要保留透明底时，请下载原图。</div>`);
 if(many){
 const selected=dialog.querySelector('[aria-pressed=true]');
 if(target)dialog.querySelector('[data-step="'+target+'"]').focus({preventScroll:true});
 else if(fromStrip)selected.focus({preventScroll:true});
 selected.parentElement.scrollLeft=selected.offsetLeft-selected.parentElement.clientWidth/2+30;
 }
}
function step(n){
 if(!active)return;
 const {c,i}=active;
 preview(c.files[(i+n+c.files.length)%c.files.length].id);
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 if(button.dataset.preview)preview(button.dataset.preview);
 if(button.dataset.step)step(Number(button.dataset.step));
});
document.addEventListener('keydown',e=>{
 if(!dialog.open||!active||active.c.files.length<2)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
});
$('dismiss').onclick=()=>dialog.close();
dialog.onclose=()=>{active=null;$('content').replaceChildren()};
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
$('openHelp').onclick=()=>{
 active=null;
 show('下载指南',`<div class="tips">
 <h3>只想要一张图？</h3><p>选择「单张下载」，找到想用的图片，点「下载原图」。也可以点开课次封面，逐张查看。</p>
 <h3>想一次下载多张？</h3><p>点「下载素材包」领取本课图片，或点「下载全部素材」领取四课图片。下载后在“文件”或“下载”文件夹中找到 ZIP，解压后使用。</p>
 <h3>在微信里无法下载？</h3><p>点右上角的“···”，选择在浏览器中打开，再下载。第三课的纹样是透明底 PNG，请保留原文件，避免截图带上背景。</p>
 </div>`);
};
render(false);

