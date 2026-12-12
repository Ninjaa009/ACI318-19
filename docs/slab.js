;(() => {
  // Independent equilibrium models, SI. Geometry inputs are bounded in the UI.
  const f = (value, digits = 2) => value.toFixed(digits)
  function panel(s, L, q, two) {
    const short = two ? q*s*s/4 : 0
    const long = two ? q*(L*s/2-s*s/4) : q*L*s/2
    return {short,long,total:q*s*L,mid:q*s*s/8}
  }
  function punching(x,y,d,fc,R,w) {
    const b0=2*(x+y+2*d), area=(x+d)*(y+d)/1e6
    const beta=Math.max(x/y,y/x), size=Math.min(1, Math.sqrt(2/(1+.004*d)))
    const terms=[.33,.17+.33/beta,.17+.083*40*d/b0].map(k=>k*size*Math.sqrt(fc))
    const v=Math.min(...terms), cap=.75*v*b0*d/1000, demand=R-w*area
    return {b0,area,beta,size,terms,v,cap,demand}
  }
  function contact(B,L,P,e) {
    const full=e<=B/6, a=full?B:3*(B/2-e)
    const low=full?P/(B*L)*(1-6*e/B):0, high=full?P/(B*L)*(1+6*e/B):2*P/(L*a)
    const force=(low+high)*a*L/2
    const centroid=B/2-a*(high+2*low)/(3*(high+low))
    return {full,a,low,high,force,centroid}
  }
  const range=(key,label,min,max,step,value)=>`<label style="display:block;margin:.5em 0">${label} <output style="font-weight:bold">${value}</output><input style="width:100%;display:block" data-k="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
  const picture=(label,g)=>`<svg style="display:block;width:100%;max-width:580px;margin:auto" role="img" aria-label="${label}" viewBox="0 0 460 285" fill="currentColor" font-size="15">${g}</svg>`
  const txt=(x,y,t)=>`<text text-anchor="middle" x="${x}" y="${y}">${t}</text>`
  const line=(x,y,X,Y)=>`<path d="M ${x} ${y} L ${X} ${Y}" stroke="currentColor" fill="none"/>`
  const poly=(p,c,o=.35)=>`<polygon points="${p}" fill="${c}" stroke="${c}" fill-opacity="${o}" stroke-width="2"/>`
  const teal='#0faca1', amber='#e59335',blue='#478cd7'
  function slabView({s,L,q,two}) {
    const {short,long,total,mid}=panel(s,L,q,two)
    const k=Math.min(360/L,184/s),W=L*k,H=s*k,h=H/2,j=two?h:0
    return picture('พื้นที่ถ่ายน้ำหนักเข้าคานแต่ละขอบ',`
      ${txt(230,22,'L = '+L+' m')}
      <g transform="translate(${230-W/2} ${135-h})">
      ${poly(`0,0 ${W},0 ${W-j},${h} ${j},${h}`,teal)}
      ${poly(`0,${H} ${W},${H} ${W-j},${h} ${j},${h}`,teal)}
      ${two?poly(`0,0 ${j},${h} 0,${H}`,amber)+poly(`${W},0 ${W-j},${h} ${W},${H}`,amber):''}
      ${txt(W/2,h*.57,f(long)+' kN')}
      </g>${txt(230,254,'s = '+s+' m   ·   L/s = '+f(L/s))}
      ${txt(230,277,'q = '+q+' kN/m²')}`) +
      `<p>คานยาวแต่ละด้าน (เขียว) รับ <b>${f(long)} kN</b> คานสั้นแต่ละด้าน${two?' (ส้ม)':''} รับ <b>${f(short)} kN</b></p>
      <p>${two?'ลากแนว 45° จากมุม พื้นที่สามเหลี่ยมต่อขอบสั้น = s²/4 และพื้นที่ต่อขอบยาว = Ls/2 − s²/4 แรงกระจายบนคานยาวเพิ่มเชิงเส้นจนถึง q·s/2 = '+f(q*s/2)+' kN/m แล้วคงที่ช่วงกลางยาว '+f(L-s)+' m ก่อนลดลง':'แถบกว้าง 1 m พาดช่วง s รับ q × 1 m คานยาวแต่ละข้างรับ q·s/2 = '+f(q*s/2)+' kN/m หากรองรับแบบหมุนได้อิสระทั้งสองปลาย โมเมนต์กลางแถบ = q·s²/8 = '+f(mid)+' kN·m ต่อแถบ 1 m'}</p>
      <div class="note">ตรวจสมดุล 2 × (แรงต่อขอบยาว + แรงต่อขอบสั้น) = ${f(2*(short+long))} kN เทียบกับ qLs = ${f(total)} kN</div>`
  }
  function shearView({x,y,d,fc,R,w,angle}) {
    const {b0,area,beta,size,terms,v,cap,demand}=punching(x,y,d,fc,R,w)
    const t=angle*Math.PI/180,C=Math.cos(t),S=Math.sin(t),m=Math.max(x,y)+d+300
    const project=(a,b,z)=>[230+286*(a*C-b*S)/m,132+130*(a*S+b*C)/m-245*z/m].join(',')
    const ring=(a,b,z)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([i,j])=>project(i/2,j/2,z))
    const faces=(a,b,z,Z,c)=>{
      const top=ring(a,b,Z),base=ring(a,b,z)
      return top.map((u,i)=>{const j=(i+1)%4;return poly([u,top[j],base[j],base[i]].join(' '),c,.12)}).join('')+poly(top.join(' '),c,.14)
    }
    return picture('รูปฉายสามมิติแสดงหน้าตัดเฉือนวิกฤตรอบเสาภายใน',
      poly(ring(m,m,0).join(' '),blue,.07)+faces(x+d,y+d,-d,0,teal)+faces(x,y,0,.28*m,amber)+
      txt(230,275,'d/2 = '+f(d/2,0)+' mm    ·    b₀ = '+b0+' mm'))+
      `<p>เสาสีส้ม · ผิวเฉือนสีเขียวลึก d · พื้นสีน้ำเงินเป็นภาพตัดเฉพาะใกล้เสา</p>
      <ol><li>ขยายด้านละ d/2 ได้กรอบ ${x+d} × ${y+d} mm จึงได้ b₀ = 2(cₓ + cᵧ + 2d) = ${b0} mm</li>
      <li>หักน้ำหนักภายในกรอบออกจากแรงปฏิกิริยา Vᵤ = Rᵤ − wᵤAᵢ = ${R} − ${w} × ${f(area,4)} = <b>${f(demand)} kN</b></li>
      <li>β = ด้านยาว/ด้านสั้น = ${f(beta)} และ λₛ = min(1, √[2/(1 + 0.004d)]) = ${f(size,4)}</li>
      <li>คูณ λₛ√f′c กับแต่ละพจน์ แล้วเลือกค่าต่ำสุด</li></ol>
      <table><thead><tr><th>พจน์</th><th>ผล (MPa)</th></tr></thead><tbody>
      ${['0.33','0.17 + 0.33/β','0.17 + 0.083 × 40d/b₀'].map((k,i)=>`<tr><td>${k}</td><td>${f(terms[i],4)} ${terms[i]===v?'← ควบคุม':''}</td></tr>`).join('')}
      </tbody></table>
      <p>φV꜀ = 0.75 × ${f(v,4)} × ${b0} × ${d} / 1000 = <b>${f(cap)} kN</b></p>
      <div class="note">Vᵤ / φV꜀ = ${f(demand/cap,3)} · ${demand>cap?'เกินกำลังเฉือนทะลุของแบบจำลอง':'อยู่ในขอบเขตกำลังเฉือนทะลุของแบบจำลอง'} ตรวจซ้ำด้วยหน่วยแรง vᵤ = ${f(demand*1000/(b0*d),4)} MPa เทียบกับ φv꜀ = ${f(.75*v,4)} MPa</div>`
  }
  function soilView({B,L,P,r}) {
    const e=r*B/100,{full,a,low,high,force,centroid}=contact(B,L,P,e)
    const start=410-360*a/B,px=230+360*e/B
    return picture('ฐานแผ่แข็งและแผนภาพแรงดันดินเชิงเส้น',
      txt(230,18,'P = '+P+' kN   ·   e = '+f(e,3)+' m')+
      `<rect x="50" y="79" width="360" height="26" fill="${blue}" fill-opacity=".35" stroke="${blue}"/>
      <path d="M${px} 30v46l-7 -10m7 10l7 -10" stroke="${amber}" fill="none" stroke-width="3"/>
      <path d="M230 35V240" stroke="currentColor" stroke-dasharray="4 5"/>`+
      poly(`${start},105 410,105 410,222 ${start},${105+117*low/high}`,teal)+
      line(start,244,410,244)+txt(78,137,f(low,1)+' kPa')+txt(360,213,f(high,1)+' kPa')+
      txt(230,271,'a = '+f(a,3)+' m   ·   B = '+B+' m'))+
      `<p>โมเมนต์ใช้งาน M = Pe = ${f(P*e)} kN·m ค่าความเยื้องศูนย์ e = ${f(e,3)} m ${full?'≤':'>'} B/6 = ${f(B/6,3)} m</p>
      <p>${full?'สัมผัสเต็มฐาน ภายใต้สมมติฐานแรงดันเชิงเส้น q = P/A ± M/S โดย S = LB²/6 จึงได้ q = P/(BL) × (1 ± 6e/B)':'สัมผัสบางส่วน ดินไม่รับแรงดึง จุดศูนย์ถ่วงของสามเหลี่ยมอยู่ห่างขอบขวา a/3 = B/2 − e จึงได้ a = 3(B/2 − e) และ q สูงสุด = 2P/(La)'}</p>
      <p>q ต่ำสุด = ${f(low)} kPa · <b>q สูงสุด = ${f(high)} kPa</b> · สัมผัส ${f(a/B*100,1)}%</p>
      <div class="note">อินทิเกรตแผนภาพเพื่อตรวจกลับ แรงรวม = (q ต่ำสุด + q สูงสุด)La/2 = ${f(force)} kN ผลคูณแรงรวมกับระยะจากกึ่งกลางถึงจุดศูนย์ถ่วง = ${f(force*centroid)} kN·m</div>`
  }
  const lab=(id,title,intro,inputs,reference)=>`<section data-id="${id}"><h2>${title}</h2><p>${intro}</p>
    <div class="grid"><div>${inputs}<button type="button" data-reset>คืนค่าเริ่มต้น</button></div><div data-view></div></div><p><small>${reference}</small></p></section>`
  register('slab','พื้นและฐานราก','Slabs & footings',`
    <p>ฝึกเลือกขอบเขตสมดุลให้ถูกต้อง ตั้งแต่พื้นที่รับน้ำหนักไปจนถึงแรงดันดิน ทั้งสามกรณีเป็นตัวอย่างแยกกัน ใช้ค่าก่อนปัดเศษในการคำนวณ</p>
    ${lab('panel','01 · พื้นถ่ายแรงลงคานอย่างไร',
    'เลือกขอบรองรับก่อนพิจารณาอัตราส่วนด้าน ลองเปรียบเทียบพื้นขนาดเดียวกันเมื่อเปลี่ยนจากสองขอบเป็นสี่ขอบ สมมติน้ำหนักสม่ำเสมอ วิธี 45° ประมาณพื้นที่รับแรง ไม่ให้โมเมนต์ออกแบบสองทางหรือแรงปฏิกิริยาจากความแข็งจริง',
    '<label>รองรับ <select data-k="two"><option value="1">สี่ขอบ · สองทางแบบ 45°</option><option value="0">สองขอบยาว · ทางเดียว</option></select></label>'+
    range('s','ช่วงสั้น s (m)',4,6,.25,4)+range('L','ช่วงยาว L (m)',6,8,.25,6)+range('q','แรงกระจาย q (kN/m²)',2,20,.5,8),
    'อ่านเพิ่ม ACI 318-19 บท 7–8 และ <a href="https://faculty.arch.tamu.edu/anichols/courses/elements-architectural-structures/notes-614/Files/NS12-1loads_cUiqLus.pdf">Texas A&amp;M · ARCH 614, Note Set 12.1</a>')}
    ${lab('punch','02 · เฉือนทะลุที่เสาภายใน',
    'พื้นไร้คานหนาคงที่ คอนกรีตน้ำหนักปกติ λ = 1 ไม่อัดแรง ไม่มีเหล็กเฉือน ช่องเปิด แป้นหัวเสา หรือโมเมนต์ถ่ายผ่านรอยต่อ ใช้แรงปรับตัวคูณแล้วทั้ง Rᵤ และ wᵤ จากกรณีเดียวกัน สมมติหน่วยแรงเฉือนคงที่ทั่วรอบรูป',
    range('angle','หมุนภาพ (°)',0,360,5,35)+range('x','ด้านเสา cₓ (mm)',200,1000,50,400)+range('y','ด้านเสา cᵧ (mm)',200,1000,50,400)+range('d','d เฉลี่ยสองทิศ (mm)',120,440,10,200)+range('fc','f′c (MPa)',21,56,1,28)+range('R','Rᵤ (kN)',200,2400,10,600)+range('w','wᵤ (kN/m²)',4,30,1,12),
    'ACI 318-19 ฉบับ SI · Table 21.2.1, §§22.5.5.1.3, 22.6.2, 22.6.4, Table 22.6.5.2 และ §22.6.5.3 · ตรวจแรงเฉือนทางเดียว ดัด และการใช้งานแยกต่างหาก')}
    ${lab('soil','03 · ฐานแผ่รับแรงเยื้องศูนย์',
    'ใช้แรงรวมระดับใช้งานที่ใต้ฐาน รวมผลน้ำหนักฐานและดินถมตามโจทย์ สมมติฐานแข็งบนสปริงดินเชิงเส้นสม่ำเสมอ รับอัดอย่างเดียว เยื้องตามแนว B ไปทางขวา ภาพแสดงขนาดแรงดันลงจากเส้นฐาน แรงที่ดินกระทำต่อฐานชี้ขึ้น',
    range('B','ความกว้าง B (m)',1.5,5,.1,3)+range('L','ด้านตั้งฉาก L (m)',1.5,5,.1,3)+range('P','P (kN)',100,3000,50,900)+range('r','e/B (%)',0,45,1,10),
    'กลศาสตร์สมดุลของฐานแข็ง · ดูบริบท ACI 318-19 บท 13 · ไม่ใช้แทนการวิเคราะห์กำลังแบกทานหรือการทรุดตัว ต้องแยก gross/net และระดับน้ำหนักให้ตรงกับรายงานดิน')}
    <section><h2>ตรวจความเข้าใจ</h2><p>พื้น 4 × 6 m รับ 8 kN/m² ใช้วิธี 45° คานยาวหนึ่งตัวรับแรงรวมกี่ kN?</p>
    <label>แรงรวม (kN) <input type="number" step="any" data-quiz></label>
    <button type="button" data-grade>ตรวจคำตอบ</button><p role="status" data-feedback></p>
    <details><summary>เฉลยและจุดตรวจตัวอย่าง</summary>
    <p>คานสั้นรับด้านละ 8 × 4²/4 = 32 kN จึงเหลือ (192 − 64)/2 = 64 kN ต่อคานยาว</p>
    <p>เสา 400 × 400 mm, d = 200 mm และค่าเริ่มต้น กรอบกว้าง 600 mm ทั้งสองด้าน b₀ = 2400 mm และ Vᵤ = 600 − 12 × 0.6² = 595.68 kN</p>
    <p>ฐาน 3 × 3 m รับ 900 kN ลองตั้ง e/B = 25% จะได้ a = 2.25 m และ q สูงสุด = 266.67 kPa จุดแรงลัพธ์ห่างขอบอัด 0.75 m พอดี</p></details></section>`, root=>{
    for(const [id,view] of Object.entries({panel:slabView,punch:shearView,soil:soilView})){
      const box=root.querySelector('[data-id="'+id+'"]'),inputs=[...box.querySelectorAll('[data-k]')]
      function update(){
        const p={}
        for(const el of inputs){
          p[el.dataset.k]=+el.value
          if(el.type==='range')el.parentElement.querySelector('output').value=el.value
        }
        box.querySelector('[data-view]').innerHTML=view(p)
      }
      inputs.forEach(el=>{el.oninput=update})
      box.querySelector('[data-reset]').onclick=()=>{for(const el of inputs){if(el.type==='range')el.value=el.defaultValue;else el.selectedIndex=0}update()}
      update()
    }
    root.querySelector('[data-grade]').onclick=()=>{
      const v=root.querySelector('[data-quiz]').valueAsNumber
      root.querySelector('[data-feedback]').textContent=!Number.isFinite(v)?'กรอกตัวเลขก่อนตรวจ':Math.abs(v-64)<.01?'ถูกต้อง ลองเปลี่ยนเป็นรองรับแค่สองขอบแล้วเปรียบเทียบ':'ลองหักพื้นที่สามเหลี่ยมทั้งสองด้านออกจากพื้นที่พื้น แล้วแบ่งครึ่ง'
    }
  })
})()