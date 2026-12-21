// 在 https://zhuanlan.zhihu.com/write 页面用 javascript_tool 一次执行：标题+正文+图片+专栏+话题。
// 用法: window.P={sha:'<提交sha>',id:'g1_03',col:'<专栏名(下拉里显示的完整名)>',when:'2026-12-22 08:00'(可省略=立即发布；知乎只允许未来30分钟~48小时)}; (0,eval)(await fetch(`https://raw.githubusercontent.com/15621911365/jlpt-img-relay/${P.sha}/relay/zhihu/fill.js`).then(r=>r.text()))
// 执行完脚本已把「发布」按钮聚焦，之后用 computer key Return 触发（鼠标坐标/JS click 都不稳）；再 screenshot(scale 0.2) 唤醒隐藏面板，等几秒，页面标题变成文章标题=发布成功。
(async()=>{
const {sha,id,col:COL}=window.P;const BASE=`https://raw.githubusercontent.com/15621911365/jlpt-img-relay/${sha}/relay/zhihu/${id}/`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fire=e=>{for(const t of ['mousedown','mouseup','click'])e.dispatchEvent(new MouseEvent(t,{bubbles:true,cancelable:true,view:window}));};
const leaf=t=>[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&e.innerText&&e.innerText.trim()===t&&e.getBoundingClientRect().width>0);
const j=await fetch(BASE+'post.json').then(r=>r.json());
const ta=document.querySelector('textarea');
Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(ta,j.title);ta.dispatchEvent(new Event('input',{bubbles:true}));
const ed=document.querySelector('.public-DraftEditor-content');
const endCaret=()=>{ed.focus();const s=getSelection();s.selectAllChildren(ed);s.collapseToEnd();};
const paste=f=>{const dt=new DataTransfer();f(dt);ed.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));};
const img=async n=>{const b=await fetch(BASE+n).then(r=>r.blob());endCaret();paste(dt=>dt.items.add(new File([b],n,{type:b.type||'image/png'})));await sleep(2500);};
if(j.video){const b=await fetch(BASE+j.video).then(r=>r.blob());ed.focus();fire([...document.querySelectorAll('button')].find(b=>b.innerText.includes('视频')));await sleep(1500);const inp=document.querySelector('.VideoUploadButton-fileInput');const dt=new DataTransfer();dt.items.add(new File([b],j.video,{type:'video/mp4'}));inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));await sleep(10000);}
if(j.images.length)await img(j.images[0]);endCaret();paste(dt=>dt.setData('text/html',j.html));await sleep(800);
for(const n of j.images.slice(1))await img(n);
await sleep(3000);
const res={title:ta.value,expect:j.images.length,imgs:ed.querySelectorAll('img').length,video:!!j.video,videoBlocks:ed.querySelectorAll('video,[class*=ideo]').length,failed:/上传失败|重试/.test(ed.innerText)};
fire([...document.querySelectorAll('button')].find(b=>b.innerText.includes('发布设置')));await sleep(1000);
fire(leaf('发布到专栏').pop());await sleep(800);
fire(document.querySelector('.css-1nna83t'));await sleep(800);   // 专栏下拉（类名若变，用 find 找当前专栏名那个 div）
const o=leaf(COL);if(!o.length)return {...res,err:'专栏选项没找到'};fire(o[o.length-1]);await sleep(600);
fire(leaf('添加话题')[0]||[...document.querySelectorAll('button,div,span')].find(e=>e.innerText&&e.innerText.trim()==='添加话题'));await sleep(600);
const inp=[...document.querySelectorAll('input')].find(i=>/话题/.test(i.placeholder));
if(inp){inp.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(inp,'日语学习');inp.dispatchEvent(new Event('input',{bubbles:true}));await sleep(1500);const s=leaf('日语学习').filter(e=>e!==inp);if(s.length)fire(s[s.length-1]);await sleep(500);}

if(window.P.when){const [dd,tt]=window.P.when.split(' ');const [Y,M,Dn]=dd.split('-').map(Number),[hh,mi]=tt.split(':');
 const lab=[...document.querySelectorAll('label')].find(l=>l.innerText.trim()==='定时发布');fire(lab.parentElement.querySelector('input'));await sleep(1200);
 const bs=()=>[...document.querySelectorAll('.DateTimePicker button')];
 const pick=async(i,txt)=>{fire(bs()[i]);await sleep(700);const o=[...document.querySelectorAll('button.Select-option')].filter(e=>e.getBoundingClientRect().width>0&&e.innerText.trim()===txt);fire(o[o.length-1]);await sleep(500);};
 fire(bs()[0]);await sleep(800);
 const head=()=>document.querySelector('.Calendar-topToolDate').innerText.match(/(\d+) 年 (\d+) 月/);
 for(let k=0;k<3;k++){const h=head();const diff=(Y-+h[1])*12+(M-+h[2]);if(diff<=0)break;fire(document.querySelector('.Calendar-topToolButton--next,[class*=topToolButton--nex]'));await sleep(500);}
 const d=[...document.querySelectorAll('.Calendar-day')].filter(e=>!/is-disabled|is-not-this-month/.test(e.className)&&e.innerText.trim()===String(Dn));fire(d[0]);await sleep(700);
 await pick(1,hh.padStart(2,'0'));await pick(2,mi.padStart(2,'0'));
 res.when=bs().map(b=>b.innerText).join(' ');fire([...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='确认'));await sleep(1000);}
const t=document.body.innerText;res.settings=t.slice(t.indexOf('文章话题'),t.indexOf('定时发布')).replace(/\s+/g,' ');
const pb=[...document.querySelectorAll('button')].find(b=>/^(定时)?发布$/.test(b.innerText.trim()));pb.scrollIntoView({block:'center'});pb.focus();res.publishFocused=document.activeElement===pb;
return res;
})()
