;(()=>{register('review','ตรวจสอบและแปลงหน่วย','Verification',`
<section><h2>กำลังดัดจากสองวิธี</h2><p>หน้าตัด 250 × 600 mm, d = 533 mm, f′c = 28 MPa, fᵧ = 400 MPa และ Eₛ = 200,000 MPa ลองเปลี่ยนพื้นที่เหล็กจนไม่คราก แล้วเปรียบเทียบผล</p>
<label>พื้นที่เหล็กดึง Aₛ (mm²)<input type="range" min="400" max="6000" step="50" value="1200" id="auditA"></label><div id="auditOut" aria-live="polite"></div>
<details><summary>ที่มาของคำตอบ</summary>ใช้ K = 0.85 f′c b β₁ และ B = 0.003 Eₛ Aₛ วิธีแรกหารากของ Kc − Aₛ min(fᵧ, 600(d/c − 1)) ด้วยการแบ่งครึ่งช่วง วิธีที่สองใช้ c = Aₛ fᵧ / K เมื่อคราก หรือรากบวกของ Kc² + Bc − Bd = 0 เมื่อไม่คราก คำนวณโมเมนต์จากแรงอัดเทียบกับแรงดึงที่แขนแรง d − β₁c/2 การเทียบนี้ใช้สมมติฐานเดียวกัน จึงตรวจได้เฉพาะความสอดคล้องของการคำนวณ</details></section>
<section><h2>แปลงหน่วยทางวิศวกรรม</h2><div class="row"><label>ปริมาณ <select id="qty"></select></label><label>ค่า <input id="num" type="number" value="28" step="any"></label><label>จาก <select id="from"></select></label></div><div class="note" id="converted"></div><p>1 kgf = 9.80665 N · 1 in = 25.4 mm · ksc ในที่นี้คือ kgf/cm² การเปลี่ยนหน่วยของปริมาณไม่เปลี่ยนสัมประสิทธิ์ในสมการมาตรฐานให้อัตโนมัติ</p></section>
<section><h2>ขอบเขตการตรวจสอบ</h2><table><thead><tr><th>บทเรียน</th><th>วิธีตรวจซ้ำ</th><th>สิ่งที่ยังต้องตรวจภายนอก</th></tr></thead><tbody>
<tr><td>กลศาสตร์</td><td>สมดุลโมเมนต์อันดับหนึ่งและแรงเฉือนที่ผิว</td><td>แบบจำลองวัสดุจริง</td></tr>
<tr><td>คาน</td><td>ผลรวมแรงในหน้าตัด 3 แบบ และตัวอย่าง Mₙ = 236.48 kN·m</td><td>การดัดร่วมเฉือนและบิด</td></tr>
<tr><td>เสา</td><td>ดัดแกนเดียวเทียบ 6 ค่ากับ <a href="https://structurepoint.org/publication/pdf/Interaction-Diagram-Tied-Reinforced-Concrete-Column-Design-Strength-ACI-318-19.pdf">StructurePoint</a> ดูตารางใน <a href="#column">บทเสา</a></td><td>ผิวกำลังสองแกนทดสอบสมมาตร ยังไม่เทียบทุกจุดกับซอฟต์แวร์อื่น</td></tr>
<tr><td>พื้นและฐานราก</td><td>ผลรวมแรงและตำแหน่งลัพธ์แรงดันดิน</td><td>การส่งโมเมนต์เยื้องศูนย์ที่จุดต่อ</td></tr>
<tr><td>รายละเอียด</td><td>ขอบเขต Iₑ และสมดุลแรงดึงใน STM</td><td>กำลังปมและระยะยึดจริง</td></tr>
<tr><td>กรณีศึกษา</td><td>สมดุลแรงดิ่งและแรงดันฐาน</td><td>ผลจากแบบจำลองอาคารจริงและแรงด้านข้าง</td></tr>
</tbody></table><p>สถานะทุกบทเป็นแบบจำลองเพื่อการศึกษา ยังไม่มีการรับรองโดยผู้ตรวจอิสระ บทสรุปทั้ง 27 บทคงเนื้อหาเดิมและยังไม่ได้ตรวจเทียบทีละข้อกับมาตรฐานฉบับเต็ม</p><a href="https://github.com/Ninjaa009/ACI318-19/blob/claude/pensive-ramanujan-qrseyq/tests/academic.mjs">สคริปต์ตรวจซ้ำกับโมดูลจริง ↗</a></section>`,root=>{
const q=id=>root.querySelector('#'+id)
const units={'ความเค้น':{'MPa':1,'ksc':.0980665,'ksi':6.894757293,'psi':.006894757293,'kPa':.001},'ความยาว':{mm:1,cm:10,m:1000,in:25.4,ft:304.8},'พื้นที่':{'mm²':1,'cm²':100,'m²':1e6,'in²':645.16},'แรง':{kN:1,kgf:.00980665,tf:9.80665,kip:4.44822161526},'โมเมนต์':{'kN·m':1,'kgf·m':.00980665,'tf·m':9.80665,'kip·ft':1.35581794833}}
const options=x=>Object.keys(x).map(k=>'<option>'+k+'</option>').join('')
function convert(){let u=units[q('qty').value],v=q('num').valueAsNumber*u[q('from').value];q('converted').textContent=Number.isFinite(v)?Object.keys(u).map(k=>Number((v/u[k]).toPrecision(8))+' '+k).join('　=　'):'กรอกตัวเลข'}
q('qty').innerHTML=options(units);q('qty').onchange=()=>{q('from').innerHTML=options(units[q('qty').value]);convert()}
q('qty').onchange();q('from').onchange=q('num').oninput=convert
q('auditA').oninput=()=>{
 const A=+q('auditA').value,K=.85*28*250*.85,B=600*A,d=533
 let lo=0,hi=d
 for(let i=0;i<60;i++){let c=(lo+hi)/2;if(K*c>A*Math.min(400,600*(d/c-1)))hi=c;else lo=c}
 let c=(lo+hi)/2,x=Math.min(400*A/K,2*B*d/(B+Math.sqrt(B*B+4*K*B*d))),m=K*c*(d-.425*c)/1e6,n=A*Math.min(400,600*(d/x-1))*(d-.425*x)/1e6
 q('auditOut').innerHTML='<b>Aₛ = '+A+' mm² · '+(.003*(d/c-1)>=.002?'เหล็กคราก':'เหล็กไม่คราก')+'</b><table><tr><th>วิธี</th><th>c (mm)</th><th>Mₙ (kN·m)</th></tr>'+[['แบ่งครึ่งช่วง',c,m],['แก้สมการ',x,n]].map(([a,b,v])=>'<tr><td>'+a+'</td><td>'+b.toFixed(5)+'</td><td>'+v.toFixed(5)+'</td></tr>').join('')+'</table><p>ผลต่าง Mₙ = '+Math.abs(m-n).toExponential(2)+' kN·m · เป็นกำลังระบุ ยังไม่ตรวจความเหนียว</p>'
};q('auditA').oninput()
})})();