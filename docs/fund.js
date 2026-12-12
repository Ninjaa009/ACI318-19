;(() => {
  const fix=(x,n=2)=>x.toFixed(n)
  function section(fc,as){
    const b=300,h=500,d=450,ec=4700*Math.sqrt(fc),fr=.62*Math.sqrt(fc),n=200000/ec
    const ig=b*h**3/12,mcr=fr*ig/(h/2)/1e6,r=n*as/b
    const x=Math.sqrt(r*r+2*r*d)-r,ic=b*x**3/3+n*as*(d-x)**2
    const xu=(b*h*h/2+(n-1)*as*d)/(b*h+(n-1)*as)
    const iu=ig+b*h*(xu-h/2)**2+(n-1)*as*(d-xu)**2
    return {ec,fr,n,ig,mcr,x,ic,xu,iu}
  }
  function shear(v,z){
    const Q=300*(250**2-z*z)/2,avg=v*1000/150000
    return {Q,avg,t:v*1000*Q/(3125000000*300)}
  }
  function steel(e){return Math.min(400,200000*e)}
  const path=(fn,n=50)=>Array.from({length:n+1},(_,i)=>(i?'L':'M')+fn(i/n).join(' ')).join(' ')
  const txt=(x,y,text)=>'<text fill="currentColor" x="'+x+'" y="'+y+'">'+text+'</text>'
  const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#e68424"/>'
  const curve=d=>'<path d="'+d+'" stroke="#149888" fill="none" stroke-width="3"/>'
  const line=(x,y,a,b)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="currentColor" opacity=".65"/>'
  const slider=(id,name,min,max,step,value)=>'<label style="display:block">'+name+' <output data-value="'+id+'">'+value+'</output><input style="display:block;width:100%" data-f="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>'
  const chart=(id,title)=>'<svg role="img" aria-label="'+title+'" data-chart="'+id+'" viewBox="0 0 400 215" style="width:100%;max-width:560px;font:13px sans-serif;display:block"></svg>'
  register('fund','พื้นฐานกลศาสตร์','Fundamentals',`
    <section>
      <h2>จากความเครียดของวัสดุสู่พฤติกรรมคาน</h2>
      <p>ก่อนเรียนให้ทบทวนสมดุลแรง โมเมนต์ และการอินทิเกรตพื้นที่ เมื่อเรียนจบให้ลองอธิบายว่า ทำไมคานที่แตกร้าวแล้วจึงยังรับแรงได้ และทำไมหน่วยแรงเฉือนที่กึ่งกลางคานจึงสูงกว่าค่าเฉลี่ย</p>
      <p class="note">ใช้หน่วย N, mm และ MPa ตลอดบท โดย 1 MPa = 1 N/mm² และ 1 kN·m = 10⁶ N·mm</p>
    </section>
    <section>
      <h2>01 · วัสดุและกฎของฮุก</h2>
      <p>ดึงแท่งตรงด้วยแรง P ผ่านศูนย์กลาง หน่วยแรงเฉลี่ย σ = P/A และความเครียดตามยาว ε = ΔL/L₀ ในช่วงยืดหยุ่นเชิงเส้น σ = Eε หากปลดแรงในช่วงนี้แท่งจะคืนความยาวเดิม</p>
      <p>ตัวอย่าง แท่งเหล็กยาว 1,000 mm ยืด 1 mm จึงมี ε = 0.001 เมื่อ Eₛ = 200,000 MPa จะได้ σ = 200 MPa พื้นที่ 500 mm² รับแรงดึง 100 kN</p>
      <div class="grid"><div>
        ${slider('eps','ความเครียดเหล็กดึง (με)',0,4500,50,1000)}
        ${slider('fc','กำลังอัดคอนกรีต f′c (MPa)',21,56,1,28)}
        <p data-out="mat"></p>
      </div><div>${chart('mat','กราฟหน่วยแรงกับความเครียดเหล็กดึงและคอนกรีตอัด แยกสเกล')}</div></div>
      <details><summary>อ่านกราฟและข้อจำกัดของแบบจำลอง</summary>
      <p>ซ้ายใช้เหล็กยืดหยุ่นแล้วพลาสติกสมบูรณ์ fᵧ = 400 MPa จึงเริ่มครากที่ 2,000 με เมื่อปลดแรงตามความชัน Eₛ จะเหลือความเครียดถาวรหลังคราก กราฟนี้ละเลย strain hardening</p>
      <p>ขวาแสดงเฉพาะช่วงอัดเพิ่มถึงจุดสูงสุดด้วยพาราโบลาสาธิต σ/f′c = 2u − u², u = |ε|/0.002 สมมติจุดสูงสุดที่ 0.002 เพื่อเปรียบเทียบรูปร่างกราฟ ความชันเริ่มต้นของเส้นนี้ต่างจาก E꜀ ที่ใช้คำนวณหน้าตัดในหัวข้อถัดไป อย่านำไปแทนบล็อกหน่วยแรงประลัย</p></details>
    </section>
    <section>
      <h2>02 · แกนสะเทินและหน้าตัดแปลง</h2>
      <p>คานสี่เหลี่ยม 300 × 500 mm เหล็กดึงลึก d = 450 mm คอนกรีตน้ำหนักปกติ ดัดบวกโดยไม่มีแรงตามแกน สมมติหน้าตัดคงระนาบ เหล็กยึดเกาะสมบูรณ์ และวัสดุอยู่ในช่วงยืดหยุ่นระยะสั้น</p>
      <p>ที่ระยะ y จากแกนสะเทิน |ε| = κ|y| เมื่อ κ คือความโค้ง ที่ระดับเดียวกันเหล็กและคอนกรีตจึงมีความเครียดเท่ากัน แรงเหล็ก EₛεAₛ เทียบเท่ากับแรงในคอนกรีต E꜀ε(nAₛ) เมื่อ n = Eₛ/E꜀ การแปลงพื้นที่จึงรักษาแรงไว้</p>
      <div class="grid"><div>
      ${slider('as','พื้นที่เหล็ก Aₛ (mm²)',600,3000,50,1500)}
      ${slider('moment','โมเมนต์บริการ M (kN·m)',0,75,1,50)}
      <p data-out="crack"></p></div>
      <div>${chart('crack','ตำแหน่งแกนสะเทินก่อนและหลังแตกร้าว เทียบกับหน้าตัดรวม')}</div></div>
      <div data-out="steps"></div>
      <details><summary>พิสูจน์สมการจากผลรวมแรงตามแกนเป็นศูนย์</summary>
      <p>∫σ dA = E꜀κ∫y dA = 0 บนหน้าตัดแปลง ดังนั้นแกนสะเทินผ่านจุดศูนย์ถ่วงของพื้นที่แปลง ก่อนร้าวให้เพิ่มเพียง (n − 1)Aₛ เพราะพื้นที่ bh นับตำแหน่งเหล็กไปแล้ว</p>
      <p>xᵤ = [bh²/2 + (n − 1)Aₛd]/[bh + (n − 1)Aₛ] วัดจากผิวบน เมื่อใช้ทฤษฎีแกนขนาน Iᵤ = Iᵍ + bh(xᵤ − h/2)² + (n − 1)Aₛ(d − xᵤ)²</p>
      <p>หลังร้าวเต็มที่ตัดคอนกรีตด้านดึงออก เหลือสมการ bx²/2 = nAₛ(d − x) จัดรูปได้ x = √(r² + 2rd) − r เมื่อ r = nAₛ/b เลือกรากบวกที่อยู่ระหว่างผิวบนกับแนวเหล็ก</p>
      <p>จาก M = ∫σy dA = E꜀κ∫y² dA จึงได้ M = E꜀κI และ I꜀ᵣ = bx³/3 + nAₛ(d − x)² โดยละเลยโมเมนต์ความเฉื่อยรอบแกนของเหล็กเอง</p></details>
      <p class="note">เกณฑ์ M꜀ᵣ ใช้หน้าตัดรวมซึ่งละเลยเหล็กตามวิธีประมาณ ส่วนภาพเปรียบเทียบเป็นแบบจำลองขีดจำกัด การเปลี่ยนความแข็งจริงเกิดทีละส่วนตามแนวคาน ยังมีคอนกรีตรับแรงดึงระหว่างรอยร้าว จึงไม่ควรใช้ I꜀ᵣ แทน Iₑ ทั้งช่วงโดยอัตโนมัติ</p>
    </section>
    <section>
      <h2>03 · ทำไม τ เฉลี่ยจึงต่างจาก τ ที่แกนสะเทิน</h2>
      <p>พิจารณาคานเนื้อเดียวทรงปริซึมในช่วงยืดหยุ่น ห่างจากจุดลงแรงและฐานรอง ตั้งแกน z บวกขึ้นจากกึ่งกลางหน้าตัด พื้นที่ส่วนเหนือแนวตัดมีโมเมนต์อันดับหนึ่ง Q = ∫ z′ dA ขณะที่ I = ∫ z′² dA คิดจากทั้งหน้าตัด</p>
      <ol><li>จาก σ = Mz′/I ในเชิงขนาด แรงตามยาวของส่วนบน F = MQ/I</li>
      <li>ขยับตามคาน dx แล้วแรงเปลี่ยน dF = (Q/I)dM เพราะหน้าตัดคงที่</li>
      <li>แรงเฉือนบนผิวสัมผัสต้องรักษาสมดุล τb dx = dF และ dM/dx = V จึงได้ <b>τ = VQ/(Ib)</b> ซึ่งเป็นค่าเฉลี่ยตามความกว้าง ณ ระดับนั้น</li>
      <li>สำหรับสี่เหลี่ยม Q = b(h²/4 − z²)/2 และ I = bh³/12 จึงได้ τ(z) = 1.5(V/bh)(1 − 4z²/h²)</li></ol>
      <div class="grid"><div>
      ${slider('v','แรงเฉือน V (kN)',10,200,5,100)}
      ${slider('z','ระดับ z (mm)',-250,250,5,0)}
      <p data-out="shear"></p></div>
      <div>${chart('shear','พื้นที่สำหรับหา Q และพาราโบลาหน่วยแรงเฉือน')}</div></div>
      <p>ตรวจสมดุลด้วย ∫ τ(z)b dz จาก −h/2 ถึง h/2 จะได้ V พอดี จึงมีค่าเฉลี่ย V/A เสมอ สำหรับ V = 100 kN ได้ค่าเฉลี่ย 0.667 MPa ค่าสูงสุด 1.000 MPa และค่าที่ผิวบนกับล่างเป็นศูนย์</p>
      <p class="note">การคำนวณนี้อธิบายการกระจายหน่วยแรงยืดหยุ่น การหากำลังเฉือนคาน ค.ส.ล. ที่เกิดรอยร้าวเฉียงต้องพิจารณากลไกคอนกรีตและเหล็กปลอกตามบท 22</p>
    </section>
    <section>
      <h2>04 · ความเชื่อมั่นและการออกแบบกำลัง</h2>
      <p>กำลังต้านทานจริง R และผลของแรงกระทำ S มีความแปรปรวน เหตุการณ์ที่สนใจคือ g = R − S &lt; 0 หากทั้งคู่แจกแจงปกติและอิสระ ดัชนีความเชื่อมั่น β = (μᴿ − μˢ)/√(σᴿ² + σˢ²) และความน่าจะเป็นของเหตุการณ์นี้คือ Φ(−β) โดย Φ คือฟังก์ชันสะสมปกติมาตรฐาน</p>
      <p>ตัวอย่างสมมติ โมเมนต์ต้านทานเฉลี่ย 300 และโมเมนต์กระทำเฉลี่ย 180 kN·m หากส่วนเบี่ยงเบนมาตรฐานเป็น 24 และ 32 kN·m จะได้ β = 120/40 = 3 เมื่อเพิ่มความกระจายโดยคงค่าเฉลี่ยเดิม β จะลดลง</p>
      <p>การออกแบบกำลังตรวจ φRₙ ≥ U โดย U ได้จากผลของชุดน้ำหนักบรรทุกปรับค่า และ φ ขึ้นกับพฤติกรรมวิบัติ การกำหนดตัวคูณอาศัยการสอบเทียบระดับมาตรฐาน จึงหา φ จาก β ของตัวอย่างนี้โดยตรงไม่ได้ ตรวจการโก่งตัวและรอยร้าวด้วยภาวะใช้งานแยกต่างหาก</p>
    </section>
    <section>
      <h2>05 · ตรวจความเข้าใจ</h2>
      <p>ที่ z = h/4 สำหรับหน้าตัดสี่เหลี่ยม อัตราส่วน τ/(V/A) มีค่าเท่าใด</p>
      <div class="row"><label>คำตอบ <input data-f="answer" type="number" step="any"></label> <button type="button" data-verify>ตรวจคำตอบ</button></div>
      <p data-out="feedback" role="status"></p>
      <details><summary>คำถามอภิปรายสำหรับผู้สอน</summary><p>ลองเพิ่ม Aₛ โดยคง f′c เดิม เหตุใด M꜀ᵣ จึงคงเดิมแต่ I꜀ᵣ เพิ่มขึ้น ให้ผู้เรียนระบุพื้นที่ที่รวมอยู่ในแต่ละสมการ แล้วอธิบายข้อจำกัดของการใช้ Iᵍ ประมาณจุดเริ่มร้าว</p></details>
      <details><summary>ผลตรวจสมการและขอบเขต</summary><p data-out="check"></p></details>
      <h3>อ่านประกอบ</h3>
      <ul><li><a href="https://www.concrete.org/store/productdetail.aspx?ItemID=318U19">ACI 318-19</a> บท 5, 19, 21 และ 24 โดยใช้สมการ SI ใน §19.2.2.1 และ §19.2.3.1</li>
      <li><a href="https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Strength_of_Materials/11%3A_Beam_Deflection">Engineering LibreTexts · Beam Deflection §11.5</a></li>
      <li><a href="https://fsel.engr.utexas.edu/pdfs/Argudo_Thesis_2003-08-01.pdf#page=93">University of Texas · Cracked transformed section</a></li>
      <li><a href="https://www.concrete.org/publications/internationalconcreteabstractsportal.aspx?ID=51749111&amp;m=details">ACI · การสอบเทียบความเชื่อมั่นกรณีแรงเฉือน</a></li></ul>
    </section>`, root=>{
    const q=s=>root.querySelector(s)
    const out=(id,val)=>q('[data-out="'+id+'"]').textContent=val
    const graph=(id,val)=>q('[data-chart="'+id+'"]').innerHTML=val
    function draw(){
      const val=id=>{const n=+q('[data-f="'+id+'"]').value;q('[data-value="'+id+'"]').textContent=n;return n}
      const eps=val('eps'),fc=val('fc'),as=val('as'),M=val('moment'),V=val('v'),z=val('z')
      const {ec,fr,n,ig,mcr,x,ic,xu,iu}=section(fc,as),{Q,avg,t}=shear(V,z)
      const fs=steel(eps/1e6)
      out('mat', 'σₛ = '+fix(fs,0)+' MPa · '+(eps>=2000?'ถึงจุดครากแล้ว':'ช่วงยืดหยุ่น')+' · ปลดแรงแล้วเหลือ ε ถาวร '+fix(Math.max(0,eps-2000),0)+' με')
      graph('mat',txt(10,17,'เหล็กดึง · MPa')+txt(212,17,'คอนกรีตอัด · MPa')+line(35,32,35,176)+line(35,176,185,176)+line(240,32,240,176)+line(240,176,390,176)+txt(4,50,400)+txt(212,50,fc)+txt(32,197,0)+txt(232,197,0)+txt(125,197,'4500 με')+txt(326,197,'2000 με')+curve('M35 176L101.667 46H185')+dot(35+eps/30,176-fs*.325)+curve(path(u=>[240+150*u,176-130*(2*u-u*u)])))
      out('crack','E꜀ = '+fix(ec,0)+' MPa · n = '+fix(n,3)+' · fᵣ = '+fix(fr,3)+' MPa · M꜀ᵣ = fᵣ Iᵍ/(h/2) = '+fix(mcr)+' kN·m → '+(M>=mcr?'ถึงเกณฑ์เริ่มร้าว':'ต่ำกว่าเกณฑ์เริ่มร้าว'))
      graph('crack',[[250,'รวม'],[xu,'แปลงก่อนร้าว'],[x,'แปลงหลังร้าว']].map(([a,name],i)=>{
        let u=18+130*i,y=28+.29*a
        return txt(u,18,name)+'<rect x="'+u+'" y="28" width="87" height="145" fill="#78899f" fill-opacity=".07" stroke="currentColor"/><rect x="'+u+'" y="28" width="87" height="'+(.29*a)+'" fill="#149888" opacity=".3"/>'+line(u-5,y,u+92,y)+(i?dot(u+43,158.5):'')+txt(u,195,fix(a,1)+' mm')
      }).join(''))
      out('steps','Iᵍ = '+fix(ig/1e9,3)+' · Iᵤ = '+fix(iu/1e9,3)+' · I꜀ᵣ = '+fix(ic/1e9,3)+' (×10⁹ mm⁴) เมื่อรับโมเมนต์เดียวกัน ความโค้งของหน้าตัดแปลงหลังร้าวเป็น '+fix(iu/ic)+' เท่าของก่อนร้าวในช่วงเชิงเส้น')
      const y=103-z*.31
      graph('shear',txt(10,17,'พื้นที่เหนือแนวตัด')+txt(210,17,'τ (MPa)')+'<rect x="29" y="25.5" width="93" height="155" fill="none" stroke="currentColor"/><rect x="29" y="25.5" width="93" height="'+(y-25.5)+'" fill="#149888" opacity=".35"/>'+line(195,25.5,195,180.5)+curve(path(u=>[195+170*shear(V,250-500*u).t/2,25.5+155*u]))+line(14,y,380,y)+dot(195+t*85,y)+txt(192,202,0)+txt(275,202,1)+txt(360,202,2))
      out('shear','Q = '+fix(Q/1e6,4)+' ×10⁶ mm³ · τ = '+fix(t,3)+' MPa · τ เฉลี่ย = '+fix(avg,3)+' MPa · อัตราส่วน = '+fix(t/avg,3))
      const area=(shear(V,250).t+4*shear(V,0).t+shear(V,-250).t)*150000/6000
      const err=150*x*x-n*as*(450-x)
      out('check','ผลต่างโมเมนต์อันดับหนึ่ง bx²/2 − nAₛ(d − x) = '+err.toExponential(2)+' mm³ · อินทิเกรตพาราโบลาด้วยกฎซิมป์สันได้ '+fix(area,4)+' kN เทียบกับแรงป้อน '+V+' kN เป็นการตรวจสมดุลภายในแบบจำลองเท่านั้น')
    }
    root.querySelectorAll('input[type=range]').forEach(s=>s.addEventListener('input',draw))
    q('[data-verify]').onclick=()=>{
      const a=q('[data-f="answer"]').valueAsNumber
      out('feedback',!Number.isFinite(a)?'กรอกอัตราส่วนเป็นตัวเลข':Math.abs(a-1.125)<.00051?'ถูกต้อง 1.5 × (1 − 4/16) = 1.125':'ลองเลื่อนระดับ z ไปที่ 125 mm และดูอัตราส่วน ตอบทศนิยม 3 ตำแหน่ง')
    }
    draw()
  })
})()