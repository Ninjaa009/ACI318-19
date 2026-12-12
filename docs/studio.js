'use strict';
const el=s=>document.querySelector(s),side=el('#side'),view=el('#view'),tools=el('#tools'),dialog=el('dialog');
let prefs={done:[],stars:[],font:0};try{Object.assign(prefs,JSON.parse(localStorage.rcStudio||'{}'))}catch{}
const save=()=>{try{localStorage.rcStudio=JSON.stringify(prefs)}catch{tools.insertAdjacentHTML('beforeend','บันทึกไม่ได้ในเบราว์เซอร์นี้')}}
register('equations','คลังสมการ','Equations',`<section><h2>สมการจากเอกสารประกอบ</h2><p>สมการในบทสรุปอาจใช้หน่วย psi และ in. โปรดกลับไปอ่านสมมติฐานในบทที่มาทุกครั้ง โดยเฉพาะสูตรที่มีสัมประสิทธิ์ขึ้นกับระบบหน่วย</p><div class="row"><label>บทที่ <select id="eqChapter"></select></label><label>หัวข้อหรือสัญลักษณ์ <input id="eqText" type="search" placeholder="เช่น แรงเฉือน หรือ M_n"></label></div><p id="eqCount" aria-live="polite"></p><div id="eqList"></div></section>`,root=>{
const all=chapters.flatMap((src,j)=>[...src.matchAll(/\$\$([\s\S]*?)\$\$/g)].map(m=>({n:j+1,tex:m[1],heading:src.slice(0,m.index).split('\n').filter(l=>l.startsWith('#')).at(-1).replace(/^#+\s*/,'')})))
const chapterFilter=el('#eqChapter'),input=el('#eqText')
chapterFilter.innerHTML='<option value="">ทั้งหมด</option>'+[...new Set(all.map(r=>r.n))].map(n=>'<option>'+n+'</option>').join('')
function show(){
let term=input.value.trim().toLowerCase()
let rows=all.filter(r=>(!chapterFilter.value||r.n===+chapterFilter.value)&&(r.heading+' '+r.tex+' '+names[r.n-1]).toLowerCase().includes(term))
el('#eqCount').textContent=rows.length+' / '+all.length+' รายการ'
el('#eqList').innerHTML=rows.map(r=>'<article><a href="#'+r.n+'">บท '+r.n+' · '+esc(r.heading)+' ↗</a>'+(window.katex?katex.renderToString(r.tex,{displayMode:true,throwOnError:false,trust:false}):'<pre>'+esc(r.tex)+'</pre>')+'</article>').join('')
}
chapterFilter.onchange=input.oninput=show;show()
})
const txt=(a,b)=>prefs.en?b:a,ids=[...modules.keys()],names=chapters.map(x=>x.split('\n')[0].replace(/^.*?— /,''));
const title=id=>modules.has(id)?modules.get(id)[prefs.en?'en':'th']:names[+id-1]||'RC Studio'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pad=n=>String(n).padStart(2,'0')
let current
function item(id,label=title(id)){return '<a class="'+(id===current?'active':'')+'" href="#'+id+'">'+(prefs.done.includes(id)?'✓ ':'')+esc(label)+'</a>'}
function nav(){
const top=side.scrollTop
side.innerHTML='<div class="eyebrow">STRUCTURAL CONCRETE</div>'+item('home',txt('หน้าหลัก','Overview'))+ids.map((id,i)=>item(id,pad(i+1)+'　'+title(id))).join('')+'<a href="flexure.html">↗　'+txt('คานดัดแบบละเอียด','Flexure worksheet')+'</a><progress max="'+(27+ids.length)+'" value="'+prefs.done.length+'"></progress><small>'+prefs.done.length+' / '+(27+ids.length)+' '+txt('บทที่อ่านแล้ว','completed')+'</small><details '+(+current?'open':'')+'><summary>ACI 318-19　/　27 '+txt('บท','chapters')+'</summary>'+names.map((n,i)=>item(String(i+1),pad(i+1)+'　'+n)).join('')+'</details><details '+(prefs.stars.length?'open':'')+'><summary>★ '+txt('บันทึกไว้','Bookmarks')+' ('+prefs.stars.length+')</summary>'+prefs.stars.map(i=>item(i)).join('')+'</details><a href="https://github.com/Ninjaa009/ACI318-19">GitHub ↗</a>'
side.scrollTop=top
el('#lang').textContent=txt('EN','TH');el('#find').textContent=txt('ค้นหา','Search')+'　Ctrl K'
}
const blurbs=['ความเครียด หน้าตัดแตกร้าว และที่มาของ VQ/Ib','ลองเพิ่มเหล็กอัด เปลี่ยนเป็นคาน T และอ่านกราฟ M–κ','หมุนผิว P–Mₓ–Mᵧ และศึกษาการโก่งเดาะ','ตามเส้นทางถ่ายแรง ตรวจเฉือนทะลุ และดูการยกตัว','ระยะฝัง การโก่งตัว และสมดุลโครงถัก','โจทย์สุ่ม 12 รูปแบบ และอาคารสองชั้น','ตรวจสมการ เทียบหน่วย และดูขอบเขตผลทดสอบ','ค้นสมการ 90 รายการตามบทและสัญลักษณ์ พร้อมย้อนดูเงื่อนไขในบทเรียน']
const teaching=['ให้ทำนายว่าแกนสะเทินเลื่อนไปทางใดเมื่อเพิ่มเหล็ก แล้วตรวจด้วยสมดุลโมเมนต์อันดับหนึ่ง','ให้คำนวณความเครียดของเหล็กอัดก่อนตัดสินว่าเหล็กครากหรือไม่','ตั้ง b = h แล้วหมุน 90° ผลต่างกันอย่างไรเมื่อเหล็กกระจายไม่เท่ากันทั้งสองแกน? จากนั้นหมุน 180° จากตำแหน่งเริ่มต้น ตรวจว่าแรงอัดเท่าเดิมและโมเมนต์กลับเครื่องหมาย','ให้เปรียบเทียบ e/B ที่ต่ำกว่าและสูงกว่า 1/6 แล้วอธิบายความหมายของแรงดึงใต้ฐาน','ให้วาดแนวแรงอัดและแรงดึงก่อนเปลี่ยนความลึกของโครงถัก','ให้แบ่งกลุ่มตรวจผลรวมแรงปฏิกิริยาจากน้ำหนักทั้งชั้น เทียบกับพื้นที่รับน้ำหนักของเสาต้นเดียว','ให้คำนวณคำตอบก่อนเปิดผลทดสอบ แล้วระบุข้อสมมติที่ทั้งสองวิธีใช้ร่วมกัน','เลือกสมการหนึ่งรายการ อธิบายหน่วยของแต่ละตัวแปรและเงื่อนไขที่ทำให้สมการใช้ไม่ได้']
function home(){
view.innerHTML=`<div class="hero"><div><div class="eyebrow">OPEN COURSE　 /　 ACI 318-19</div><h1>กลศาสตร์ของ<br>คอนกรีตเสริมเหล็ก</h1><p>เริ่มจากสมดุลแรง ทดลองกับหน้าตัด แล้วตรวจคำตอบด้วยมือ</p><a href="#fund">เริ่มจากพื้นฐาน　→</a></div>
<svg viewBox="0 0 350 250" aria-label="ภาพประกอบคานคอนกรีตเสริมเหล็กแบบไอโซเมตริก" role="img"><defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke="#94dace" fill="none" opacity=".16"/></pattern></defs><rect width="350" height="250" fill="url(#g)"/><g stroke="#bde6e4" fill="#9fc4cd" fill-opacity=".14"><path d="M29 95l80 29v105l-80-29Z M29 95l202-76 80 29-202 76Z M109 229l202-76V48"/></g><g fill="none" stroke="#ffbf78" stroke-width="5">${[[43,114],[95,133],[43,189],[69,198],[95,208]].map(([x,y])=>'<path d="M'+x+' '+y+'l222-84"/>').join('')}</g><g stroke="#88efce" stroke-width="2" fill="none">${Array.from({length:8},(_,i)=>'<path d="M'+(37+i*27)+' '+(105-i*10.2)+'l64 23v87l-64-23Z"/>').join('')}</g></svg></div>
<h2>${txt('เส้นทางการเรียน','Learning path')}</h2><div class="path">${ids.map((id,i)=>'<a href="#'+id+'"><span class="eyebrow">'+pad(i+1)+'　/　'+modules.get(id).en.toUpperCase()+'</span><strong>'+modules.get(id).th+'　↗</strong><p>'+blurbs[i]+'</p></a>').join('')}</div><section><h2>อ่านตามบทของ ACI 318-19</h2><p>บทสรุปภาษาไทยจากโครงการเดิม หลายบทใช้หน่วย inch-pound ส่วนห้องทดลองระบุหน่วยแยกตามโจทย์</p><div class="toc">${names.map((n,i)=>item(String(i+1),pad(i+1)+'　'+n)).join('')}</div></section>`
}
function chapter(n){
let src=chapters[n-1],math=[]
view.innerHTML='<div class="note">สรุปเพื่อการศึกษา · ตรวจระบบหน่วยก่อนใช้สูตร · <a href="https://github.com/Ninjaa009/ACI318-19/blob/claude/pensive-ramanujan-qrseyq/chapters/chapter-'+pad(n)+'.md">ต้นฉบับ ↗</a></div><article></article><div class="row">'+(n>1?item(String(n-1),'← บทก่อนหน้า'):'')+(n<27?item(String(n+1),'บทถัดไป →'):'')+'</div>'
let article=el('article')
if(!window.marked||!window.DOMPurify){article.innerHTML='<pre>'+esc(src)+'</pre>';return}
let raw=src.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g,(_,d,i)=>'RCFORMULA'+(math.push([d||i,!!d])-1)+'END')
article.innerHTML=DOMPurify.sanitize(marked.parse(raw),{USE_PROFILES:{html:true}}).replace(/RCFORMULA(\d+)END/g,(_,i)=>{let [tex,displayMode]=math[i];return window.katex?katex.renderToString(tex,{displayMode,throwOnError:false,trust:false}):esc(tex)})
article.querySelectorAll('a').forEach(a=>{let m=a.href.match(/chapter-(\d+)\.md/);if(m)a.href='#'+Number(m[1])})
}
function bars(){
nav()
if(current==='home'){tools.innerHTML='';return}
tools.innerHTML='<span class="eyebrow">'+(+current?'CHAPTER '+pad(current):modules.get(current).en.toUpperCase())+'</span><button id="star">'+(prefs.stars.includes(current)?'★':'☆')+' '+txt('บันทึก','Save')+'</button><button id="done">'+(prefs.done.includes(current)?'✓ ':'')+txt('อ่านแล้ว','Done')+'</button><button id="print">'+txt('พิมพ์ / PDF','Print / PDF')+'</button><button id="full">⛶</button>'
for(let [id,k] of [['star','stars'],['done','done']])el('#'+id).onclick=()=>{prefs[k]=prefs[k].includes(current)?prefs[k].filter(x=>x!==current):[...prefs[k],current];save();bars()}
el('#print').onclick=()=>window.print()
el('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('focus')}}
}
function route(){
let id=location.hash.slice(1);if(['lab','practice-old','theory'].includes(id)){location.replace('flexure.html#'+id);return}
current=modules.has(id)||/^(?:[1-9]|1\d|2[0-7])$/.test(id)?id:'home'
side.classList.remove('open');view.replaceChildren();bars()
document.title=title(current)+' · ACI 318-19'
if(current==='home')home()
else if(+current)chapter(+current)
else{let m=modules.get(current);view.innerHTML='<h1>'+m.th+'</h1><details id="teacher"><summary>มุมผู้สอน · คำถามอภิปราย</summary>'+teaching[ids.indexOf(current)]+'</details><div id="module">'+m.html+'</div>';m.mount(el('#module'))}
let heads=[...view.querySelectorAll('h2')]
if(current!=='home'&&heads.length>1){let box=document.createElement('details');box.innerHTML='<summary>หัวข้อในหน้านี้</summary>';heads.forEach(h=>{let a=document.createElement('button');a.textContent=h.textContent;a.onclick=()=>h.scrollIntoView();box.append(a,' ')});view.prepend(box)}
window.scrollTo(0,0)
}
function search(){
let term=el('#query').value.trim().toLowerCase(),r=el('#results');r.replaceChildren()
for(let id of [...ids,...names.map((_,i)=>String(i+1))]){
let s=title(id)+' '+(+id?chapters[id-1]:modules.get(id).html.replace(/<[^>]*>/g,' ')),i=s.toLowerCase().indexOf(term)
if(i<0)continue
let a=document.createElement('a');a.href='#'+id;a.textContent=(+id?pad(id)+'　':'')+title(id)
let span=document.createElement('span');span.textContent=s.slice(Math.max(0,i-32),i+85);a.append(span);a.onclick=()=>dialog.close();r.append(a)}
if(!r.children.length)r.textContent='ไม่พบหัวข้อ ลองใช้คำสั้นลง'
}
el('#query').oninput=search;el('#find').onclick=()=>{dialog.showModal();search();el('#query').select()}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();el('#find').click()}})
el('#menu').onclick=()=>side.classList.toggle('open')
side.onclick=e=>{if(e.target.closest('a'))side.classList.remove('open')}
el('#lang').onclick=()=>{prefs.en=!prefs.en;save();bars();if(current==='home')home()}
function style(){document.body.classList.toggle('dark',!!prefs.dark);document.body.style.fontSize=[16,18,20][prefs.font]+'px';save()}
el('#dark').onclick=()=>{prefs.dark=!prefs.dark;style()}
el('#font').onclick=()=>{prefs.font=(prefs.font+1)%3;style()}
style();window.addEventListener('hashchange',route);window.addEventListener('DOMContentLoaded',route)
