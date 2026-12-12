;(() => {
  const pi=Math.PI, rad=pi/180, seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)), f=(x,d=1)=>(Math.abs(x)<1e-9?0:x).toFixed(d);
  // The kernel uses consistent force and length units. Compression is positive.
  function section(b,h,fc,fy,As,cover=60,Es=200000,beta=.85-.05*Math.max(fc-28,0)/7){
    const rect=[[-b/2,-h/2],[b/2,-h/2],[b/2,h/2],[-b/2,h/2]];
    const bars=seq(8,i=>[(i%4/3-.5)*(b-2*cover),(i<4?1:-1)*(h/2-cover)]);
    const q=.85*fc,P0=q*(b*h-8*As)+8*As*fy,cap=.52*P0,Pt=-8*As*fy;
    function plane(angle){
      const u=Math.sin(angle*rad),v=Math.cos(angle*rad),s=(b*Math.abs(u)+h*Math.abs(v))/2;
      const depth=([x,y])=>s-u*x-v*y,D=bars.map(depth),d=Math.max(...D);
      const cb=.003*d/(.003+fy/Es),ct=.003*d/(.006+fy/Es);
      function at(c){
        if(c===0)return {P:Pt,X:0,Y:0,phi:.9,c};
        const a=beta*c,poly=[];
        rect.forEach((p,i)=>{
          const r=rect[(i+1)%4],m=depth(p)-a,n=depth(r)-a;
          if(m<=0)poly.push(p);
          if((m<=0)!=(n<=0))poly.push(p.map((z,j)=>z+(r[j]-z)*m/(m-n)));
        });
        let P=0,X=0,Y=0;
        poly.forEach(([x,y],i)=>{
          const [l,t]=poly[(i+1)%poly.length],w=q*(x*t-y*l);
          P+=w/2; X+=w*(y+t)/6; Y+=w*(x+l)/6;
        });
        const concrete=P;
        const forces=bars.map(([x,y],i)=>{
          const fs=Math.max(-fy,Math.min(fy,.003*Es*(1-D[i]/c)));
          const F=As*(fs-(D[i]<=a?q:0)); P+=F;X+=F*y;Y+=F*x;
          return F;
        });
        const et=.003*(d/c-1),phi=.65+.25*Math.min(1,Math.max(0,(et-fy/Es)/.003));
        return {P,X,Y,c,a,et,phi,poly,forces,concrete};
      }
      return {at,cb,ct,d,s};
    }
    return {plane,bars,rect,P0,Pt,cap};
  }
  function audit(){
    const ref=section(16,16,5,60,1,2.5,29000,.8),p=ref.plane(0),r=p.at(p.cb),t=p.at(13.5);
    const rows=[['P₀ · kip',ref.P0,1534],['แรงอัดออกแบบสูงสุด · kip',ref.cap,797.7],['εₜ = 0 · φP (kip)',t.phi*t.P,622.3],['εₜ = 0 · φM (kip·ft)',t.phi*t.X/12,169.86],['สมดุล · φP (kip)',r.phi*r.P,270.9],['สมดุล · φM (kip·ft)',r.phi*r.X/12,250.77]];
    return rows.map(([name,value,target])=>'<tr><td>'+name+'</td><td>'+target+'</td><td>'+f(value,3)+'</td><td>'+(Math.abs(target-value)<.06?'✓':'ทบทวน')+'</td></tr>').join('');
  }
  register('column','เสา','Columns',`
  <section><h2>แรงอัดกับการดัดสองแกน</h2>
  <p>ทำไมเสาสี่เหลี่ยมจัตุรัสที่มีเหล็กรวมเท่ากันจึงรับโมเมนต์สองแกนได้ต่างกัน? ตั้ง b = h แล้วหมุนแนวอัดจาก 0° เป็น 90° เปรียบเทียบตำแหน่งเหล็กและระยะแขนแรง</p>
  <p class="note">แบบจำลองเพื่อการศึกษา · หน้าตัดเสาสั้นปลอกเดี่ยว ดัดสองแกน เหล็ก 4 เส้นต่อแถวสองแถว ระยะจากผิวถึงศูนย์กลางเหล็กนอกสุด 60 mm ไม่ตรวจระยะเหล็ก การโอบรัด แรงเฉือน หรือกำลังทั้งระบบ</p>
  <div class="grid" data-cc="inputs"></div>
  <div class="row"><button data-cc="bal">จุดสมดุล</button><button data-cc="tc">เริ่มควบคุมด้วยแรงดึง</button><button data-cc="reset">คืนค่า</button></div>
  <div class="grid"><div data-cc="sec"></div><div data-cc="pm"></div></div>
  <div data-cc="values" aria-live="polite"></div>
  <p>กราฟขวาเป็นการดัดรอบแกน x ที่ θ = 0° เสมอ จุดวงกลมใช้สัดส่วน c/dₜ เดียวกับหน้าตัดซ้าย สีเทาเป็นกำลังระบุ สีเขียวเป็นกำลังออกแบบที่ตัดยอดแรงอัดแล้ว</p></section>
  <section><h2>ผิวกำลังระบุ Pₙ–Mₙₓ–Mₙᵧ</h2>
  <div class="grid"><div data-cc="mesh"></div><div>
  <label>หมุนกล้อง <input data-cc="yaw" type="range" min="-180" max="180" value="34"></label>
  <label>มุมเงย <input data-cc="pitch" type="range" min="0" max="90" value="24"></label>
  <p>เส้นส้มคือการเปลี่ยน c ที่มุม θ ที่เลือก จุดสีส้มแสดงผลปัจจุบัน ดูจากด้านบนที่มุมเงย 90° เพื่อเห็นความต่างของสองแกน แล้วลดมุมลงเพื่อดูแรงอัดแต่ละระดับ</p>
  <p>คำนวณ 48 ทิศทาง ทิศละ 34 สถานะ เชื่อมเป็นผิวด้วยรูปสี่เหลี่ยม ฉายภาพขนาน ปรับสเกลแรงและโมเมนต์แยกกัน จุดปลายคือแรงดึงล้วนและแรงอัดล้วน ภาพนี้ยังไม่คูณ φ และไม่ได้ตัดยอดที่ 0.80P₀</p>
  <p data-cc="sym"></p></div></div></section>
  <section><h2>วิธีสร้างหนึ่งจุดบนผิว</h2>
  <ol><li>กำหนดแกน x ไปขวา y ขึ้น อัดบวก ใช้เครื่องหมาย Mₓ = ΣFy และ Mᵧ = ΣFx ตามด้านอัด มุม θ วัดจาก +y ไป +x ตามแนวตั้งฉากกับแกนสะเทิน ไม่ใช่มุมเวกเตอร์โมเมนต์</li>
  <li>หน้าตัดยังคงเป็นระนาบ ที่ระยะ D จากขอบอัดสุด ε = 0.003(1 − D/c) ใช้ fₛ = Eₛε จำกัดที่ ±fᵧ และ Eₛ = 200,000 MPa ละเลยกำลังดึงของคอนกรีต</li>
  <li>ตัดรูปหน้าตัดที่ D ≤ a = β₁c ใช้แรงอัด 0.85f′c คูณพื้นที่รูปหลายเหลี่ยมผ่านจุดศูนย์ถ่วง แล้วรวมแรงเหล็กทุกเส้น หัก 0.85f′c Aᵦ เมื่อศูนย์กลางเหล็กอยู่ในบล็อกอัด เพื่อไม่คิดพื้นที่ซ้ำ วิธีแทนเหล็กเป็นจุดอาจเกิดขั้นเล็กที่ขอบบล็อก</li>
  <li>เหล็กไกลสุดที่ D = dₜ เริ่มครากพร้อมขอบอัดถึง 0.003 เมื่อ cᵦ = 0.003dₜ/(0.003 + fᵧ/Eₛ) ส่วน εₜ = 0.003(dₜ/c − 1) เป็นบวกเมื่อดึง</li>
  <li>ปลอกเดี่ยวใช้ φ = 0.65 ถึง εᵧ แล้วเพิ่มเชิงเส้นถึง 0.90 ที่ εᵧ + 0.003 แรงอัดออกแบบไม่เกิน 0.80 × 0.65P₀ โดย P₀ = 0.85f′c(Aɡ − Aₛₜ) + fᵧAₛₜ</li></ol>
  <details><summary>ตัวอย่างทำมือและคำถามชวนคิด</summary>
  <p>หน้าตัด 400 × 500 mm เหล็ก 8 DB20 คอนกรีต 28 MPa เหล็ก 400 MPa มี Aₛₜ = 800π mm² ดังนั้น P₀ = [23.8(200000 − 800π) + 400(800π)]/1000 ≈ 5705.5 kN และแรงอัดออกแบบสูงสุด ≈ 2966.9 kN</p>
  <p>หากดัดรอบ x จะมี dₜ = 440 mm จงหา cᵦ และ a ก่อนกดจุดสมดุลเพื่อตรวจคำตอบ</p></details>
  <label>ที่จุดสมดุลของตัวอย่าง cᵦ เท่าใด (mm)? <input data-cc="quiz" type="number" min="0" step="any"></label>
  <button data-cc="check">ตรวจคำตอบ</button> <span data-cc="feedback" role="status"></span></section>
  <section><h2>เสถียรภาพ · P–δ กับ P–Δ</h2>
  <p>ความโก่งในชิ้นส่วน δ เพิ่มโมเมนต์ Pδ ส่วนการเลื่อนชั้น Δ เพิ่มโมเมนต์ PΔ ในระบบ ทดลองกับเสาปลายหมุนทั้งสองด้าน รับแรงอัดคงที่ หน้าตัดตามด้านบน ใช้ซายน์ครึ่งคลื่นเป็นรูปร่างเริ่มต้นที่กลางเสาโก่ง 5 mm</p>
  <label>ความยาว L (m) <input data-cc="length" type="range" min="3" max="12" step=".5" value="6"></label>
  <label>แรงอัด P (kN) <input data-cc="load" type="range" min="0" max="5000" step="50" value="1000"></label>
  <div data-cc="stability"></div><p>จาก EIδ″ + P(δ + δ₀) = 0 สำหรับรูปโหมดแรก จะได้การโก่งรวม δ₀/(1 − P/Pcr) โดย Pcr = π²EI/L² ณ ที่นี้สมมติ EI = 0.4 × 25,000 × bh³/12 N·mm² เพื่อแยกผลความยาวออกจากวัสดุ ใช้ทฤษฎีโก่งน้อยเชิงยืดหยุ่นเท่านั้น ใกล้ Pcr แบบจำลองไม่น่าเชื่อถือ ค่าที่ได้ไม่ใช่กำลังรับแรงของเสาจริงหรือวิธีขยายโมเมนต์ครบถ้วนตาม §6.6.4</p></section>
  <section><h2>ตรวจเทียบตัวอย่างตีพิมพ์</h2>
  <p>ใช้ข้อมูลแยกจากแถบเลื่อน หน่วย in–kip หน้าตัด 16 × 16 in เหล็ก 8 × 1 in² ที่ระยะ 2.5 in จากผิว f′c = 5 ksi, fᵧ = 60 ksi, Eₛ = 29,000 ksi, β₁ = 0.80 เทียบจุดควบคุมรอบ x ยอมให้ผลต่างต่ำกว่า 0.06 หน่วยตามตารางเพื่อเผื่อการปัดเศษ</p>
  <table><thead><tr><th>รายการ</th><th>อ้างอิง</th><th>คำนวณ</th><th>ผล</th></tr></thead><tbody>${audit()}</tbody></table>
  <p>ที่มา <a href="https://structurepoint.org/publication/pdf/Interaction-Diagram-Tied-Reinforced-Concrete-Column-Design-Strength-ACI-318-19.pdf">StructurePoint · Tied Column Design Strength</a> และ ACI 318-19 §§10, 21.2, 22.2, 22.4 ตรวจเฉพาะจุดที่แสดง ยังไม่รับรองผิวสองแกนทั้งหมด</p></section>`,
  root=>{
    const $=k=>root.querySelector('[data-cc="'+k+'"]');
    const spec=[['b · mm',350,600,10,400],['h · mm',350,700,10,500],['f′c · MPa',21,56,1,28],['fᵧ · MPa',400,500,20,400],['เส้นผ่านศูนย์กลาง · mm',16,32,2,20],['θ · องศา',0,360,1,0],['c/dₜ',.05,2,.001,.6]];
    $('inputs').innerHTML=spec.map(([name,min,max,step,value])=>`<label>${name} <output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('');
    const sliders=[...$('inputs').querySelectorAll('input')],svg=(body,name)=>`<svg viewBox="0 0 360 315" style="width:100%;display:block;max-width:560px" aria-label="${name}" role="img">${body}</svg>`;
    const line=(points,color,width=1)=>`<polyline points="${points.join(' ')}" stroke="${color}" fill="none" stroke-width="${width}"/>`;
    const txt=(x,y,msg)=>`<text x="${x}" y="${y}" fill="currentColor" font-size="12" text-anchor="middle">${msg}</text>`;
    let rings,scale,curve,pt,model;
    function mesh(){
      const a=+$('yaw').value*rad,t=+$('pitch').value*rad,U=Math.cos(a),V=Math.sin(a),W=Math.cos(t),Z=Math.sin(t);
      const proj=({X,Y,P})=>{const x=X/scale*100,y=Y/scale*100,z=P/model.P0*126,l=x*V+y*U;return [180+x*U-y*V,186-z*W-l*Z,z*Z-l*W]};
      const p=r=>proj(r).slice(0,2).map(x=>f(x));
      const facets=[];
      rings.forEach((r,i)=>{const next=rings[(i+1)%rings.length];for(let j=1;j<r.length;j++){
        const face=[r[j-1],r[j],next[j],next[j-1]].map(proj);
        facets.push([face.reduce((s,z)=>s+z[2],0),'<polygon points="'+face.map(z=>f(z[0])+','+f(z[1])).join(' ')+'" fill="hsl('+(184+j*.7)+' 56% '+(34+15*Math.cos(i*pi/24)+j*.55)+'%)" stroke="#cee6f0" stroke-width=".36"/>']);
      }});
      const zero={P:0,X:0,Y:0};
      const axes=['X','Y','P'].map((key,i)=>{let point=p({...zero,[key]:i===2?model.P0*1.25:scale*1.4});return line([p(zero),point],'currentColor',1.3)+txt(+point[0],+point[1]-5,['Mₓ','Mᵧ','P'][i])}).join('');
      const [x,y]=p(pt);
      $('mesh').innerHTML=svg(facets.sort((a,b)=>a[0]-b[0]).map(z=>z[1]).join('')+axes+line(curve.map(p),'#ffac41',2.5)+`<circle cx="${x}" cy="${y}" r="5" fill="#ff8a25" stroke="white"/>`,'ผิวกำลังระบุสองแกน');
    }
    const trace=o=>[o.at(0),...seq(32,i=>o.at(o.s*2*((i+1)/24)**1.55)),{P:model.P0,X:0,Y:0,phi:.65}];
    function update(rebuild){
      const [b,h,fc,fy,db,angle,ratio]=sliders.map(el=>+(el.previousElementSibling.value=el.value));
      if(rebuild){
        model=section(b,h,fc,fy,pi*db**2/4);
        rings=seq(48,i=>trace(model.plane(i*7.5)));
        scale=Math.max(...rings.flat().map(r=>Math.hypot(r.X,r.Y)));
      }
      const o=model.plane(angle),ax=model.plane(0),k=235/Math.max(b,h),u=Math.sin(angle*rad),v=Math.cos(angle*rad);
      pt=o.at(o.d*ratio);curve=trace(o);
      const pos=([x,y])=>[180+x*k,152-y*k],polygon=poly=>poly.map(pos).join(' ');
      const na=[-900,900].map(l=>pos([(o.s-pt.c)*u+l*v,(o.s-pt.c)*v-l*u]));
      $('sec').innerHTML=svg(txt(180,18,'θ = '+angle+'° · +y ↑   +x →')+`<defs><clipPath id="colsectionclip"><polygon points="${polygon(model.rect)}"/></clipPath></defs><polygon points="${polygon(model.rect)}" fill="none" stroke="currentColor"/><polygon points="${polygon(pt.poly)}" fill="#159a99" opacity=".52"/><g clip-path="url(#colsectionclip)">${line(na,'#e78b2f',2)}</g>`+model.bars.map((bar,i)=>{const [x,y]=pos(bar);return `<circle cx="${x}" cy="${y}" r="${db*k/2}" fill="${pt.forces[i]>=0?'#07567d':'#c04753'}" stroke="white"/>`}).join('')+txt(180,292,'เขียว = บล็อกอัด · ส้ม = แกนสะเทิน')+txt(180,309,'แรงสุทธิในเหล็ก  น้ำเงิน = อัด · แดง = ดึง'),'หน้าตัดและแกนสะเทิน');
      const path=seq(171,i=>ax.at(i*2*h/170)),pk=Math.max(...path.map(r=>r.X)),xy=(r,design=false)=>[58+266*r.X*(design?r.phi:1)/pk,36+229*(model.P0-(design?Math.min(model.cap,r.P*r.phi):r.P))/(model.P0-model.Pt)];
      const [cx,cy]=xy(ax.at(ax.d*ratio)),zeroY=xy({X:0,P:0})[1];
      $('pm').innerHTML=svg(txt(175,17,'P (kN) ↑  ·  Mₓ (kN·m) →')+line([[58,30],[58,265]],'currentColor')+line([[58,zeroY],[337,zeroY]],'currentColor')+line(path.map(r=>xy(r)),'#8698ab',2)+line(path.map(r=>xy(r,true)),'#0a9e87',2.5)+`<circle cx="${cx}" cy="${cy}" r="5" fill="#e78b2f"/>`+txt(27,40,f(model.P0/1000,0))+txt(27,268,f(model.Pt/1000,0))+txt(38,zeroY+4,'0')+txt(314,zeroY+16,f(pk/1e6,0))+txt(180,299,'รอบแกน x · θ = 0°'),'กราฟกำลังระบุและกำลังออกแบบ');
      $('values').innerHTML=`<p>θ = ${angle}° · c = ${f(pt.c)} mm · a = ${f(pt.a)} mm · εₜ = ${f(pt.et,5)} · φ = ${f(pt.phi,3)}</p>
      <p>Pₙ = ${f(pt.concrete/1000)} + (${f((pt.P-pt.concrete)/1000)}) = <b>${f(pt.P/1000)} kN</b> · Mₙₓ = ${f(pt.X/1e6)} kN·m · Mₙᵧ = ${f(pt.Y/1e6)} kN·m</p>
      <p>เพดานแรงอัดออกแบบ ${f(model.cap/1000)} kN · ρ = ${f(200*pi*db**2/b/h,2)}% ${200*pi*db**2/b/h<1?'ต่ำกว่า 1% ให้ทบทวน §10.6.1':''}</p>`;
      const opp=model.plane(angle+180).at(pt.c);
      $('sym').textContent='ตรวจสมมาตรที่ θ + 180° ผลต่างแรงอัด '+f(Math.abs(pt.P-opp.P)/1000,5)+' kN และขนาดผลรวมเวกเตอร์โมเมนต์ '+f(Math.hypot(pt.X+opp.X,pt.Y+opp.Y)/1e6,5)+' kN·m (ควรใกล้ศูนย์)';
      mesh();stability();
    }
    function stability(){
      const L=+$('length').value,P=+$('load').value,cr=pi**2*.4*25000*sliders[0].value*sliders[1].value**3/12/(L*1000)**2/1000;
      $('stability').textContent='L = '+L+' m · P = '+P+' kN · Pcr = '+f(cr)+' kN · '+(P>=cr?'ถึงหรือเกินจุดวิกฤต หยุดคำนวณ':('โก่งรวม '+f(5/(1-P/cr),2)+' mm · โมเมนต์เพิ่ม '+f(P*.005/(1-P/cr),2)+' kN·m'));
    }
    sliders.forEach((s,i)=>s.oninput=()=>update(i<5));
    $('yaw').oninput=$('pitch').oninput=mesh;
    $('load').oninput=$('length').oninput=stability;
    $('reset').onclick=()=>{sliders.forEach((s,i)=>s.value=spec[i][4]);update(true)};
    $('bal').onclick=()=>{sliders[6].value=600/(600+Number(sliders[3].value));update(false)};
    $('tc').onclick=()=>{sliders[6].value=600/(1200+Number(sliders[3].value));update(false)};
    $('check').onclick=()=>{$('feedback').textContent=Math.abs($('quiz').valueAsNumber-264)<.1?'ถูกต้อง · a = 0.85 × 264 = 224.4 mm':'ลองแทน εᵧ = 400/200000 และ dₜ = 440 ในสมการ cᵦ'};
    update(true);
  });
})();