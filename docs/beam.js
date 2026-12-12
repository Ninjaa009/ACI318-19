;(()=>{
// SI. Positive compression, positive sagging, moments about bottom steel.
const d=533, dp=50, bw=250, hf=60, fy=400, Es=200000, fc=28, beta=.85
const steel=e=>Math.max(-fy,Math.min(fy,Es*e))
const f=(x,p=2)=>x.toFixed(p)
function beam(A,kind,ec=.003,fiber=false){
  const bf=kind==='T'?650:bw, Ap=kind==='D'?400:0
  function balance(c){
    const a=beta*c, et=ec*(d/c-1), fs=steel(et), fp=steel(ec*(1-dp/c))
    const T=A*fs
    let C=0, M=0
    function add(P,y){ C+=P; M+=P*(d-y) }
    const concrete=y=>{
      const x=Math.min(1,Math.max(0,ec*(1-y/c)/.002))
      return fc*x*(2-x)
    }
    if(fiber){
      for(let i=0;i<Math.ceil(c/2);i++){
        let t=Math.min(2,c-2*i),z=2*i+t/2
        add(t*(z<hf?bf:bw)*concrete(z),z)
      }
    }else{
      add(.85*fc*bw*a,a/2)
      const t=Math.min(a,hf)
      add(.85*fc*(bf-bw)*t,t/2)
    }
    const Cc=C, yc=d-M/C
    const Cp=Ap*(fp-(fiber?concrete(dp):a>=dp?.85*fc:0))
    add(Cp,dp)
    const phi=.65+.25*Math.min(1,Math.max(0,(et-.002)/.003))
    return {c,a,bf,Ap,ec,et,fs,fp,T,Cp,Cc,yc,R:C-T,M:M/1e6,phi,k:ec*1000/c}
  }
  let low=0,high=d
  for(let i=0;i<48;i++){
    const mid=(low+high)/2
    if(balance(mid).R>0)high=mid
    else low=mid
  }
  return balance((low+high)/2)
}
function transverse(s,angle,Al){
  const At=Math.PI*10**2/4, Ao=.85*170*520, ph=2*(170+520)
  const tan=Math.tan(angle*Math.PI/180)
  const Vs=2*At*400*d/s/1000, Tr=2*Ao*At*400/s/tan/1e6, Tl=2*Ao*Al*400/ph*tan/1e6
  return {Vs,Tr,Tl}
}
register('beam','คาน','Beams',`
<section>
<h2>เหล็กเพิ่มสองเท่า คานรับโมเมนต์ได้เท่าไร?</h2>
<p>เริ่มจากคานเหล็กชั้นเดียว ทำนายผลเมื่อ Aₛ เพิ่มจาก 1,200 เป็น 2,400 mm² แล้วเปรียบเทียบระยะจากแรงอัดถึงเหล็กดึง ลองเปลี่ยนรูปตัดโดยคงปริมาณเหล็กล่างเดิม</p>
<div class="row"><button data-case="S">เหล็กล่างอย่างเดียว</button><button data-case="D">เพิ่มเหล็กบน</button><button data-case="T">คานตัวที</button></div>
<p><label>เหล็กล่าง Aₛ <output id="bmA"></output> mm² <input id="bmArea" type="range" min="1200" max="6000" value="1200" step="50"></label> <button id="bmTwice">2,400</button> <button id="bmReset">เริ่มใหม่</button></p>
<p>คานไม่อัดแรง ดัดบวก Pᵤ = 0 · b<sub>w</sub> = 250, h = 600, d = 533 mm · f′c = 28, fᵧ = 400, Eₛ = 200,000 MPa · เหล็กบน A′ₛ = 400 mm² ที่ d′ = 50 mm เฉพาะรูปที่สอง · ปีกอัดประสิทธิผล 650 × 60 mm เฉพาะรูปตัวที (กำหนดให้ตามโจทย์)</p>
<svg id="bmFig" style="width:100%;display:block" viewBox="0 0 540 254" role="img" aria-label="ความลึกบล็อกอัด แกนสะเทิน และความเครียด ณ กำลังระบุ"></svg>
<div id="bmResult" aria-live="polite"></div>
<details><summary>ที่มาของสมการและเกณฑ์ความเหนียว</summary>
<p>เมื่อหน้าตัดยังเป็นระนาบและเหล็กยึดเกาะสมบูรณ์ ความเครียดแปรตรงตามระยะจากแกนสะเทิน วัด y จากผิวบน ให้การอัดเป็นบวก จึงได้ ε(y) = 0.003(1 − y/c) และจำกัด Eₛε ไว้ที่ ±400 MPa ภาพแสดง εₜ เป็นขนาดด้านดึง</p>
<p>ละแรงดึงคอนกรีต ใช้บล็อก Whitney ที่ a = 0.85c สำหรับ f′c ที่กำหนด แบ่งพื้นที่อัดเป็นเอวกว้าง b<sub>w</sub> ลึก a กับปีกส่วนเกินกว้าง b<sub>f</sub> − b<sub>w</sub> ลึก t = min(a, h<sub>f</sub>) แต่ละแรง = 0.85f′c × พื้นที่ กระทำผ่านจุดกึ่งกลางของแต่ละส่วน รวมโมเมนต์รอบเหล็กล่างเพื่อหาระยะแขนแรง</p>
<p>เหล็กบนในบล็อกอัดแทนที่คอนกรีตบางส่วน จึงใช้ C′ₛ = A′ₛ(f′ₛ − 0.85f′c) เมื่อ d′ ≤ a หากอยู่นอกบล็อกใช้ A′ₛf′ₛ โดยตรง แก้ Cc + C′ₛ = T ด้วยการแบ่งครึ่งช่วง 0 &lt; c &lt; d ตรวจแรงคงเหลือเป็น N</p>
<p>εᵧ = 0.002 ถ้า εₜ ≤ εᵧ ใช้ φ = 0.65 สำหรับปลอกเดี่ยว เมื่อ εₜ ≥ 0.005 ใช้ 0.90 ระหว่างนั้นแปรเชิงเส้น แต่ §9.3.3.1 กำหนดให้คานกรณีนี้ต้องอยู่เขตควบคุมด้วยแรงดึง</p>
<p>สำหรับรูปสี่เหลี่ยมเหล็กล่างอย่างเดียว ที่จุดสมดุลการครากและการบดอัด cᵦ = 533 × 0.003/0.005 = 319.8 mm จึงได้ Aₛᵦ = 0.85 × 28 × 250 × 0.85 × 319.8/400 ≈ 4,043 mm² เกณฑ์ความเหนียวจะเริ่มไม่ผ่านก่อนถึงจุดนี้</p>
</details>
<details><summary>โจทย์ตรวจมือ • ทำไมกำลังดัดเพิ่มไม่ถึงสองเท่า?</summary>
<p>คานสี่เหลี่ยมเหล็กล่างชั้นเดียว ลองถือว่าเหล็กครากก่อน จะได้ a = Aₛfᵧ/(0.85f′c b) สำหรับ 1,200 mm² ได้ a = 80.67 mm, c = 94.91 mm และ εₜ = 0.01385 ยืนยันสมมติฐาน</p>
<p>Mₙ = 480(533 − 80.67/2)/1000 = 236.48 kN·m เมื่อเพิ่มเหล็กเป็น 2,400 mm² ความเครียดลดลงเหลือ 0.00542 เหล็กยังคราก แต่แขนแรงลดลงเหลือ 452.33 mm จึงได้ 434.23 kN·m เพิ่มเพียง 83.6%</p>
<p>ลองคานตัวที ถ้า a = 60 mm พอดี แรงอัด = 0.85 × 28 × 650 × 60 = 928,200 N จึงเปลี่ยนกรณีที่ Aₛ ≈ 2,321 mm² ลองเลื่อนจาก 2,300 ไป 2,350 แล้วสังเกตตำแหน่งบล็อก</p>
</details></section>
<section><h2>โมเมนต์–ความโค้งของหน้าตัดแตกร้าว</h2>
<p>ใช้รูปตัดและเหล็กด้านบน ทดลองเพิ่มความเครียดอัดผิวบน แล้วดูว่าความชันของกราฟเปลี่ยนเมื่อเหล็กครากหรือไม่</p>
<label>ε บน <input type="range" min="1" max="60" value="40" id="bmE"></label>
<svg id="bmPlot" style="width:100%;display:block" viewBox="0 0 480 252" role="img" aria-label="กราฟโมเมนต์กับความโค้งจากการแบ่งแถบคอนกรีต"></svg>
<div id="bmState"></div>
<details><summary>เหตุใดกราฟจึงต่างจากผล Whitney?</summary>
<p>แบ่งคอนกรีตเป็นแถบหนาไม่เกิน 2 mm แล้วรวมแรงที่กึ่งกลางแถบ ใช้แบบจำลองเพื่อศึกษา σ = f′c(2x − x²) โดย x คือ ε/0.002 ที่จำกัดในช่วง 0 ถึง 1 จึงมีช่วงคงที่หลังถึงค่าสูงสุด สำหรับแต่ละ ε บน แก้สมดุลเพื่อหา c ใหม่ แล้วคำนวณ κ = ε บน/c ความชัน dM/dκ คือความแข็งดัดสัมผัส</p>
<p>กราฟละแรงดึงคอนกรีตตั้งแต่เริ่ม ไม่แสดงจุดร้าวแรกหรือการเสื่อมหลังบดอัด จุดสุดท้ายที่ ε บน = 0.003 ใช้กฎวัสดุคนละแบบกับบล็อกกำลังระบุ จึงไม่ใช้แทน Mₙ ตาม ACI</p></details></section>
<section><h2>แรงเฉือนและแรงบิด • นับขาปลอกให้ถูก</h2>
<p>แยกสองการทดลองบนคานสี่เหลี่ยมขนาดเดิม ปลอกปิดเส้นผ่านศูนย์กลาง 10 mm กำลังคราก 400 MPa ขนาดวัดถึงแนวกึ่งกลางปลอก 170 × 520 mm</p>
<div class="grid"><label>ระยะปลอก s (mm) <input id="bmS" type="range" min="50" max="300" step="10" value="150"></label><label>มุมทแยงแรงบิด θ (°) <input id="bmTheta" type="range" min="30" max="60" value="45"></label><label>เหล็กตามยาวรับบิด Aℓ (mm²) <input id="bmAl" type="range" min="300" max="2400" step="50" value="800"></label></div>
<svg id="bmWeb" style="width:100%;display:block" viewBox="0 0 510 188" role="img" aria-label="ระยะปลอกตามแนวยาวและกลไกค้ำยันเอียงของแรงบิด"></svg>
<div id="bmShear"></div>
<details><summary>โจทย์ • ลด s จาก 150 เป็น 100 mm แล้วทั้งสองกำลังเพิ่ม 50% หรือไม่?</summary>
<p>แรงเฉือน ปลอกตั้งมีสองขาตัดรอยร้าวเอียง นับโดยเฉลี่ย d/s ชุด แต่ละชุดให้ Aᵥfᵧ จึงได้ Vₛ = Aᵥfᵧd/s ส่วนของปลอกเพิ่ม 50% จริง แต่ยังไม่ได้รวม Vc</p>
<p>แรงบิด ใช้แบบจำลองท่อบางปิด T = 2Aₒq โดย q คือแรงเฉือนต่อความยาวรอบท่อ กำลังถูกจำกัดทั้งด้วยปลอกหนึ่งขาต่อผนังและเหล็กตามยาว ที่ θ = 45° และ Aℓ = 800 mm² สาขาตามยาวให้ 34.85 kN·m คงเดิม แม้เพิ่มปลอก กำลังจึงเพิ่มได้ถึงขีดนี้เท่านั้น</p></details>
<p class="note">ใช้เพื่อศึกษาเท่านั้น ไม่รวมผลร่วมของแรงบิดกับแรงเฉือน ห้ามนับเหล็กชุดเดียวเต็มกำลังซ้ำ ยังไม่ตรวจเหล็กขั้นต่ำ การจัดวาง แรงอัดทแยง ระยะปลอก จุดยึด หรือการใช้งาน</p>
<p>ตรวจที่มา · ACI 318M-19 §§6.3.2, 9.3.3.1, Table 21.2.2, §§22.2–22.3, 22.5.10, 22.7.6 · <a href="https://www.asceneworleans.org/wp-content/uploads/2019/11/ACI318-19-TALK-PART-2-Nov-14-2019.pdf">สัมมนา ACI 318-19</a> · <a href="https://doi.org/10.3390/app11052292">แนวทางอินทิเกรตความโค้ง §2.4</a></p></section>`,root=>{
 const q=id=>root.querySelector('#bm'+id),val=id=>Number(q(id).value)
 const txt=(x,y,t)=>`<text x="${x}" y="${y}" fill="currentColor" font-size="14">${t}</text>`
 let kind='S',curve
 function draw(){
   const A=val('Area'),r=beam(A,kind)
   const {c,a,bf,Ap,et,fs,fp,T,Cp,Cc,yc,R,M,phi}=r
   q('A').value=A
   root.querySelectorAll('[data-case]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.case===kind);b.style.fontWeight=b.dataset.case===kind?'bold':'normal'})
   const b=bf*.32,w=bw*.32,N=c*.32,L=a*.32,t=Math.min(hf,a)*.32,D=d*.32,u=92/Math.max(.003,et)
   q('Fig').innerHTML=`<g transform="translate(0 32)">
   <path d="M${120-b/2} 0h${b}v19.2H160V192H80V19.2H${120-b/2}Z" fill="#8194ac" fill-opacity=".13" stroke="currentColor"/>
   <path d="M${120-b/2} 0h${b}v${t}H${120+w/2}V${L}H80V${t}H${120-b/2}Z" fill="#df8b36" opacity=".8"/>
   <rect x="92" y="${D-3}" width="56" height="6" fill="#109aaa"/>${Ap?'<rect x="95" y="13" width="50" height="6" fill="#a469d4"/>':''}
   <path d="M6 ${N}H502 M6 ${D}H500" stroke="currentColor" stroke-dasharray="4 6" opacity=".6"/>
   <path d="M380 0H${380-u*.003}L380 ${N}Z" fill="#df8b36"/>
   <path d="M380 ${N}V${D}h${u*et}Z" fill="#109aaa"/>
   <path d="M380 0V192" stroke="currentColor"/>
   ${txt(52,-10,'b = '+bf+' mm')+txt(332,-10,'εcu = 0.003')+txt(211,N+14,'c = '+f(c,1))+txt(81,213,'Aₛ = '+A)+txt(367,213,'εₜ = '+f(et,5))}</g>`
   q('Result').innerHTML=`<p><b>${kind==='T'?'ปีกอัด '+(a<=hf?'· บล็อกอยู่ในปีก':'· บล็อกลึกถึงเอว'):Ap?'เหล็กสองด้าน':'เหล็กชั้นเดียว'}</b> · สีส้มแสดงบล็อกอัด a = ${f(a)} mm ที่รูปซ้าย เส้นประบนแสดงแกนสะเทิน</p>
   <p>fₛ = ${f(fs)} MPa · T = ${f(T/1000)} kN · Cc = ${f(Cc/1000)} kN ${Ap?' · f′ₛ = '+f(fp)+' MPa · C′ₛ สุทธิ = '+f(Cp/1000)+' kN':''} · |ΣF| = ${Math.abs(R).toExponential(1)} N</p>
   <p>Mₙ = [${f(Cc/1000)} × (533 − ${f(yc)})${Ap?' + '+f(Cp/1000)+' × 483':''}]/1000 = <b>${f(M)} kN·m</b></p>
   <p class="note">φ = ${f(phi,3)} · φMₙ = ${f(phi*M)} kN·m · ${et>=.005?'เข้าเกณฑ์ความเหนียวเท่านั้น':(et<=.002?'ควบคุมด้วยแรงอัด':'ช่วงเปลี่ยนผ่าน')+' · ไม่ผ่าน §9.3.3.1 ค่าแสดงเพื่อเปรียบเทียบเท่านั้น'}</p>`
   curve=Array.from({length:60},(_,i)=>beam(A,kind,(i+1)*.003/60,true))
   plot()
 }
 function plot(){
   const r=curve[val('E')-1],mx=Math.max(...curve.map(x=>x.k)),my=Math.max(...curve.map(x=>x.M))
   const X=p=>52+394*p.k/mx,Y=p=>205-155*p.M/my
   q('Plot').innerHTML=`<path d="M52 30V205H455" fill="none" stroke="currentColor"/>
   <polyline points="52,205 ${curve.map(p=>X(p)+','+Y(p)).join(' ')}" fill="none" stroke="#0e9ca9" stroke-width="3"/>
   <path d="M52 ${Y(r)}H${X(r)}V205" fill="none" stroke="currentColor" stroke-dasharray="4 4"/>
   <circle cx="${X(r)}" cy="${Y(r)}" r="6" fill="#df8b36"/>
   ${txt(10,19,'M (kN·m)')+txt(4,54,f(my,0))+txt(34,222,'0')+txt(398,226,f(mx,5))+txt(210,242,'κ (1/m)')}`
   q('State').textContent='ε บน = '+f(r.ec,5)+' · κ = '+f(r.k,6)+' /m · M = '+f(r.M)+' kN·m · '+(r.fs>=400?'เหล็กล่างคราก':'เหล็กล่างยังไม่คราก')
 }
 function web(){
   const s=val('S'),theta=val('Theta'),Al=val('Al'),{Vs,Tr,Tl}=transverse(s,theta,Al)
   const run=108/Math.tan(theta*Math.PI/180)
   q('Web').innerHTML=`<rect x="10" y="32" width="484" height="124" fill="#829bb5" fill-opacity=".1" stroke="currentColor"/>
   ${Array.from({length:Math.floor(456/(s*.21))+1},(_,i)=>'<path stroke="#0e9ca9" stroke-width="2" d="M'+(22+i*s*.21)+' 40v108"/>').join('')}
   <path d="M210 148l${run} -108" stroke="#df8b36" stroke-width="6"/>
   ${txt(12,20,'s = '+s+' mm')+txt(264,20,'θ = '+theta+'°')+txt(12,178,'Aℓ = '+Al+' mm²')}`
   q('Shear').innerHTML=`<p>Aₜ = π10²/4 = 78.54 mm² · Aᵥ = 2Aₜ · Vₛ = 157.08 × 400 × 533 / (${s} × 1000) = <b>${f(Vs)} kN</b></p>
   <p>pₕ = 1,380 mm · Aₒ ≈ 0.85 × 170 × 520 = 75,140 mm²</p>
   <p>ปลอก · 2AₒAₜfᵧ cot θ/s = ${f(Tr)} kN·m<br>เหล็กยาว · 2AₒAℓfᵧ tan θ/pₕ = ${f(Tl)} kN·m<br><b>Tₙ = ${f(Math.min(Tr,Tl))} kN·m</b> · ${Tr<Tl?'ปลอก':'เหล็กตามยาว'}ควบคุม ภาพสีส้มเป็นแนวค้ำยันแรงบิด</p>`
 }
 root.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{kind=b.dataset.case;draw()})
 q('Area').oninput=draw
 q('Twice').onclick=()=>{q('Area').value=2400;draw()}
 q('Reset').onclick=()=>{kind='S';q('Area').value=1200;q('E').value=40;draw()}
 q('E').oninput=plot
 for(const key of ['S','Theta','Al'])q(key).oninput=web
 draw();web()
})
})()