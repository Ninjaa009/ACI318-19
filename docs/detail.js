;(() => {
  'use strict'
  const f = (x,n=2)=>x.toFixed(n)
  function bond(db,fc,cb,t,ratio,pct) {
    const r=Math.min(2.5,cb/db),s=db<=19.1?.8:1
    const raw=420*t*s*db/(1.1*Math.sqrt(fc)*r)
    const a=ratio>=2&&pct<=50
    return {raw,r,s,a,ld:Math.max(300,raw),lap:Math.max(300,(a?1:1.3)*raw)}
  }
  function service(length,w,As,fc) {
    const L=length*1000,b=300,h=550,d=490,Ec=4700*Math.sqrt(fc),n=200000/Ec
    const Ig=b*h**3/12,cr=.62*Math.sqrt(fc)*Ig/(h/2)/1e6,M=w*length**2/8
    const k=n*As/b,x=Math.sqrt(k*k+2*k*d)-k
    const Icr=b*x**3/3+n*As*(d-x)**2
    const Ie=M<=2*cr/3?Ig:Icr/(1-(2*cr/(3*M))**2*(1-Icr/Ig))
    const delta=5*w*L**4/(384*Ec*Ie)
    return {Ig,cr,M,x,n,Ec,Icr,Ie,delta,stress:n*M*1e6*(d-x)/Icr}
  }
  function stm(p,l,z) {
    const angle=Math.atan(2*z/l),c=p/(2*Math.sin(angle)),t=c*Math.cos(angle)
    return {angle:angle*180/Math.PI,c,t}
  }
  const slider=(id,name,min,max,step,v)=>`<label style="display:block">${name} <b><output for="dt-${id}">${v}</output></b>
    <input id="dt-${id}" style="display:block;width:100%" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`
  const chart=(title,h,markup)=>`<svg style="display:block;width:100%;max-width:680px;margin:auto;height:auto" role="img" aria-label="${title}" viewBox="0 0 480 ${h}" fill="currentColor" font-size="16" text-anchor="middle">${markup}</svg>`
  const quiz=(id,title,unit)=>`<form id="dt-q${id}"><label>${title} (${unit}) <input type="number" step="any" required min="0" style="width:105px"></label> <button type="submit">ตรวจ</button> <output aria-live="polite"></output></form>`
  register('detail','รายละเอียดเหล็กและการใช้งาน','Detailing & STM',`
    <p>ฝึกอ่านเส้นทางแรงตั้งแต่การยึดเหนี่ยวจนถึงคานลึก ใช้หน่วย MPa และ mm เว้นแต่ระบุไว้ ตัวอย่างทั้งสามเป็นอิสระต่อกัน</p>
    <section><h2>01　ระยะฝังและระยะทาบรับแรงดึง</h2>
      <p>สมดุลแรงดึงเหล็กกับแรงยึดเหนี่ยวเฉลี่ยให้ πdᵦ²fᵧ/4 = πdᵦℓτ̄ จึงคาดได้ว่าเมื่อสภาพยึดเหนี่ยวเหมือนกัน เหล็กใหญ่ต้องฝังยาวขึ้น การแตกแยกตามแนวเหล็กทำให้ระยะหุ้มกับระยะห่างมีผลด้วย</p>
      <p class="note">ใช้เหล็กข้ออ้อยตรงขนาดเดียว ไม่เคลือบ ไม่มัดรวม Grade 420 คอนกรีตน้ำหนักปกติ λ = ψₑ = ψg = 1 ไม่คิดผลปลอก Kₜᵣ = 0 และไม่ลดระยะเพราะมีเหล็กเกิน ใช้กับกรณีที่อนุญาตให้ทาบได้อยู่แล้ว</p>
      <div class="grid">
        <label>ขนาดเหล็ก (dᵦ)<select id="dt-bar"><option value="12.7">No.13 • 12.7 mm</option><option value="15.9" selected>No.16 • 15.9 mm</option><option value="19.1">No.19 • 19.1 mm</option><option value="22.2">No.22 • 22.2 mm</option><option value="25.4">No.25 • 25.4 mm</option></select></label>
        ${slider('fc','f′c (MPa)',21,56,1,28)}
        ${slider('cb','cᵦ (mm)',30,80,1,36)}
        ${slider('ratio','Aₛ ที่ให้ / Aₛ ที่ต้องการ',1,3,.1,1.5)}
        ${slider('pct','เหล็กที่ทาบในช่วงเดียวกัน (%)',10,100,10,50)}
        <label><input type="checkbox" id="dt-top"> เหล็กแนวนอนที่มีคอนกรีตสดเทอยู่ใต้แนวเหล็กมากกว่า 300 mm</label>
      </div>
      <p>cᵦ ใช้ค่าน้อยระหว่างระยะศูนย์กลางเหล็กถึงผิวคอนกรีตใกล้สุด กับครึ่งระยะศูนย์ถึงศูนย์ของเหล็กที่พิจารณา ตรวจเรขาคณิตบริเวณทาบตาม R25.5.2.1 แยกต่างหาก</p>
      <div id="dt-bond"></div>
      <details><summary>ทำไมเหล็กเกินสองเท่าจึงอาจยังเป็น Class B?</summary>Class A ต้องมี Aₛ ที่ให้ตลอดรอยทาบอย่างน้อยสองเท่าของที่ต้องการ และทาบไม่เกิน 50% ภายในระยะทาบที่ต้องการ หากขาดข้อใดข้อหนึ่งใช้ Class B ลองปรับสัดส่วนจาก 1.9 เป็น 2.0 แล้วเลื่อนเปอร์เซ็นต์จาก 50 เป็น 60</details>
      <p>แบบฝึกหัดอิสระ · ให้ความยาวจากสมการก่อนใช้ขั้นต่ำเท่ากับ 250 mm</p>
      ${quiz(1,'ระยะทาบ Class B หลังตรวจขั้นต่ำ','mm')}
      <small>ACI 318M-19 §25.4.2.1, Eq. 25.4.2.4a, Tables 25.4.2.5 และ 25.5.2.1</small>
    </section>
    <section><h2>02　รอยร้าวและการโก่งตัวทันที</h2>
      <p>คานรองรับสองด้าน b × h = 300 × 550 mm, d = 490 mm เหล็กดึงชั้นเดียว Eₛ = 200 GPa คอนกรีตน้ำหนักปกติ คานไม่อัดแรง รับแรงกระจายสม่ำเสมอรวมทุกน้ำหนักที่ระดับใช้งาน</p>
      <div class="grid">${slider('len','ช่วง L (m)',4,7,.1,6)}${slider('load','w รวม (kN/m)',0,24,.5,15)}${slider('As','Aₛ (mm²)',1000,2400,50,1500)}${slider('fcs','f′c (MPa)',21,56,1,28)}</div>
      <div id="dt-service"></div>
      <details><summary>ที่มาของความแข็งหลังแตกร้าว</summary><p>ละคอนกรีตรับแรงดึง แปลงเหล็กเป็นพื้นที่คอนกรีต nAₛ สมดุลโมเมนต์อันดับหนึ่งรอบแกนสะเทินให้ bx²/2 = nAₛ(d − x) เลือกรากบวกแล้วรวมโมเมนต์ความเฉื่อยของสองส่วน</p>
      <p>ใช้ Iₑ ที่กลางช่วงแทนทั้งคานสำหรับการประมาณนี้ การอินทิเกรต EᶜIₑv″ = −wx(L − x)/2 โดย v(0) = v(L) = 0 ให้ v(x) = wx(L³ − 2Lx² + x³)/(24EᶜIₑ) เมื่อให้ทิศลงเป็นบวก</p></details>
      <p class="note">เกณฑ์ ⅔Mcr คือจุดเปลี่ยนสมการ Iₑ ไม่ใช่การทำนายเวลาที่ร้าวจริง พื้นที่สีส้มแสดงเฉพาะช่วงที่ M(x) ≥ Mcr ตามหน้าตัดเต็ม ไม่คำนวณความกว้างรอยร้าว ไม่รวมการคืบ หดตัว หรือประวัติน้ำหนัก จึงไม่เปรียบเทียบการโก่งรวมกับเกณฑ์เฉพาะน้ำหนักจร</p>
      ${quiz(2,'ถ้าช่วงเพิ่มสองเท่า แต่ w และ EI คงเดิม การโก่งจะเพิ่มกี่เท่า','เท่า')}
      <small>ACI 318M-19 §19.2.2–3, §24.2.3 และ Table 24.2.3.5 · การควบคุมรอยร้าวด้านระยะเรียงเหล็กดู §24.3</small>
    </section>
    <section><h2>03　เส้นทางแรงในคานลึก · Strut-and-tie</h2>
      <p>บริเวณใกล้แรงกระทำและฐานรองรับ การกระจายความเครียดอาจไม่เป็นเส้นตรง ลองแทนเขตถูกรบกวนด้วยโครงข้อหมุนสามเหลี่ยม รับแรงจุดที่กึ่งกลาง แรงอัดวิ่งเฉียงลงสู่ฐานทั้งสอง ส่วนเหล็กดึงล่างรั้งไม่ให้ฐานแยกออก</p>
      <div class="grid">${slider('p','แรงปรับค่า Pᵤ (kN)',100,1500,50,600)}${slider('l','ระยะระหว่างจุดรองรับ L (m)',2,4,.1,3)}${slider('z','ระยะดิ่งระหว่างแกนจุดต่อ z (m)',.5,1.8,.05,1)}</div>
      <div id="dt-stm"></div>
      <p class="note">ตรวจเฉพาะสมดุลและมุมระหว่างแกน strut กับ tie ที่ฐาน ความหนาของเส้นใช้แสดงแรงเท่านั้น ต้องตรวจหน้ากว้างจริง กำลัง strut, tie, nodal zone เหล็กกระจายและการฝังยึดที่จุดต่อเพิ่มเติม</p>
      ${quiz(3,'Pᵤ = 600 kN, L = 3 m, z = 1.5 m แรงดึง T เท่าใด','kN')}
      <small>ACI 318-19 §23.2.2, §23.2.7, §23.3–23.9 · <a href="https://www.concrete.org/" target="_blank" rel="noopener">ตรวจเทียบมาตรฐาน ACI</a></small>
    </section>`,root=>{
      const el=id=>root.querySelector('#dt-'+id)
      const val=id=>+el(id).value
      function render(){
        root.querySelectorAll('output[for^="dt-"]').forEach(o=>o.textContent=root.querySelector('#'+o.getAttribute('for')).value)
        const db=val('bar'),fc=val('fc'),cb=val('cb'),t=el('top').checked?1.3:1
        const b=bond(db,fc,cb,t,val('ratio'),val('pct'))
        const len=170*b.lap/Math.max(1000,b.lap)
        el('bond').innerHTML=chart('ระยะทาบที่เหล็กสองเส้นซ้อนกัน',108,`
          <rect x="${240-len}" y="35" width="${2*len}" height="48" fill="#0d9488" opacity=".15"/>
          <path d="M20 51 H${240+len}" stroke="#0d9488" stroke-width="9"/>
          <path d="M460 67 H${240-len}" stroke="#e48b26" stroke-width="9"/>
          <path d="M${240-len} 88 V30 H${240+len} V88" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>
          <text x="240" y="22">Class ${b.a?'A':'B'} · ℓst = ${Math.ceil(b.lap)} mm</text>`)
        +`<p>R = min(2.5, ${cb}/${db}) = ${f(b.r,3)} · ψₛ = ${b.s} · ψₜ = ${t}</p>
        <p>ℓ* = 420 × ${t} × ${b.s} × ${db} / (1.1 √${fc} × R) = ${f(b.raw)} mm</p>
        <p><b>ฝังตรง</b> ℓd = max(300, ℓ*) → ${Math.ceil(b.ld)} mm<br><b>ทาบดึง</b> ℓst = max(300, ${b.a?'1.0':'1.3'} × ℓ*) → ${Math.ceil(b.lap)} mm (ปัดขึ้น)</p>`
        const L=val('len'),w=val('load'),r=service(L,w,val('As'),val('fcs'))
        const dx=r.M>r.cr?200*Math.sqrt(1-r.cr/r.M):0
        const line=Array.from({length:81},(_,i)=>{const u=i/80;return (40+400*u)+','+(58+Math.min(90,r.delta*4)*16/5*u*(1-2*u*u+u**3))}).join(' ')
        el('service').innerHTML=chart('แนวโก่งขยายสเกลและช่วงที่โมเมนต์เกินโมเมนต์แตกร้าว',185,`
          <text x="240" y="22">w = ${w} kN/m</text>
          <path d="M40 58H440" stroke="currentColor" stroke-width="5" opacity=".35"/>
          <path d="M${240-dx} 58h${2*dx}" stroke="#e48b26" stroke-width="8"/>
          <path d="M40 58l-10 16h20Z M440 58l-10 16h20Z"/>
          <polyline points="${line}" fill="none" stroke="#0d9488" stroke-width="3"/>
          <text x="240" y="174">Δ = ${f(r.delta)} mm · L = ${L} m</text>`)+`
        <p>Eᶜ = 4700√${val('fcs')} = ${f(r.Ec,0)} MPa · n = Eₛ/Eᶜ = ${f(r.n)} · x = ${f(r.x)} mm</p>
        <p>Iᵍ = bh³/12 = ${f(r.Ig/1e6)} × 10⁶ mm⁴<br>Icr = bx³/3 + nAₛ(d − x)² = ${f(r.Icr/1e6)} × 10⁶ mm⁴</p>
        <p>Mcr = 0.62√f′c Iᵍ/(h/2) = ${f(r.cr)} kN·m<br>Mₐ = wL²/8 = ${f(r.M)} kN·m ${r.M<=2*r.cr/3?'≤':'>'} ⅔Mcr</p>
        <p>Iₑ = ${r.M<=2*r.cr/3?'Iᵍ':'Icr / [1 − (⅔Mcr/Mₐ)²(1 − Icr/Iᵍ)]'} = ${f(r.Ie/1e6)} × 10⁶ mm⁴</p>
        <p>Δ = 5wL⁴/(384EᶜIₑ) = <b>${f(r.delta)} mm</b> เมื่อใช้ L = ${Math.round(1000*L)} mm และ w = ${w} N/mm</p>`
        const p=val('p'),l=val('l'),z=val('z'),a=stm(p,l,z),scale=Math.min(186/l,78/z)*2,xx=l*scale/2,yy=58+z*scale
        el('stm').innerHTML=chart('โครงสามเหลี่ยม แรงอัดเฉียงและแรงดึงแนวนอน',yy+70,`
          <text x="240" y="19">Pᵤ ${p} kN</text>
          <path d="M240 24v31m-7 -9l7 9 7 -9" fill="none" stroke="currentColor" stroke-width="2"/>
          <path d="M${240-xx} ${yy} L240 58 L${240+xx} ${yy}" fill="none" stroke="#e48b26" stroke-width="${4+a.c/125}" stroke-linejoin="round"/>
          <path d="M${240-xx} ${yy}h${2*xx}" stroke="#0d9488" stroke-width="${4+a.t/125}"/>
          ${[-1,1].map(i=>`<circle cx="${240+i*xx}" cy="${yy}" r="6"/><text x="${240+i*xx}" y="${yy+49}">↑ ${p/2}</text>`).join('')}
          <text x="240" y="${yy+24}">T = ${f(a.t,1)} kN</text>`)+`
        <p>θ = atan(2z/L) = <b>${f(a.angle)}°</b> · ${a.angle<25?'ต่ำกว่า 25° ต้องเปลี่ยนแบบจำลอง':'ถึงมุมขั้นต่ำ 25° ตาม §23.2.7'}</p>
        <p>ที่จุดรองรับ ΣFᵧ = 0 → แรงอัดแต่ละแนว C = (Pᵤ/2)/sin θ = ${f(a.c)} kN<br>ΣFₓ = 0 → แรงดึง T = C cos θ = ${f(a.t)} kN</p>
        <p>ตรวจด้วยโมเมนต์ · Tz = ${f(a.t*z)} kN·m และ PᵤL/4 = ${f(p*l/4)} kN·m</p>`
      }
      root.querySelectorAll('[id^="dt-"][type="range"],#dt-top,#dt-bar').forEach(input=>input.addEventListener('input',render))
      ;[[325,'max(300, 1.3 × 250) = 325 mm'],[16,'Δ แปรตาม L⁴ จึงได้ 2⁴ = 16 เท่า'],[300,'T = PᵤL/(4z) = 300 kN']].forEach(([ans,why],i)=>{
        const form=el('q'+(i+1))
        form.onsubmit=e=>{e.preventDefault();form.querySelector('output').textContent=(Math.abs(form.querySelector('input').valueAsNumber-ans)<.001?'ถูกต้อง · ':'ทบทวน · ')+why}
      })
      render()
    })
})()