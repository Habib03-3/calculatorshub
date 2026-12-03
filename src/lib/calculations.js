const MAX_INPUT_MAGNITUDE = 1e12;
const num = (v, k) => {
  const raw = v?.[k];
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    throw Error(`Enter a value for ${k}.`);
  }
  const n = Number(raw);
  if (!Number.isFinite(n)) throw Error(`Enter a valid number for ${k}.`);
  if (Math.abs(n) > MAX_INPUT_MAGNITUDE) throw Error(`${k} must be between -1,000,000,000,000 and 1,000,000,000,000.`);
  return n;
};
const positive = (v, k) => {
  const n = num(v, k);
  if (n <= 0) throw Error(`${k} must be greater than zero.`);
  return n;
};
const fmt = n => {
  if (!Number.isFinite(n) || Math.abs(n) > MAX_INPUT_MAGNITUDE) throw Error('The calculation exceeds the supported numeric range. Check the entered values.');
  return Number(n.toFixed(4));
};
const formatPower = n => {
  if (!Number.isFinite(n)) throw Error('The calculated power is outside the supported numeric range.');
  if (n === 0) return '0';
  return Math.abs(n) < 0.0001 || Math.abs(n) >= 1e6 ? n.toExponential(4) : String(fmt(n));
};
function calculateInternal(c,v){
  const p=c.profile;
  if(p==='hex'){let h=String(v.hex||'').trim().replace(/^#/,'');if(/^[0-9a-fA-F]{3}$/.test(h))h=[...h].map(x=>x+x).join('');if(!/^[0-9a-fA-F]{6}$/.test(h))throw Error('Enter a valid 3- or 6-digit hexadecimal color.');let n=parseInt(h,16);return {primary:`RGB(${n>>16}, ${n>>8&255}, ${n&255})`,details:[['Red',n>>16],['Green',n>>8&255],['Blue',n&255],['Hex','#'+h.toUpperCase()]]}}
  if(p==='number'){let n=num(v,'number');if(!Number.isInteger(n)||n<2||n>1e12)throw Error('Enter an integer from 2 to 1,000,000,000,000.');let x=n,f=[];for(let d=2;d*d<=x;d++){while(x%d===0){f.push(d);x/=d}}if(x>1)f.push(x);return {primary:f.join(' × '),details:[['Original number',n],['Prime factors',f.join(' × ')],['Number of prime factors, with repetition',f.length]]}}
  if(p==='radical'){let n=num(v,'number');if(!Number.isSafeInteger(n)||n<0||n>1e12)throw Error('Enter a whole number from 0 to 1,000,000,000,000.');if(n===0)return {primary:'0',details:[['Simplified radical','√0 = 0'],['Method','Extract perfect-square factors']]};let outside=1,inside=n;for(let f=2;f*f<=inside;f++){const sq=f*f;while(inside%sq===0){outside*=f;inside/=sq}}const expression=inside===1?String(outside):outside===1?`√${inside}`:`${outside}√${inside}`;return {primary:expression,details:[['Original expression',`√${n}`],['Simplified expression',expression],['Square-free radicand',inside],['Check',`${outside}² × ${inside} = ${n}`]]}}
  if(p==='heart'){let age=positive(v,'age'),r=positive(v,'resting'),lo=num(v,'intensity_low'),hi=num(v,'intensity_high');if(age<18||age>100||r<30||r>220||lo<0||hi>100||lo>=hi)throw Error('Enter an adult age from 18 to 100, a resting heart rate from 30 to 220 bpm, and a valid increasing intensity range.');let max=208-.7*age,reserve=max-r;if(reserve<=0)throw Error('Resting heart rate must be below estimated maximum heart rate.');let low=r+reserve*lo/100,high=r+reserve*hi/100;return {primary:`${Math.round(low)}–${Math.round(high)} bpm`,details:[['Estimated maximum heart rate',Math.round(max)+' bpm'],['Heart-rate reserve',Math.round(reserve)+' bpm'],['Resting heart rate',r+' bpm'],['Lower target (HRR method)',Math.round(low)+' bpm'],['Upper target (HRR method)',Math.round(high)+' bpm'],['Method','Karvonen / heart-rate-reserve using Tanaka age estimate']]}}
  if(p==='bodyfat'){let equation=String(v.equation||'men'),h=positive(v,'height'),neck=positive(v,'neck'),waist=positive(v,'waist'),hip=equation==='women'?positive(v,'hip'):0;let result;if(equation==='men'){if(waist<=neck)throw Error('Abdomen circumference must be larger than neck for the men’s equation.');result=86.010*Math.log10(waist-neck)-70.041*Math.log10(h)+36.76}else if(equation==='women'){if(waist+hip<=neck)throw Error('Waist plus hip must be larger than neck for the women’s equation.');result=163.205*Math.log10(waist+hip-neck)-97.684*Math.log10(h)-78.387}else throw Error('Choose a supported equation.');if(!Number.isFinite(result)||result<0||result>100)throw Error('The entered measurements produce an out-of-range body-fat estimate. Check the inch measurements and selected equation.');return {primary:`${fmt(result)}% estimated body fat`,details:[['Equation set',equation==='men'?"Men's equation":"Women's equation"],['Estimated body fat',fmt(result)+'%'],['Measurement units','Inches'],['Method note','Use the measurement protocol appropriate to the selected equation.']]} }
  if(p==='dbm'){let d=num(v,'dbm');if(d< -200||d>200)throw Error('Enter a dBm value between -200 and 200.');let w=10**(d/10)/1000;return {primary:`${formatPower(w)} W`,details:[['Power',formatPower(w)+' watts'],['Milliwatts',formatPower(w*1000)+' mW'],['dBm',d+' dBm']]}}
  if(p==='million_lakh'){let x=num(v,'million');return {primary:`${fmt(x*10)} lakh`,details:[['Millions',x],['Lakhs',fmt(x*10)],['Conversion','1 million = 10 lakh']]}}
  if(p==='thaw'){let w=positive(v,'weight'),method=num(v,'method');if(![1,2].includes(method))throw Error('Choose method 1 (refrigerator) or 2 (cold water).');let hours=method===1?w/4.5*24:w*.5;return {primary:method===1?`${fmt(hours/24)} days (approx.)`:`${fmt(hours)} hours (approx.)`,details:[['Turkey weight',w+' lb'],['Method',method===1?'Refrigerator':'Cold water'],['Planning estimate',method===1?'About 24 hours per 4–5 lb':'About 30 minutes per lb'],['Important','Cold-water thawing requires sealed packaging and changing water every 30 minutes; cook promptly.']]}}
  if(p==='glycemic'){let c=positive(v,'carbs'),gi=positive(v,'gi'),fiber=num(v,'fiber');if(gi>100||fiber<0||fiber>c)throw Error('GI must be 1–100 and fiber must be nonnegative and no greater than total carbohydrate.');let available=c-fiber,gl=gi*available/100;return {primary:fmt(gl),details:[['Total carbohydrate',fmt(c)+' g'],['Dietary fiber subtracted once',fmt(fiber)+' g'],['Available carbohydrate',fmt(available)+' g'],['Glycemic index',gi],['Estimated glycemic load',fmt(gl)],['Input note','Enter total carbohydrate, not net or available carbohydrate.']]}}
  if(p==='truss'){let span=positive(v,'span'),rise=positive(v,'rise')/12,run=span/2,chord=Math.hypot(run,rise),pitch=rise/run*12;return {primary:`${fmt(chord)} ft top-chord length (each side)`,details:[['Overall span',span+' ft'],['Half-span / horizontal run',fmt(run)+' ft'],['Rise',fmt(rise*12)+' in'],['Top-chord length per side',fmt(chord)+' ft'],['Roof pitch',fmt(pitch)+' in 12'],['Model','Symmetrical gable-truss geometry only; no member sizing, web layout, connection, or load design.']]} }
  if(p==='roof_pitch'){let run=positive(v,'run'),rise=positive(v,'rise')/12;let len=Math.hypot(run,rise),pitch=rise/run*12;return {primary:`${fmt(len)} ft`,details:[['Rafter length',fmt(len)+' ft'],['Pitch',fmt(pitch)+' in 12'],['Roof angle',fmt(Math.atan2(rise,run)*180/Math.PI)+'°']]}}
  if(p==='beam'){let L=positive(v,'span')*12,P=positive(v,'load'),E=positive(v,'E'),I=positive(v,'I');let d=P*L**3/(48*E*I);return {primary:`${fmt(d)} in deflection`,details:[['Maximum midspan deflection',fmt(d)+' in'],['Span',fmt(L/12)+' ft'],['Model','Simply supported beam, centered point load'],['Limit','No capacity, stress, buckling, connection, or code check is performed.']]}}
  if(p==='cost'){let a=positive(v,'area'),r=positive(v,'rate'),w=num(v,'waste');if(w<0||w>100)throw Error('Waste allowance must be between 0 and 100%.');let base=a*r,total=base*(1+w/100);return {primary:`$${fmt(total).toLocaleString('en-US')}`,details:[['Base estimate','$'+fmt(base).toLocaleString('en-US')],['Waste allowance',w+'%'],['Total estimate','$'+fmt(total).toLocaleString('en-US')]]}}

  if(p==='stone_weight'){
    const a=positive(v,'area'),d=positive(v,'depth')/12,density=positive(v,'density');
    const volume=a*d, pounds=volume*density, tons=pounds/2000;
    return {primary:`${fmt(pounds)} lb (${fmt(tons)} US short tons)`,details:[
      ['Coverage area',fmt(a)+' sq ft'],['Installed depth',fmt(d*12)+' in'],
      ['Volume',fmt(volume)+' cubic ft'],['Cubic yards',fmt(volume/27)],
      ['Bulk density',density+' lb/ft³'],['Estimated weight',fmt(pounds)+' lb'],
      ['US short tons',fmt(tons)],['Density note','Entered bulk density is an assumption; verify with the stone supplier.']
    ]};
  }
  if(p==='rock'){let a=positive(v,'area'),d=positive(v,'depth')/12,density=positive(v,'density'),ft=a*d,yd=ft/27,weight=ft*density;return {primary:`${fmt(yd)} cubic yards`,details:[['Volume',fmt(ft)+' cubic ft'],['Estimated weight',fmt(weight)+' lb'],['Bulk density',density+' lb/ft³']]}}
  if(p==='posts'){let h=positive(v,'height'),f=positive(v,'frost')/12,d=positive(v,'diameter');let depth=Math.max(h/3,f);return {primary:`${fmt(depth)} ft hole depth`,details:[['One-third fence height',fmt(h/3)+' ft'],['Entered frost depth',fmt(f)+' ft'],['Hole diameter',d+' in'],['Method','Greater of one-third fence height or entered frost depth; verify local requirements.']]}}
  if(p==='joist'){let s=positive(v,'span'),space=positive(v,'spacing')/12,len=positive(v,'length');let count=Math.ceil(len/space)+1;return {primary:`${count} joists (layout estimate)`,details:[['Joist count',count],['On-center spacing',fmt(space*12)+' in'],['Span to verify',s+' ft'],['Note','This estimates layout count only; it does not size joists or verify structural capacity.']]}}
  if(p==='fence'){let l=positive(v,'length'),s=positive(v,'spacing'),rails=positive(v,'rails'),pw=positive(v,'picket_width')/12,gap=num(v,'gap')/12;if(!Number.isInteger(rails)||rails>20)throw Error('Rails per section must be a whole number from 1 to 20.');if(gap<0)throw Error('Picket gap cannot be negative.');let spans=Math.ceil(l/s),posts=spans+1,pickets=Math.ceil(l/(pw+gap));return {primary:`${posts} posts (layout estimate)`,details:[['Fence spans',spans],['Posts',posts],['Rails',spans*rails],['Pickets',pickets],['Assumption','Straight fence run with evenly spaced posts; gates, corners, and end details are not included.']]}}
  if(p==='beam_load'){let L=positive(v,'span'),w=positive(v,'uniform_load'),M=w*L*L/8,R=w*L/2;return {primary:`${fmt(M)} lb-ft maximum moment`,details:[['Maximum support reaction',fmt(R)+' lb'],['Maximum bending moment',fmt(M)+' lb-ft'],['Total uniform load',fmt(w*L)+' lb'],['Model','Simply supported beam with uniform load; no capacity or code verification.']]}}
  if(p==='brick'){let a=positive(v,'area'),brickLength=positive(v,'brick_length'),brickHeight=positive(v,'brick_height'),joint=positive(v,'joint'),l=(brickLength+joint)/12,h=(brickHeight+joint)/12,w=num(v,'waste');if(joint>=Math.min(brickLength,brickHeight))throw Error('Mortar joint thickness must be smaller than both brick face dimensions.');if(w<0||w>100)throw Error('Waste allowance must be between 0 and 100%.');let base=a/(l*h),count=Math.ceil(base*(1+w/100));return {primary:`${count.toLocaleString('en-US')} bricks (estimate)`,details:[['Wall area',a+' sq ft'],['Face module including joint',fmt(l*h)+' sq ft'],['Base quantity',Math.ceil(base)],['With waste',w+'%']]}}
  if(p==='board_batten'){let w=positive(v,'width'),h=positive(v,'height'),space=positive(v,'spacing')/12,face=positive(v,'batten_width')/12,count=Math.ceil(w/space)+1;return {primary:`${count} battens`,details:[['Wall area',fmt(w*h)+' sq ft'],['Batten count',count],['Approximate batten face coverage',fmt(count*face*h)+' sq ft'],['Spacing',space*12+' in on center']]}}
  if(p==='wall_cover'){let l=positive(v,'length'),h=positive(v,'height'),cov=positive(v,'coverage'),w=num(v,'waste');if(w<0||w>100)throw Error('Waste allowance must be between 0 and 100%.');let a=l*h,units=Math.ceil(a/cov*(1+w/100));return {primary:`${units} coverage units`,details:[['Wall area',fmt(a)+' sq ft'],['Base units',fmt(a/cov)],['Waste allowance',w+'%'],['Total area with waste',fmt(a*(1+w/100))+' sq ft']]}}
  if(p==='square_yards'){let a=positive(v,'length'),b=positive(v,'width'),sqft=a*b;return {primary:`${fmt(sqft/9)} square yards`,details:[['Area',fmt(sqft)+' sq ft'],['Square yards',fmt(sqft/9)],['Formula','Length × width ÷ 9']]}}
  if(p==='snow'){let area=positive(v,'area'),pg=positive(v,'ground'),ce=positive(v,'exposure'),ct=positive(v,'thermal'),cs=num(v,'slope');if(ce<0.8||ce>1.2)throw Error('Exposure factor Ce must be between 0.8 and 1.2 for the supported ASCE 7-22 surface categories.');if(ct<0.85||ct>1.3)throw Error('Thermal factor Ct must be between 0.85 and 1.3 for the supported ASCE 7-22 conditions.');if(cs<0||cs>1)throw Error('Slope factor Cs must be between 0 and 1; use the applicable code curve for the roof condition.');let pf=.7*ce*ct*pg,roof=pf*cs;return {primary:`${fmt(roof)} psf estimated sloped-roof snow load`,details:[['Flat-roof balanced snow load (pf)',fmt(pf)+' psf'],['Sloped-roof balanced snow load (ps)',fmt(roof)+' psf'],['Total load over entered plan area',fmt(roof*area)+' lb'],['Ground snow load (Pg)',pg+' psf'],['Method','Simplified ASCE/SEI 7-22 equations 7.3-1 and 7.4-1; minimum loads and other load cases are not checked.']]}}


  if(p==='substitution'||p==='elimination'){
    const a=num(v,'a1'),b=num(v,'b1'),c=num(v,'c1'),d=num(v,'a2'),e=num(v,'b2'),f=num(v,'c2');
    // Scale each equation by its largest variable coefficient. This keeps
    // coefficient comparisons dimensionless and avoids a squared-scale epsilon.
    const normalize=(x,y,z)=>{
      const scale=Math.max(Math.abs(x),Math.abs(y));
      return scale===0?{x:0,y:0,z,scale:0}:{x:x/scale,y:y/scale,z:z/scale,scale};
    };
    const r1=normalize(a,b,c),r2=normalize(d,e,f);
    const constantOnly=(r)=>r.scale===0;
    const constantTol=(z)=>1e-12*Math.max(1,Math.abs(z));
    if(constantOnly(r1)||constantOnly(r2)){
      const bad=(constantOnly(r1)&&Math.abs(c)>constantTol(c))||(constantOnly(r2)&&Math.abs(f)>constantTol(f));
      if(bad)return {primary:'No solution',details:[['Classification','Inconsistent equations'],['Explanation','At least one equation reduces to 0 = a nonzero constant.']]};
      if(constantOnly(r1)&&constantOnly(r2))return {primary:'Infinitely many solutions',details:[['Classification','Both equations reduce to 0 = 0'],['Explanation','Neither equation restricts x or y, so every ordered pair is a solution.']]};
      // A single zero row contributes no restriction; the other row is one line.
      return {primary:'Infinitely many solutions',details:[['Classification','One redundant equation'],['Explanation','The remaining equation describes a line containing infinitely many ordered pairs.']]};
    }
    const det=r1.x*r2.y-r1.y*r2.x;
    if(Math.abs(det)<=1e-12){
      // Normalize by a signed dominant coefficient and compare the constants.
      const pivot1=Math.abs(r1.x)>=Math.abs(r1.y)?r1.x:r1.y;
      const pivot2=Math.abs(r2.x)>=Math.abs(r2.y)?r2.x:r2.y;
      const u1=[r1.x/pivot1,r1.y/pivot1,r1.z/pivot1];
      const u2=[r2.x/pivot2,r2.y/pivot2,r2.z/pivot2];
      const same=Math.abs(u1[0]-u2[0])<=1e-10&&Math.abs(u1[1]-u2[1])<=1e-10&&Math.abs(u1[2]-u2[2])<=1e-10*Math.max(1,Math.abs(u1[2]),Math.abs(u2[2]));
      return {primary:same?'Infinitely many solutions':'No solution',details:[['Classification',same?'Dependent equations':'Inconsistent equations'],['Equation 1',`${a}x + ${b}y = ${c}`],['Equation 2',`${d}x + ${e}y = ${f}`],['Explanation',same?'Both equations describe the same line.':'The equations describe distinct parallel lines.']]};
    }
    let x,y,steps=[];
    if(p==='substitution'){
      // Select the strongest nonzero pivot, isolate that variable, substitute
      // into the other original equation, then back-substitute.
      const candidates=[{row:r1,other:r2,index:1},{row:r2,other:r1,index:2}];
      candidates.sort((u,v)=>Math.max(Math.abs(v.row.x),Math.abs(v.row.y))-Math.max(Math.abs(u.row.x),Math.abs(u.row.y)));
      const chosen=candidates[0],q=chosen.row,o=chosen.other;
      if(Math.abs(q.x)>=Math.abs(q.y)){
        // x = (z - y*ycoef) / xcoef
        const coefficient=o.y-o.x*q.y/q.x, rhs=o.z-o.x*q.z/q.x;
        if(Math.abs(coefficient)<=1e-14)throw Error('The system is too ill-conditioned for a reliable substitution result.');
        y=rhs/coefficient;x=(q.z-q.y*y)/q.x;
        steps=[['Step 1 — isolate x',`x = (${fmt(q.z)} − ${fmt(q.y)}y) / ${fmt(q.x)}`],['Step 2 — substitute into the other equation',`${o.x} × (${q.z} − ${q.y}y) / ${q.x} + ${o.y}y = ${o.z}`],['Step 3 — solve for y',`${fmt(coefficient)}y = ${fmt(rhs)}; y = ${fmt(y)}`],['Step 4 — back-substitute for x',`x = ${fmt(x)}`]];
      }else{
        const coefficient=o.x-o.y*q.x/q.y, rhs=o.z-o.y*q.z/q.y;
        if(Math.abs(coefficient)<=1e-14)throw Error('The system is too ill-conditioned for a reliable substitution result.');
        x=rhs/coefficient;y=(q.z-q.x*x)/q.y;
        steps=[['Step 1 — isolate y',`y = (${q.z} − ${q.x}x) / ${q.y}`],['Step 2 — substitute into the other equation',`${o.x}x + ${o.y} × (${q.z} − ${q.x}x) / ${q.y} = ${o.z}`],['Step 3 — solve for x',`${fmt(coefficient)}x = ${fmt(rhs)}; x = ${fmt(x)}`],['Step 4 — back-substitute for y',`y = ${fmt(y)}`]];
      }
    }else{
      // Eliminate y when both equations contain it; otherwise eliminate x.
      if(Math.abs(r1.y)>1e-14||Math.abs(r2.y)>1e-14){
        const m1=r2.y,m2=-r1.y,A=r1.x*m1+r2.x*m2,C=r1.z*m1+r2.z*m2;
        if(Math.abs(A)<=1e-14)throw Error('The system is too ill-conditioned for a reliable elimination result.');
        x=C/A;y=Math.abs(r1.y)>1e-14?(r1.z-r1.x*x)/r1.y:(r2.z-r2.x*x)/r2.y;
        steps=[['Step 1 — multiply equation 1',`Multiply the normalized equation by ${fmt(m1)}.`],['Step 2 — multiply equation 2',`Multiply the normalized equation by ${fmt(m2)}.`],['Step 3 — add to eliminate y',`${fmt(A)}x = ${fmt(C)}; x = ${fmt(x)}.`],['Step 4 — back-substitute',`Substitute x into an original equation to obtain y = ${fmt(y)}.`]];
      }else{
        const m1=r2.x,m2=-r1.x,B=r1.y*m1+r2.y*m2,C=r1.z*m1+r2.z*m2;
        if(Math.abs(B)<=1e-14)throw Error('The system is too ill-conditioned for a reliable elimination result.');
        y=C/B;x=Math.abs(r1.x)>1e-14?(r1.z-r1.y*y)/r1.x:(r2.z-r2.y*y)/r2.x;
        steps=[['Step 1 — multiply equation 1',`Multiply the normalized equation by ${fmt(m1)}.`],['Step 2 — multiply equation 2',`Multiply the normalized equation by ${fmt(m2)}.`],['Step 3 — add to eliminate x',`${fmt(B)}y = ${fmt(C)}; y = ${fmt(y)}.`],['Step 4 — back-substitute',`Substitute y into an original equation to obtain x = ${fmt(x)}.`]];
      }
    }
    if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('The result is outside the reliable numeric range.');
    const residual1=a*x+b*y-c,residual2=d*x+e*y-f;
    const tolerance=(aa,bb,cc)=>1e-9*Math.max(1,Math.abs(cc),Math.abs(aa*x),Math.abs(bb*y));
    if(Math.abs(residual1)>tolerance(a,b,c)||Math.abs(residual2)>tolerance(d,e,f))throw Error('A stable solution could not be verified against both original equations. Check the coefficient sizes.');
    steps.push(['Step 5 — verify equation 1',`${fmt(a*x+b*y)} = ${fmt(c)}`],['Step 6 — verify equation 2',`${fmt(d*x+e*y)} = ${fmt(f)}`]);
    return {primary:`x = ${fmt(x)}, y = ${fmt(y)}`,details:[...steps,['Method',p==='substitution'?'Substitution: isolate, substitute, solve, and back-substitute.':'Elimination: scale equations, cancel a variable, solve, and back-substitute.']]};
  }

  if(p==='foil'){let a=num(v,'a'),b=num(v,'b'),c=num(v,'c'),d=num(v,'d');return {primary:`${fmt(a*c)}x² + ${fmt(a*d+b*c)}x + ${fmt(b*d)}`,details:[['First product (a × c)',fmt(a*c)],['Outer + inner (a × d + b × c)',fmt(a*d+b*c)],['Last product (b × d)',fmt(b*d)],['Expression',`(${a}x + ${b})(${c}x + ${d})`]]}}
  if(p==='synthetic'){let rawCoefficients=String(v.coefficients??'').trim();if(!rawCoefficients)throw Error('Enter at least two comma-separated numeric coefficients, highest power first.');let coeff=rawCoefficients.split(',').map(x=>Number(x.trim()));let r=num(v,'root');if(coeff.length<2||coeff.length>101||coeff.some(x=>!Number.isFinite(x)||Math.abs(x)>MAX_INPUT_MAGNITUDE))throw Error('Enter 2–101 finite coefficients between -1,000,000,000,000 and 1,000,000,000,000, highest power first.');let out=[coeff[0]];for(let i=1;i<coeff.length;i++)out.push(coeff[i]+out[i-1]*r);let rem=out.pop();return {primary:`Remainder: ${fmt(rem)}`,details:[['Quotient coefficients',out.map(fmt).join(', ')],['Remainder',fmt(rem)],['Divisor',`x − (${r})`]]}}
  if(p==='blocks'){let a=positive(v,'area'),l=positive(v,'block_length')/12,h=positive(v,'block_height')/12,w=num(v,'waste');if(w<0||w>100)throw Error('Waste allowance must be between 0 and 100%.');let count=Math.ceil(a/(l*h)*(1+w/100));return {primary:`${count.toLocaleString('en-US')} blocks`,details:[['Wall area',a+' sq ft'],['Block face area',fmt(l*h)+' sq ft'],['Base block count',Math.ceil(a/(l*h))],['With waste',w+'%']]}}
  if(p==='framing'){let l=positive(v,'length'),spacing=positive(v,'spacing')/12,w=num(v,'waste');if(w<0||w>100)throw Error('Extra allowance must be between 0 and 100%.');let base=Math.ceil(l/spacing)+1,total=Math.ceil(base*(1+w/100));return {primary:`${total} studs (layout estimate)`,details:[['Base layout count',base],['Extra allowance',w+'%'],['Stud spacing',spacing*12+' in']]}}
  if(p==='stain'){let a=positive(v,'area'),cov=positive(v,'coverage'),coats=positive(v,'coats'),w=num(v,'waste');if(!Number.isInteger(coats)||coats>10||w<0||w>100)throw Error('Use 1–10 coats and a waste allowance from 0–100%.');let gallons=a/cov*coats*(1+w/100);return {primary:`${fmt(gallons)} gallons`,details:[['Base gallons',fmt(a/cov*coats)],['Coats',coats],['Waste allowance',w+'%']]}}
  if(p==='angle'){let a=num(v,'angle');if(a<=0||a>=180)throw Error('Enter an included corner angle greater than 0° and less than 180°.');let saw=(180-a)/2;return {primary:`${fmt(saw)}° saw setting per piece`,details:[['Included corner angle',fmt(a)+'°'],['Miter cut angle for each mating piece',fmt(saw)+'°'],['Formula','(180° − included corner angle) ÷ 2'],['Assumption','Symmetrical joint: both pieces receive equal cuts measured from a square crosscut.']]}}
  if(p==='drain'){
    const l=positive(v,'length'),slope=num(v,'slope'),w=positive(v,'width')/12,d=positive(v,'depth')/12;
    const pipe=positive(v,'pipe_diameter')/12,density=positive(v,'gravel_density'),waste=num(v,'waste');
    if(slope<0||slope>100||waste<0||waste>100)throw Error('Slope and gravel allowance must each be between 0 and 100%.');
    if(pipe>w+1e-12||pipe>d+1e-12)throw Error('Pipe outside diameter must fit within both trench width and trench depth.');
    const excavation=l*w*d, pipeVol=Math.PI*(pipe/2)**2*l;
    if(pipeVol>excavation+1e-10*Math.max(1,excavation))throw Error('Pipe displacement exceeds the trench volume. Check the pipe and trench dimensions.');
    const gravel=Math.max(0,excavation-pipeVol), adjusted=gravel*(1+waste/100), drop=l*slope/100;
    return {primary:`${fmt(adjusted/27)} cubic yards of gravel`,details:[
      ['Trench excavation',fmt(excavation)+' cubic ft ('+fmt(excavation/27)+' yd³)'],
      ['Pipe run',fmt(l)+' ft'],['Pipe displacement',fmt(pipeVol)+' cubic ft'],
      ['Net gravel volume',fmt(gravel)+' cubic ft'],['Gravel with allowance',fmt(adjusted)+' cubic ft'],
      ['Estimated gravel weight',fmt(adjusted*density)+' lb'],['Slope drop',fmt(drop)+' ft ('+fmt(drop*12)+' in)'],
      ['Excludes','Filter fabric, fittings, cleanouts, trench irregularity and bedding details.']
    ]};
  }
  if(p==='psi_gpm'){let psi=positive(v,'psi'),cv=positive(v,'coefficient'),sg=positive(v,'specific_gravity'),gpm=cv*Math.sqrt(psi/sg);return {primary:`${fmt(gpm)} GPM (Cv estimate)`,details:[['Pressure differential across valve',psi+' psi'],['Valve flow coefficient (Cv)',cv],['Fluid specific gravity',sg],['Formula','Q = Cv × √(ΔP / SG)'],['Scope','Liquid-flow valve estimate under the Cv equation; pipe diameter is not part of this equation.']]}}

  if(p==='pool'){
    const shape=String(v.shape||''),shallow=positive(v,'shallow_depth'),deep=positive(v,'deep_depth'),avg=(shallow+deep)/2;
    if(deep<shallow)throw Error('Deep-end depth must be greater than or equal to shallow-end depth.');
    let area;
    if(shape==='rectangle')area=positive(v,'length')*positive(v,'width');
    else if(shape==='circle'){const r=positive(v,'diameter')/2;area=Math.PI*r*r;}
    else if(shape==='oval'){const a=positive(v,'length')/2,b=positive(v,'width')/2;area=Math.PI*a*b;}
    else throw Error('Choose rectangular, circular, or oval pool shape.');
    const vol=area*avg,gallons=vol*7.48052;
    return {primary:`${fmt(gallons)} US gallons`,details:[
      ['Plan area',fmt(area)+' sq ft'],['Average water depth',fmt(avg)+' ft'],
      ['Volume',fmt(vol)+' cubic ft'],['Capacity',fmt(gallons)+' US gallons'],
      ['Capacity',fmt(vol*28.3168466)+' liters'],
      ['Depth method','Average of shallow- and deep-end depths; assumes a uniformly sloped floor.'],
      ['Limit','Steps, benches, shelves and irregular outlines are not modeled.']
    ]};
  }
  if(p==='volume'||p==='circle_volume'){let d=positive(v,'depth'),vol;if(p==='volume'){let l=positive(v,'length'),w=positive(v,'width');vol=l*w*d}else{let dia=positive(v,'diameter');vol=Math.PI*(dia/2)**2*d}return {primary:`${fmt(vol*7.48052)} US gallons`,details:[['Volume',fmt(vol)+' cubic ft'],['US gallons',fmt(vol*7.48052)],['Liters',fmt(vol*28.3168466)]]}}
  if(p==='pond'||p==='tank'){const shape=String(v.shape||'');const d=positive(v,'depth');let vol;if((p==='pond'&&shape==='circle')||(p==='tank'&&shape==='cylinder')){const dia=positive(v,'diameter');vol=Math.PI*(dia/2)**2*d}else if((p==='pond'&&shape==='rectangle')||(p==='tank'&&shape==='rectangular')){vol=positive(v,'length')*positive(v,'width')*d}else throw Error('Choose a supported tank or pond shape.');return {primary:`${fmt(vol*7.48052)} US gallons`,details:[['Shape',shape],['Volume',fmt(vol)+' cubic ft'],['US gallons',fmt(vol*7.48052)],['Liters',fmt(vol*28.3168466)],['Method','Uses inside dimensions and average / usable water depth.']]}}
  if(p==='asphalt'){let l=positive(v,'length'),w=positive(v,'width'),depth=positive(v,'depth')/12,density=positive(v,'density'),waste=num(v,'waste');if(waste<0||waste>100)throw Error('Extra material allowance must be between 0 and 100%.');let area=l*w,base=area*depth,adjusted=base*(1+waste/100),tons=adjusted*density/2000;return {primary:`${fmt(tons)} short tons of asphalt`,details:[['Paved area',fmt(area)+' sq ft'],['Compacted volume',fmt(base)+' cubic ft'],['Volume with allowance',fmt(adjusted/27)+' cubic yards'],['Selected bulk density',density+' lb/ft³'],['Estimated tonnage',fmt(tons)+' short tons'],['Waste allowance',waste+'%']]}}
  if(p==='lumber'){let len=positive(v,'length'),width=positive(v,'width'),thick=positive(v,'thickness'),qty=positive(v,'quantity'),waste=num(v,'waste');if(!Number.isInteger(qty)||qty>100000)throw Error('Board quantity must be a whole number up to 100,000.');if(waste<0||waste>100)throw Error('Waste allowance must be between 0 and 100%.');let each=thick*width*len/12,total=each*qty;return {primary:`${fmt(total*(1+waste/100))} board feet`,details:[['Board feet per piece',fmt(each)],['Board quantity',qty],['Base board feet',fmt(total)],['With allowance',fmt(total*(1+waste/100))+' board feet'],['Formula','Thickness (in) × width (in) × length (ft) ÷ 12']]}}
  if(p==='mortar'){
    const area=positive(v,'area'),bl=positive(v,'brick_length'),bh=positive(v,'brick_height'),unitDepth=positive(v,'unit_depth'),joint=positive(v,'joint'),wall=positive(v,'wall_thickness'),waste=num(v,'waste'),yieldBag=positive(v,'yield_per_bag');
    if(waste<0||waste>100||joint>=Math.min(bl,bh))throw Error('Check waste percentage and ensure joint thickness is smaller than the masonry unit.');
    if(unitDepth>wall)throw Error('Masonry unit depth cannot exceed the entered wall thickness.');
    const module=((bl+joint)*(bh+joint))/144,units=Math.ceil(area/module),gross=area*wall/12,unitVol=units*bl*bh*unitDepth/1728,mortar=Math.max(0,gross-unitVol),total=mortar*(1+waste/100),bags=Math.ceil(total/yieldBag);
    return {primary:`${fmt(total)} cubic ft of mortar (about ${bags} bags)`,details:[
      ['Estimated masonry units',units],['Gross wall volume',fmt(gross)+' cubic ft'],
      ['Masonry unit depth',unitDepth+' in'],['Masonry unit volume',fmt(unitVol)+' cubic ft'],['Base mortar volume',fmt(mortar)+' cubic ft'],
      ['Mortar with waste',fmt(total)+' cubic ft'],['Manufacturer yield entered',yieldBag+' cubic ft per bag'],
      ['Estimated bags',bags],['Important','Replace the yield with the exact product label or technical data sheet.']
    ]};
  }
  if(p==='insulation'){let area=positive(v,'area'),coverage=positive(v,'coverage'),target=positive(v,'target_r'),per=positive(v,'batt_r'),waste=num(v,'waste');if(waste<0||waste>100)throw Error('Cutting allowance must be between 0 and 100%.');let layers=Math.ceil(target/per),packages=Math.ceil(area*layers/coverage*(1+waste/100));return {primary:`${packages} packages (estimate)`,details:[['Insulated area',fmt(area)+' sq ft'],['Approximate layers needed',layers],['Nominal R-value per layer',per],['Nominal combined R-value',fmt(layers*per)],['Coverage with layers',fmt(area*layers)+' sq ft-layer'],['Packages including allowance',packages],['Assumption','Each package covers the stated area for one layer; check the product label.']]}}
  if(p==='retaining_wall'){let l=positive(v,'length'),h=positive(v,'height'),t=positive(v,'thickness')/12,waste=num(v,'waste');if(waste<0||waste>100)throw Error('Allowance must be between 0 and 100%.');let gross=l*h*t,total=gross*(1+waste/100);return {primary:`${fmt(total/27)} cubic yards (material volume estimate)`,details:[['Wall face area',fmt(l*h)+' sq ft'],['Average thickness',fmt(t*12)+' in'],['Base volume',fmt(gross)+' cubic ft'],['Volume with allowance',fmt(total)+' cubic ft'],['With allowance',fmt(total/27)+' cubic yards'],['Scope','Rectangular quantity estimate only; no structural or geotechnical design.']]}}

  if(p==='construction_area'){
    const l=positive(v,'length'),w=positive(v,'width'),depthIn=positive(v,'depth'),waste=num(v,'waste');
    if(waste<0||waste>100)throw Error('Waste allowance must be between 0 and 100%.');
    const area=l*w,base=area*(depthIn/12),total=base*(1+waste/100);
    return {primary:`${fmt(total/27)} cubic yards`,details:[
      ['Coverage area',fmt(area)+' sq ft'],['Entered layer depth',depthIn+' in'],
      ['Base volume',fmt(base)+' cubic ft'],['Volume with waste',fmt(total)+' cubic ft'],
      ['Waste allowance',waste+'%'],['Formula','Length × width × depth (in ÷ 12), then apply allowance once.']
    ]};
  }
  throw Error(`No calculation model is configured for calculator profile: ${p}.`);
}


function assertFiniteOutput(value, path = 'result', maxMagnitude = MAX_INPUT_MAGNITUDE) {
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw Error('The calculation exceeds the supported numeric range. Reduce the input values and try again.');
  }
  if (typeof value === 'string') {
    if (/\b(?:Infinity|NaN)\b/.test(value)) {
      throw Error('The calculation exceeds the supported numeric range. Reduce the input values and try again.');
    }
    const numericTokens = value.includes('#') ? [] : (value.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []);
    if (numericTokens.some(token => Math.abs(Number(token)) > maxMagnitude)) {
      throw Error('The calculation exceeds the supported numeric range. Reduce the input values and try again.');
    }
  }
  if (Array.isArray(value)) value.forEach((item, index) => assertFiniteOutput(item, `${path}[${index}]`, maxMagnitude));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => assertFiniteOutput(item, `${path}.${key}`, maxMagnitude));
}

export function calculate(calculator, values) {
  const result = calculateInternal(calculator, values || {});
  assertFiniteOutput(result, 'result', calculator?.profile === 'dbm' ? Number.MAX_VALUE : MAX_INPUT_MAGNITUDE);
  return result;
}
