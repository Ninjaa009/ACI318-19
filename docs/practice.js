;(() => {
  'use strict'
  const fmt = (x, n = 2) => x.toFixed(n)
  // Four pin-ended beams, six column segments. Gravity only. kN, m.
  function frame(l, s, D, L, B) {
    const wd = D*s + 2, wl = L*s, w = wd + wl
    const wu = Math.max(1.4*wd, 1.2*wd + 1.6*wl)
    const pd = 2*(wd*l + 4), pl = 2*wl*l
    const pu = Math.max(1.4*pd, 1.2*pd + 1.6*pl)
    const p = pd + pl, edge = w*l + 8, mu = wu*l*l/8
    const gross = p/(B*B) + 24*0.4
    return {wd,wl,w,wu,pd,pl,pu,p,edge,mu,gross}
  }
  function bank(pick) {
    const l=pick([4,5,6,7]), s=pick([2,2.5,3,3.5]), D=pick([3,4,5,6]), L=pick([0.25,1,2,3])
    const B=pick([1.5,1.8,2,2.2]), {wd,wl,w,wu,p,pu,mu,gross}=frame(l,s,D,L,B)
    const b=pick([250,300,350]), h=pick([450,500,550]), c=pick([100,120,150]), d=h-50
    const P=pick([120,160,240]), a=pick([70,90,110]), T=pick([300,400,500])
    // [prompt, unit, exact result, derivation, hint]
    return [
      ['หน้าตัด '+b+' × '+h+' mm รับแรงอัดผ่านศูนย์กลาง '+P+' kN จงหาขนาดความเค้นเฉลี่ย','MPa',P*1000/(b*h),'σ = P/A = '+P+' × 1000 / ('+b+' × '+h+')','เปลี่ยน kN เป็น N ก่อนหารด้วยพื้นที่ mm²'],
      ['สี่เหลี่ยมกว้าง '+b+' mm สูง '+h+' mm หา I รอบแกนผ่านจุดศูนย์กลางขนานด้านกว้าง','10⁶ mm⁴',b*h**3/12e6,'I/10⁶ = '+b+' × '+h+'³ / (12 × 10⁶)','ยกกำลังสามด้านตั้งฉากกับแกน'],
      ['ขอบอัดมีความเครียด 0.003, c = '+c+' mm และ d = '+d+' mm หา εₜ ในหน่วยต่อพัน','‰',3*(d-c)/c,'1000εₜ = 3('+d+' − '+c+')/'+c,'วัดระยะจากแกนสะเทินถึงเหล็ก ไม่ใช่จากขอบอัด'],
      ['แรงคู่ควบ C = T = '+T+' kN, d = '+d+' mm และบล็อกอัดลึก a = '+a+' mm หา Mₙ','kN·m',T*(d-a/2)/1000,'Mₙ = '+T+' × ('+d+' − '+a+'/2) / 1000','แรงอัดผ่านกึ่งกลางบล็อกอัด อย่าเพิ่งคูณ φ'],
      ['พื้นให้ D = '+D+' kPa คานรับแถบกว้าง '+s+' m และมีน้ำหนักส่วนเกินจากพื้น 2 kN/m หา wD','kN/m',wd,'wD = '+D+' × '+s+' + 2','พื้นที่ต่อความยาวคานหนึ่งเมตรเท่ากับความกว้างแถบรับแรง'],
      ['wD = '+wd+' และ wL = '+wl+' kN/m หาค่ามากกว่าจาก 1.4D กับ 1.2D + 1.6L','kN/m',wu,'max(1.4 × '+wd+', 1.2 × '+wd+' + 1.6 × '+wl+')','อย่าสรุปว่าชุดที่มีแรงจรจะมากกว่าเสมอ'],
      ['คานรองรับอย่างง่าย ยาว '+l+' m รับแรงสม่ำเสมอ '+w+' kN/m หาแรงปฏิกิริยาที่ปลายเดียว','kN',w*l/2,'R = '+w+' × '+l+'/2','แรงรวมกระทำตรงกลางช่วง'],
      ['คานรองรับอย่างง่าย ยาว '+l+' m รับแรงประลัยสม่ำเสมอ '+fmt(wu,3)+' kN/m หาโมเมนต์สูงสุด','kN·m',mu,'Mᵤ = '+fmt(wu,3)+' × '+l+'² / 8','ตัดหน้าตัดที่แรงเฉือนเป็นศูนย์'],
      ['แต่ละชั้นมีคานสองช่วงมาบรรจบที่เสากลาง แต่ละช่วงถ่ายแรงลงเสานี้ '+w*l/2+' kN น้ำหนักเสา 4 kN ต่อชั้น หาแรงรวมที่โคนเสาสองชั้น','kN',p,'P = 2 × (2 × '+w*l/2+' + 4)','นับจำนวนปลายคานต่อชั้นก่อนรวมชั้น'],
      ['แรงที่โคนเสา D = '+(2*wd*l+8)+' kN และ L = '+(2*wl*l)+' kN หา Pᵤ สูงสุดจากสองชุดน้ำหนักในกรณีศึกษา','kN',pu,'max(1.4 × '+(2*wd*l+8)+', 1.2 × '+(2*wd*l+8)+' + 1.6 × '+(2*wl*l)+')','คูณตัวประกอบแยกตามประเภทแรง'],
      ['เสาส่งแรงใช้งาน '+p+' kN ลงกลางฐานจัตุรัสด้าน '+B+' m หนา 0.40 m คอนกรีต 24 kN/m³ ไม่มีดินทับ หาแรงกดดินรวมเฉลี่ย','kPa',gross,'q = '+p+' / '+B+'² + 0.40 × 24','รวมฐานเพียงครั้งเดียว'],
      ['กำหนด +Y ขึ้น STAAD.Pro ให้แรงปฏิกิริยา FY = +'+p+' kN หาแรงจากเสาที่กระทำต่อฐานตามแกนเดียวกัน พร้อมเครื่องหมาย','kN',-p,'Fฐาน = −Rᵧ = −('+p+')','แยกวัตถุอิสระของฐานและเสา แรงคู่ปฏิกิริยามีทิศตรงข้าม']
    ]
  }
  register('practice','แบบฝึกหัดและกรณีศึกษา','Practice & case study',`
    <section>
      <h2>ตามแรงจากพื้นสองชั้นลงสู่ดิน</h2>
      <p>ฝึกแยกแรงใช้งานกับแรงประลัย อ่านแรงปฏิกิริยา และตรวจสมดุลด้วยมือ ก่อนเลื่อนค่า ลองทายว่าจะเกิดอะไรขึ้นกับโมเมนต์และแรงที่ฐานเมื่อเพิ่มช่วงคานเป็นสองเท่า</p>
      <p class="note">ตัวอย่างย่อยของแนวคานภายในอาคารที่มีระบบค้ำยันแยกต่างหาก พื้นทางเดียวสองระดับเหมือนกัน รับน้ำหนักสม่ำเสมอ คานสองช่วงแยกกัน รองรับอย่างง่าย ไม่มีโมเมนต์ถ่ายสู่เสา พิจารณาเฉพาะ D และ L ไม่รวมหลังคา แรงด้านข้าง ความต่อเนื่อง หรือผลอันดับสอง</p>
      <div class="grid">
      <div data-slides></div>
      <div><svg data-frame viewBox="0 0 410 290" role="img" aria-label="สองระดับพื้นส่งแรงผ่านคานลงเสาสามต้นและฐานกลาง" style="width:100%;max-width:580px"></svg></div>
      </div>
      <button type="button" data-reset>คืนค่าโจทย์ตัวอย่าง</button>
      <div data-work></div>
      <details><summary>อ่านผล STAAD.Pro และตรวจย้อนกลับ</summary>
      <p>สมมติโมเดลสิ้นสุดที่โคนเสา ใช้ kN, m และ +Y ขึ้น เปิด Support Reactions สำหรับ D + L เท่านั้น ตรวจค่า FY ของเสากลางกับ P ที่คำนวณด้านบน แรงที่กระทำลงฐานมีเครื่องหมายกลับกัน ตรวจผลรวมทุกฐานก่อนดูทีละต้น</p>
      <p>Member End Forces ปกติอ้างอิงแกนท้องถิ่น ตรวจลำดับ START/END และการหมุนแกนก่อนแปลงเป็นแกนรวม โมเมนต์ที่ปลายคานของโจทย์นี้เป็นศูนย์ แต่ที่กลางช่วงต้องอ่านจากแผนภาพโมเมนต์ของชุดแรงที่กำลังตรวจ ห้ามนำค่าสูงสุดคนละชุดมารวมเป็นสถานะเดียว</p>
      <p>หากแรงเกิน ให้ตรวจการซ้ำระหว่าง SELFWEIGHT กับน้ำหนักคานที่ใส่เอง ถ้าแรงปลายสองด้านต่างกัน ให้ตรวจความต่อเนื่องและตำแหน่งแรง แบบจำลองนี้ไม่ได้อ่านผลจากไฟล์ STAAD โดยตรง</p>
      </details>
      <details><summary>อภิปรายในชั้นเรียนและขอบเขตการใช้</summary>
      <p>เมื่อแรงต่อเมตรคงที่ ช่วงคานเพิ่มสองเท่าทำให้ M เพิ่มสี่เท่า แรงจากคานเพิ่มสองเท่า ส่วนน้ำหนักเสาเท่าเดิม การขยายฐานลดเฉพาะส่วน P/B² ไม่ลดส่วนจากน้ำหนักฐานต่อพื้นที่เมื่อความหนาคงเดิม</p>
      <p>การคำนวณจบที่แรงเรียกร้องและความดันเฉลี่ย ก่อนออกแบบจริงต้องตรวจระบบรับแรง น้ำหนักบรรทุกตามพื้นที่ การทรุดตัว แรงเยื้องศูนย์ กำลังดัด เฉือนทะลุ แรงเฉือนทางเดียว รายละเอียดเหล็ก และการใช้งานตามเงื่อนไขจริง</p></details>
    </section>
    <section>
      <h2>คลังโจทย์ฝึกคำนวณ</h2>
      <p>แต่ละข้อเป็นอิสระจากกัน ใส่ตัวเลขตามหน่วยที่กำหนด ใช้ทศนิยมอย่างน้อย 3 ตำแหน่งเมื่อต้องปัดเศษ ยอมรับความคลาดเคลื่อน 1% ของคำตอบจริง</p>
      <div class="row"><label>หัวข้อ <select data-topic><option value="0">รวมทุกหัวข้อ • 12 ข้อ</option><option value="1">หน้าตัดและวัสดุ</option><option value="2">พื้นและคาน</option><option value="3">เสา ฐานราก และ STAAD</option></select></label>
      <button type="button" data-new>สุ่มโจทย์ใหม่</button></div>
      <form data-exam><div data-questions></div>
      <div class="row"><button type="submit">ตรวจและดูวิธีทำ</button><button type="button" data-retry>ลองชุดเดิมอีกครั้ง</button></div>
      <p data-score aria-live="polite"></p></form>
    </section>
    <section><h2>ตรวจที่มา</h2><p>ACI 318-19 Table 5.3.1 ชุด 5.3.1a และ 5.3.1b เมื่อไม่มีแรงหลังคา หิมะ หรือฝน · §22.2 สมมติฐานหน้าตัด · ความหนาฐานและน้ำหนักในโจทย์เป็นค่าที่กำหนดเพื่อเรียนรู้</p>
    <p><a href="https://www.concrete.org/portals/0/files/pdf/webinars/ws_S22_Liu.pdf">ACI · Load combinations</a> · <a href="https://people.duke.edu/~hpgavin/egr201/CourseNotes/BeamAnalysisTables-AISC.pdf">Duke · Beam diagrams</a> · <a href="https://bentleysystems.service-now.com/community?id=kb_article_view&amp;sysparm_article=KB0115231">Bentley · Local / global forces</a></p></section>
  `, root => {
    const q=key=>root.querySelector('[data-'+key+']')
    const params=[['ช่วงคาน ℓ','m',3,8,.5,6],['ความกว้างรับแรง s','m',2,4,.5,3],['แรงคงที่พื้น D','kPa',3,7,.5,4],['แรงจรพื้น L','kPa',0,5,.25,2],['ด้านฐานกลาง B','m',1,3,.1,1.5]]
    q('slides').innerHTML=params.map(([name,unit,min,max,step,val])=>`<label style="display:block">${name} <output></output> ${unit}<input style="width:100%" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`).join('')
    const inputs=Array.from(q('slides').querySelectorAll('input'))
    function run(){
      const [l,s,D,L,B]=inputs.map(i=>+(i.previousElementSibling.value=i.value))
      const {wd,wl,w,wu,pd,pl,pu,p,edge,mu,gross}=frame(l,s,D,L,B)
      const xl=205-20*l, xr=205+20*l
      q('frame').innerHTML=`<g fill="currentColor" font-size="14" text-anchor="middle">
        <text x="205" y="18">D + L · ${fmt(w,3)} kN/m</text>
        ${[65,145].map(y=>`<path d="M${xl} ${y}H${xr}" stroke="currentColor" stroke-width="5"/>
          ${Array.from({length:9},(_,i)=>`<path d="M${xl+i*5*l} ${y-12-w*.65}V${y-6}l-4 -6m4 6l4 -6" fill="none" stroke="#d68722" stroke-width="2"/>`).join('')}`).join('')}
        ${[xl,205,xr].map(x=>`<path d="M${x} 65V222" stroke="${x===205?'#14978e':'currentColor'}" stroke-width="6"/><circle cx="${x}" cy="65" r="4"/><circle cx="${x}" cy="145" r="4"/><text x="${x}" y="251">${fmt(x===205?p:edge,1)}</text>`).join('')}
        <rect x="${205-10*B}" y="222" width="${20*B}" height="9" fill="#14978e"/>
        <text x="${205-10*l}" y="188">${l} m</text><text x="${205+10*l}" y="188">${l} m</text>
        <text x="205" y="278">แรงที่โคนเสา (kN) · ภาพเชิงแนวคิด</text></g>`
      q('work').innerHTML=`<h3>1 · พื้น → คาน</h3>
        <p>D รวมพื้นและวัสดุปูแล้ว บวกเฉพาะส่วนคานที่ยังไม่นับ 2 kN/m ดังนั้น wᴅ = ${D} × ${s} + 2 = ${fmt(wd)} kN/m และ wʟ = ${L} × ${s} = ${fmt(wl,3)} kN/m</p>
        <p>wᵤ = max(${fmt(1.4*wd)}, ${fmt(1.2*wd+1.6*wl,3)}) = <b>${fmt(wu,3)} kN/m</b> จาก 1.4D และ 1.2D + 1.6L</p>
        <p>สมมาตรจึงได้ Rᵤ = wᵤℓ/2 = ${fmt(wu*l/2)} kN ต่อปลาย ตัดที่กลางช่วง Mᵤ = Rᵤℓ/2 − (wᵤℓ/2)(ℓ/4) = wᵤℓ²/8 = <b>${fmt(mu)} kN·m</b></p>
        <h3>2 · คาน → เสากลาง</h3>
        <p>เสากลางรับแรงสองปลายต่อระดับ บวกน้ำหนักเสาเอง 4 kN ต่อชั้น Pᴅ = 2(wᴅℓ + 4) = ${fmt(pd)} kN และ Pʟ = 2wʟℓ = ${fmt(pl)} kN</p>
        <p>P = Pᴅ + Pʟ = <b>${fmt(p)} kN</b> · Pᵤ = max(1.4Pᴅ, 1.2Pᴅ + 1.6Pʟ) = <b>${fmt(pu)} kN</b></p>
        <p class="note">ตรวจสมดุลใช้งานทั้งแนว · ผลรวมแรงปฏิกิริยา = 2 × ${fmt(edge)} + ${fmt(p)} = ${fmt(2*edge+p)} kN เทียบกับน้ำหนักคานพร้อมพื้น 4 ช่วงและเสา 6 ท่อน = 4 × ${fmt(w,3)} × ${l} + 6 × 4 = ${fmt(4*w*l+24)} kN</p>
        <h3>3 · เสากลาง → ฐาน → ดิน</h3>
        <p>แรงลงกลางฐานจัตุรัสหนา 0.40 m ไม่มีดินทับ ใช้แรงใช้งานรวมกับน้ำหนักฐานที่ 24 kN/m³ สมมติความดันใต้ฐานสม่ำเสมอ</p>
        <p>q รวม = ${fmt(p)} / ${B}² + 0.40 × 24 = <b>${fmt(gross)} kPa</b> หากนำไปเปรียบเทียบกับรายงานดิน ต้องใช้เกณฑ์แรงกดรวม (gross) ที่สอดคล้องกัน</p>`
    }
    q('slides').oninput=run
    q('reset').onclick=()=>{inputs.forEach((el,i)=>el.value=params[i][5]);run()}
    run()
    let data=[]
    function draw(fresh){
      if(fresh){
        const n=Number(q('topic').value)
        data=bank(a=>a[Math.floor(Math.random()*a.length)])
        if(n) data=data.slice(4*n-4,4*n)
      }
      q('score').textContent=''
      q('questions').innerHTML=data.map(([question,unit],i)=>`<section><label style="display:block"><b>${i+1}.</b> ${question}<br><input style="max-width:55%" type="number" step="any" autocomplete="off"> ${unit}</label><div></div></section>`).join('')
    }
    q('new').onclick=q('topic').onchange=()=>draw(true)
    q('retry').onclick=()=>draw(false)
    q('exam').oninput=()=>{q('score').textContent='คำตอบเปลี่ยนแล้ว กรุณาตรวจอีกครั้ง';q('questions').querySelectorAll('div').forEach(x=>x.textContent='')}
    q('exam').onsubmit=e=>{
      e.preventDefault()
      let score=0
      q('questions').querySelectorAll('input').forEach((input,i)=>{
        const [,unit,result,reason,hint]=data[i]
        const pass=Math.abs(input.valueAsNumber-result)<=Math.abs(result)*.01+1e-9
        if(pass) score++
        input.parentElement.nextElementSibling.innerHTML=`<p><b>${pass?'ถูกต้อง':input.value===''?'ยังไม่ได้ตอบ':'ลองตรวจใหม่'}</b> · ${hint}</p><details><summary>วิธีทำ</summary><p>${reason} = ${fmt(result,4)} ${unit}</p></details>`
      })
      q('score').textContent='ตอบถูก '+score+' / '+data.length+' ข้อ · '+fmt(score*100/data.length,1)+'%'
    }
    draw(true)
  })
})()