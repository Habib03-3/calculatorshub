import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { calculate } from '../src/lib/calculations.js';
import { getHiddenFieldKeys } from '../src/lib/conditional-fields.js';

const calculators = JSON.parse(fs.readFileSync(new URL('../src/data/calculators.json', import.meta.url), 'utf8'));
const byName = name => calculators.find(item => item.name === name);
const defaults = calculator => Object.fromEntries(calculator.inputs.map(input => [input.key, input.default]));
const near = (actual, expected, tolerance = 1e-4) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} not within ${tolerance} of ${expected}`);

test('keyword dataset contains all 50 unique calculator records and preserves source metrics', () => {
  assert.equal(calculators.length, 50);
  assert.equal(new Set(calculators.map(c => c.slug)).size, 50);
  for (const c of calculators) {
    for (const key of ['keyword','category','volumeUS','kd','cpcUSD','competitiveDensity','intent','serpFeatures','priorityTier','sourceBatch']) assert.ok(key in c, `${c.name} missing ${key}`);
  }
});

test('every calculator executes with its supplied default inputs', () => {
  for (const calculator of calculators) { const output=calculate(calculator, defaults(calculator)); assert.ok(output.primary, calculator.name); assert.ok(!/Infinity|NaN/.test(JSON.stringify(output)), `${calculator.name} returned a non-finite display value`); }
});

test('simplifying radicals extracts square factors and handles perfect squares', () => {
  assert.equal(calculate(byName('Simplifying Radicals Calculator'), {number:72}).primary, '6√2');
  assert.equal(calculate(byName('Simplifying Radicals Calculator'), {number:81}).primary, '9');
  assert.equal(calculate(byName('Simplifying Radicals Calculator'), {number:0}).primary, '0');
  assert.throws(() => calculate(byName('Simplifying Radicals Calculator'), {number:-9}), /whole number/);
});

test('lumber calculator returns board feet, not generic cubic yards', () => {
  const out = calculate(byName('Lumber Calculator'), {length:8,width:6,thickness:2,quantity:10,waste:0});
  assert.equal(out.primary, '80 board feet');
  assert.throws(() => calculate(byName('Lumber Calculator'), {length:8,width:6,thickness:2,quantity:1.5,waste:0}), /whole number/);
});

test('mortar estimate uses masonry units, wall thickness and joint dimensions', () => {
  const out = calculate(byName('Mortar Calculator'), {area:100,brick_length:16,brick_height:8,joint:0.375,wall_thickness:8,unit_depth:8,waste:0,yield_per_bag:0.6});
  near(Number(out.details.find(x => x[0] === 'Base mortar volume')[1].split(' ')[0]), 3.8519, 0.01);
  assert.throws(() => calculate(byName('Mortar Calculator'), {area:100,brick_length:8,brick_height:8,joint:8,wall_thickness:8,unit_depth:8,waste:0,yield_per_bag:0.6}), /joint/);
});

test('insulation package count accounts for coverage, target R-value and layers', () => {
  const out = calculate(byName('Insulation Calculator'), {area:400,coverage:40,target_r:30,batt_r:15,waste:0});
  assert.equal(out.primary, '20 packages (estimate)');
  assert.throws(() => calculate(byName('Insulation Calculator'), {area:400,coverage:0,target_r:30,batt_r:15,waste:0}), /Enter a value|greater than zero/);
});

test('asphalt estimates compacted volume and configurable-density short tons', () => {
  const out = calculate(byName('Asphalt Calculator'), {length:10,width:10,depth:3,density:150,waste:0});
  // 100 sq ft × 0.25 ft × 150 lb/ft³ ÷ 2,000 lb/short ton = 1.875 tons.
  assert.equal(out.primary, '1.875 short tons of asphalt');
  assert.throws(() => calculate(byName('Asphalt Calculator'), {length:10,width:10,depth:3,density:-1,waste:0}), /Enter a value|greater than zero/);
});

test('miter calculator returns the correct symmetrical saw setting for symmetrical joints', () => {
  assert.equal(calculate(byName('Miter Angle Calculator'), {angle:90}).primary, '45° saw setting per piece');
  assert.equal(calculate(byName('Miter Angle Calculator'), {angle:120}).primary, '30° saw setting per piece');
  assert.throws(() => calculate(byName('Miter Angle Calculator'), {angle:180}), /included corner angle/);
});

test('Navy body-fat men’s equation does not require an unused hip measurement', () => {
  const c = byName('Navy Body Fat Calculator');
  const values = {equation:'men',height:70,neck:15,waist:34,hip:''};
  assert.match(calculate(c, values).primary, /estimated body fat/);
  assert.throws(() => calculate(c, {...values,equation:'women'}), /Enter a value|greater than zero/);
});

test('heart-rate reserve method actually uses resting heart rate', () => {
  const a = calculate(byName('Heart Rate Zone Calculator'), {age:40,resting:60,intensity_low:60,intensity_high:80});
  const b = calculate(byName('Heart Rate Zone Calculator'), {age:40,resting:80,intensity_low:60,intensity_high:80});
  assert.equal(a.primary, '132–156 bpm');
  assert.equal(b.primary, '140–160 bpm');
  assert.notEqual(a.primary, b.primary);
});

test('glycemic load subtracts dietary fiber once from total carbohydrate', () => {
  const out = calculate(byName('Glycemic Load Calculator'), {carbs:40,fiber:10,gi:50});
  assert.equal(out.primary, 15);
  assert.equal(out.details.find(x => x[0] === 'Available carbohydrate')[1], '30 g');
  assert.throws(() => calculate(byName('Glycemic Load Calculator'), {carbs:10,fiber:11,gi:50}), /no greater than/);
});

test('pond supports circular and rectangular geometry', () => {
  const c = byName('Pond Volume Calculator');
  const circle = calculate(c, {shape:'circle',diameter:10,length:12,width:8,depth:4});
  const rect = calculate(c, {shape:'rectangle',diameter:10,length:10,width:10,depth:4});
  near(Number(circle.details.find(x => x[0] === 'Volume')[1].split(' ')[0]), Math.PI*25*4);
  assert.equal(rect.primary, '2992.208 US gallons');
});

test('tank supports rectangular and vertical cylindrical geometry', () => {
  const c = byName('Tank Volume Calculator');
  assert.equal(calculate(c, {shape:'rectangular',length:10,width:8,diameter:6,depth:4}).primary, '2393.7664 US gallons');
  const cylinder = calculate(c, {shape:'cylinder',length:10,width:8,diameter:6,depth:4});
  near(Number(cylinder.details.find(x => x[0] === 'Volume')[1].split(' ')[0]), Math.PI*9*4);
});

test('retaining wall estimates length × height × average thickness', () => {
  const out = calculate(byName('Retaining Wall Calculator'), {length:10,height:4,thickness:12,waste:0});
  assert.equal(out.primary, '1.4815 cubic yards (material volume estimate)');
  assert.match(out.details.find(x => x[0] === 'Scope')[1], /no structural/);
});

test('PSI to GPM uses pressure differential and specific gravity in Cv formula', () => {
  const out = calculate(byName('Psi To Gpm'), {psi:36,coefficient:2,specific_gravity:4});
  assert.equal(out.primary, '6 GPM (Cv estimate)');
  assert.throws(() => calculate(byName('Psi To Gpm'), {psi:36,coefficient:2,specific_gravity:0}), /Enter a value|greater than zero/);
});

test('snow load estimate follows simplified ASCE 7-22 flat and sloped roof equations', () => {
  const out = calculate(byName('Snow Load Calculator'), {area:1000,ground:30,exposure:1,thermal:1,slope:0.8});
  assert.equal(out.primary, '16.8 psf estimated sloped-roof snow load');
  assert.equal(out.details.find(x => x[0] === 'Flat-roof balanced snow load (pf)')[1], '21 psf');
  assert.throws(() => calculate(byName('Snow Load Calculator'), {area:1000,ground:30,exposure:0,thermal:1,slope:1}), /Enter a value|greater than zero/);
});

test('turkey thawing estimates match current FoodSafety.gov planning rates', () => {
  const fridge = calculate(byName('Turkey Thawing Calculator'), {weight:5,method:1});
  const cold = calculate(byName('Turkey Thawing Calculator'), {weight:5,method:2});
  assert.equal(fridge.primary, '1.1111 days (approx.)');
  assert.equal(cold.primary, '2.5 hours (approx.)');
});

test('roof truss calculator estimates symmetrical gable top-chord geometry only', () => {
  const out = calculate(byName('Roof Truss Calculator'), {span:24,rise:36});
  assert.equal(out.primary, '12.3693 ft top-chord length (each side)');
  assert.match(out.details.find(x => x[0] === 'Model')[1], /geometry only/);
});

test('existing conversion and math regressions remain correct', () => {
  assert.equal(calculate(byName('Dbm To Watts'), {dbm:30}).primary, '1 W');
  assert.equal(calculate(byName('Hex To Rgb'), {hex:'#0F8'}).primary, 'RGB(0, 255, 136)');
  assert.equal(calculate(byName('Pool Volume Calculator'), {shape:'rectangle',length:10,width:8,shallow_depth:4,deep_depth:4}).primary, '2393.7664 US gallons');
});


test('substitution method performs isolate, substitute, solve and back-substitute', () => {
  const c=byName('Substitution Method Calculator');
  const out=calculate(c,{a1:2,b1:1,c1:5,a2:1,b2:-1,c2:1});
  assert.equal(out.primary,'x = 2, y = 1');
  assert.match(out.details.find(x=>x[0].includes('substitute'))[0],/substitute/i);
  assert.equal(calculate(c,{a1:1,b1:1,c1:2,a2:2,b2:2,c2:4}).primary,'Infinitely many solutions');
  assert.equal(calculate(c,{a1:1,b1:1,c1:2,a2:2,b2:2,c2:5}).primary,'No solution');
  assert.equal(calculate(c,{a1:0,b1:2,c1:4,a2:3,b2:1,c2:5}).primary,'x = 1, y = 2');
});
test('elimination method scales equations, cancels a variable and back-substitutes', () => {
  const c=byName('Elimination Method Calculator');
  const out=calculate(c,{a1:2,b1:1,c1:5,a2:1,b2:-1,c2:1});
  assert.equal(out.primary,'x = 2, y = 1');
  assert.ok(out.details.some(x=>x[0].includes('eliminate')));
  assert.equal(calculate(c,{a1:1,b1:1,c1:2,a2:2,b2:2,c2:4}).primary,'Infinitely many solutions');
  assert.equal(calculate(c,{a1:1,b1:1,c1:2,a2:2,b2:2,c2:5}).primary,'No solution');
  assert.equal(calculate(c,{a1:0,b1:2,c1:4,a2:3,b2:1,c2:5}).primary,'x = 1, y = 2');
});
test('stone weight primary output is weight and includes both US ton and volume units', () => {
  const out=calculate(byName('Stone Weight Calculator'),{area:200,depth:3,density:100});
  assert.equal(out.primary,'5000 lb (2.5 US short tons)');
  assert.equal(out.details.find(x=>x[0]==='Volume')[1],'50 cubic ft');
  near(out.details.find(x=>x[0]==='Cubic yards')[1],50/27,0.0001);
});
test('French drain separates excavation, pipe displacement, gravel volume and slope', () => {
  const out=calculate(byName('French Drain Calculator'),{length:100,slope:1,width:12,depth:18,pipe_diameter:4,gravel_density:100,waste:0});
  near(Number(out.details.find(x=>x[0]==='Trench excavation')[1].split(' ')[0]),150);
  near(Number(out.details.find(x=>x[0]==='Pipe displacement')[1].split(' ')[0]),Math.PI*(4/24)**2*100);
  assert.equal(out.details.find(x=>x[0]==='Slope drop')[1],'1 ft (12 in)');
  assert.throws(()=>calculate(byName('French Drain Calculator'),{length:10,slope:1,width:12,depth:18,pipe_diameter:30,gravel_density:100,waste:0}),/Pipe outside diameter/);
});
test('mortar bag estimate uses entered manufacturer yield rather than fixed universal yield',()=>{
  const c=byName('Mortar Calculator');
  const a=calculate(c,{area:1000,brick_length:16,brick_height:8,joint:.375,wall_thickness:8,unit_depth:8,waste:0,yield_per_bag:.6});
  const b=calculate(c,{area:1000,brick_length:16,brick_height:8,joint:.375,wall_thickness:8,unit_depth:8,waste:0,yield_per_bag:.3});
  const bagsA=Number(a.details.find(x=>x[0]==='Estimated bags')[1]);
  const bagsB=Number(b.details.find(x=>x[0]==='Estimated bags')[1]);
  assert.ok(bagsB >= 1.9*bagsA && bagsB <= 2.1*bagsA);
});
test('every configured calculator profile has an explicit calculation model',()=>{
  assert.equal(calculators.length,50);
  for(const c of calculators) assert.ok(c.profile && typeof c.profile==='string',`${c.name} profile`);
});


test('pool volume handles rectangle, circle, oval and average variable depth',()=>{
  const c=byName('Pool Volume Calculator');
  const rect=calculate(c,{shape:'rectangle',length:20,width:10,shallow_depth:3,deep_depth:7});
  assert.equal(rect.primary,'7480.52 US gallons');
  const circle=calculate(c,{shape:'circle',diameter:10,shallow_depth:4,deep_depth:4});
  near(Number(circle.details.find(x=>x[0]==='Volume')[1].split(' ')[0]),Math.PI*25*4);
  const oval=calculate(c,{shape:'oval',length:20,width:10,shallow_depth:4,deep_depth:4});
  near(Number(oval.details.find(x=>x[0]==='Volume')[1].split(' ')[0]),Math.PI*10*5*4);
});
test('linear system methods support negative and decimal coefficients',()=>{
  const vals={a1:0.5,b1:-1.5,c1:-2,a2:2.5,b2:1.5,c2:8};
  const expected=calculate(byName('Substitution Method Calculator'),vals).primary;
  assert.equal(expected,calculate(byName('Elimination Method Calculator'),vals).primary);
  assert.match(expected,/x =/);
});


test('substitution classifies two all-zero inconsistent equations as no solution',()=>{
  const c=byName('Substitution Method Calculator');
  assert.equal(calculate(c,{a1:0,b1:0,c1:1,a2:0,b2:0,c2:2}).primary,'No solution');
  assert.equal(calculate(c,{a1:0,b1:0,c1:0,a2:0,b2:0,c2:0}).primary,'Infinitely many solutions');
});
test('substitution handles a redundant zero equation and dependent or inconsistent rows',()=>{
  const c=byName('Substitution Method Calculator');
  assert.equal(calculate(c,{a1:0,b1:0,c1:0,a2:2,b2:1,c2:5}).primary,'Infinitely many solutions');
  assert.equal(calculate(c,{a1:1,b1:2,c1:3,a2:2,b2:4,c2:6}).primary,'Infinitely many solutions');
  assert.equal(calculate(c,{a1:1,b1:2,c1:3,a2:2,b2:4,c2:7}).primary,'No solution');
});
test('substitution solves large differently scaled equations without Infinity',()=>{
  const out=calculate(byName('Substitution Method Calculator'),{a1:0,b1:1000,c1:2000,a2:100000000,b2:100000000,c2:300000000});
  assert.equal(out.primary,'x = 1, y = 2');
  assert.ok(!/Infinity|NaN/.test(out.primary));
});
test('substitution and elimination verify unique solutions with negative and decimal coefficients',()=>{
  for(const name of ['Substitution Method Calculator','Elimination Method Calculator']){
    const out=calculate(byName(name),{a1:-1.5,b1:2.25,c1:3,a2:4,b2:-.5,c2:7});
    assert.match(out.primary,/x = /); assert.match(out.primary,/y = /);
    assert.ok(out.details.some(x=>x[0]==='Step 5 — verify equation 1'));
  }
});
test('French drain requires pipe outside diameter to fit width and depth, equality is accepted',()=>{
  const c=byName('French Drain Calculator');
  assert.throws(()=>calculate(c,{length:10,slope:1,width:3,depth:18,pipe_diameter:4,gravel_density:100,waste:0}),/fit within both/);
  assert.throws(()=>calculate(c,{length:10,slope:1,width:12,depth:3,pipe_diameter:4,gravel_density:100,waste:0}),/fit within both/);
  const equal=calculate(c,{length:10,slope:1,width:4,depth:4,pipe_diameter:4,gravel_density:100,waste:0});
  assert.ok(Number(equal.details.find(x=>x[0]==='Net gravel volume')[1].split(' ')[0])>=0);
  assert.throws(()=>calculate(c,{length:10,slope:1,width:1000,depth:1000,pipe_diameter:1001,gravel_density:100,waste:0}),/fit within both|displacement/);
});
test('mortar uses separate masonry-unit depth and rejects a unit deeper than the wall',()=>{
  const c=byName('Mortar Calculator');
  const shallow=calculate(c,{area:100,brick_length:16,brick_height:8,joint:.375,wall_thickness:8,unit_depth:4,waste:0,yield_per_bag:.6});
  const full=calculate(c,{area:100,brick_length:16,brick_height:8,joint:.375,wall_thickness:8,unit_depth:8,waste:0,yield_per_bag:.6});
  const m1=Number(shallow.details.find(x=>x[0]==='Base mortar volume')[1].split(' ')[0]);
  const m2=Number(full.details.find(x=>x[0]==='Base mortar volume')[1].split(' ')[0]);
  assert.ok(m1>m2);
  assert.throws(()=>calculate(c,{area:100,brick_length:16,brick_height:8,joint:.375,wall_thickness:8,unit_depth:9,waste:0,yield_per_bag:.6}),/cannot exceed/);
});


test('all 50 calculator worked examples and SEO metadata are unique',()=>{
  assert.equal(new Set(calculators.map(c=>c.example)).size,50);
  assert.equal(new Set(calculators.map(c=>c.seoTitle)).size,50);
  assert.equal(new Set(calculators.map(c=>c.metaDescription)).size,50);
  for(const c of calculators){assert.ok(c.example && !c.example.includes('Change one input at a time'),`${c.name} generic example`);}
});

import { readFileSync } from 'node:fs';

test('conditional fields follow selected pool, pond, tank and Navy equation modes', () => {
  assert.deepEqual([...getHiddenFieldKeys('pool', {shape:'circle'})].sort(), ['length','width']);
  assert.deepEqual([...getHiddenFieldKeys('pool', {shape:'rectangle'})], ['diameter']);
  assert.deepEqual([...getHiddenFieldKeys('pond', {shape:'circle'})].sort(), ['length','width']);
  assert.deepEqual([...getHiddenFieldKeys('pond', {shape:'rectangle'})], ['diameter']);
  assert.deepEqual([...getHiddenFieldKeys('tank', {shape:'cylinder'})].sort(), ['length','width']);
  assert.deepEqual([...getHiddenFieldKeys('tank', {shape:'rectangular'})], ['diameter']);
  assert.deepEqual([...getHiddenFieldKeys('bodyfat', {equation:'men'})], ['hip']);
  assert.deepEqual([...getHiddenFieldKeys('bodyfat', {equation:'women'})], []);
});

test('calculator page resynchronizes conditional inputs after native reset defaults are restored', () => {
  const page = readFileSync(new URL('../src/pages/calculators/[slug].astro', import.meta.url), 'utf8');
  assert.match(page, /form\?\.addEventListener\('reset',[\s\S]*?requestAnimationFrame\(\(\) => syncConditionalFields\(\)\)/);
  assert.match(page, /input\.disabled = hide/);
});

test('all 50 records have distinct introductions, descriptions and non-generic example endings', () => {
  const records = calculators;
  assert.equal(records.length, 50);
  assert.equal(new Set(records.map(c => c.intro)).size, 50);
  assert.equal(new Set(records.map(c => c.description)).size, 50);
  for (const c of records) {
    assert.ok(c.intro.length > c.description.length, `${c.name}: intro should add context`);
    assert.ok(c.example && !c.example.includes('The result is an estimate for these entered values'), `${c.name}: generic example ending`);
    assert.ok(c.example.includes('Active inputs:'), `${c.name}: missing active input list`);
  }
});

test('worked examples omit inactive shape and equation fields', () => {
  const pool = byName('Pool Volume Calculator');
  const pond = byName('Pond Volume Calculator');
  const tank = byName('Tank Volume Calculator');
  const body = byName('Navy Body Fat Calculator');
  assert.match(pool.example, /Pool shape: Rectangular/);
  assert.doesNotMatch(pool.example, /Diameter \(circular pool\):/);
  assert.match(pond.example, /Pond shape: Circular/);
  assert.doesNotMatch(pond.example, /Inside length \(rectangular pond\):|Inside width \(rectangular pond\):/);
  assert.match(tank.example, /Tank shape: Rectangular/);
  assert.doesNotMatch(tank.example, /Inside diameter \(cylinder\):/);
  assert.match(body.example, /Equation set: Men's equation/);
  assert.doesNotMatch(body.example, /Hip circumference/);
});

test('each worked example records the same default result as the live calculation engine', () => {
  for (const c of calculators) {
    const defaults = Object.fromEntries(c.inputs.map(input => [input.key, input.default]));
    const expected = calculate(c, defaults).primary;
    assert.ok(c.example.includes(`Applying the defaults gives ${expected}.`), `${c.name}: example result mismatch`);
  }
});


test('required numeric fields reject empty strings instead of silently treating them as zero', () => {
  assert.throws(() => calculate(byName('Million To Lakh'), {million:''}), /Enter a value/);
  assert.throws(() => calculate(byName('Dbm To Watts'), {dbm:'   '}), /Enter a value/);
  assert.throws(() => calculate(byName('Simplifying Radicals Calculator'), {number:''}), /Enter a value/);
  assert.throws(() => calculate(byName('Metal Roof Cost Calculator'), {area:1200,rate:8,waste:''}), /Enter a value/);
});

test('numeric input magnitude and non-finite result guards reject extreme values', () => {
  assert.throws(() => calculate(byName('Square Yards Calculator'), {length:1e13,width:10}), /must be between/);
  assert.throws(() => calculate(byName('Beam Load Calculator'), {span:1e12,uniform_load:1e12}), /supported numeric range/);
});

test('fence rail count must be a whole number', () => {
  const c=byName('Fence Calculator');
  assert.throws(() => calculate(c,{length:100,spacing:8,rails:1.5,picket_width:5.5,gap:1.5}), /whole number/);
  assert.match(calculate(c,{length:100,spacing:8,rails:3,picket_width:5.5,gap:1.5}).primary,/posts/);
});

test('brick mortar joint must be smaller than both brick face dimensions', () => {
  const c=byName('Brick Calculator');
  assert.throws(() => calculate(c,{area:200,brick_length:8,brick_height:2.25,joint:9,waste:5}), /smaller than both/);
  assert.throws(() => calculate(c,{area:200,brick_length:8,brick_height:2.25,joint:2.25,waste:5}), /smaller than both/);
});

test('dBm low-power conversions retain nonzero precision', () => {
  const c=byName('Dbm To Watts');
  const minus50=calculate(c,{dbm:-50});
  const minus100=calculate(c,{dbm:-100});
  assert.match(minus50.primary,/e-/i);
  assert.match(minus100.primary,/e-/i);
  assert.notEqual(minus50.primary,'0 W');
  assert.notEqual(minus100.primary,'0 W');
  assert.equal(calculate(c,{dbm:200}).primary,'1.0000e+17 W');
});

test('snow estimator allows zero slope factor and restricts unsupported factors', () => {
  const c=byName('Snow Load Calculator');
  assert.equal(calculate(c,{area:1000,ground:30,exposure:1,thermal:1,slope:0}).primary,'0 psf estimated sloped-roof snow load');
  assert.throws(() => calculate(c,{area:1000,ground:30,exposure:1,thermal:1,slope:1.01}), /between 0 and 1/);
  assert.throws(() => calculate(c,{area:1000,ground:30,exposure:0.79,thermal:1,slope:1}), /between 0.8 and 1.2/);
  assert.throws(() => calculate(c,{area:1000,ground:30,exposure:1,thermal:1.31,slope:1}), /between 0.85 and 1.3/);
});

test('Navy women equation validates the combined waist-plus-hip measure, not waist alone', () => {
  const c=byName('Navy Body Fat Calculator');
  const result=calculate(c,{equation:'women',height:65,neck:14,waist:34,hip:40});
  assert.match(result.primary,/estimated body fat/);
  assert.throws(() => calculate(c,{equation:'women',height:65,neck:14,waist:13,hip:1}), /Waist plus hip/);
});

test('calculator page client script has unique imports and valid JavaScript syntax', () => {
  const source=fs.readFileSync(new URL('../src/pages/calculators/[slug].astro', import.meta.url),'utf8');
  const match=source.match(/<script>\s*([\s\S]*?)<\/script>/);
  assert.ok(match,'calculator client script exists');
  const client=match[1];
  const imports=client.match(/^\s*import\s+.*?;\s*$/gm)||[];
  const importedNames=imports.map(line => line.match(/\{\s*([^}]+)\s*\}/)?.[1]?.trim()).filter(Boolean);
  assert.equal(importedNames.filter(name => name==='getHiddenFieldKeys').length,1);
  const withoutImports=client.replace(/^\s*import\s+.*?;\s*$/gm,'');
  assert.doesNotThrow(() => new Function(withoutImports));
  assert.match(client,/requestAnimationFrame\(\(\) => syncConditionalFields\(\)\)/);
  assert.match(client,/addEventListener\('input', invalidateResult\)/);
  assert.match(client,/document\.querySelectorAll\('\[data-field-summary-key\]'\)/);
});

test('related calculator links are unique, valid and never self-referential', () => {
  const slugs=new Set(calculators.map(c=>c.slug));
  for(const c of calculators){
    assert.equal(new Set(c.relatedSlugs).size,c.relatedSlugs.length,`${c.name} has duplicate related links`);
    assert.ok(!c.relatedSlugs.includes(c.slug),`${c.name} links to itself`);
    for(const slug of c.relatedSlugs) assert.ok(slugs.has(slug),`${c.name} links to missing ${slug}`);
  }
});


test('every active calculator input rejects a blank value in its default mode', () => {
  for (const calculator of calculators) {
    const base=defaults(calculator);
    const hidden=getHiddenFieldKeys(calculator.profile,base);
    for (const input of calculator.inputs) {
      if (hidden.has(input.key) || input.options) continue;
      const values={...base,[input.key]:''};
      assert.throws(() => calculate(calculator,values), undefined, `${calculator.name}: blank ${input.key} should be rejected`);
    }
  }
});
