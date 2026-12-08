# FORMULA-REVIEW.md

**Project:** CalcucalculatorsHubs  | **Phase:** Final remediation  | **Review date:** 2026-12-08
**Source archive:** User-supplied CalculatorsHub project archive, with the Food index fix carried forward.

## Review scope and status

All 50 calculator records and their calculation-profile branches were inspected against `src/lib/calculations.js`, `src/data/calculators.json`, the existing tests, and independent arithmetic checks. The review checks algebraic correctness, units/conversions, rounding, input guards, assumptions, and reference availability. This is a source-and-mathematics desk review, **not** a signed professional engineering review, clinical validation, code-compliance certification, or field validation.

The implementation contains simplified quantity estimators and idealized mechanics models. Formula correctness within a stated model does not establish that the model represents a real project. All engineering/design tools remain estimates and require project-specific review. Health tools are educational estimates only.

## Source register

- **HR-01:** Tanaka, Monahan & Seals (2001), *Age-predicted maximal heart rate revisited*, JACC, PMID 11153730 — https://pubmed.ncbi.nlm.nih.gov/11153730
- **HR-02:** Mayo Clinic, *Exercise intensity: How to measure it* (HRR method) — https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/exercise-intensity/art-20046887
- **HF-01:** National Academies, *Assessing Fitness for Military Enlistment*, Chapter 5 — https://www.nationalacademies.org/read/11511/chapter/7
- **HF-02:** U.S. Navy Body Composition Assessment Guide — https://www.mynavyhr.navy.mil/Portals/55/Support/Culture%20Resilience/Physical/Guide_4-Body_Composition_Assessment_BCA_JAN_2023.pdf
- **SN-01:** International Code Council, *Demystifying Loads for Building Officials – 2024 IBC / ASCE 7-22* (Chapter 7 summary of equations and factors) — https://www.iccsafe.org/wp-content/uploads/DemystifyingLoads_24IBC_ASCE7-22_EC-85122-Part1.pdf
- **SN-02:** ASCE Hazard Tool — https://ascehazardtool.org/
- **TH-01:** FoodSafety.gov, Meat & Poultry Charts — https://www.foodsafety.gov/food-safety-charts/meat-poultry-charts
- **GL-01:** University of Sydney, Glycemic Index FAQ — https://glycemicindex.com/faqs/
- **CV-01:** International Society of Automation, Control Valve Primer, Chapter 5 — https://www.isa.org/getmedia/c37b8eb0-dbf9-4cb8-a29a-aac88db297a0/Baumann-ControlValvePrimer_Chapter5.pdf
- **BM-01:** Porter Pipe technical catalog, beam diagrams and common formulas — https://www.porterpipe.com/ASSETS/DOCUMENTS/ITEMS/EN/Phd_5131_Catalog.pdf
- **NIST-01:** NIST Handbook 44, Appendix C, General Tables of Units of Measurement — US gallon, cubic-foot/cubic-yard, square-yard and liter conversions: https://nvlpubs.nist.gov/nistpubs/hb/2026/NIST.HB.44-2026.pdf
- **GEN-01:** Mathematical definitions and identities (rectangle/circle/ellipse geometry, Pythagorean theorem, distributive property, board-foot definition and elementary linear algebra). These are mathematical identities, not professional design standards.

## Inventory of all 50 calculators

### 1. Asphalt Calculator

- **Slug:** `asphalt-calculator`
- **Profile / method:** `asphalt` — Volume = length × width × thickness. Estimated short tons = cubic feet × selected density ÷ 2,000, adjusted for waste. Density is configurable because mix and compaction vary.
- **Inputs:** `length` — Paved length (ft), default `20`; `width` — Paved width (ft), default `12`; `depth` — Compacted thickness (in), default `3`; `density` — Asphalt density (lb/ft³), default `145`; `waste` — Extra material allowance (%), default `5`
- **Outputs:** Compacted geometric volume (ft³, yd³) and estimated US short tons. 
- **Units and conversions:** Geometric volume identity; entered bulk density and waste are project/supplier assumptions. No universal asphalt density is asserted.
- **Rounding:** Mass/volume shown to 4 decimals. 
- **Valid range / boundaries:** Positive length, width, compacted thickness and density; waste 0–100%.
- **Assumptions / limitations:** Asphalt tonnage is an estimate from compacted dimensions and the entered bulk density. Mix design, compaction, temperature, moisture, surface irregularities and supplier scale practices affect actual delivered tonnage. Confirm mix density and ordering quantity with the paving supplier.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 2. Pool Volume Calculator

- **Slug:** `pool-volume-calculator`
- **Profile / method:** `pool` — Rectangular: length × width × average depth. Circular: π × radius² × average depth. Oval: π × semi-major axis × semi-minor axis × average depth. Average depth = (shallow + deep) ÷ 2; US gallons = cubic feet × 7.48052.
- **Inputs:** `shape` — Pool shape (unitless), default `rectangle`; `length` — Length / major axis (ft), default `30`; `width` — Width / minor axis (ft), default `15`; `diameter` — Diameter (circular pool) (ft), default `18`; `shallow_depth` — Shallow-end water depth (ft), default `3`; `deep_depth` — Deep-end water depth (ft), default `6`
- **Outputs:** Plan area, average depth, volume (ft³), US gallons and liters. 
- **Units and conversions:** Euclidean geometry and unit conversions (NIST-01); variable depth is approximated by arithmetic mean of shallow/deep water depths.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive dimensions and depths; deep depth ≥ shallow depth; shape rectangle/circle/oval.
- **Assumptions / limitations:** Pool capacity is an estimate based on the selected plan shape and average shallow/deep water depth. Steps, benches, ledges, freeboard, equipment and irregular outlines are not modeled. Use manufacturer capacity data or a sectional survey for complex pools.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 3. Fence Calculator

- **Slug:** `fence-calculator`
- **Profile / method:** `fence` — Post count = ceiling(fence length ÷ post spacing) + 1. Rail count = number of spans × rails per span. Picket count uses fence length divided by picket width plus gap.
- **Inputs:** `length` — Fence run length (ft), default `100`; `spacing` — Post spacing (ft), default `8`; `rails` — Rails per section (unitless), default `2`; `picket_width` — Picket width (in), default `5.5`; `gap` — Gap between pickets (in), default `1.5`
- **Outputs:** Span, post, rail and picket counts. 
- **Units and conversions:** Straight-run layout arithmetic (ceiling spans, plus one terminal post); no universal fence code or gate/corner allowance.
- **Rounding:** Counts use ceiling; posts = spans + 1. 
- **Valid range / boundaries:** Positive run, spacing, rail count and picket width; rails integer 1–20; gap ≥ 0.
- **Assumptions / limitations:** This is a straight-run layout estimate. Gates, corners, end assemblies, slope changes, post embedment, wind exposure and local fence requirements are not evaluated. Confirm the layout and footing details before installation.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 4. Sand Calculator

- **Slug:** `sand-calculator`
- **Profile / method:** `construction_area` — Base volume in cubic feet = length (ft) × width (ft) × depth (in) ÷ 12. Convert to cubic yards by dividing by 27, then apply the selected extra-material allowance. Density and compaction are not inferred for sand.
- **Inputs:** `length` — Length (ft), default `20`; `width` — Width (ft), default `12`; `depth` — Depth / thickness (in), default `4`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Area (ft²), volume (ft³, yd³) with allowance. 
- **Units and conversions:** Rectangular prism volume; 27 ft³ per yd³. Density/compaction intentionally not inferred.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive length/width/depth; waste 0–100%.
- **Assumptions / limitations:** This is a geometric material-volume estimate. Aggregate grading, moisture, compaction, subgrade variation and supplier measurement practices affect the delivered quantity. Confirm the order quantity and conversion factors with the material supplier.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 5. Heart Rate Zone Calculator

- **Slug:** `heart-rate-zone-calculator`
- **Profile / method:** `heart` — Estimated maximum heart rate = 208 − 0.7 × age. Heart-rate-reserve target = resting heart rate + intensity × (estimated maximum − resting heart rate).
- **Inputs:** `age` — Age (years), default `35`; `resting` — Resting heart rate (bpm), default `65`; `intensity_low` — Lower intensity (%), default `60`; `intensity_high` — Upper intensity (%), default `80`
- **Outputs:** Estimated HRmax, heart-rate reserve and rounded lower/upper target bpm. 
- **Units and conversions:** Tanaka, Monahan & Seals, JACC (2001), PMID 11153730 for HRmax = 208 − 0.7 × age; HRR target formula is the standard heart-rate-reserve/Karvonen relation. Population estimate only.
- **Rounding:** HRmax and target bounds rounded to nearest whole bpm. 
- **Valid range / boundaries:** Age 18–100 years; resting HR 30–220 bpm; intensity bounds 0–100% with low < high; resting HR must be below estimated HRmax.
- **Assumptions / limitations:** This calculator provides a general educational estimate, not a diagnosis or individualized medical recommendation. Measurement technique, medications, health conditions and individual variation can affect the result. Discuss health decisions with a qualified healthcare professional.
- **Reference:** Tanaka et al. (2001), JACC, PMID 11153730: https://pubmed.ncbi.nlm.nih.gov/11153730/; Mayo Clinic HRR method: https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/exercise-intensity/art-20046887. No individual clinical validation is implied.
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

### 6. Concrete Block Calculator

- **Slug:** `concrete-block-calculator`
- **Profile / method:** `blocks` — Block count = wall area ÷ (block face length × block face height), with entered waste allowance. Mortar joints are not modeled.
- **Inputs:** `area` — Wall area (sq ft), default `200`; `block_length` — Block length (in), default `16`; `block_height` — Block height (in), default `8`; `waste` — Waste allowance (%), default `5`
- **Outputs:** Block count (rounded up). 
- **Units and conversions:** Wall face area divided by user-entered block face module; supplier dimensions and waste assumptions, not a code quantity takeoff.
- **Rounding:** Counts use ceiling. 
- **Valid range / boundaries:** Positive wall area and block face dimensions; waste 0–100%.
- **Assumptions / limitations:** The block count is a wall-face quantity estimate. Openings, bond beams, lintels, corners, reinforcement, breakage and local masonry details are not fully modeled. Verify the takeoff against the construction drawings and supplier dimensions.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 7. Hex To Rgb

- **Slug:** `hex-to-rgb`
- **Profile / method:** `hex` — Convert a 3- or 6-digit hexadecimal RGB color code into decimal red, green and blue channels.
- **Inputs:** `hex` — Hex color (unitless), default `#1E90FF`
- **Outputs:** Decimal red, green and blue channels plus normalized hex. 
- **Units and conversions:** W3C CSS Color Module Level 4, hexadecimal sRGB notation; exact channel decoding.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Exactly 3 or 6 hexadecimal digits, optional leading #.
- **Assumptions / limitations:** Conversions are mathematical estimates based on the stated units and assumptions. Confirm precision and conventions required by your application.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 8. Brick Calculator

- **Slug:** `brick-calculator`
- **Profile / method:** `brick` — Brick count = wall area ÷ (brick face dimensions including mortar joint), with waste allowance. Openings and bond pattern are not modeled.
- **Inputs:** `area` — Wall area (sq ft), default `200`; `brick_length` — Brick length (in), default `8`; `brick_height` — Brick height (in), default `2.25`; `joint` — Mortar joint thickness (in), default `0.375`; `waste` — Waste allowance (%), default `5`
- **Outputs:** Brick count (rounded up). 
- **Units and conversions:** Wall face area divided by brick face module including entered joint; user-supplied dimensions and waste.
- **Rounding:** Counts use ceiling. 
- **Valid range / boundaries:** Positive area/dimensions; joint < both brick face dimensions; waste 0–100%.
- **Assumptions / limitations:** Brick quantities are estimates based on a repeating face module. Openings, bond patterns, brick dimensions, joint variation, cuts and specialty details affect the final count. Confirm dimensions and ordering quantities with the brick supplier or mason.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 9. Siding Calculator

- **Slug:** `siding-calculator`
- **Profile / method:** `wall_cover` — Coverage units = wall area ÷ stated coverage per unit, adjusted by the waste allowance.
- **Inputs:** `length` — Wall length (ft), default `20`; `height` — Wall height (ft), default `8`; `coverage` — Coverage per unit (sq ft), default `32`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Coverage-unit count (rounded up). 
- **Units and conversions:** Wall area divided by manufacturer/user-stated coverage per unit; actual exposure/overlap and cuts vary by product.
- **Rounding:** Counts use ceiling. 
- **Valid range / boundaries:** Positive wall length/height and coverage; waste 0–100%.
- **Assumptions / limitations:** Coverage-unit quantities are estimates based on entered wall dimensions and product coverage. Actual requirements depend on panel exposure, overlap, openings, trim, cuts and installation instructions. Confirm coverage with the manufacturer.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 10. Tank Volume Calculator

- **Slug:** `tank-volume-calculator`
- **Profile / method:** `tank` — Rectangular: length × width × liquid height. Vertical cylinder: π × (diameter ÷ 2)² × liquid height. Convert cubic feet to US gallons using 7.48052 gal/ft³.
- **Inputs:** `shape` — Tank shape (unitless), default `rectangular`; `length` — Inside length (rectangular) (ft), default `10`; `width` — Inside width (rectangular) (ft), default `8`; `diameter` — Inside diameter (cylinder) (ft), default `6`; `depth` — Usable liquid height / depth (ft), default `4`
- **Outputs:** Volume (ft³), US gallons and liters. 
- **Units and conversions:** Rectangle/cylinder geometry and US gallon/liter unit conversion (NIST-01); assumes inside dimensions and usable liquid depth.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive depth and inside dimensions for selected rectangular/cylindrical mode.
- **Assumptions / limitations:** Tank capacity is estimated from inside dimensions and usable liquid height for a rectangular tank or vertical cylinder. Domed ends, sloped bottoms, fittings, internal structures, freeboard and operating limits are not modeled.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 11. River Rock Calculator

- **Slug:** `river-rock-calculator`
- **Profile / method:** `rock` — Volume = area × depth. Weight estimate = volume × bulk density. Density depends on stone type and moisture.
- **Inputs:** `area` — Area (sq ft), default `200`; `depth` — Depth (in), default `3`; `density` — Bulk density (lb/ft³), default `100`
- **Outputs:** Volume (yd³) and estimated weight (lb). 
- **Units and conversions:** Geometric volume; entered bulk density controls weight and varies with aggregate, void ratio, moisture and gradation.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive area, depth and bulk density.
- **Assumptions / limitations:** Stone volume and weight are planning estimates. Bulk density and void space vary with material type, gradation, moisture, and placement. Confirm the density and delivery units with the supplier; rip rap placement also requires project-specific erosion and hydraulic design.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 12. Board And Batten Calculator

- **Slug:** `board-and-batten-calculator`
- **Profile / method:** `board_batten` — Batten count = ceiling(wall width ÷ on-center spacing) + 1. Wall area is also calculated for planning.
- **Inputs:** `width` — Wall width (ft), default `20`; `height` — Wall height (ft), default `8`; `spacing` — Batten spacing (in), default `16`; `batten_width` — Batten face width (in), default `2`
- **Outputs:** Batten count and wall/face coverage area. 
- **Units and conversions:** Straight wall layout count based on on-center spacing; end offsets/openings are not modeled.
- **Rounding:** Count uses ceiling(width / spacing) + 1. 
- **Valid range / boundaries:** Positive wall width/height, on-center spacing and batten width.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 13. Navy Body Fat Calculator

- **Slug:** `navy-body-fat-calculator`
- **Profile / method:** `bodyfat` — US Navy circumference method. Men: 86.010 × log10(abdomen − neck) − 70.041 × log10(height) + 36.76. Women: 163.205 × log10(waist + hip − neck) − 97.684 × log10(height) − 78.387. Enter inches.
- **Inputs:** `equation` — Equation set (unitless), default `men`; `height` — Height (in), default `70`; `neck` — Neck circumference (in), default `15`; `waist` — Abdomen / waist circumference (in), default `34`; `hip` — Hip circumference (women’s equation) (in), default `38`
- **Outputs:** Estimated body-fat percentage (rounded to four decimals). 
- **Units and conversions:** National Academies, Assessing Fitness for Military Enlistment, Ch. 5 (DoD circumference equations); U.S. Navy/DoD measurement instructions define official measurement/rounding procedures. This implementation is not the official assessment workflow.
- **Rounding:** Percentage rounded to 4 decimal places. 
- **Valid range / boundaries:** All required circumference/height values > 0 inches; men require abdomen > neck; women require waist + hip > neck; computed result must be 0–100%.
- **Assumptions / limitations:** This calculator provides an educational estimate using the published circumference equations and inch-based measurements. It is not an official U.S. Navy body-composition assessment, medical diagnosis, or substitute for professional medical advice. Official assessments use prescribed measurement and rounding procedures; individual body composition and measurement technique can affect the estimate.
- **Reference:** National Academies, Assessing Fitness for Military Enlistment, Ch. 5: https://www.nationalacademies.org/read/11511/chapter/7; U.S. Navy BCA guide: https://www.mynavyhr.navy.mil/Portals/55/Support/Culture%20Resilience/Physical/Guide_4-Body_Composition_Assessment_BCA_JAN_2023.pdf
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

### 14. Prime Factorization Calculator

- **Slug:** `prime-factorization-calculator`
- **Profile / method:** `number` — Prime factorization decomposes an integer into prime factors. For symbolic polynomial operations, this simple integer tool is not a substitute for a full algebra system.
- **Inputs:** `number` — Number (unitless), default `360`
- **Outputs:** Prime factor sequence and factor count. 
- **Units and conversions:** Fundamental theorem of arithmetic; trial-division factorization for supported positive integers.
- **Rounding:** Exact integer factorization. 
- **Valid range / boundaries:** Integer 2 through 1,000,000,000,000.
- **Assumptions / limitations:** This tool illustrates a mathematical method. Check the input and interpretation for your specific assignment or application.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 15. Insulation Calculator

- **Slug:** `insulation-calculator`
- **Profile / method:** `insulation` — Approximate layers = ceiling(target R-value ÷ stated R-value per layer). Packages = ceiling(area × layers ÷ package coverage per layer × (1 + waste)). Actual assembly R-value depends on framing, installation, and thermal bridging.
- **Inputs:** `area` — Insulated area (sq ft), default `400`; `coverage` — Coverage per package (sq ft), default `40`; `target_r` — Target assembly R-value (unitless), default `30`; `batt_r` — R-value per layer/package (unitless), default `15`; `waste` — Cutting allowance (%), default `5`
- **Outputs:** Required nominal layers and package count (rounded up). 
- **Units and conversions:** Layer/package arithmetic based on manufacturer coverage and nominal R-value. Assembly performance requires product and installation data.
- **Rounding:** Layers and packages use ceiling. 
- **Valid range / boundaries:** Positive area, package coverage, target and per-layer R-value; waste 0–100%.
- **Assumptions / limitations:** Package counts and nominal R-value layering are planning estimates. Installed performance depends on product certification, framing thermal bridges, compression, air sealing, moisture control and installation quality. Follow the product label and applicable building requirements.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 16. Rafter Length Calculator

- **Slug:** `rafter-length-calculator`
- **Profile / method:** `roof_pitch` — Rafter length = √(run² + rise²), with rise converted to the same units as run.
- **Inputs:** `run` — Horizontal run (ft), default `12`; `rise` — Rise (in), default `6`
- **Outputs:** Rafter length, pitch and roof angle. 
- **Units and conversions:** Pythagorean theorem with rise converted from inches to feet.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive horizontal run and rise.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 17. Synthetic Division Calculator

- **Slug:** `synthetic-division-calculator`
- **Profile / method:** `synthetic` — Synthetic division evaluates polynomial division by (x − r), using the supplied coefficients and root.
- **Inputs:** `coefficients` — Polynomial coefficients (highest power first) (unitless), default `1, -6, 11, -6`; `root` — Synthetic division root (unitless), default `2`
- **Outputs:** Quotient coefficients and remainder. 
- **Units and conversions:** Polynomial synthetic division (Horner scheme); exact algebraic identity for divisor x − r.
- **Rounding:** Coefficients/remainder shown to 4 decimals. 
- **Valid range / boundaries:** 2–101 finite coefficients and a finite root; coefficient magnitude ≤ 1e12.
- **Assumptions / limitations:** This tool illustrates a mathematical method. Check the input and interpretation for your specific assignment or application.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 18. Framing Calculator

- **Slug:** `framing-calculator`
- **Profile / method:** `framing` — Stud layout estimate = ceiling(length ÷ spacing) + 1, plus the entered extra-stud allowance. Corners, openings, and framing details are not included.
- **Inputs:** `length` — Wall length (ft), default `20`; `spacing` — Stud spacing (in), default `16`; `waste` — Extra studs allowance (%), default `5`
- **Outputs:** Stud count (rounded up) with allowance. 
- **Units and conversions:** Straight-run stud layout count using ceiling(length / on-center spacing) + one; corners/openings not modeled.
- **Rounding:** Base studs and final count use ceiling. 
- **Valid range / boundaries:** Positive length and spacing; waste 0–100%.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 19. Dbm To Watts

- **Slug:** `dbm-to-watts`
- **Profile / method:** `dbm` — Watts = 10^(dBm/10) ÷ 1000.
- **Inputs:** `dbm` — Power (dBm), default `30`
- **Outputs:** Power in watts and milliwatts. 
- **Units and conversions:** Definition of dBm: 10 log10(P/1 mW); inverse conversion to watts.
- **Rounding:** Power uses scientific notation for very small/large values; otherwise 4 decimals. 
- **Valid range / boundaries:** −200 to +200 dBm.
- **Assumptions / limitations:** Conversions are mathematical estimates based on the stated units and assumptions. Confirm precision and conventions required by your application.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 20. Mortar Calculator

- **Slug:** `mortar-calculator`
- **Profile / method:** `mortar` — Approximate mortar volume = gross wall volume − estimated masonry-unit volume, using separate entered unit depth and wall thickness. Apply waste once. Bag count = adjusted mortar volume ÷ user-entered manufacturer yield per bag.
- **Inputs:** `area` — Masonry wall area (sq ft), default `200`; `brick_length` — Masonry unit length (in), default `16`; `brick_height` — Masonry unit height (in), default `8`; `joint` — Mortar joint thickness (in), default `0.375`; `wall_thickness` — Wall thickness (in), default `8`; `unit_depth` — Masonry unit depth (in), default `8`; `waste` — Mortar waste allowance (%), default `15`; `yield_per_bag` — Manufacturer yield per bag (cubic ft / bag), default `0.6`
- **Outputs:** Estimated mortar volume and bags (rounded up). 
- **Units and conversions:** Rectangular wall volume less estimated masonry-unit volume; bag count uses entered manufacturer yield. No universal yield is assumed.
- **Rounding:** Bag count uses ceiling(volume / manufacturer yield). 
- **Valid range / boundaries:** Positive geometry and manufacturer yield; waste 0–100%; joint < both unit face dimensions; unit depth ≤ wall thickness.
- **Assumptions / limitations:** Mortar volume is a simplified estimate for regular rectangular masonry units and uniform joints. Actual consumption depends on unit profile, cores, joint tooling, workmanship and product mix. Bag count uses only the manufacturer yield entered by the user; confirm it on the product data sheet.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 21. Metal Roof Cost Calculator

- **Slug:** `metal-roof-cost-calculator`
- **Profile / method:** `cost` — Estimated project cost = area × unit rate × (1 + waste allowance).
- **Inputs:** `area` — Roof / project area (sq ft), default `1200`; `rate` — Cost per square foot (USD), default `8`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Base and allowance-adjusted currency estimate. 
- **Units and conversions:** Arithmetic total = area × unit rate × (1 + allowance); no market pricing source is implied.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive area and unit rate; waste 0–100%.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 22. Simplifying Radicals Calculator

- **Slug:** `simplifying-radicals-calculator`
- **Profile / method:** `radical` — For √n, factor n into a perfect-square factor a² and a square-free factor b; then √n = a√b. Perfect squares simplify to an integer.
- **Inputs:** `number` — Positive integer radicand (unitless), default `72`
- **Outputs:** Simplified radical expression and square-free radicand. 
- **Units and conversions:** Integer factorization and identity √(a²b) = a√b; exact for supported integer radicands.
- **Rounding:** Exact integer radical decomposition. 
- **Valid range / boundaries:** Safe integer 0 through 1,000,000,000,000.
- **Assumptions / limitations:** This tool illustrates a mathematical method. Check the input and interpretation for your specific assignment or application.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 23. Landscape Rock Calculator

- **Slug:** `landscape-rock-calculator`
- **Profile / method:** `rock` — Volume = area × depth. Weight estimate = volume × bulk density. Density depends on stone type and moisture.
- **Inputs:** `area` — Area (sq ft), default `200`; `depth` — Depth (in), default `3`; `density` — Bulk density (lb/ft³), default `100`
- **Outputs:** Volume (yd³) and estimated weight (lb). 
- **Units and conversions:** Geometric volume; entered bulk density controls weight and varies with aggregate, void ratio, moisture and gradation.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive area, depth and bulk density.
- **Assumptions / limitations:** Stone volume and weight are planning estimates. Bulk density and void space vary with material type, gradation, moisture, and placement. Confirm the density and delivery units with the supplier; rip rap placement also requires project-specific erosion and hydraulic design.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 24. Paver Sand Calculator

- **Slug:** `paver-sand-calculator`
- **Profile / method:** `construction_area` — Base volume in cubic feet = length (ft) × width (ft) × depth (in) ÷ 12. Convert to cubic yards by dividing by 27, then apply the selected extra-material allowance. Density and compaction are not inferred for paver bedding sand.
- **Inputs:** `length` — Length (ft), default `20`; `width` — Width (ft), default `12`; `depth` — Depth / thickness (in), default `4`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Area (ft²), volume (ft³, yd³) with allowance. 
- **Units and conversions:** Rectangular prism volume; 27 ft³ per yd³. Density/compaction intentionally not inferred.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive length/width/depth; waste 0–100%.
- **Assumptions / limitations:** This is a geometric material-volume estimate. Aggregate grading, moisture, compaction, subgrade variation and supplier measurement practices affect the delivered quantity. Confirm the order quantity and conversion factors with the material supplier.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 25. Crushed Stone Calculator

- **Slug:** `crushed-stone-calculator`
- **Profile / method:** `construction_area` — Base volume in cubic feet = length (ft) × width (ft) × depth (in) ÷ 12. Convert to cubic yards by dividing by 27, then apply the selected extra-material allowance. Density and compaction are not inferred for crushed stone.
- **Inputs:** `length` — Length (ft), default `20`; `width` — Width (ft), default `12`; `depth` — Depth / thickness (in), default `4`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Area (ft²), volume (ft³, yd³) with allowance. 
- **Units and conversions:** Rectangular prism volume; 27 ft³ per yd³. Density/compaction intentionally not inferred.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive length/width/depth; waste 0–100%.
- **Assumptions / limitations:** This is a geometric material-volume estimate. Aggregate grading, moisture, compaction, subgrade variation and supplier measurement practices affect the delivered quantity. Confirm the order quantity and conversion factors with the material supplier.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 26. Roof Truss Calculator

- **Slug:** `roof-truss-calculator`
- **Profile / method:** `truss` — For a symmetrical gable truss, half-run = overall span ÷ 2 and top-chord length per side = √(half-run² + rise²). This calculates geometry only, not structural member sizes, web layout, connections, or load capacity.
- **Inputs:** `span` — Overall truss span (ft), default `24`; `rise` — Truss rise (in), default `36`
- **Outputs:** Symmetrical top-chord length per side and pitch. 
- **Units and conversions:** Pythagorean theorem for symmetrical gable geometry only; not a truss design method.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive span and rise; symmetric gable only.
- **Assumptions / limitations:** This tool provides a simplified geometry, quantity or idealized mechanics estimate only. It does not establish structural capacity, stability, connections, foundations, code compliance or site suitability. Do not use it as a substitute for project-specific engineering design.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 27. Fence Post Depth Calculator

- **Slug:** `fence-post-depth-calculator`
- **Profile / method:** `posts` — Suggested hole depth estimate is the greater of one-third fence height or entered frost depth; verify local code and soil conditions.
- **Inputs:** `height` — Fence height (ft), default `6`; `frost` — Local frost depth (in), default `36`; `diameter` — Post hole diameter (in), default `10`
- **Outputs:** Estimated hole depth (ft). 
- **Units and conversions:** Rule-of-thumb heuristic max(fence height / 3, frost depth). No universal code reference; local frost, soil, wind and loads govern.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive fence height, frost depth and hole diameter.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 28. Pond Volume Calculator

- **Slug:** `pond-volume-calculator`
- **Profile / method:** `pond` — Circular: π × radius² × average depth. Rectangular: length × width × average depth. Convert cubic feet to US gallons using 7.48052 gal/ft³.
- **Inputs:** `shape` — Pond shape (unitless), default `circle`; `diameter` — Inside diameter (circular pond) (ft), default `10`; `length` — Inside length (rectangular pond) (ft), default `12`; `width` — Inside width (rectangular pond) (ft), default `8`; `depth` — Average water depth (ft), default `4`
- **Outputs:** See calculation result object and intermediate detail fields in `src/lib/calculations.js`. 
- **Units and conversions:** Rectangle/circle geometry and US gallon/liter conversion (NIST-01); average/usable depth assumption.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive depth and dimensions for selected rectangle/circle mode.
- **Assumptions / limitations:** Volume is estimated from ideal circular or rectangular geometry and average water depth. Irregular shorelines, shelves, sloped bottoms, rocks, and unusable water levels can change actual capacity.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 29. Retaining Wall Calculator

- **Slug:** `retaining-wall-calculator`
- **Profile / method:** `retaining_wall` — Approximate rectangular wall volume = length × height × average thickness. Convert cubic feet to cubic yards and apply the selected allowance. This is a quantity estimate only, not a retaining-wall design.
- **Inputs:** `length` — Wall length (ft), default `20`; `height` — Exposed wall height (ft), default `4`; `thickness` — Average wall thickness (in), default `12`; `waste` — Concrete / fill allowance (%), default `10`
- **Outputs:** Rectangular wall volume (yd³) with allowance. 
- **Units and conversions:** Rectangular prism quantity estimate only; no soil mechanics, hydrostatic, stability, reinforcement or foundation design.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive length, height and average thickness; waste 0–100%.
- **Assumptions / limitations:** This tool provides a simplified geometry, quantity or idealized mechanics estimate only. It does not establish structural capacity, stability, connections, foundations, code compliance or site suitability. Do not use it as a substitute for project-specific engineering design.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 30. Foil Calculator

- **Slug:** `foil-calculator`
- **Profile / method:** `foil` — FOIL: (ax + b)(cx + d) = acx² + (ad + bc)x + bd.
- **Inputs:** `a` — First binomial, a (unitless), default `2`; `b` — First binomial, b (unitless), default `3`; `c` — Second binomial, c (unitless), default `4`; `d` — Second binomial, d (unitless), default `5`
- **Outputs:** Expanded quadratic polynomial and intermediate terms. 
- **Units and conversions:** Distributive property (FOIL); exact polynomial expansion.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Finite numeric coefficients within the shared ±1e12 input magnitude guard.
- **Assumptions / limitations:** This tool illustrates a mathematical method. Check the input and interpretation for your specific assignment or application.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 31. Substitution Method Calculator

- **Slug:** `substitution-method-calculator`
- **Profile / method:** `substitution` — Isolate one variable in an equation, substitute the expression into the other equation, solve the resulting one-variable equation, then back-substitute and verify both original equations.
- **Inputs:** `a1` — Equation 1: x coefficient (unitless), default `2`; `b1` — Equation 1: y coefficient (unitless), default `1`; `c1` — Equation 1 result (unitless), default `5`; `a2` — Equation 2: x coefficient (unitless), default `1`; `b2` — Equation 2: y coefficient (unitless), default `-1`; `c2` — Equation 2 result (unitless), default `1`
- **Outputs:** Linear-system solution classification or x/y solution. 
- **Units and conversions:** Algebraic substitution and linear-system classification; numerical tolerance is an implementation detail.
- **Rounding:** Solution display rounded for readability; exact fractions are not guaranteed. 
- **Valid range / boundaries:** Finite coefficients/constants within the shared ±1e12 input magnitude guard; degenerate and dependent systems classified.
- **Assumptions / limitations:** This tool demonstrates a two-variable linear-system method using decimal arithmetic. Displayed values are rounded for readability; verify exact fractions or additional precision when required by coursework or technical work.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 32. Lumber Calculator

- **Slug:** `lumber-calculator`
- **Profile / method:** `lumber` — Board feet per piece = thickness (in) × width (in) × length (ft) ÷ 12. Multiply by board quantity and add the selected waste allowance.
- **Inputs:** `length` — Board length (ft), default `8`; `width` — Board width (in), default `6`; `thickness` — Board thickness (in), default `2`; `quantity` — Number of boards (unitless), default `10`; `waste` — Extra allowance (%), default `10`
- **Outputs:** Board feet per piece and total board feet. 
- **Units and conversions:** Board-foot definition: 1 board foot = 144 in³; formula in² × ft ÷ 12.
- **Rounding:** Board feet shown to 4 decimals. 
- **Valid range / boundaries:** Positive dimensions/quantity; quantity integer ≤ 100,000; waste 0–100%.
- **Assumptions / limitations:** Board-foot totals are based on the dimensions entered and the conventional nominal-dimension formula. Actual surfaced sizes, rough-sawn stock, defects, grading and supplier billing practices can change the purchasable quantity.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 33. Wainscoting Calculator

- **Slug:** `wainscoting-calculator`
- **Profile / method:** `wall_cover` — Coverage units = wall area ÷ stated coverage per unit, adjusted by the waste allowance.
- **Inputs:** `length` — Wall length (ft), default `20`; `height` — Wall height (ft), default `8`; `coverage` — Coverage per unit (sq ft), default `32`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Coverage-unit count (rounded up). 
- **Units and conversions:** Wall area divided by manufacturer/user-stated coverage per unit; actual exposure/overlap and cuts vary by product.
- **Rounding:** Counts use ceiling. 
- **Valid range / boundaries:** Positive wall length/height and coverage; waste 0–100%.
- **Assumptions / limitations:** Coverage-unit quantities are estimates based on entered wall dimensions and product coverage. Actual requirements depend on panel exposure, overlap, openings, trim, cuts and installation instructions. Confirm coverage with the manufacturer.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 34. Snow Load Calculator

- **Slug:** `snow-load-calculator`
- **Profile / method:** `snow` — Simplified ASCE/SEI 7-22 balanced roof estimate: flat-roof load pf = 0.7 × Ce × Ct × Pg; sloped-roof load ps = Cs × pf. Pg must be selected for the site and building risk category. This tool does not check minimum roof snow load, drifts, unbalanced loading, sliding, rain-on-snow, or other code provisions.
- **Inputs:** `area` — Roof plan area (sq ft), default `1200`; `ground` — Risk-category-specific ground snow load (Pg) (psf), default `30`; `exposure` — Roof exposure factor (Ce) (unitless), default `1`; `thermal` — Thermal factor (Ct) (unitless), default `1`; `slope` — Roof slope factor (Cs) (unitless), default `1`
- **Outputs:** Simplified flat-roof and sloped-roof balanced snow load (psf) and total lb. 
- **Units and conversions:** ASCE/SEI 7-22 Chapter 7 equations 7.3-1 and 7.4-1 as summarized in ICC 2024 IBC/ASCE 7-22 training material. The project calculates only simplified balanced roof load; it does not perform full code design.
- **Rounding:** Loads shown to 4 decimals. 
- **Valid range / boundaries:** Area and Pg > 0; Ce 0.8–1.2 (supported ASCE 7-22 surface categories B/C/D); Ct 0.85–1.3; user-entered Cs 0–1. Ce/Ct/Cs must be selected from the applicable code tables/figures.
- **Assumptions / limitations:** This is a simplified balanced-roof snow-load screening estimate, not a complete ASCE 7-22 design. Drift, unbalanced loading, sliding, rain-on-snow, minimum loads, load combinations, local amendments and site-specific exposure must be evaluated by a qualified design professional.
- **Reference:** ICC, Demystifying Loads for Building Officials—2024 IBC / ASCE 7-22, snow chapter (Eqs. 7.3-1 and 7.4-1; Ce/Ct tables and Cs figure): https://www.iccsafe.org/wp-content/uploads/DemystifyingLoads_24IBC_ASCE7-22_EC-85122-Part1.pdf; ASCE Hazard Tool: https://ascehazardtool.org/
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

### 35. Road Base Calculator

- **Slug:** `road-base-calculator`
- **Profile / method:** `construction_area` — Base volume in cubic feet = length (ft) × width (ft) × depth (in) ÷ 12. Convert to cubic yards by dividing by 27, then apply the selected extra-material allowance. Density and compaction are not inferred for road-base aggregate.
- **Inputs:** `length` — Length (ft), default `20`; `width` — Width (ft), default `12`; `depth` — Depth / thickness (in), default `4`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Area (ft²), volume (ft³, yd³) with allowance. 
- **Units and conversions:** Rectangular prism volume; 27 ft³ per yd³. Density/compaction intentionally not inferred.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive length/width/depth; waste 0–100%.
- **Assumptions / limitations:** This is a geometric material-volume estimate. Aggregate grading, moisture, compaction, subgrade variation and supplier measurement practices affect the delivered quantity. Confirm the order quantity and conversion factors with the material supplier.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 36. Rip Rap Calculator

- **Slug:** `rip-rap-calculator`
- **Profile / method:** `rock` — Volume = area × depth. Weight estimate = volume × bulk density. Density depends on stone type and moisture.
- **Inputs:** `area` — Area (sq ft), default `200`; `depth` — Depth (in), default `3`; `density` — Bulk density (lb/ft³), default `100`
- **Outputs:** Volume (yd³) and estimated weight (lb). 
- **Units and conversions:** Geometric volume; entered bulk density controls weight and varies with aggregate, void ratio, moisture and gradation.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive area, depth and bulk density.
- **Assumptions / limitations:** Stone volume and weight are planning estimates. Bulk density and void space vary with material type, gradation, moisture, and placement. Confirm the density and delivery units with the supplier; rip rap placement also requires project-specific erosion and hydraulic design.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 37. Beam Deflection Calculator

- **Slug:** `beam-deflection-calculator`
- **Profile / method:** `beam` — For a simply supported beam with a centered point load: maximum deflection = P L³ ÷ (48 E I). This is a simplified elastic estimate, not a design check.
- **Inputs:** `span` — Beam span (ft), default `12`; `load` — Applied load (lb), default `500`; `E` — Modulus of elasticity (psi), default `29000000`; `I` — Moment of inertia (in⁴), default `100`
- **Outputs:** Midspan deflection in inches. 
- **Units and conversions:** Euler–Bernoulli elastic beam formula for a simply supported beam with a centered point load: δmax = PL³/(48EI). Units must be consistent: P lb, L in, E psi, I in⁴.
- **Rounding:** Deflection shown to 4 decimals. 
- **Valid range / boundaries:** Positive span, point load, elastic modulus E and second moment I; inputs must be consistently expressed in the declared US customary units.
- **Assumptions / limitations:** This tool provides a simplified geometry, quantity or idealized mechanics estimate only. It does not establish structural capacity, stability, connections, foundations, code compliance or site suitability. Do not use it as a substitute for project-specific engineering design.
- **Reference:** Porter Pipe technical catalog, beam diagrams and common formulas (simply supported centered point load): https://www.porterpipe.com/ASSETS/DOCUMENTS/ITEMS/EN/Phd_5131_Catalog.pdf; formula is classical elastic beam theory, not member design.
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

### 38. Floor Joist Calculator

- **Slug:** `floor-joist-calculator`
- **Profile / method:** `joist` — Joist count = ceiling(floor length ÷ on-center spacing) + 1. Span is reported for review; sizing requires load, species, grade and code tables.
- **Inputs:** `span` — Joist span (ft), default `12`; `spacing` — Joist spacing (in), default `16`; `length` — Deck / floor length (ft), default `20`
- **Outputs:** Joist count; entered span echoed for review. 
- **Units and conversions:** Straight-run layout count from on-center spacing; reported span is descriptive only and does not size joists.
- **Rounding:** Count uses ceiling(length / spacing) + 1. 
- **Valid range / boundaries:** Positive span, on-center spacing and floor length; count is a layout estimate.
- **Assumptions / limitations:** This tool provides a simplified geometry, quantity or idealized mechanics estimate only. It does not establish structural capacity, stability, connections, foundations, code compliance or site suitability. Do not use it as a substitute for project-specific engineering design.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 39. Deck Stain Calculator

- **Slug:** `deck-stain-calculator`
- **Profile / method:** `stain` — Gallons = deck area ÷ coverage per gallon × coats × (1 + waste allowance).
- **Inputs:** `area` — Deck area (sq ft), default `300`; `coverage` — Coverage per gallon (sq ft/gal), default `250`; `coats` — Number of coats (unitless), default `2`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Estimated gallons of coating. 
- **Units and conversions:** Area / product coverage × coats × allowance; use exact product label coverage and surface condition.
- **Rounding:** Gallons shown to 4 decimals. 
- **Valid range / boundaries:** Positive area, coverage and coats; coats integer 1–10; waste 0–100%.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 40. Square Yards Calculator

- **Slug:** `square-yards-calculator`
- **Profile / method:** `square_yards` — Square yards = length in feet × width in feet ÷ 9.
- **Inputs:** `length` — Length (ft), default `20`; `width` — Width (ft), default `12`
- **Outputs:** Area in ft² and yd². 
- **Units and conversions:** Area unit identity: 1 yd² = 9 ft².
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive length and width in feet.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 41. Beam Load Calculator

- **Slug:** `beam-load-calculator`
- **Profile / method:** `beam_load` — For a simply supported beam with uniformly distributed load w: maximum moment = wL²/8; maximum support reaction = wL/2. This is not a member capacity check.
- **Inputs:** `span` — Beam span (ft), default `12`; `uniform_load` — Uniform load (lb/ft), default `200`
- **Outputs:** Support reaction (lb) and maximum moment (lb-ft). 
- **Units and conversions:** Elementary statics for a simply supported beam with full-span uniform load: reactions wL/2 and maximum moment wL²/8.
- **Rounding:** Moment and reaction shown to 4 decimals. 
- **Valid range / boundaries:** Positive span and uniform load; input load is lb/ft and span ft.
- **Assumptions / limitations:** This tool provides a simplified geometry, quantity or idealized mechanics estimate only. It does not establish structural capacity, stability, connections, foundations, code compliance or site suitability. Do not use it as a substitute for project-specific engineering design.
- **Reference:** Porter Pipe technical catalog, beam diagrams and common formulas (uniform load): https://www.porterpipe.com/ASSETS/DOCUMENTS/ITEMS/EN/Phd_5131_Catalog.pdf; simple-support assumptions only.
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

### 42. Shiplap Calculator

- **Slug:** `shiplap-calculator`
- **Profile / method:** `wall_cover` — Coverage units = wall area ÷ stated coverage per unit, adjusted by the waste allowance.
- **Inputs:** `length` — Wall length (ft), default `20`; `height` — Wall height (ft), default `8`; `coverage` — Coverage per unit (sq ft), default `32`; `waste` — Waste allowance (%), default `10`
- **Outputs:** Coverage-unit count (rounded up). 
- **Units and conversions:** Wall area divided by manufacturer/user-stated coverage per unit; actual exposure/overlap and cuts vary by product.
- **Rounding:** Counts use ceiling. 
- **Valid range / boundaries:** Positive wall length/height and coverage; waste 0–100%.
- **Assumptions / limitations:** Coverage-unit quantities are estimates based on entered wall dimensions and product coverage. Actual requirements depend on panel exposure, overlap, openings, trim, cuts and installation instructions. Confirm coverage with the manufacturer.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 43. Stone Weight Calculator

- **Slug:** `stone-weight-calculator`
- **Profile / method:** `stone_weight` — Volume (ft³) = area (ft²) × depth (in) ÷ 12. Weight (lb) = volume × entered bulk density. US short tons = pounds ÷ 2,000; cubic yards = cubic feet ÷ 27.
- **Inputs:** `area` — Area (sq ft), default `200`; `depth` — Depth (in), default `3`; `density` — Bulk density (lb/ft³), default `100`
- **Outputs:** Volume (ft³, yd³), weight (lb) and US short tons. 
- **Units and conversions:** Rectangular layer volume × entered bulk density; converts lb to US short tons and ft³ to yd³.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Positive area, depth and bulk density.
- **Assumptions / limitations:** Results are estimates based on the information and assumptions entered. Actual quantities can vary with site conditions, material specifications, installation methods, compaction, waste, and local requirements. Verify plans and quantities with a qualified professional before purchasing or building.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 44. Miter Angle Calculator

- **Slug:** `miter-angle-calculator`
- **Profile / method:** `angle` — For a symmetrical miter joint, each cut measured from a square crosscut is (180° − included corner angle) ÷ 2. A 90° corner therefore uses a 45° saw setting on each mating piece.
- **Inputs:** `angle` — Included corner angle (degrees), default `90`
- **Outputs:** Symmetric saw setting in degrees. 
- **Units and conversions:** Symmetric miter geometry: each cut from square = (180° − included corner angle)/2.
- **Rounding:** Saw angle shown to 4 decimals. 
- **Valid range / boundaries:** Included corner angle strictly between 0° and 180°.
- **Assumptions / limitations:** The result assumes a symmetrical joint and gives the saw setting measured from a square crosscut. Compound angles, unequal miters, bevel cuts, trim profiles, blade kerf, and tool calibration are not modeled.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 45. Elimination Method Calculator

- **Slug:** `elimination-method-calculator`
- **Profile / method:** `elimination` — Scale one or both equations so a variable has opposite coefficients, add the equations to eliminate that variable, solve, then back-substitute and verify.
- **Inputs:** `a1` — Equation 1: x coefficient (unitless), default `2`; `b1` — Equation 1: y coefficient (unitless), default `1`; `c1` — Equation 1 result (unitless), default `5`; `a2` — Equation 2: x coefficient (unitless), default `1`; `b2` — Equation 2: y coefficient (unitless), default `-1`; `c2` — Equation 2 result (unitless), default `1`
- **Outputs:** See calculation result object and intermediate detail fields in `src/lib/calculations.js`. 
- **Units and conversions:** Elementary linear algebra: scale/add equations to eliminate a variable, solve and back-substitute.
- **Rounding:** Solution display rounded for readability; exact fractions are not guaranteed. 
- **Valid range / boundaries:** Finite coefficients/constants within the shared ±1e12 input magnitude guard; degenerate and dependent systems classified.
- **Assumptions / limitations:** This tool demonstrates a two-variable linear-system method using decimal arithmetic. Displayed values are rounded for readability; verify exact fractions or additional precision when required by coursework or technical work.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 46. French Drain Calculator

- **Slug:** `french-drain-calculator`
- **Profile / method:** `drain` — Excavation = length × trench width × trench depth. Pipe displacement = π × (outside diameter ÷ 2)² × length. Estimated gravel = excavation − pipe displacement, adjusted by the entered waste percentage. Grade drop = length × slope percentage.
- **Inputs:** `length` — Drain / trench length (ft), default `50`; `slope` — Pipe slope (%), default `1`; `width` — Trench width (in), default `12`; `depth` — Trench depth (in), default `18`; `pipe_diameter` — Outside pipe diameter (in), default `4`; `gravel_density` — Gravel bulk density (lb/ft³), default `100`; `waste` — Gravel waste allowance (%), default `10`
- **Outputs:** Excavation, pipe displacement, net gravel, allowance and grade drop. 
- **Units and conversions:** Rectangular trench volume minus cylindrical outside-pipe displacement; this is a quantity model, not hydraulic drainage design.
- **Rounding:** Volumes/drop shown to 4 decimals. 
- **Valid range / boundaries:** Positive geometry/diameter/density; slope and waste 0–100%; pipe outside diameter must fit trench width and depth.
- **Assumptions / limitations:** This estimate uses a rectangular trench cross-section and subtracts the full cylindrical pipe outside-diameter displacement. It requires the pipe diameter to fit within both trench width and depth. It does not design drainage capacity, bedding clearance, filter fabric, perforations, fittings, cleanouts, outlet conditions, or soil suitability. Real trenches and bedding are irregular; verify the layout for site conditions.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 47. Psi To Gpm

- **Slug:** `psi-to-gpm`
- **Profile / method:** `psi_gpm` — For a liquid through a valve under the stated conditions: Q (GPM) = Cv × √(ΔP ÷ SG), where ΔP is pressure drop in psi and SG is fluid specific gravity relative to water. Pipe diameter is not part of this Cv equation.
- **Inputs:** `psi` — Pressure differential across valve (psi), default `40`; `coefficient` — Valve flow coefficient (Cv) (unitless), default `1`; `specific_gravity` — Fluid specific gravity (unitless), default `1`
- **Outputs:** Estimated liquid flow in US GPM. 
- **Units and conversions:** ISA, Control Valve Primer, Chapter 5: liquid flow q = Cv × √(ΔP/Gf), with ΔP in psi and specific gravity relative to water.
- **Rounding:** Flow shown to 4 decimals. 
- **Valid range / boundaries:** Positive pressure drop, Cv and specific gravity.
- **Assumptions / limitations:** The Cv equation estimates liquid flow through a valve from pressure differential and specific gravity under its stated assumptions. It does not model pipe losses, fittings, cavitation, flashing, viscosity corrections or system operating conditions. Verify valve sizing with the manufacturer.
- **Reference:** International Society of Automation, Control Valve Primer, Chapter 5: https://www.isa.org/getmedia/c37b8eb0-dbf9-4cb8-a29a-aac88db297a0/Baumann-ControlValvePrimer_Chapter5.pdf
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

### 48. Million To Lakh

- **Slug:** `million-to-lakh`
- **Profile / method:** `million_lakh` — 1 million = 10 lakh.
- **Inputs:** `million` — Value in millions (unitless), default `1`
- **Outputs:** See calculation result object and intermediate detail fields in `src/lib/calculations.js`. 
- **Units and conversions:** Exact mathematical identity or user-entered product/site assumption; no universal engineering standard or fixed physical constant is asserted.
- **Rounding:** Displayed numeric values generally use four decimal places; integer material counts use ceiling where partial units cannot be purchased. 
- **Valid range / boundaries:** Any finite numeric value within the shared ±1e12 input magnitude guard.
- **Assumptions / limitations:** Conversions are mathematical estimates based on the stated units and assumptions. Confirm precision and conventions required by your application.
- **Reference:** GEN-01 for mathematical identities; NIST-01 for applicable customary-unit conversions; or user-supplied product/site parameter. GEN-01 is a general mathematical identity reference, not a domain-specific design standard. NIST-01 is relevant only to unit conversions that appear in a particular formula; it does not validate material density, product yield, coverage, installation practice, or local code assumptions. Where a manufacturer yield, coverage, density, or layout convention is needed, use the exact product/site documentation; no universal value is assumed.
- **Review status:** Internal arithmetic and regression behavior checked; domain-specific inputs and assumptions require product/site verification. No independent professional validation is claimed.

### 49. Turkey Thawing Calculator

- **Slug:** `turkey-thawing-calculator`
- **Profile / method:** `thaw` — Refrigerator thawing estimate: approximately 24 hours per 4–5 lb. Cold-water estimate: approximately 30 minutes per lb, changing water every 30 minutes. These are planning estimates; verify safe handling guidance.
- **Inputs:** `weight` — Turkey weight (lb), default `14`; `method` — Thawing method (1=refrigerator, 2=cold water) (unitless), default `1`
- **Outputs:** Approximate refrigerator days or cold-water hours. 
- **Units and conversions:** FoodSafety.gov / USDA FSIS safe-thaw guidance: refrigerator ~24 h per 4–5 lb; cold water ~30 min/lb with water changed every 30 min.
- **Rounding:** Time shown to 4 decimals. 
- **Valid range / boundaries:** Positive turkey weight; method 1 (refrigerator) or 2 (cold water).
- **Assumptions / limitations:** Thawing times are planning estimates, not a substitute for safe food handling. Keep refrigerator-thawed poultry at 40°F or below; keep cold-water thawing poultry sealed, change the water every 30 minutes, and cook immediately after thawing. Never thaw poultry on the counter.
- **Reference:** FoodSafety.gov, Meat & Poultry Charts: https://www.foodsafety.gov/food-safety-charts/meat-poultry-charts; USDA FSIS: https://ask.fsis.usda.gov/article/How-long-can-a-thawed-turkey-remain-in-the-refrigerator-after-thawing
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

### 50. Glycemic Load Calculator

- **Slug:** `glycemic-load-calculator`
- **Profile / method:** `glycemic` — Available carbohydrate = total carbohydrate − fiber (when the provided carbohydrate value includes fiber). Estimated glycemic load = glycemic index × available carbohydrate ÷ 100. Do not subtract fiber again if entering net/available carbohydrate.
- **Inputs:** `carbs` — Total carbohydrate (g), default `35`; `fiber` — Dietary fiber included in total carbohydrate (g), default `5`; `gi` — Glycemic index (unitless), default `55`
- **Outputs:** Available carbohydrate and estimated glycemic-load number. 
- **Units and conversions:** University of Sydney Glycemic Index FAQ: GL = GI × available carbohydrate / 100. Fiber subtraction is appropriate only when input carbohydrate includes fiber.
- **Rounding:** GL shown to 4 decimals. 
- **Valid range / boundaries:** Total carbs > 0; GI 1–100; fiber 0–total carbs.
- **Assumptions / limitations:** Glycemic load is an educational estimate based on the entered GI and available carbohydrate. GI values vary with food variety, ripeness, processing, preparation and individual response. This tool does not provide medical or dietary treatment advice.
- **Reference:** University of Sydney Glycemic Index FAQ: https://glycemicindex.com/faqs/
- **Review status:** Source-backed equation and scope checked; still an estimate, not professional approval.

## Engineering and construction risk review

| Calculator | Formula checked | Scope limitation / release condition |
|---|---|---|
| Asphalt Calculator | Desk-checked within the stated model | Supplier density and compaction/waste assumptions control delivered tonnage. |
| Pool Volume Calculator | Desk-checked within the stated model | Average depth and idealized plan geometry; shelves/steps/irregular contours omitted. |
| Fence Calculator | Desk-checked within the stated model | Straight run only; gates, corners, terminal assemblies and slope omitted. |
| Tank Volume Calculator | Desk-checked within the stated model | Idealized rectangular or vertical cylinder using inside dimensions. |
| River Rock Calculator | Desk-checked within the stated model | Bulk density must match the actual aggregate and moisture state. |
| Insulation Calculator | Desk-checked within the stated model | Nominal layer/package calculation only; framing thermal bridges and installed assembly performance omitted. |
| Framing Calculator | Desk-checked within the stated model | Straight-run stud layout; openings/corners/intersections omitted. |
| Mortar Calculator | Desk-checked within the stated model | Rectangular-unit approximation; product yield and actual joints/cores/workmanship vary. |
| Landscape Rock Calculator | Desk-checked within the stated model | Bulk density must match the actual aggregate and moisture state. |
| Roof Truss Calculator | Desk-checked within the stated model | Symmetrical gable chord geometry only; no web/member/connection design or load path. |
| Fence Post Depth Calculator | Desk-checked within the stated model | Heuristic depth only; local frost, soil, wind, uplift and code requirements govern. |
| Pond Volume Calculator | Desk-checked within the stated model | Idealized rectangle/circle and average/usable depth. |
| Retaining Wall Calculator | Desk-checked within the stated model | Rectangular quantity volume only; no earth pressure, drainage, sliding, overturning, bearing, reinforcement or foundation analysis. |
| Snow Load Calculator | Desk-checked within the stated model | Balanced-load screening only; no minimum loads, drift, unbalanced, partial, sliding, rain-on-snow, ponding, load combinations or local amendments. |
| Rip Rap Calculator | Desk-checked within the stated model | Bulk density must match the actual aggregate and moisture state. |
| Beam Deflection Calculator | Desk-checked within the stated model | Centered point load; no stress, capacity, buckling, shear, lateral-torsional buckling, connection, deflection-limit, or code check. |
| Floor Joist Calculator | Desk-checked within the stated model | Layout count only; no joist size, species, grade, span-table or code check. |
| Beam Load Calculator | Desk-checked within the stated model | Uniform full-span load and simple supports only; no capacity or load-combination checks. |
| Stone Weight Calculator | Desk-checked within the stated model | Bulk density must match actual stone/void/moisture condition. |
| French Drain Calculator | Desk-checked within the stated model | Material volume only; no hydraulic capacity, soil suitability, filter fabric, bedding, outlet or perforation design. |

## Health calculator risk review

- **Heart Rate Zone Calculator:** HRmax regression uses Tanaka et al. (2001), 208 − 0.7 × age, which was derived for healthy adults. The calculator now restricts age to 18–100 and uses the heart-rate-reserve relation. It is not a personal exercise prescription; medications, cardiovascular disease, fitness and individual variance can change safe limits.
- **Navy Body Fat Calculator:** Men’s and women’s DoD circumference equations match the National Academies reference. The official Navy process also prescribes measurement locations, tape technique and rounding; this app accepts raw inch values and therefore is an educational estimate, not an official BCA score.
- **Glycemic Load Calculator:** Uses GI × available carbohydrate / 100 and subtracts fiber only when entered total carbohydrate includes fiber. GI values and individual post-meal responses vary; not medical or dietary treatment advice.
- **Turkey Thawing Calculator:** Uses FoodSafety.gov planning rates. Refrigerator time is approximated with 4.5 lb per 24 hours, which is a midpoint of the published 4–5 lb range. Cold-water estimate is 30 min/lb, water changed every 30 minutes, cook immediately after thawing. Follow current food-safety guidance, not only the estimate.

## Defects corrected in Phase 5

1. **Miter default/input label:** the prior default was 45 while the formula interprets the input as an included corner angle; that produced a 67.5° saw setting for the default. The input is now explicitly “Included corner angle”, default 90°, yielding the conventional 45° saw setting for a 90° joint.
2. **Snow factor ranges:** the old Ce range 0.9–1.1 excluded ASCE 7-22 surface-category values 0.8 and 1.2; the old Ct range 1.0–1.3 excluded the 0.85 greenhouse condition. Guards now cover Ce 0.8–1.2 and Ct 0.85–1.3 for the supported categories/conditions. The user must still select applicable values from the standard; this is not a complete snow design.
3. **Health input boundaries:** the age-predicted HRmax model is limited to adults (18–100), and impossible out-of-range Navy equation outputs are rejected.

## Unresolved professional review

- Structural engineers must review beam, joist, truss, retaining-wall, snow, post-footing and drainage assumptions before these tools are used for project design or construction decisions.
- A licensed healthcare professional must review any use of health estimates in personal medical or exercise decisions.
- Product manufacturers/suppliers must confirm asphalt density, aggregate bulk density, mortar yield, insulation coverage/R-value and stain coverage.
- No code-compliance claim or professional certification is made by this audit.
