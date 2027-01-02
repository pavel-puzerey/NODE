// Built-in suggestion lists for NODE. Suggestions only: every field still accepts free typing.
// Entries are common, widely sold products; add more freely.

export const CALIBERS = [
  '6mm Creedmoor','6mm GT','6mm BR','6mm Dasher','6mm ARC','6mm Remington','.243 Winchester','6.5 Creedmoor','6.5 PRC','6.5x47 Lapua',
  '6.5-284 Norma','6.5 Grendel','6.5 Swede (6.5x55)','.260 Remington','.270 Winchester','7mm Remington Magnum','7mm PRC','7mm-08 Remington',
  '.280 Ackley Improved','.300 Winchester Magnum','.300 PRC','.300 Norma Magnum','.300 Win Mag','.300 Blackout','.308 Winchester','.30-06 Springfield',
  '.30-30 Winchester','.338 Lapua Magnum','.338 Norma Magnum','.338 Federal','.375 CheyTac','.408 CheyTac','.416 Barrett','.50 BMG',
  '.223 Remington','5.56x45 NATO','.22-250 Remington','.204 Ruger','.22 LR','.22 Creedmoor','.224 Valkyrie','.22 ARC','.17 HMR','.22 WMR',
  '.350 Legend','6mm Dasher Improved','6.5 PRC','6.5x55 Swedish','.257 Weatherby Magnum','.25-06 Remington','.264 Winchester Magnum','.300 Weatherby Magnum','.300 H&H Magnum','.30 Super Magnum','.30 Nosler','.308 Norma Magnum','.338 Winchester Magnum','.340 Weatherby Magnum','.35 Whelen','.358 Winchester','.375 H&H','.416 Remington Magnum','.458 Winchester Magnum','.223 WSSM','.17 Hornet','.22 Hornet','.22-250 Ackley','.243 AI','.30 BR','6mm XC','6.5 SAUM','7mm Winchester Short Magnum','7mm Remington Short Action Ultra Mag','.300 Winchester Short Magnum','.300 RUM','.30-378 Weatherby','.50 Beowulf','7.62x54R','5.45x39','.30-30','.30 Nosler','.28 Nosler','.26 Nosler','.277 Fury','6.8 Western','6.8x51 (.277 Fury)','7.62x39','7.62x51 NATO','.45-70 Government',
];

export const TRIGGERS = [
  'TriggerTech Diamond','TriggerTech Primary','TriggerTech Special','TriggerTech Frictionless (AR)','Timney Hunter','Timney Calvin Elite',
  'Timney 2 lb (Tikka)','Jewell HVR','Jewell BR','Geissele SSA-E','Geissele SSA','Geissele Super Semi-Auto','Geissele G2S',
  'Remington 700 factory X-Mark Pro','Remington 700 factory','Savage AccuTrigger','Savage AccuTrigger Edge','Tikka factory (T3x)','Ruger Marksman',
  'Bix\'N Andy Quad','Bix\'N Andy Tac-Sport','Huber Concepts','Hiperfire 24C','Hiperfire Hipertouch','Larue MBT','CMC Flat','CMC Drop-in',
  'Wilson Combat Tactical','Rise Armament Super Sporting','Elftmann Tactical','Kidd','Bartlein','Anschütz 5018',
];

export const CHASSIS = [
  'MDT ACC Elite','MDT ACC','MDT XRS','MDT ESS','MDT TAC21','MDT LSS','MDT HNT26','MDT Oryx','Manners MCS','Manners EH1','Manners T4','Manners PRS',
  'KRG Bravo','KRG Whiskey-3','KRG Whiskey-3 Hybrid','Foundation Genesis','Foundation Phoenix',
  'Bell and Carlson Medalist','Bell and Carlson Tactical','McMillan A5','McMillan A3-5','McMillan A4','McMillan Game Scout',
  'Magpul Pro 700','Magpul Hunter 700','Magpul Hunter American','Magpul PRS Gen 3','Magpul PRS Lite','Magpul MOE','Magpul SL','Magpul CTR','Magpul ACS',
  'Accuracy International AT','Accuracy International AXMC','Accuracy International AX chassis','Accuracy International AICS',
  'Defiance Hunter','Grayboe Ridgeback','Grayboe Trailblazer','Grayboe Viking',
  'Ruger Precision','Seekins Precision','Christensen Arms MPR','Hawkins Precision','Tikka factory',
  'Savage factory','Remington factory','Wiebad Fury','AG Composites','Cadex Dual Strike','Cadex Lite Strike','Cadex Field Competition','Spuhr',
  'Lone Wolf Rifle Co.','Aero Precision AR-15 (lower/upper)','Aero Precision AR-10',
];

// Factory rifles: make/model suggestions. cal = typical chambering(s); first one is filled if the caliber field is empty.
export interface FactoryRifle { name: string; cal?: string[] }
export const FACTORY_BOLT: FactoryRifle[] = [
  { name: 'Tikka T3x TAC A1', cal: ['6.5 Creedmoor','.308 Winchester'] },
  { name: 'Tikka T3x Super Varmint', cal: ['6.5 Creedmoor','.308 Winchester','.223 Remington'] },
  { name: 'Tikka T3x Lite', cal: ['.308 Winchester','6.5 Creedmoor','.270 Winchester','.30-06 Springfield'] },
  { name: 'Tikka T3x Hunter', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Tikka T3x CTR', cal: ['.308 Winchester','6.5 Creedmoor','.223 Remington'] },
  { name: 'Ruger Precision Rifle', cal: ['6.5 Creedmoor','.308 Winchester','6mm Creedmoor','.300 PRC'] },
  { name: 'Ruger American Gen II', cal: ['6.5 Creedmoor','.308 Winchester','.243 Winchester'] },
  { name: 'Ruger American Ranch', cal: ['.223 Remington','.308 Winchester','6.5 Creedmoor'] },
  { name: 'Ruger Hawkeye Long-Range Target', cal: ['6.5 Creedmoor','.308 Winchester'] },
  { name: 'Remington 700 SPS', cal: ['.308 Winchester','.270 Winchester','.30-06 Springfield'] },
  { name: 'Remington 700 5R', cal: ['.308 Winchester','.223 Remington'] },
  { name: 'Remington 700 Police', cal: ['.308 Winchester'] },
  { name: 'Remington 700 ADL', cal: ['.308 Winchester','.270 Winchester','.30-06 Springfield'] },
  { name: 'Savage 110 Elite Precision', cal: ['6.5 Creedmoor','.308 Winchester','6mm Creedmoor','.300 PRC'] },
  { name: 'Savage 110 Tactical', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Savage 10 BA Stealth', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Savage 110 Storm', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Bergara B-14 HMR', cal: ['6.5 Creedmoor','.308 Winchester','6mm Creedmoor'] },
  { name: 'Bergara B-14 Ridge', cal: ['.308 Winchester','6.5 Creedmoor','.270 Winchester'] },
  { name: 'Bergara Premier HMR Pro', cal: ['6.5 Creedmoor','.308 Winchester'] },
  { name: 'Bergara Premier Approach', cal: ['6.5 PRC','.300 PRC','.308 Winchester'] },
  { name: 'Christensen Arms MPR', cal: ['6.5 Creedmoor','.308 Winchester','6mm Creedmoor','.300 PRC','6.5 PRC'] },
  { name: 'Christensen Arms Ridgeline', cal: ['.308 Winchester','6.5 Creedmoor','.300 Win Mag'] },
  { name: 'Christensen Arms Modern Hunting Rifle', cal: ['6.5 Creedmoor','.308 Winchester'] },
  { name: 'Browning X-Bolt Hells Canyon', cal: ['6.5 Creedmoor','.308 Winchester','.300 PRC'] },
  { name: 'Browning X-Bolt Pro', cal: ['6.5 Creedmoor','.308 Winchester','.300 PRC','7mm PRC'] },
  { name: 'Winchester Model 70', cal: ['.308 Winchester','.270 Winchester','.30-06 Springfield'] },
  { name: 'Howa 1500', cal: ['.308 Winchester','6.5 Creedmoor','.223 Remington'] },
  { name: 'Howa HCR', cal: ['6.5 Creedmoor','.308 Winchester'] },
  { name: 'Weatherby Vanguard', cal: ['.308 Winchester','.270 Winchester','6.5 Creedmoor'] },
  { name: 'Weatherby Mark V', cal: ['.300 Win Mag','.308 Winchester'] },
  { name: 'Sauer 100', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Mossberg Patriot', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'CZ 457', cal: ['.22 LR','.22 WMR','.17 HMR'] },
  { name: 'CZ 600', cal: ['.308 Winchester','6.5 Creedmoor','.223 Remington'] },
  { name: 'Anschütz 1710', cal: ['.22 LR'] },
  { name: 'Anschütz 1903', cal: ['.22 LR'] },
  { name: 'Tikka T1x', cal: ['.22 LR'] },
  { name: 'Ruger 10/22', cal: ['.22 LR'] },
  { name: 'Ruger 77/22', cal: ['.22 LR','.22 WMR'] },
  { name: 'Savage Mark II', cal: ['.22 LR'] },
  { name: 'Barrett MRAD', cal: ['.308 Winchester','.338 Lapua Magnum','6.5 Creedmoor','.300 PRC'] },
  { name: 'Accuracy International AXMC', cal: ['.338 Lapua Magnum','.300 Win Mag','.308 Winchester'] },
  { name: 'Accuracy International AT', cal: ['.308 Winchester','6.5 Creedmoor'] },
];
export const FACTORY_GAS: FactoryRifle[] = [
  { name: 'Ruger SFAR', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Springfield Armory SAINT', cal: ['5.56x45 NATO'] },
  { name: 'Springfield Armory M1A', cal: ['.308 Winchester'] },
  { name: 'Smith & Wesson M&P15', cal: ['5.56x45 NATO'] },
  { name: 'Smith & Wesson M&P10', cal: ['.308 Winchester'] },
  { name: 'Daniel Defense DDM4', cal: ['5.56x45 NATO'] },
  { name: 'Daniel Defense DD5', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Colt AR-15', cal: ['5.56x45 NATO'] },
  { name: 'Aero Precision M5', cal: ['.308 Winchester','6.5 Creedmoor'] },
  { name: 'Aero Precision M4E1', cal: ['5.56x45 NATO','.223 Remington'] },
  { name: 'Ruger AR-556', cal: ['5.56x45 NATO'] },
  { name: 'Ruger Mini-14', cal: ['5.56x45 NATO'] },
  { name: 'Sig Sauer MCX', cal: ['5.56x45 NATO','.300 Blackout'] },
  { name: 'Sig Sauer 716i', cal: ['.308 Winchester'] },
  { name: 'Knight\'s Armament SR-25', cal: ['.308 Winchester'] },
  { name: 'Barrett REC7', cal: ['5.56x45 NATO','6.8 Western'] },
  { name: 'FN SCAR 17S', cal: ['7.62x51 NATO'] },
  { name: 'FN SCAR 16S', cal: ['5.56x45 NATO'] },
  { name: 'Larue Tactical PredatOBR', cal: ['5.56x45 NATO','.308 Winchester'] },
  { name: 'BCM RECCE', cal: ['5.56x45 NATO'] },
  { name: 'Wilson Combat Protector', cal: ['5.56x45 NATO'] },
  { name: 'Seekins Precision NOXs', cal: ['5.56x45 NATO','6.5 Grendel'] },
  { name: 'CMMG Resolute', cal: ['5.56x45 NATO','.300 Blackout','6.5 Grendel'] },
];
// Custom-build actions
export const ACTIONS_BOLT = [
  'Zermatt Origin','Zermatt Arms TL3','Zermatt Arms Hybrid','Defiance Deviant',
  'Stiller Predator','Stiller TAC 30','Stiller Viper','Impact Precision 737R','Impact Precision 737',
  'Bighorn Origin','Bighorn TL3','Bighorn Arms TL3','Surgeon 591','Barnard Model P','Barnard Model S',
  'Kelbly Atlas','Kelbly Panda','Lone Peak Fuzion','Lone Peak Ascent','Remington 700 short action','Remington 700 long action',
  'Terminus','Terminus Arms','Seekins Havak','Defiance Rebel',
  'Badger Ordnance','Nesika Bay Brand','Hawkins Precision','Hawkins Precision Fenris','Accuracy International','Accuracy International AXMC','Sako TRG','Sako 85',
  'Tikka T3x action','Tikka CTR action','Savage 110','Savage Axis','Howa 1500','Bergara B-14','Winchester Model 70','Mauser 98','CZ 527','Seekins Havak',
];
export const ACTIONS_GAS = [
  'LaRue Tactical','Aero Precision','CMMG','Daniel Defense','BCM','Geissele','KAC','Seekins Precision','Sig Sauer','Noveske','JP Enterprises','Radian Weapons',
  'Rise Armament','Rock River Arms','Stag Arms','Wilson Combat','Ruger SFAR','Fostech','Lewis Machine & Tool (LMT)','Surgeon','Faxon','DPMS','PSA PA-10','PSA PA-15','Palmetto State Armory',
];

export const BARREL_BRANDS = [
  'Bartlein','Krieger','Proof Research','Hart','Lilja','Brux','Criterion','Shilen','Rock Creek','Ballistic Advantage','Hawk Hill','Preferred Barrel Works',
  'PBW','Pac-Nor','Obermeyer','Benchmark','Satterlee','Gunwerks','Zermatt','Terminus','Black Hole Weaponry','Faxon','Bergara',
  'American Precision Arms','Maddox Precision Barrels','Montana Rifleman','HBH Barrels',
];
export const BARREL_TWIST = ['1:7','1:7.5','1:8','1:8.5','1:9','1:9.5','1:10','1:10.5','1:11','1:11.25','1:12','1:14','1:15','1:16'];
export const BARREL_CONTOURS = ['Sendero','Palma','M24','#5','#7','#9','Light Varmint','Heavy Varmint','MTU','Remington Varmint','Bull','Tapered Bull','Carbon Wrapped','Standard Sporter','HBAR','Government','SOCOM'];
export const BARREL_MATERIALS = ['416R Stainless','416R Match Stainless','4140 Chrome-moly','Cryogenically Treated 416R','Carbon Fibre (Proof Research)','17-4 PH Stainless','Nitrided','DLC','Chromoly Vanadium','Fluted 416R'];
export const BARREL_THREADING = ['5/8-24','1/2-28','3/4-24','M18x1','M14x1','M15x1','M24x1.5','7/8-24','9/16-24','1/2-36','M13.5x1 LH','Unthreaded'];

// Optics: brand -> models, with optional magnification / reticle for rifle scopes.
export interface OpticModel { name: string; mag?: string; reticle?: string }
export interface OpticBrand { brand: string; models: OpticModel[] }
export const OPTICS: Record<string, OpticBrand[]> = {
  'rifle-scope': [
    { brand: 'Vortex', models: [
      { name: 'Razor HD Gen III 6-36x56', mag: '6-36x56', reticle: 'EBR-7D' },
      { name: 'Razor HD Gen II 4.5-27x56', mag: '4.5-27x56', reticle: 'EBR-7C' },
      { name: 'Razor HD LHT 4.5-22x50', mag: '4.5-22x50', reticle: 'EBR-2C' },
      { name: 'Razor HD AMG 6-24x50', mag: '6-24x50', reticle: 'EBR-7C' },
      { name: 'Viper PST Gen II 5-25x50', mag: '5-25x50', reticle: 'EBR-7C' },
      { name: 'Viper PST Gen II 3-15x44', mag: '3-15x44', reticle: 'EBR-2C' },
      { name: 'Viper PST Gen II 2-10x32', mag: '2-10x32', reticle: 'EBR-4' },
      { name: 'Viper HD 5-25x50', mag: '5-25x50', reticle: 'EBR-7C' },
      { name: 'Strike Eagle 5-25x56', mag: '5-25x56', reticle: 'EBR-7C' },
      { name: 'Strike Eagle 1-8x24', mag: '1-8x24', reticle: 'AR-BDC4' },
      { name: 'Diamondback Tactical 6-24x50', mag: '6-24x50', reticle: 'EBR-2C' },
      { name: 'Golden Eagle HD 15-60x52', mag: '15-60x52', reticle: 'EBR-7C' },
      { name: 'Venom 5-25x56', mag: '5-25x56', reticle: 'EBR-7C' },
    ]},
    { brand: 'Nightforce', models: [
      { name: 'ATACR 7-35x56 F1', mag: '7-35x56', reticle: 'Mil-XT' },
      { name: 'ATACR 5-25x56 F1', mag: '5-25x56', reticle: 'Mil-XT' },
      { name: 'NX8 4-32x50 F1', mag: '4-32x50', reticle: 'Mil-XT' },
      { name: 'NX8 2.5-20x50 F1', mag: '2.5-20x50', reticle: 'Mil-XT' },
      { name: 'SHV 5-20x56', mag: '5-20x56', reticle: 'Mil-R' },
      { name: 'BEAST 5-25x56 F1', mag: '5-25x56', reticle: 'Tremor3' },
      { name: 'ATACR 1-8x24 F1', mag: '1-8x24', reticle: 'FC-DMx' },
    ]},
    { brand: 'Leupold', models: [
      { name: 'Mark 5HD 5-25x56', mag: '5-25x56', reticle: 'PR2-MIL' },
      { name: 'Mark 5HD 3.6-18x44', mag: '3.6-18x44', reticle: 'PR1-MIL' },
      { name: 'Mark 5HD 7-35x56', mag: '7-35x56', reticle: 'PR2-MIL' },
      { name: 'Mark 4HD 6-24x52', mag: '6-24x52' },
      { name: 'Mark 4 ER/T 4.5-14x50', mag: '4.5-14x50', reticle: 'TMR' },
      { name: 'VX-5HD 3-15x44', mag: '3-15x44', reticle: 'Duplex' },
      { name: 'VX-3HD 4.5-14x40', mag: '4.5-14x40', reticle: 'Duplex' },
    ]},
    { brand: 'Schmidt & Bender', models: [
      { name: 'PM II 5-25x56', mag: '5-25x56', reticle: 'P4FL' },
      { name: 'PM II 3-20x50', mag: '3-20x50', reticle: 'P4FL' },
      { name: 'PM II 4-16x50', mag: '4-16x50', reticle: 'P4FL' },
      { name: 'PM II 1-8x24', mag: '1-8x24', reticle: 'P3' },
      { name: 'PM II 12-50x56', mag: '12-50x56', reticle: 'MSR2' },
    ]},
    { brand: 'Tangent Theta', models: [
      { name: 'TT525P 5-25x56', mag: '5-25x56', reticle: 'MPCT3' },
      { name: 'TT315M 3-15x50', mag: '3-15x50', reticle: 'MPCT3' },
      { name: 'TT315P 3-15x50', mag: '3-15x50', reticle: 'MPCT3' },
    ]},
    { brand: 'Kahles', models: [
      { name: 'K525i 5-25x56', mag: '5-25x56', reticle: 'SKMR4' },
      { name: 'K318i 3.5-18x50', mag: '3.5-18x50', reticle: 'SKMR4' },
      { name: 'K624i 6-24x56', mag: '6-24x56', reticle: 'SKMR4' },
      { name: 'K1050 10-50x56', mag: '10-50x56', reticle: 'SKMR4' },
    ]},
    { brand: 'Zeiss', models: [
      { name: 'LRP S5 5-25x56', mag: '5-25x56', reticle: 'ZF-MRi' },
      { name: 'LRP S3 6-24x50', mag: '6-24x50', reticle: 'ZMOAi' },
    ]},
    { brand: 'Arken', models: [
      { name: 'EP5 5-25x56', mag: '5-25x56', reticle: 'VPR' },
      { name: 'EPL4 4-16x44', mag: '4-16x44', reticle: 'VPR' },
      { name: 'SH4 6-24x50', mag: '6-24x50', reticle: 'VPR' },
    ]},
    { brand: 'Athlon', models: [
      { name: 'Ares ETR 4.5-30x56', mag: '4.5-30x56' },
      { name: 'Ares BTR 4.5-27x50', mag: '4.5-27x50' },
      { name: 'Cronus BTR 4.5-29x56', mag: '4.5-29x56' },
      { name: 'Argos BTR Gen2 6-24x50', mag: '6-24x50' },
    ]},
    { brand: 'Sig Sauer', models: [
      { name: 'Tango6T 5-30x56', mag: '5-30x56', reticle: 'DEV-L' },
    ]},
    { brand: 'Burris', models: [
      { name: 'XTR III 5.5-30x56', mag: '5.5-30x56', reticle: 'SCR2' },
      { name: 'XTR Pro 5-25x50', mag: '5-25x50', reticle: 'SCR Mil' },
      { name: 'Veracity 4-20x50', mag: '4-20x50', reticle: 'Ballistic Plex E1' },
    ]},
    { brand: 'Steiner', models: [
      { name: 'M7Xi 4-28x56', mag: '4-28x56', reticle: 'MSR2' },
      { name: 'T5Xi 5-25x56', mag: '5-25x56', reticle: 'MSR2' },
    ]},
    { brand: 'March', models: [
      { name: '5-50x56 High Master', mag: '5-50x56', reticle: 'FML-TR1' },
      { name: '3-24x42 Compact', mag: '3-24x42', reticle: 'FML-TR1' },
      { name: '2.5-25x52', mag: '2.5-25x52', reticle: 'FML-TR1' },
    ]},
    { brand: 'Primary Arms', models: [
      { name: 'PLx 5-25x56', mag: '5-25x56', reticle: 'ACSS Aurora' },
      { name: 'GLx 4-16x44', mag: '4-16x44' },
      { name: 'SLx 1-6x24', mag: '1-6x24', reticle: 'ACSS Raptor' },
    ]},
    { brand: 'Trijicon', models: [
      { name: 'Tenmile 4.5-30x56', mag: '4.5-30x56', reticle: 'MRAD Ranging' },
      { name: 'Credo HX 2.5-15x42', mag: '2.5-15x42', reticle: 'MOA Ranging' },
    ]},
    { brand: 'Swarovski', models: [
      { name: 'dS 5-25x52', mag: '5-25x52', reticle: '4A-I' },
      { name: 'Z8i 2.3-18x56', mag: '2.3-18x56', reticle: '4A-I' },
    ]},
  ],
  'spotting-scope': [
    { brand: 'Swarovski', models: [{ name: 'ATX 85' }, { name: 'ATX 95' }, { name: 'STX 95' }, { name: 'ATS 80 HD' }, { name: 'STS 80 HD' }] },
    { brand: 'Vortex', models: [{ name: 'Razor HD 27-60x85' }, { name: 'Razor HD 22-48x65' }, { name: 'Diamondback HD 20-60x85' }, { name: 'Viper HD 20-60x85' }] },
    { brand: 'Leica', models: [{ name: 'APO-Televid 82' }, { name: 'APO-Televid 65' }] },
    { brand: 'Kowa', models: [{ name: 'TSN-883' }, { name: 'TSN-884' }, { name: 'TSN-663M' }] },
    { brand: 'Zeiss', models: [{ name: 'Harpia 85' }, { name: 'Conquest Gavia 85' }] },
    { brand: 'Athlon', models: [{ name: 'Cronus 20-60x86 UHD' }, { name: 'Ares 15-45x65' }] },
  ],
  'binoculars': [
    { brand: 'Leica', models: [{ name: 'Noctivid 10x42' }, { name: 'Geovid Pro 10x42' }, { name: 'Ultravid HD-Plus 10x42' }, { name: 'Trinovid HD 10x42' }] },
    { brand: 'Swarovski', models: [{ name: 'EL 10x42' }, { name: 'NL Pure 12x42' }, { name: 'EL Range 10x42' }, { name: 'SLC 10x42' }] },
    { brand: 'Zeiss', models: [{ name: 'SFL 10x40' }, { name: 'Victory SF 10x42' }, { name: 'Conquest HD 10x42' }] },
    { brand: 'Vortex', models: [{ name: 'Razor HD 10x42' }, { name: 'Diamondback HD 10x42' }, { name: 'Viper HD 10x42' }, { name: 'Fury HD 5000 10x42' }] },
    { brand: 'Nikon', models: [{ name: 'Monarch M7 10x42' }, { name: 'Monarch HG 10x42' }, { name: 'Prostaff 7S 10x42' }] },
    { brand: 'Steiner', models: [{ name: 'Nighthunter 8x30' }, { name: 'Military R 10x50' }, { name: 'Predator 10x42' }] },
    { brand: 'Sig Sauer', models: [{ name: 'Zulu6 10x42' }, { name: 'Zulu9 10x42' }] },
  ],
  'rangefinder': [
    { brand: 'Leica', models: [{ name: 'Rangemaster CRF 3500.COM' }, { name: 'Rangemaster CRF 2800.COM' }, { name: 'Geovid Pro 10x42' }] },
    { brand: 'Sig Sauer', models: [{ name: 'KILO2400 ABS' }, { name: 'KILO3000 BDX' }, { name: 'KILO10K ABS HD' }, { name: 'KILO6K HD' }] },
    { brand: 'Vortex', models: [{ name: 'Fury HD 5000 AB' }, { name: 'Razor HD 4000 GB' }, { name: 'Ranger 1800' }] },
    { brand: 'Garmin', models: [{ name: 'Xero C1 Pro' }] },
    { brand: 'Bushnell', models: [{ name: 'Elite 1 Mile CONX' }, { name: 'Elite 6x24 4K' }, { name: 'Prime 1700' }] },
    { brand: 'Nikon', models: [{ name: 'Coolshot Pro II Stabilized' }, { name: 'Prostaff 1000i' }] },
    { brand: 'Burris', models: [{ name: 'Eliminator 6' }, { name: 'Oracle X' }] },
    { brand: 'Zeiss', models: [{ name: 'Victory RF 10x54' }] },
  ],
  'red-dot': [
    { brand: 'Aimpoint', models: [{ name: 'CompM5' }, { name: 'CompM5s' }, { name: 'PRO' }, { name: 'T-2' }, { name: 'Micro H-2' }, { name: 'Acro P-2' }] },
    { brand: 'Trijicon', models: [{ name: 'MRO' }, { name: 'RMR Type 2' }, { name: 'SRO' }, { name: 'RCR' }] },
    { brand: 'EOTech', models: [{ name: 'EXPS3' }, { name: 'XPS2' }, { name: 'EFLX' }, { name: 'HWS 512' }] },
    { brand: 'Holosun', models: [{ name: '510C' }, { name: '507C X2' }, { name: '407K X2' }, { name: 'HE508T' }] },
    { brand: 'Sig Sauer', models: [{ name: 'Romeo5' }, { name: 'Romeo-MSR' }, { name: 'Romeo-Zero' }] },
    { brand: 'Vortex', models: [{ name: 'Venom' }, { name: 'Viper' }, { name: 'Strikefire II' }, { name: 'Defender-CCW' }] },
    { brand: 'Leupold', models: [{ name: 'DeltaPoint Pro' }, { name: 'LCO' }] },
    { brand: 'Primary Arms', models: [{ name: 'SLx MicroDot' }, { name: 'Classic Series' }] },
  ],
  'prism-scope': [
    { brand: 'Trijicon', models: [{ name: 'ACOG 4x32' }, { name: 'ACOG 3x30' }, { name: 'ACOG 6x48' }, { name: 'VCOG 1-6x24' }] },
    { brand: 'Primary Arms', models: [{ name: 'SLx 3x32 Gen III' }, { name: 'SLx 5x36 Gen III' }, { name: 'SLx 1x Microprism' }] },
    { brand: 'Vortex', models: [{ name: 'Spitfire 3x' }, { name: 'Spitfire 1x' }, { name: 'Spitfire HD Gen II 5x' }] },
    { brand: 'Holosun', models: [{ name: 'HS503G' }, { name: 'HS510C' }] },
    { brand: 'Leupold', models: [{ name: 'Prismatic 5x' }, { name: 'LCO' }] },
  ],
};

// Reloading gear: type -> brand -> models. Types follow the Reloading Gear screen.
export const GEAR: Record<string, Record<string, string[]>> = {
  'Bullet': {
    'Hornady': ['ELD-M','ELD-X','A-MAX','V-MAX','Match HPBT','BTHP Match','SST','InterLock','Hollow Point Boat Tail'],
    'Berger': ['Hybrid Target','Elite Hunter','VLD Hunting','Hybrid OTM Tactical','Classic Hunter','Match Grade Target','Long Range Hybrid Target'],
    'Sierra': ['MatchKing (SMK)','Tipped MatchKing (TMK)','GameKing','Pro-Hunter','BlitzKing','Tipped GameKing'],
    'Nosler': ['Custom Competition','RDF','Accubond','Ballistic Tip','Partition','AccuBond Long Range','Expansion Tip','E-Tip'],
    'Lapua': ['Scenar','Scenar-L','Lock Base','Naturalis','Mega'],
    'Barnes': ['TSX','TTSX','LRX','Match Burner','Varmint Grenade','VOR-TX'],
    'Cutting Edge': ['MTH','Lazer','ESP Lazer','Hunter','Match Tactical Hunter','Smooth Bore Lazer'],
    'Hammer': ['Hunter','Hammer Hunter','Hammer Heavy'],
    'Warner': ['Flatline','Tungsten Match','Ultimate Muzzleloader'],
    'Speer': ['Gold Dot','Hot-Cor','TNT Green'],
  },
  'Case': {
    'Lapua': ['6.5 Creedmoor','6.5x47 Lapua','.308 Winchester','.338 Lapua Magnum','6mm Creedmoor','6mm BR','6mm Dasher','.300 PRC','6.5 PRC','7mm Rem Mag'],
    'Peterson': ['6.5 Creedmoor','.308 Winchester','6mm Creedmoor','.300 PRC','6.5 PRC','.223 Remington','6mm Dasher','6mm GT','.260 Remington'],
    'Alpha Munitions': ['6.5 Creedmoor','.308 Winchester','6mm Creedmoor','.300 PRC','6.5 PRC','.223 Remington','6mm Dasher','.300 Win Mag','7mm PRC','.338 Lapua Magnum'],
    'ADG': ['6.5 Creedmoor','.308 Winchester','.300 PRC','6mm Creedmoor','6.5 PRC','7mm PRC','.338 Lapua Magnum'],
    'Norma': ['6.5 Creedmoor','.308 Winchester','.300 Win Mag','.338 Lapua Magnum','.300 Norma Magnum','.338 Norma Magnum','.30-06'],
    'Hornady': ['6.5 Creedmoor','.308 Winchester','6mm Creedmoor','.300 PRC','6.5 PRC','.223 Remington','.300 Win Mag','.30-06 Springfield'],
    'Starline': ['6.5 Creedmoor','.308 Winchester','.223 Remington','.300 Blackout','.260 Remington','.243 Winchester','.30-06 Springfield'],
    'Winchester': ['.308 Winchester','.223 Remington','.30-06 Springfield','.270 Winchester','.300 Win Mag'],
    'Federal': ['.308 Winchester','.223 Remington','.30-06 Springfield'],
    'Remington': ['.308 Winchester','.223 Remington','.30-06 Springfield','.270 Winchester'],
    'Nosler': ['.26 Nosler','.28 Nosler','.30 Nosler','.33 Nosler','.300 PRC'],
    'Lake City': ['5.56x45 NATO','7.62x51 NATO'],
    'Prvi Partizan (PPU)': ['.308 Winchester','6.5 Creedmoor','.223 Remington','.30-06 Springfield'],
    'Sellier & Bellot': ['.308 Winchester','.223 Remington','.30-06 Springfield'],
    'RWS': ['.308 Winchester','.30-06 Springfield'],
  },
  'Powder': {
    'Hodgdon': ['H4350','H4831','H4831SC','H1000','Retumbo','H4895','H414','H380','Varget','Benchmark','CFE 223','H335','H322','Lil\'Gun','H110','H4198','Superformance','Hybrid 100V','Longshot','Titegroup','Clays'],
    'Alliant': ['Reloder 16','Reloder 17','Reloder 15','Reloder 19','Reloder 22','Reloder 23','Reloder 25','Reloder 26','Reloder 7','Reloder 33','Reloder 50','Power Pro 2000-MR','Power Pro 4000-MR','Power Pro Varmint','Power Pro 300-MP','Bullseye','Unique','Blue Dot','Red Dot'],
    'IMR': ['4350','4064','4831','7977','8208 XBR','4895','4320','3031','4198','4227','IMR Enduron 4166','IMR Enduron 4350','IMR Enduron 4955','IMR Target 3031','IMR Enduron 7977'],
    'Vihtavuori': ['N140','N150','N160','N165','N170','N133','N135','N540','N530','N120','N110','N310','N320','N340','N350','24N41','3N37','20N29','N32C','N33C','N35C','N38C','N45C'],
    'Accurate': ['2230','2520','2495','4350','4064','3100','Magpro','No. 5','No. 7','No. 9','Solo 1000','Solo 1250','Solo 4100','5744','Solo 1500','LT-30','LT-32'],
    'Ramshot': ['Big Boy','Hunter','TAC','Magnum','LRT','Enforcer','X-Terminator','Competition','Select Match'],
    'Norma': ['URP','MRP','201','202','203-B','204','200','MRP-2'],
    'Shooters World': ['Match Rifle','Precision Rifle','Long Rifle','Match Pistol'],
    'Winchester': ['StaBall 6.5','StaBall HD','StaBall Match','748','760','296','231','WSF','AutoComp','AA-9','WIN 296'],
    'Reload Swiss': ['RS60','RS70','RS80','RS52','RS40','RS50'],
    'Lovex': ['S061','S062','S063','D073','D065'],
  },
  'Primer': {
    'CCI': ['BR2 (Small Rifle Match)','BR4 (Small Rifle Match)','200 (Large Rifle)','250 (Large Rifle Magnum)','400 (Small Rifle)','450 (Small Rifle Magnum)','41 (Small Pistol)','Standard Large Pistol','350 (Large Magnum Pistol)','34 (Small Pistol Mag)'],
    'Federal': ['205M (Small Rifle Match)','210M (Large Rifle Match)','GM205MAR (Small Rifle Match)','GM210M (Large Rifle Match)','215M (Large Rifle Magnum)','GM215M (Large Rifle Magnum Match)','100 (Small Pistol)','150 (Large Pistol)','205 (Small Rifle)','210 (Large Rifle)'],
    'Remington': ['6½ (Small Rifle)','9½ (Large Rifle)','9½M (Large Rifle Magnum)','7½ (Small Rifle Magnum)','5½ (Small Pistol)','2½ (Small Pistol)','1½ (Small Pistol)','5½ (Small Pistol Magnum)','2½ (Large Pistol)'],
    'Winchester': ['WLR (Large Rifle)','WLRM (Large Rifle Magnum)','WSR (Small Rifle)','WSP (Small Pistol)','WLP (Large Pistol)','WLP Magnum'],
    'Tula': ['Small Rifle','Large Rifle','Small Pistol','Large Pistol'],
    'Wolf': ['Small Rifle','Large Rifle','Small Pistol','Large Pistol'],
    'Magtech': ['Small Rifle','Large Rifle','Small Pistol','Large Pistol'],
    'Sellier & Bellot': ['Small Rifle','Large Rifle','Small Pistol','Large Pistol'],
    'RWS': ['Small Rifle','Large Rifle'],
  },
  'Reloading Press': {
    'Redding': ['T-7 Turret','Big Boss II','Ultramag','Boss','Competition Model BR-30','Heavy Duty T-7 Turret'],
    'Forster': ['Co-Ax B-2','Co-Ax Model B','Co-Ax 800'],
    'RCBS': ['Rock Chucker Supreme','Summit','Pro Chucker 7','Pro Chucker 5','Reloader Special','Ammomaster Single'],
    'Hornady': ['Lock-N-Load Classic','Lock-N-Load AP','Lock-N-Load Iron Press','Lock-N-Load Ultra'],
    'Lee': ['Classic Cast Breech Lock','Classic Cast Turret','Pro 1000','4-Hole Turret','Challenger Breech Lock','Reloader Press'],
    'Harrell': ['Precision Press','Harrell Ultra'],
    'Mr. Bullet': ['Rack-Up','Competition Press'],
    'Lyman': ['T-Mag II Turret','Crusher','Brass Smith Victory','Brass Smith Ideal Reloading'],
    'Wilson': ['L.E. Wilson Arbor Press','L.E. Wilson Straight Line Seating'],
    'Frankford Arsenal': ['Platinum Series Press','Reloader Press'],
  },
  'Sizing Die': {
    'Redding': ['Type-S Bushing','Type-S Full-Length','Competition Bushing','Body Die','Neck Sizing','Full-Length Sizing Die','FL Bushing','Instant Indicator Competition Bushing'],
    'Whidden': ['Full-Length Sizing Die','Bushing Full-Length Die','Neck Sizing Die','Body Die','Custom Match Sizing Die'],
    'Forster': ['Full-Length Sizing Die','Bushing Bump Die','Neck Sizing','Bump Die','Ultra Full-Length Sizing Die','Match Neck Sizing'],
    'Hornady': ['Match Series Full-Length','Match Grade Full-Length','Match Grade Bushing Neck Die','Custom Grade Full-Length','Custom Grade Neck Sizing','Match Grade Bushing Die','Match Grade Bushing Full-Length'],
    'RCBS': ['Full-Length Sizing Die','Small Base Die','Neck Sizing Die','Competition Bushing Die','X-Die Full-Length','Match Master Die'],
    'Lee': ['Collet Neck Die','Full-Length Die','Full-Length Resizing Die','Collet Neck Sizing','Factory Crimp'],
    'Dillon': ['Full-Length Sizing Die','Carbide Pistol Die'],
    'Wilson': ['Straight-Line Neck Die','Bushing Neck Die','Inline Neck Sizing Die'],
    'Sinclair': ['Competition Neck Die','Bump Die','Competition Full-Length Die'],
    'Area 419': ['Bump Die','Full-Length Bushing Die'],
    'Lyman': ['Full-Length Sizing Die','Neck Sizing Die','Match Neck Sizing Die','Custom Full-Length','Custom Bushing','Neck Bushing Die','Neck Bushing Die (SB)','Custom Neck Sizing Die (Match)'],
  },
  'Expander Mandrel Die': {
    '21st Century': ['Expander Mandrel (various calibers)','Hybrid Mandrel','Carbide Mandrel','Expanding Mandrel','Mandrel Set'],
    'Sinclair': ['Expanding Mandrel Die','Mandrel Die Set','Expanding Mandrel'],
    'Hornady': ['Match Series Expander','Match Grade Expander','Custom Grade Mandrel','Match Series Mandrel'],
    'Forster': ['Expander Mandrel','Expander Die'],
    'Redding': ['Expander Mandrel Die','Competition Mandrel Die','Competition Expander Die','Type-S Expander Die'],
    'RCBS': ['Expander Die','Mandrel Die','Match Master Mandrel'],
    'Lee': ['Expander Die','Mandrel Die','Collet Neck Die','Neck Expanding Mandrel'],
    'Whidden': ['Expander Mandrel','Mandrel Die'],
    'Lyman': ['Neck Expander Die','M-Die','M-Type Expander','Expander Mandrel Die'],
    'Dillon': ['Expander Die'],
    'Area 419': ['Mandrel Die','Hybrid Expander'],
    'NECO': ['Mandrel Die','Expanding Mandrel'],
  },
  'Seating Die': {
    'Redding': ['Competition Seating Die','Type-S Seating Die','Micrometer Seating Die','Standard Seating Die','Instant Indicator Competition Seating Die','Instant Indicator'],
    'Forster': ['Ultra Bullet Seater','Bench Rest Seating Die','Bullet Seating Die','Ultra Micrometer Seating Die','Benchrest Bullet Seater'],
    'Wilson': ['Inline Seating Die','Straight-Line Seating Die','Micrometer Seater','Inline Micrometer Seater','Straight Line Bullet Seater'],
    'Hornady': ['Match Series Seater','Match Grade Seater','Custom Grade Seating','Match Series Seating','Match Grade Seating Die','Match Grade Micrometer Seating Die'],
    'RCBS': ['Competition Seater','Bullet Seating Die','Seater Die','Competition Seating Die','Match Master Seater'],
    'Whidden': ['Seater Die','Seating Die','Custom Seater'],
    'Lee': ['Bullet Seating Die','Bullet Seater','Factory Crimp','Seating Die'],
    'Sinclair': ['Competition Seating Die','Bullet Seater','Micrometer Seater','Seater Die','Competition Seater'],
    'Lyman': ['Match Grade Micrometer Seater','Micrometer Seater','Bullet Seating Die','Match Seater'],
    'Dillon': ['Seating Die','Bullet Seating Die'],
    'Area 419': ['Match Seater','Micrometer Seater'],
  },
  'Scale': {
    'A&D': ['FX-120i','FX-120i FX-i','FX-i Series','GX-124','GX-224','FX-124','HR-250AZ','FX-124i'],
    'GemPro': ['250','500','AutoTrickler','Gempro 250'],
    'RCBS': ['ChargeMaster Supreme','ChargeMaster Lite','Rock Chucker','ChargeMaster Link','Powder Scale 505','10-10'],
    'Hornady': ['Lock-N-Load Auto Charge','Hornady Digital Scale'],
    'Lyman': ['Gen6 Compact','Gen6 Compact Touch','Digital Scale','Gen7 Pro Touch','Gen6 Digital Scale'],
    'Frankford Arsenal': ['DS-750','Platinum Series Scale','Intellidropper','DS-750 Digital Scale'],
    'Dillon': ['Eliminator Scale','D-Terminator','Electronic Scale'],
    'Redding': ['Master Powder Measure','Model 2'],
  },
};


GEAR['Trickler'] = {
  'A&D': ['Powder Trickler (FX-i compatible)'],
  'RCBS': ['ChargeMaster Link','Powder Trickler'],
  'Hornady': ['Powder Trickler'],
  'Frankford Arsenal': ['Intellidropper','Electronic Powder Trickler'],
  'Lyman': ['Powder Trickler'],
};
GEAR['Annealer'] = {
  'AMP': ['Annealing Machine (Mark II)','Annealing Machine (Mark IV)'],
  'Bench Source': ['Annealing Machine'],
  'Giraud': ['Annealer'],
  'Fluxeon': ['Fluxeon Induction Annealer'],
};
GEAR['Primer Tool'] = {
  'RCBS': ['Bench-Mounted Priming Tool','Universal Hand Priming Tool','Primer Tray'],
  'Sinclair': ['Primer Pocket Uniformer','Priming Tool'],
  'Frankford Arsenal': ['Hand Primer','Primer Pocket Uniformer'],
  'Lee': ['Auto Prime','Ram Prime'],
  'Hornady': ['Lock-N-Load Hand Primer','Primer Pocket Cleaner'],
  'Lyman': ['E-ZEE Prime','Primer Pocket Cleaner'],
  'Forster': ['Co-Ax Priming System'],
  'Giraud': ['Primer Pocket Cleaner'],
  'K&M': ['Primer Pocket Uniformer'],
  'Wilson': ['Primer Pocket Cleaner'],
};
GEAR['Case Cleaning System'] = {
  'Frankford Arsenal': ['Rotary Tumbler Platinum','Rotary Tumbler Quick-N-EZ','Reloading Tumbler Pro'],
  'Lyman': ['Turbo Tumbler','1200 Pro Tumbler','Crock Pot','Turbo Twin Tumbler'],
  'Hornady': ['Sonic Clean','Vibratory Tumbler'],
  'RCBS': ['Vibratory Tumbler','Rotary Case Cleaner'],
};
GEAR['Case Trimmer'] = {
  'Giraud': ['Tri-Way Trimmer'],
  'Wilson': ['Case Trimmer'],
  'RCBS': ['Trim Pro 2','Trim Pro 3','Trim Pro 2 Power'],
  'Lyman': ['Universal Trimmer','Universal Power Pack','Power Case Trimmer'],
  'Hornady': ['Lock-N-Load Power Trimmer'],
  'Forster': ['Classic Case Trimmer','Original Case Trimmer','Case Trimmer'],
  'Frankford Arsenal': ['Platinum Series Case Prep Center','Platinum Series Power Case Trimmer'],
  'Redding': ['Case Trimmer','Case Trimmer 1400','Match Master'],
  'Sinclair': ['Trimmer','Trimmer Case Holder'],
  'Lee': ['Case Trimmer'],
};
GEAR['Headspace Comparator'] = {
  'Hornady': ['Headspace Comparator Set','Lock-N-Load Headspace Comparator'],
  'Sinclair': ['Headspace Gauge','Headspace Comparator'],
  'Whidden': ['Headspace Comparator'],
  'Forster': ['Headspace Gauge'],
  'RCBS': ['Headspace Gauge Set'],
  'Redding': ['Headspace Gauge'],
  'Lyman': ['Headspace Comparator'],
  'Wilson': ['Headspace Comparator'],
};
GEAR['Bullet Comparator'] = {
  'Hornady': ['Lock-N-Load Bullet Comparator','OAL Gauge Kit','Lock-N-Load Overall Length Gauge'],
  'Sinclair': ['Bullet Comparator','Comparator Insert Set'],
  'Whidden': ['Bullet Comparator'],
  'Wilson': ['Bullet Comparator'],
  'Stoney Point': ['Bullet Comparator'],
  'Lyman': ['Bullet Comparator'],
  'Redding': ['Bullet Comparator'],
};
GEAR['Bullet Puller'] = {
  'Hornady': ['Cam-Lock Bullet Puller','Impact Bullet Puller','Lock-N-Load Bullet Puller'],
  'RCBS': ['Collet Bullet Puller','Impact Bullet Puller'],
  'Frankford Arsenal': ['Impact Bullet Puller'],
  'Lee': ['Bullet Puller','Bullet Puller Die'],
  'Forster': ['Bullet Puller'],
  'Lyman': ['Inertia Bullet Puller'],
  'Sinclair': ['Impact Puller'],
};
delete (GEAR['Reloading Press'] as any)['Giraud'];

export const CASE_NAMES = ['Brass'];
export const COMMON_POWDERS = Object.entries(GEAR['Powder']).flatMap(([b, m]) => m.map(x => `${b} ${x}`));
export const COMMON_PRIMERS = Object.entries(GEAR['Primer']).flatMap(([b, m]) => m.map(x => `${b} ${x}`));
export const COMMON_BULLETS = Object.entries(GEAR['Bullet']).flatMap(([b, m]) => m.map(x => `${b} ${x}`));

// Accessories: type -> brand -> models (types match the Accessories screen). Only products I am confident exist.
export const ACCESSORIES: Record<string, Record<string, string[]>> = {
  'Bipod': {
    'Atlas': ['BT46-LW17','BT47-LW17','CAL (Standard)','PSR','BT10-LW17'],
    'Harris': ['S-BRM','HBRMS','S-L','HBLMS','S-BR2','HBR'],
    'Accu-Tac': ['SR-5','BR-4','FC-5'],
    'Magpul': ['Bipod'],
    'Spartan': ['Javelin Pro Hunt','Javelin Pro','Javelin Lite','Raptor'],
    'Caldwell': ['XLA Pivot','XLA Fixed'],
    'Warne': ['Skyline Carbon Fiber','Skyline Precision'],
    'Ckye-Pod': ['Gen 3','Gen 2'],
  },
  'Suppressor': {
    'SilencerCo': ['Omega 300','Omega 36M','Hybrid 46M','Salvo 12','Scythe','Harvester 300','Chimera 300','Octane 45','Sparrow 22'],
    'Dead Air': ['Sandman-L','Sandman-S','Nomad','Mask','Wolfman','Ghost','Sierra 5','Sierra 7','Odessa-9','Pilot-2'],
    'Rugged': ['Obsidian 45','Razor 762','Surge 7.62','Surge 5.56','Radiant 22'],
    'Thunder Beast': ['ULTRA 7','ULTRA 9','ULTRA 5','1068 CB','30 BP'],
    'Q': ['Fix','Trash Can','Cherry Bomb','Thunder Chicken'],
    'AAC': ['Titan-QD','SDN-6','M4-2000','Ti-Rant 45'],
    'SureFire': ['SOCOM556-RC2','SOCOM762-RC2','SOCOM300-SPS','Ryder 9'],
    'Griffin Armament': ['Optimus 5.56','Revolution 762','Optimus 7.62','Revolution 556'],
    'Huxwrx': ['Flow 556K','Flow 762-SC','Flow 9K'],
    'Silencer Central': ['Banish 30','Banish 46','Banish Backcountry','Banish Speed K'],
    'Sig Sauer': ['SRD556-QD','SRD762-QD'],
  },
  'Muzzle Brake': {
    'APA': ['Fast Bastard Gen 3','Fast Bastard Gen 2','Little Bastard','Little Bastard Gen 2'],
    'Area 419': ['Hellfire Magnum','Hellfire','Hellfire Compact','Sidewinder'],
    'Terminus': ['Katana'],
    'Precision Armament': ['M11 Severe Duty'],
    'SureFire': ['SF3P','SF4P','SOCOM-QD Flash Hider'],
    'Browning': ['Recoil Hog'],
    'Seekins': ['Precision Brake'],
  },
  'Shooting Bag': {
    'Armageddon Gear': ['Game Changer','Fat Bag','Skinny Bag','Mini Bag','Joe Bag','Gear Wing','Big Joe'],
    'Triad Tactical': ['Rear Bag','Front Bag'],
    'Cole-TAC': ['Prone Bag','Rear Bag','Front Bag'],
    'Caldwell': ['Tackdriver Rear Bag','Tackdriver Front Rest','Rock BR'],
    'Edgewood': ['Rear Bag','Front Bag'],
    'Wiebad': ['Fat Bag','Skinny Bag'],
    'Ironclad': ['Support Bag'],
  },
  'Sling': {
    'Magpul': ['MS1','MS3','MS4','RLS','MS4 Dual QD GEN2'],
    'Blue Force Gear': ['Vickers Combat Application Sling','Vickers 221 Sling','Vickers Sling Padded'],
    'Viking Tactics': ['VTAC Sling','Wide Padded Sling'],
    'Ferro Concepts': ['Slingster','Bison'],
    'Spartan': ['Aluma-Sling'],
    'Atlas': ['Sling QD'],
  },
  'Chronograph': {
    'Garmin': ['Xero C1 Pro'],
    'MagnetoSpeed': ['V3','Sporter'],
    'LabRadar': ['LX','Doppler Radar'],
    'Caldwell': ['Ballistic Precision Chronograph'],
    'Competition Electronics': ['ProChrono','ProChrono Digital','ProChrono DLX','ProChrono Pal'],
    'Oehler': ['35P','43'],
    'Shooting Chrony': ['Beta Master','Alpha Master','F-1'],
    'Athlon': ['Ballistic Chronograph'],
  },
  'Tripod': {
    'Really Right Stuff': ['TVC-34L','TVC-24L','TVC-33','TVC-34','TVC-23','BH-55'],
    'Manfrotto': ['055','190','190Go!','Befree','Befree Advanced','MT055CXPRO4','MT190CXPRO4'],
    'Gitzo': ['GT3543LS','GT3542L','GT3532LS','GT3543XLS','GT3533LS'],
    'Sirui': ['R-3213X','R-2004','R-3214X','R-4214X','R-1004','R-5214X'],
    'Leofoto': ['LS-324C','LS-364C','LS-284C','LS-404C','LS-365C'],
    'Benro': ['TSL08AN00','Tripster'],
    'Vanguard': ['Alta Pro 263AT','Alta Pro 2','VEO 2'],
  },
  'Rifle Case': {
    'Pelican': ['1720','1700','1750','1740','1535','1510','1650','1670','1745','1780'],
    'SKB': ['3i-4909-SR','3i-5014','3i-5014-PL','3i-4214-PR'],
    'Plano': ['AW2','Gun Guard','Field Locker','All Weather'],
    'Negrini': ['1646LR','1636LR','1650','1645','1647'],
    'Eberlestock': ['Gunrunner','Gunslinger','Sniper Sled'],
    'Vanquest': ['Rifle Case'],
  },
  'Magazines': {
    'AICS': ['AICS 10-round .308','AICS 5-round .308','AICS 10-round .223','AICS 5-round .223','AICS Magnum 5-round','AICS Long Action 5-round'],
    'MDT': ['AICS 10-round .308','AICS 5-round .308','AICS 10-round .223','AICS 5-round .223','AICS 5-round Magnum','AICS 7-round Magnum'],
    'Magpul': ['PMAG 20 LR/SR GEN M3','PMAG 25 LR/SR GEN M3','PMAG 30 GEN M3','PMAG 10 GEN M3','PMAG 40 GEN M3'],
    'Accuracy International': ['AICS 10-round','AICS 5-round'],
    'Tikka': ['T3x 5-round','T3x 10-round','CTR 10-round'],
    'Ruger': ['Precision Rifle 10-round','Precision Rifle 5-round','American 5-round'],
    'Sako': ['TRG 10-round','TRG 5-round'],
  },
  'Weather Meter': {
    'Kestrel': ['5700 Elite','5700X Ballistics','5500','3500','2500','1000','DROP D3','DROP D2'],
    'Skywatch': ['Atmos','Geos 11','Geos 6','Meteos','Xplorer 4','Xplorer 3'],
    'Calypso': ['Ultrasonic Portable Wind Meter'],
    'Brunton': ['ADC Pro','ADC Wx','ADC Summit'],
    'WeatherFlow': ['WEATHERmeter'],
  },
  'Scope Rings/Mount': {
    'Spuhr': ['SP-4001','SP-4002','SP-4003','SP-3001','SP-4602','SP-4601','SP-4004'],
    'Seekins': ['Precision NX2','Precision Hasta'],
    'Nightforce': ['Ultralite','Ultralite 34mm','Ultralite 30mm','X-Treme Duty','Unimount','Unimount 34mm','Ultralite Direct Mount'],
    'Warne': ['Mountain Tech','Maxima Tactical','Maxima','Skyline Precision','MSR Tactical'],
    'Vortex': ['Pro Series','Precision Matched','Viper','Razor','Sport'],
    'Leupold': ['Mark 4','Mark IMS','Mark AR','Mark 4 QR'],
    'Burris': ['Signature Zee','XTR Signature','Xtreme Tactical','AR-PEPR'],
    'American Rifle Company': ['M-Brace','M10','Mount','Rings'],
    'EGW': ['Picatinny Rail 20 MOA','Picatinny Rail 30 MOA','Picatinny Rail 40 MOA'],
    'Talley': ['Lightweight','Modern Series'],
    'Badger Ordnance': ['Tactical Rings'],
    'Weaver': ['Grand Slam','Tactical Rings','Base'],
  },
  'Level': {
    'Spuhr': ['Scope Level 30mm','Scope Level 34mm'],
    'Wheeler': ['Professional Scope Level','Armorer Level'],
    'Nightforce': ['Scope Level'],
    'Vortex': ['Scope Level'],
    'Accu-Tac': ['Scope Level'],
  },
  'Stage Timer': {
    'Shooters Global': ['Pulse Pro'],
    'Competition Electronics': ['Pocket Pro','Pocket Pro II','CED7000','CED8000'],
    'AMG Lab': ['Commander'],
    'PACT': ['Club Timer III'],
    'Sport Timer': ['Pro'],
  },
};

// ───────────────────────────────────────────────────────────────────────────────────────────────
// Additions compiled from Precision Rifle Blog "What The Pros Use" (2024-2026) and retailer catalogs
// (Mile High Shooting, Brownells, Altus Shooting, EuroOptic). Merged into the lists above.
// ───────────────────────────────────────────────────────────────────────────────────────────────
const _ci = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
function addUnique(arr: string[], items: string[]) {
  for (const i of items) if (!arr.some(a => _ci(a, i))) arr.push(i);
}
function addNested(map: Record<string, Record<string, string[]>>, type: string, brand: string, models: string[]) {
  const byBrand = (map[type] = map[type] || {});
  const key = Object.keys(byBrand).find(k => _ci(k, brand)) || brand;
  byBrand[key] = byBrand[key] || [];
  addUnique(byBrand[key], models);
}
function addOptic(type: string, brand: string, models: OpticModel[]) {
  const list = (OPTICS[type] = OPTICS[type] || []);
  let b = list.find(o => _ci(o.brand, brand));
  if (!b) { b = { brand, models: [] }; list.push(b); }
  for (const m of models) {
    const existing = b.models.find(x => _ci(x.name, m.name));
    if (!existing) b.models.push(m);
    else { if (m.mag && !existing.mag) existing.mag = m.mag; if (m.reticle && !existing.reticle) existing.reticle = m.reticle; }
  }
}

// Calibers (PRB caliber/cartridge articles, including popular wildcats)
addUnique(CALIBERS, ['6mm BR','6BRA','6BRX','6XC','6x47 Lapua','6mm Dasher','22 Dasher','22 GT','22BR','25 Creedmoor','25 GT','25x47 Lapua','6mm Creedmoor','6.5 PRC','7 SAUM','6.8 Western','.300 Norma Magnum','.375 CheyTac','.416 Barrett','.50 BMG','.223 Remington','.308 Winchester','.243 Winchester','6mm ARC','6mm GT']);

// Triggers (PRB trigger article)
addUnique(TRIGGERS, ['TriggerTech Diamond','TriggerTech Primary','TriggerTech Special','TriggerTech Frictionless','Bix\'N Andy TacSport Pro-X','Bix\'N Andy TacSport X','Bix\'N Andy TacSport Pro','Bix\'N Andy Competition','Timney Calvin Elite Custom','Timney Rem 700 HIT','Jewell HVR','XTSP MOD 22 Rem 700 Two-Stage','Elftmann Tactical Elf 700','Huber Concepts','Tubb T7T','CG X-Treme','Geissele','Savage AccuTrigger','Ruger Precision Rifle factory','Tikka factory']);

// Chassis and stocks (PRB stock/chassis article, 2026)
addUnique(CHASSIS, ['MDT TAC21','MDT ACC','MDT ACC Elite','MDT ACC Premier','MDT JAE','MDT CRBN','MDT XRS','MDT HNT26','MDT ORYX','MPA BA Competition','MPA BA Enhanced Sniper Rifle (ESR)','MPA Matrix','MPA Matrix Pro','MPA Matrix Pro II','MPA Vanquish','Foundation Samson','Foundation Ezekiel Hybrid Hunting','Manners PRS-TCS','Manners PRS-TCS MAX','Manners T2A-GAP','KRG C-4','KRG Bravo','KRG Whiskey-3','XLR Envy Pro','XLR Envy Pro 2','Vision Pro','JP Enterprises APAC','Accuracy International AT-X','L3i Hyve','American Rifle Company Xylo','McMillan fiberglass stock','Ruger Precision Rifle']);

// Actions (PRB action article, 2024, plus Altus / Mile High / Brownells catalogs)
addUnique(ACTIONS_BOLT, ['Impact Precision 737R','Impact Precision 777R','Impact Precision 787R','Impact Precision NBK','Lone Peak Arms Fuzion','Lone Peak Arms Fuzion Ti','Defiance Deviant Tactical','Defiance Ruckus Tactical','Defiance Deviant Elite','Terminus Zeus','Curtis Custom Valor Short','BAT Machine TR','BAT Machine Hammerhead','BAT Machine Model B','Zermatt Arms TL3','Zermatt Arms Origin','Zermatt Arms SR3','Billet Precision Rifles LS1','Falkor Defense 7even Short Action','American Rifle Company Coup De Grâce','American Rifle Company Mausingfield','American Rifle Company Archimedes','American Rifle Company Nucleus','MPA Elite','Stiller Predator','Kauger CRS2','Accuracy International AXMC','Accuracy International AXSR','Surgeon 591','Tikka T3x','Savage 110','Ruger Precision Rifle']);

// Barrels (PRB barrel article, 2024)
addUnique(BARREL_BRANDS, ['Bartlein','PROOF Research','Krieger','Benchmark','Hawk Hill Custom','Custom Rifle Barrels (CRB)','Brux','Criterion','Geissele','Hart','HS Precision','K&P','Masterpiece Arms (MPA)','MullerWorks','Shilen','X-Caliber','Lilja','GA Precision','Border Barrels','Lothar Walther']);
addUnique(BARREL_CONTOURS, ['Straight (no taper)','MTU','MTU+ (1.00" muzzle)','Heavy Varmint','M24','Marksman','GAP #6','MPA Match','BCP','Palma','Heavy Palma','Remington Varmint']);
addUnique(BARREL_MATERIALS, ['Stainless Steel','Carbon Fibre Wrapped (PROOF Research)','416R Stainless']);

// Scopes (PRB scope articles 2025-2026, Mile High Shooting, EuroOptic, Brownells, Altus, manufacturer sites)
const ZCO_RET = 'MPCT3X';
addOptic('rifle-scope', 'Zero Compromise Optic (ZCO)', [
  { name: 'ZC210 2-10x30', mag: '2-10x30' },
  { name: 'ZC420 4-20x50', mag: '4-20x50', reticle: 'MPCT2' },
  { name: 'ZC527 5-27x56', mag: '5-27x56', reticle: ZCO_RET },
  { name: 'ZC840 8-40x56', mag: '8-40x56', reticle: ZCO_RET },
]);
addOptic('rifle-scope', 'Apex Optics', [
  { name: 'Rival 4-32x56 FFP', mag: '4-32x56', reticle: 'CLR' },
  { name: 'RivalX 4-32x56 FFP', mag: '4-32x56', reticle: 'CLR' },
  { name: 'Edge 1-10x24 FFP', mag: '1-10x24', reticle: 'HCR' },
]);
addOptic('rifle-scope', 'Leica', [
  { name: 'PRS 5-30x56 i', mag: '5-30x56' },
  { name: 'Magnus 1-6.3x24 i', mag: '1-6.3x24' },
  { name: 'Magnus 1.5-10x42 i', mag: '1.5-10x42' },
  { name: 'Magnus 1.8-12x50 i', mag: '1.8-12x50' },
  { name: 'Magnus 2.4-16x56 i', mag: '2.4-16x56' },
  { name: 'ER 6.5-26x56 LRS', mag: '6.5-26x56' },
  { name: 'Fortis 6 1-6x24 i', mag: '1-6x24' },
  { name: 'Fortis 6 2-12x50 i', mag: '2-12x50' },
  { name: 'Fortis 6 2.5-15x56 i', mag: '2.5-15x56' },
]);
addOptic('rifle-scope', 'Nightforce', [
  { name: 'ATACR 7-35x56 F1', mag: '7-35x56', reticle: 'Mil-XT' },
  { name: 'ATACR 5-25x56 F1', mag: '5-25x56', reticle: 'Mil-XT' },
  { name: 'ATACR 4-20x50 F1', mag: '4-20x50' },
  { name: 'ATACR 4-16x50 F2', mag: '4-16x50' },
  { name: 'ATACR 1-8x24 F1', mag: '1-8x24' },
  { name: 'NX8 1-8x24 F1', mag: '1-8x24', reticle: 'FC-DMx' },
  { name: 'NX8 2.5-20x50 F1', mag: '2.5-20x50', reticle: 'Mil-XT' },
  { name: 'NX8 4-32x50 F1', mag: '4-32x50', reticle: 'Mil-XT' },
  { name: 'NXS 2.5-10x42', mag: '2.5-10x42' },
  { name: 'NXS 3.5-15x50', mag: '3.5-15x50' },
  { name: 'NXS 5.5-22x50', mag: '5.5-22x50' },
  { name: 'NXS 5.5-22x56', mag: '5.5-22x56' },
  { name: 'NXS 8-32x56', mag: '8-32x56' },
  { name: 'SHV 3-10x42', mag: '3-10x42' },
  { name: 'SHV 4-14x50 F1', mag: '4-14x50' },
  { name: 'SHV 4-14x56', mag: '4-14x56' },
  { name: 'SHV 5-20x56', mag: '5-20x56' },
  { name: 'Competition 15-55x52', mag: '15-55x52' },
  { name: 'NX6 6-36x56', mag: '6-36x56' },
  { name: 'NX6 2-12x42', mag: '2-12x42' },
]);
addOptic('rifle-scope', 'Tangent Theta', [
  { name: 'TT525P 5-25x56', mag: '5-25x56' },
  { name: 'TT735P 7-35x56', mag: '7-35x56' },
]);
addOptic('rifle-scope', 'Kahles', [
  { name: 'K540i DLR 5-40x56', mag: '5-40x56', reticle: 'SKMR4' },
  { name: 'K328i DLR 3.5-28x50', mag: '3.5-28x50' },
]);
addOptic('rifle-scope', 'March', [
  { name: 'High Master Gen II 5-42x56', mag: '5-42x56', reticle: 'FML-WBR' },
  { name: 'FX PRS Wide Angle 5-42x56 G2', mag: '5-42x56', reticle: 'FML-WBR' },
]);
addOptic('rifle-scope', 'Burris', [{ name: 'XTR Pro 5.5-30x56', mag: '5.5-30x56' }]);
addOptic('rifle-scope', 'Bushnell', [{ name: 'Elite Tactical 6-36x56', mag: '6-36x56' }]);
addOptic('rifle-scope', 'Steiner', [
  { name: 'T6Xi 1-6x24', mag: '1-6x24' },
  { name: 'T6Xi 5-30x56', mag: '5-30x56', reticle: 'MSR2' },
]);
addOptic('rifle-scope', 'Swarovski', [
  { name: 'Z5i+ 3.5-18x50 P BT L MRAD', mag: '3.5-18x50' },
  { name: 'Z5i+ 5-25x56 P BT L MRAD', mag: '5-25x56' },
  { name: 'dS 4-24x50 P', mag: '4-24x50' },
  { name: 'Z6i 1-6x24', mag: '1-6x24' },
  { name: 'Z6i 1.7-10x42', mag: '1.7-10x42' },
  { name: 'Z6i 2.5-15x50 P BT', mag: '2.5-15x50' },
  { name: 'Z6i 4-24x56 P BT', mag: '4-24x56' },
]);
addOptic('rifle-scope', 'Vortex', [{ name: 'Razor HD Gen III 6-36x56', mag: '6-36x56', reticle: 'EBR-7D' }]);
addOptic('rifle-scope', 'Leupold', [
  { name: 'Mark 5HD 5-25x56', mag: '5-25x56', reticle: 'PR2-MIL' },
  { name: 'Mark 5HD 7-35x56', mag: '7-35x56', reticle: 'PR2-MIL' },
]);
addOptic('rifle-scope', 'Zeiss', [{ name: 'LRP S5 5-25x56', mag: '5-25x56' }]);
addOptic('rifle-scope', 'Schmidt & Bender', [{ name: 'PM II 5-25x56', mag: '5-25x56', reticle: 'P4FL' }]);

// Factory rifles
for (const f of [
  { name: 'Accuracy International AXSR', cal: ['.338 Lapua Magnum'] },
  { name: 'Accuracy International AXMC', cal: ['.338 Lapua Magnum'] },
  { name: 'Desert Tech SRS-A2', cal: ['.308 Winchester','6.5 Creedmoor','.338 Lapua Magnum'] },
  { name: 'Ruger Precision Rifle', cal: ['6.5 Creedmoor'] },
] as FactoryRifle[]) if (!FACTORY_BOLT.some(x => _ci(x.name, f.name))) FACTORY_BOLT.push(f);

// Bullets (PRB bullet article, 2024): brand → models
for (const [b, ms] of Object.entries({
  'Berger': ['Long Range Hybrid Target (LRHT)','Hybrid Target','VLD Target','Elite Hunter','BT Target','AR Hybrid','Hybrid OTM Tactical','OTM Tactical','VLD Hunting'],
  'Hornady': ['A-Tip Match','ELD-M','ELD-VT','ELD-X','A-MAX','BTHP Match'],
  'Nosler': ['RDF','Custom Competition'],
  'Sierra': ['MatchKing','Tipped MatchKing (TMK)','HPBT-CN MatchKing','RBT','GameKing'],
  'Blackjack': ['ACE Match Bullet'],
  'Hottenstein': ['Barn Burner'],
  'Barnes': ['LRX','TSX','TTSX'],
  'Lapua': ['Scenar','Scenar-L'],
  'Cutting Edge': ['Lazer','MTH'],
})) addNested(GEAR, 'Bullet', b, ms);

// Brass (PRB brass article, 2024)
for (const b of ['Alpha Munitions','Lapua','Peterson','ADG','Hornady','Norma','Nosler','Starline','Prime','Sig Sauer','Gunwerks']) addNested(GEAR, 'Case', b, []);

// Powders (PRB powder article, 2025)
addNested(GEAR, 'Powder', 'Hodgdon', ['Varget','H4350','H4895','H1000','Retumbo']);
addNested(GEAR, 'Powder', 'Vihtavuori', ['N150','N140','N555','N160','N165','N550']);
addNested(GEAR, 'Powder', 'Alliant', ['Reloder 16','Reloder 15','Reloder 17','Reloder 19','Reloder 23']);
addNested(GEAR, 'Powder', 'IMR', ['4350','4895','4064','7977']);
addNested(GEAR, 'Powder', 'ADI', ['2208','2209','2206H','2211']);

// Presses, dies, scales, trickler (PRB reloading series, 2024)
for (const [b, ms] of Object.entries({
  'RCBS': ['Rock Chucker Supreme'],
  'Forster': ['Co-Ax'],
  'Dillon': ['XL750','XL650'],
  'Mark 7': ['Reloading Press','Autodrive','Commercial Reloading Press'],
  'K&M': ['Arbor Press'],
  'Area 419': ['Zero Press'],
  'Hornady': ['Lock-N-Load Classic','Lock-N-Load Ammo Plant'],
  'Redding': ['T-7 Turret','Big Boss II'],
  'Lee': ['4-Hole Classic Turret'],
  'MEC': ['Marksman'],
  'Präzipress': ['Präzipress'],
  'Frankford Arsenal': ['M-Press Coaxial'],
  'Sinclair': ['Arbor Press'],
  '21st Century': ['New Generation Arbor Press'],
  'AMP': ['Press'],
  'Short Action Customs': ['Nexus Press'],
  'LE Wilson': ['Single-Stage Press'],
})) addNested(GEAR, 'Reloading Press', b, ms);
for (const [b, ms] of Object.entries({
  'Short Action Customs': ['Modular Sizing Die'],
  'Redding': ['Full-Length Bushing Sizing Die','Type-S Full-Length Bushing'],
  'Bullet Central': ['Micron Precision Bushing Sizing Die'],
  'Whidden': ['Click-Adjustable Sizer Die','Full-Length Bushing Die'],
  'LE Wilson': ['Full-Length Bushing Sizing Die'],
  'Harrell': ['Full-Length Die'],
  'Area 419': ['Zero M-Series Sizing Die'],
})) addNested(GEAR, 'Sizing Die', b, ms);
for (const [b, ms] of Object.entries({
  'Short Action Customs': ['"The" Seating Die'],
  'Redding': ['Competition Seating Die'],
  'LE Wilson': ['Bullet Seater Die'],
  'Bullet Central': ['Micron Precision Seating Die'],
  'Whidden': ['Micrometer Seating Die'],
})) addNested(GEAR, 'Seating Die', b, ms);
for (const [b, ms] of Object.entries({
  'A&D': ['FX-120i','FZ-120i'],
  'RCBS': ['MatchMaster','ChargeMaster','ChargeMaster Supreme'],
  'Prometheus': ['Powder Scale','Prometheus II'],
  'Frankford Arsenal': ['Platinum Series Electronic Powder Intelli-Dropper'],
  'Hornady': ['Auto Charge Pro'],
  'Sartorius': ['Entris II BCE64-1S'],
  'Redding': ['#2 Balance Beam Scale'],
  'Ohaus': ['Scout SPX123'],
})) addNested(GEAR, 'Scale', b, ms);
for (const [b, ms] of Object.entries({
  'AutoTrickler': ['v4','v3'],
  'SuperTrickler': ['ST101 Gen 2'],
  'Ingenuity Precision': ['Trickler'],
  'Dandy': ['Vibratory Trickler'],
})) addNested(GEAR, 'Trickler', b, ms);
for (const [b, ms] of Object.entries({
  'AMP': ['Annealing Machine','AMP Mate'],
  'Giraud': ['Cartridge Case Annealer'],
  'Annealeez': ['Annealing Machine'],
})) addNested(GEAR, 'Annealer', b, ms);
addNested(GEAR, 'Case Trimmer', 'Giraud', ['Power Case Trimmer','Tri-Way Trimmer']);
addNested(GEAR, 'Case Trimmer', 'LE Wilson', ['Case Trimmer']);
addNested(GEAR, 'Case Trimmer', 'Forster', ['Classic Case Trimmer']);
addNested(GEAR, 'Case Trimmer', 'Lyman', ['Case Prep Xpress']);
addNested(GEAR, 'Case Trimmer', 'Hornady', ['High Speed 3-in-1 Power Case Trimmer']);
addNested(GEAR, 'Case Trimmer', 'K&M', ['Neck Turner']);
addNested(GEAR, 'Case Trimmer', 'Sinclair', ['Neck Turning Kit']);
addNested(GEAR, 'Bullet Comparator', 'Sinclair', ['Case Neck Sorting Tool']);

// Accessories (PRB bipod / suppressor / brake / mount / bag articles, 2024)
for (const [b, ms] of Object.entries({
  'MDT': ['Ckye-Pod Gen2 Single Pull PRS/Short','Ckye-Pod Gen2 Single Pull Standard','Ckye-Pod Gen2 Double Pull','Ckye-Pod Gen2 Triple Pull'],
  'Harris': ['S-BRM 6-9"'],
  'Atlas': ['PSR','CAL'],
  'Accu-Tac': ['WB-4','FD-4','SR-5','BR-4'],
  'Thunder Beast Arms (TBAC)': ['Bipod Kit 1'],
  'Modular Evolution': ['EvoPod'],
  'Warne': ['Skyline Precision'],
})) addNested(ACCESSORIES, 'Bipod', b, ms);
for (const [b, ms] of Object.entries({
  'Thunder Beast Arms (TBAC)': ['Ultra-7','338 Ultra','Ultra-9','Ultra-5','Magnus','Magnus RR','Dominus','Dominus-SR','ULTRA50'],
  'KGM': ['R6','R6.5','R30'],
  'Area 419': ['Maverick'],
  'SilencerCo': ['Omega 300','Scythe-Ti'],
  'Crux': ['Titanium 30 cal','Ark30'],
  'Dead Air': ['Sandman Ti','Nomad','Sandman'],
  'Otter Creek Labs': ['Polonium','Hydrogen-S'],
  'Aero Precision': ['LAHAR-30'],
  'CGS': ['Hyperion'],
  'Desert Tech': ['338LM Titanium'],
  'Gemtech': ['Sandstorm'],
  'Silencer Central': ['Banish 30'],
  'YHM': ['Resonator'],
})) addNested(ACCESSORIES, 'Suppressor', b, ms);
for (const [b, ms] of Object.entries({
  'ACE': ['Muzzle Brake'],
  'APA': ['Gen 3 Fat Bastard','Little Bastard','Fat Tuna'],
  'Strike Without Warning': ['CHAD Tuner Muzzle Brake'],
  'MPA': ['DN5 Muzzle Brake'],
  'MDT': ['Comp 4-Port Muzzle Brake'],
  'Area 419': ['Hellfire Match Self-Timing','Sidewinder Magnum Self-Timing'],
  'Adaptive Tuning Systems (ATS)': ['Tuner Brake','XL Competition Tuner'],
  'Cortina Precision': ['PRS EC Tuner Brake','NextGen EC Tuner Brake'],
  'Kahuna': ['R50'],
})) addNested(ACCESSORIES, 'Muzzle Brake', b, ms);
for (const [b, ms] of Object.entries({
  'Hawkins Precision': ['Heavy Tactical One-Piece Mount','Heavy Tactical Rings'],
  'Spuhr': ['Ideal Scope Mount'],
  'MPA': ['BA One-Piece Scope Mount'],
  'MDT': ['One-Piece Scope Mount','Elite Scope Rings'],
  'Gray Ops CNC': ['One-Piece Scope Mount'],
  'American Rifle Company': ['M-Brace One-Piece Mount','M-Brace Rings'],
  'Leupold': ['Mark 4 Rings'],
  'Badger Ordnance': ['Scope Rings'],
  'Seekins': ['Scope Rings'],
  'Vortex': ['Scope Rings'],
  'Zero Compromise Optic': ['Scope Rings','Block Mount'],
  'American Precision Arms': ['Tru-Loc Scope Rings'],
  'Area 419': ['One-Piece Scope Mount (Tactical)','Match Scope Rings'],
  'Audere': ['Adversus Scope Mount'],
  'Barrett': ['Zero-Gap Scope Rings'],
  'Billet Precision Rifles': ['LS One-Piece Scope Mount'],
  'ERA-TAC': ['Scope Mount'],
  'F3R Machine': ['Scope Mount'],
  'Nightforce': ['Unimount','Rings'],
  'Tier One': ['Scope Mount'],
  'XLR Industries': ['Scope Rings'],
  'ZRODelta': ['Scope Rings'],
})) addNested(ACCESSORIES, 'Scope Rings/Mount', b, ms);
for (const [b, ms] of Object.entries({
  'Armageddon Gear': ['Game Changer','Schmedium Game Changer','Plus One Game Changer','Pint-Size Game Changer','Mini Plate Pad'],
  'Wiebad': ['Fortune Cookie','Tator Tot Fortune Cookie','Max Fortune Cookie','Mini Fortune Cookie','Micro Tator Tot','Plate Bag'],
  'Area 419': ['OG Game Changer Bag','Pint-Size Game Changer'],
  'Cole-TAC': ['D-Bag Plate Bag'],
})) addNested(ACCESSORIES, 'Shooting Bag', b, ms);

// Keep everything alphabetical (brands first, then models) so lists are predictable.
const _sort = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
for (const arr of [TRIGGERS, CHASSIS, ACTIONS_BOLT, ACTIONS_GAS, BARREL_BRANDS, BARREL_CONTOURS, BARREL_MATERIALS]) arr.sort(_sort);
FACTORY_BOLT.sort((a, b) => _sort(a.name, b.name)); FACTORY_GAS.sort((a, b) => _sort(a.name, b.name));
function sortNested(map: Record<string, Record<string, string[]>>) {
  for (const type of Object.keys(map)) {
    const entries = Object.entries(map[type]).sort((a, b) => _sort(a[0], b[0]));
    for (const k of Object.keys(map[type])) delete map[type][k];
    for (const [k, v] of entries) map[type][k] = v.sort(_sort);
  }
}
sortNested(GEAR); sortNested(ACCESSORIES);
for (const list of Object.values(OPTICS)) { list.sort((a, b) => _sort(a.brand, b.brand)); for (const b of list) b.models.sort((x, y) => _sort(x.name, y.name)); }

// Derived lists (bullet/powder/primer suggestions on Load Development) refreshed after the merge
COMMON_POWDERS.length = 0; COMMON_POWDERS.push(...Object.entries(GEAR['Powder']).flatMap(([b, m]) => m.map(x => `${b} ${x}`)));
COMMON_PRIMERS.length = 0; COMMON_PRIMERS.push(...Object.entries(GEAR['Primer']).flatMap(([b, m]) => m.map(x => `${b} ${x}`)));
COMMON_BULLETS.length = 0; COMMON_BULLETS.push(...Object.entries(GEAR['Bullet']).flatMap(([b, m]) => m.map(x => `${b} ${x}`)));
