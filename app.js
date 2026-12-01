// UVeye Damage Dictionary — app.js
// Edit this file directly; deploy by uploading to truck-catalog repo root

(function(){

const {createElement:x,useState,useEffect,useRef,useCallback,useMemo,Fragment}=React;

// ══ CONSTANTS ════════════════════════════════════
const LIB_URL='https://raw.githubusercontent.com/aaron-gold/truck-catalog/main/damage-library.json';
const IMG_BASE='https://raw.githubusercontent.com/Aaron-gold/truck-catalog-images/main/images/';
const imgUrl=p=>IMG_BASE+p;
const TRUCK_SIDES='truck-sides.png';
const UNIFIED_TRAILER='unified-trailer.png';
const TRUCK_TOP_BOTTOM='truck-top-bottom.png';
const TRAILER_TOP_BOTTOM='trailer-top-bottom.png';

const SEV={
  'SEV 1':{cls:'danger',int:'Ground it',cust:'Grounding',desc:'Safety, compliance or out-of-service risk',action:"Don't dispatch until it's fixed."},
  'SEV 2':{cls:'warning',int:'Schedule PM',cust:'High impact',desc:'Significant issue, not immediately dangerous',action:'Schedule preventive maintenance soon.'},
  'SEV 3':{cls:'success',int:'Next service',cust:'Cosmetic & condition',desc:'Minor, cosmetic or condition tracking',action:'Fix during regular maintenance.'},
};
const SEV_COLOR={'SEV 1':'#e96b56','SEV 2':'#f7c948','SEV 3':'#58b060'};
const FLEETS={mvt:'MVT · Mesilla Valley Transportation',daimler:'Daimler Truck',mexamerik:'MexAmerik'};

// Truck zone definitions (% positions over the images)
// truck-sides.png (881x413): shows rear-top, left-side, front, right-side

// ══ ZONE DEFINITIONS ════════════════════════════════════════════
const TRACTOR_ZONES=[
  {id:'front',   label:'Front',         icon:'mdi-car-front',
   left:'38%',top:'52%',width:'19%',height:'46%',
   parts:['Headlights','Cowl Turn signals','Clearance lights','Windshield','Windshield wiper arm','Windshield wiper blade','Grille','Grille Molding','Grille guard','Hood','Bumper','Front Emblem','License plate','Sun visor','Front dome extender']},
  {id:'cab',     label:'Cab / Doors',   icon:'mdi-car-door',
   left:'4%',top:'52%',width:'18%',height:'28%',
   parts:['Cab door','Side Door','Cab upper Window','Cab lower Window','Windows','Window Molding','Side Door Handle Cap','Side Door Handle','Side steps','Catwalk (truck without trailer)','Netrodyne Cameras']},
  {id:'mirror',  label:'Mirrors',       icon:'mdi-mirror-rectangle',
   left:'21%',top:'52%',width:'5%',height:'13%',
   parts:['Mirrors','Mirror Housing','Hood Mirror','Hood Mirror Housing']},
  {id:'sleeper', label:'Sleeper / Fairing', icon:'mdi-bed',
   left:'2%',top:'62%',width:'13%',height:'18%',
   parts:['Sleeper cab','Fuel Tank Fairing','side step fairing','Quarter fender','Vent']},
  {id:'fuel',    label:'Fuel Tank',     icon:'mdi-gas-station',
   left:'2%',top:'73%',width:'9%',height:'13%',
   parts:['Fuel tank','Fuel tank cover  plastic molding','Fuel cap']},
  {id:'aero',    label:'Cab Aero',      icon:'mdi-weather-windy',
   left:'18%',top:'68%',width:'8%',height:'18%',
   parts:['Cab Extender','Cab Extender - rubber','"FlowBelow" V-Panel','"FlowBelow" Elephant Ear','Rubber skirt','Extender bracket','Side Aero Kit','Wheel cover','Wheel cover molding']},
  {id:'steer',   label:'Steer Axle',   icon:'mdi-steering',
   left:'18%',top:'84%',width:'9%',height:'14%',
   parts:['Tires','Rim','Hub bolts / Lug nuts','Hub cap','Valve stem','ATIS (automatic tire inflation system)','CTIS Light']},
  {id:'drive',   label:'Drive Axles',  icon:'mdi-cog-sync',
   left:'2%',top:'84%',width:'13%',height:'14%',
   parts:['Tires','Rim','Hub bolts / Lug nuts','Hub cap','Valve stem','Mudflap  - Drive  / Trailer','Mud flap bracket','Mudflap  -  Reflective Tape','D.O.T. reflective tape','D.O.T Sticker','IFTA Sticker']},
  {id:'roof',    label:'Roof / Top',   icon:'mdi-home-roof',
   left:'0%',top:'0%',width:'32%',height:'52%',
   parts:['Roof panel','Dome','Clearance lights']},
  {id:'under',   label:'Undercarriage',icon:'mdi-car-wrench',
   left:'4%',top:'80%',width:'25%',height:'6%',
   parts:['Drive shaft','Exhaust','Oil Pan','DPF/SCR Canister','Def Unit','Differential','Leaf Springs','Air bags','Air lines  / Any lines','Air lines to brake chamber','Brake chamber and clamp','Air Tanks','Shocks','U-bolts','Clevis Pin','Push rod slack adjuster','Brake shoes','ATIS (automatic tire inflation system)']},
  {id:'rear-t',  label:'Rear / Coupling', icon:'mdi-connection',
   left:'0%',top:'52%',width:'4%',height:'32%',
   parts:['7 Way Box','Electrical line','5th wheel','Glad hands']},
];
const TRAILER_ZONES=[
  {id:'t-header', label:'Front / Header', icon:'mdi-resistor-nodes',
   left:'32%',top:'0%',width:'17%',height:'100%',
   parts:['Header board','Glad hands','7 Way Box','ABS light','D.O.T Sticker','IFTA Sticker','Clearance lights']},
  {id:'t-left',   label:'Left Side',      icon:'mdi-arrow-left-box',
   left:'0%',top:'0%',width:'32%',height:'100%',
   parts:['Trailer Rails','Trailer side skirt','Side Marker Lights','Belly Light','Side Aero Kit','Wall panel','Rail rivets','Floor','Landing legs','Landing legs bracket','Landing legs handle','Landing legs pads']},
  {id:'t-right',  label:'Right Side',     icon:'mdi-arrow-right-box',
   left:'50%',top:'0%',width:'33%',height:'100%',
   parts:['Trailer Rails','Trailer side skirt','Side Marker Lights','Belly Light','Side Aero Kit','Wall panel','Rail rivets','Floor']},
  {id:'t-rear',   label:'Rear Doors',     icon:'mdi-door-open',
   left:'83%',top:'0%',width:'17%',height:'100%',
   parts:['Tail Lights/Brake Lights','Marker Lights','License Plate Lights','License plate','D.O.T. bumper','Rear Cargo Door Covers','Cargo door','Cargo door hinges','Cargo door locking handle','Cargo door locking latch','Cargo door sealing','Rear door frame','Locking Rods','Load security seal','Document Holder']},
  {id:'t-axle',   label:'Tandem Axle',    icon:'mdi-cog-sync',
   left:'0%',top:'60%',width:'83%',height:'40%',
   parts:['Tires','Rim','Hub bolts / Lug nuts','Hub cap','Valve stem','Mudflap  - Drive  / Trailer','Mud flap bracket','Mudflap  -  Reflective Tape','Tandem slide rail','ABS light','ATIS (automatic tire inflation system)']},
  {id:'t-roof',   label:'Roof',           icon:'mdi-home-roof',
   left:'0%',top:'0%',width:'83%',height:'15%',
   parts:['Clearance lights','Roof panel']},
];


const TRACTOR_TOP_ZONES=[
  // truck-top-bottom.png portrait: top-half=top view, bottom-half=underbody
  // Top view zones (y: 2% to 44%)
  {id:'roof-cab',   label:'Cab Roof',       icon:'mdi-home-roof',
   left:'10%',top:'2%',width:'80%',height:'20%',
   parts:['Roof panel','Dome','Clearance lights','Vent','Netrodyne Cameras']},
  {id:'roof-sleep', label:'Sleeper Roof',   icon:'mdi-bed',
   left:'10%',top:'22%',width:'80%',height:'22%',
   parts:['Roof panel','Clearance lights','Sun visor']},
  // Underbody zones (y: 54% to 98%)
  {id:'under-eng',  label:'Engine / Exhaust', icon:'mdi-engine',
   left:'5%',top:'54%',width:'40%',height:'42%',
   parts:['Exhaust','Oil Pan','DPF/SCR Canister','Def Unit','Air Tanks','Fuel tank','Brake chamber and clamp']},
  {id:'under-mid',  label:'Driveline',      icon:'mdi-cog-sync',
   left:'30%',top:'54%',width:'40%',height:'42%',
   parts:['Drive shaft','Differential','Leaf Springs','Air bags','Shocks','U-bolts','Clevis Pin','Push rod slack adjuster']},
  {id:'under-rear', label:'Brakes / Air',   icon:'mdi-car-brake-abs',
   left:'55%',top:'54%',width:'40%',height:'42%',
   parts:['Air lines  / Any lines','Air lines to brake chamber','Brake chamber and clamp','Brake shoes','Shocks','5th wheel','ATIS (automatic tire inflation system)','CTIS Light']},
];

const TRAILER_TOP_ZONES=[
  // trailer-top-bottom.png portrait
  // Top view (y: 2% to 44%)
  {id:'t-top-panel', label:'Roof Panels',   icon:'mdi-home-roof',
   left:'5%',top:'2%',width:'90%',height:'42%',
   parts:['Roof panel','Clearance lights','Rail rivets','Wall panel']},
  // Underbody (y: 54% to 98%)
  {id:'t-under-front', label:'Front Under', icon:'mdi-resistor-nodes',
   left:'5%',top:'54%',width:'40%',height:'42%',
   parts:['Landing legs','Landing legs bracket','Landing legs handle','Landing legs pads','ABS light','ATIS (automatic tire inflation system)','Glad hands']},
  {id:'t-under-axle',  label:'Axle / Suspension', icon:'mdi-cog-sync',
   left:'40%',top:'54%',width:'55%',height:'42%',
   parts:['Tandem slide rail','Leaf Springs','Air bags','Air lines  / Any lines','Brake chamber and clamp','Shocks','Tires','Rim','Hub bolts / Lug nuts','Hub cap','Mudflap  - Drive  / Trailer','Mud flap bracket']},
];


// ══ HELPERS ════════════════════════════════════════════════════════════════
function norm(s){return(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
function SevBadge({sev,fleet}){
  const cfg=SEV[sev];
  if(!cfg)return x('span',{className:'badge bg-secondary-subtle text-secondary'},'?');
  return x('span',{className:`badge bg-${cfg.cls}-subtle text-${cfg.cls}-emphasis border border-${cfg.cls}-subtle`},fleet?cfg.cust:`${sev} · ${cfg.int}`);
}
function ImgOrPh({src,alt,className}){
  const[err,setErr]=useState(false);
  if(err||!src)return x('div',{className:'d-flex align-items-center justify-content-center bg-light text-muted',style:{aspectRatio:'16/10'}},x('i',{className:'mdi mdi-image-off-outline fs-3'}));
  return x('img',{src,alt:alt||'',onError:()=>setErr(true),className:className||''});
}

// ══ LIGHTBOX ════════════════════════════════════════════════════════════════
function Lightbox({images,startIdx,label,onClose}){
  const[idx,setIdx]=useState(startIdx||0);
  const imgRef=useRef(null),panRef=useRef({x:0,y:0}),zoomRef=useRef(1),brightRef=useRef(1.75),dragRef=useRef(null),rafRef=useRef(null),sliderRef=useRef(null);
  const[showBB,setShowBB]=useState(true);
  const cur=images[idx]||images[0];
  function applyT(){if(!imgRef.current)return;const{x:px,y:py}=panRef.current;imgRef.current.style.transform=`translate3d(${px}px,${py}px,0) scale(${zoomRef.current})`;imgRef.current.style.filter=`brightness(${brightRef.current})`;}
  function resetT(){panRef.current={x:0,y:0};zoomRef.current=1;brightRef.current=1.75;if(sliderRef.current)sliderRef.current.value=175;requestAnimationFrame(applyT);}
  useEffect(()=>{resetT();},[idx]);
  useEffect(()=>{
    const ok=e=>{if(e.key==='Escape')onClose();if(e.key==='ArrowLeft')setIdx(i=>Math.max(0,i-1));if(e.key==='ArrowRight')setIdx(i=>Math.min(images.length-1,i+1));};
    window.addEventListener('keydown',ok);return()=>window.removeEventListener('keydown',ok);
  },[]);
  function onWheel(e){e.preventDefault();const r=e.currentTarget.getBoundingClientRect(),cx=e.clientX-r.left-r.width/2,cy=e.clientY-r.top-r.height/2,pz=zoomRef.current,nz=Math.max(1,Math.min(5,pz+(e.deltaY<0?.15:-.15))),sc=nz/pz;panRef.current={x:panRef.current.x*sc+cx*(1-sc),y:panRef.current.y*sc+cy*(1-sc)};zoomRef.current=nz;if(rafRef.current)cancelAnimationFrame(rafRef.current);rafRef.current=requestAnimationFrame(applyT);}
  function onPD(e){if(zoomRef.current<=1)return;dragRef.current={sx:e.clientX,sy:e.clientY,px:panRef.current.x,py:panRef.current.y};e.currentTarget.setPointerCapture(e.pointerId);}
  function onPM(e){if(!dragRef.current)return;const dx=e.clientX-dragRef.current.sx,dy=e.clientY-dragRef.current.sy,mx=(zoomRef.current-1)*500;panRef.current={x:Math.max(-mx,Math.min(mx,dragRef.current.px+dx)),y:Math.max(-mx,Math.min(mx,dragRef.current.py+dy))};if(rafRef.current)cancelAnimationFrame(rafRef.current);rafRef.current=requestAnimationFrame(applyT);}
  return x('div',{className:'lb-overlay'},
    x('div',{className:'d-flex align-items-center px-3 py-2 gap-2 flex-shrink-0 border-bottom',style:{background:'rgba(20,25,40,1)'}},
      x('div',{className:'text-white flex-fill small'},x('div',{className:'fw-semibold'},label||(cur?.det||cur?.path||'Image')),x('div',{className:'text-secondary small'},`${idx+1} / ${images.length}`)),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white',onClick:()=>{zoomRef.current=Math.max(1,zoomRef.current-.25);requestAnimationFrame(applyT);}},'-'),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white',onClick:resetT},'Reset'),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white',onClick:()=>{zoomRef.current=Math.min(5,zoomRef.current+.25);requestAnimationFrame(applyT);}},'+'),
      x('div',{className:'d-flex align-items-center gap-2'},
        x('i',{className:'mdi mdi-brightness-6 text-secondary'}),
        x('input',{ref:sliderRef,type:'range',min:30,max:200,defaultValue:175,className:'form-range',style:{width:80},onInput:e=>{brightRef.current=e.target.value/100;requestAnimationFrame(applyT);}})
      ),
      cur?.bbox&&x('button',{className:'btn btn-sm '+(showBB?'btn-warning':'btn-outline-secondary text-white'),onClick:()=>setShowBB(s=>!s)},x('i',{className:'mdi mdi-selection-drag me-1'}),'BB'),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white ms-2',onClick:onClose},x('i',{className:'mdi mdi-close'}))
    ),
    x('div',{className:'lb-vp',onWheel},
      x('div',{className:'lb-xform',ref:imgRef,onPointerDown:onPD,onPointerMove:onPM,onPointerUp:()=>{dragRef.current=null;},style:{position:'relative'}},
        cur?.path?x('img',{src:imgUrl(cur.path),alt:'',style:{display:'block'}}):x('div',{className:'text-muted p-5'},'No image'),
        cur?.bbox&&x('div',{className:'lb-bbox'+(showBB?' on':''),style:{left:(cur.bbox.left*100)+'%',top:(cur.bbox.top*100)+'%',width:(cur.bbox.width*100)+'%',height:(cur.bbox.height*100)+'%'}})
      ),
      images.length>1&&x('button',{className:'btn btn-dark rounded-circle position-absolute start-0 ms-3 top-50 translate-middle-y',onClick:()=>setIdx(i=>Math.max(0,i-1)),disabled:idx===0},x('i',{className:'mdi mdi-chevron-left'})),
      images.length>1&&x('button',{className:'btn btn-dark rounded-circle position-absolute end-0 me-3 top-50 translate-middle-y',onClick:()=>setIdx(i=>Math.min(images.length-1,i+1)),disabled:idx===images.length-1},x('i',{className:'mdi mdi-chevron-right'}))
    ),
    images.length>1&&x('div',{className:'d-flex gap-2 p-2 overflow-auto flex-shrink-0 border-top',style:{background:'rgba(20,25,40,.9)'}},
      images.map((img,i)=>x('div',{key:i,onClick:()=>setIdx(i),style:{width:52,height:36,cursor:'pointer',flexShrink:0,border:`2px solid ${i===idx?'white':'rgba(255,255,255,.2)'}`,borderRadius:4,overflow:'hidden',opacity:i===idx?1:.5,background:'#222'}},img.path&&x('img',{src:imgUrl(img.path),style:{width:'100%',height:'100%',objectFit:'cover'}}))),
      x('span',{className:'ms-auto small text-secondary align-self-center'},`${idx+1}/${images.length}`)
    )
  );
}

// ══ CAROUSEL ════════════════════════════════════════════════════════════════
function Carousel({images,type,label,onImageClick}){
  const slots=images.length>0?images:[null,null,null];
  const display=slots.length<3?[...slots,...Array(3-slots.length).fill(null)]:slots;
  const isBad=type==='damaged';
  return x(Fragment,null,
    x('div',{className:`badge bg-${isBad?'danger':'success'}-subtle text-${isBad?'danger':'success'}-emphasis border border-${isBad?'danger':'success'}-subtle mb-2`},label),
    x('div',{className:'d-flex gap-2 overflow-auto pb-1',style:{scrollSnapType:'x mandatory'}},
      display.map((img,i)=>x('div',{key:i,className:`flex-shrink-0 card shadow-sm border-${isBad?'danger':'success'}`,style:{width:260,scrollSnapAlign:'start',cursor:img?'pointer':'default'},onClick:()=>img&&onImageClick&&onImageClick(i)},
        x('div',{className:'damage-card-img'},img?.path?x('img',{src:imgUrl(img.path),alt:'',style:{width:'100%',height:'100%',objectFit:'cover',filter:'brightness(1.75)'}}):x('div',{className:'d-flex align-items-center justify-content-center w-100 h-100 text-muted small'},'No image')),
        img&&x('div',{className:'card-body py-2 px-3'},x('div',{className:'small fw-semibold text-truncate'},img.det||(type==='healthy'?'Healthy':'Damaged')),x('div',{className:'small text-muted text-truncate'},img.camera||''))
      ))
    )
  );
}

// ══ PART DETAIL VIEW ════════════════════════════════════════════════════════
function PDV({rows,partName,fleet,onClose,onOpenLightbox}){
  const[selDet,setSelDet]=useState(null);
  const healthyImgs=useMemo(()=>{const seen=new Set(),imgs=[];for(const r of rows)for(const h of r.images.healthy){if(!seen.has(h.path)){seen.add(h.path);imgs.push({...h,det:'Healthy'});}} return imgs;},[rows]);
  const damagedImgs=useMemo(()=>{const imgs=[];for(const r of rows)for(const d of r.images.damaged)imgs.push({...d,det:r.detection});return imgs;},[rows]);
  const filteredDamaged=selDet?damagedImgs.filter(i=>i.det===selDet):damagedImgs;
  const bySev=useMemo(()=>{const g={'SEV 1':[],'SEV 2':[],'SEV 3':[],'other':[]};for(const r of rows)(g[r.sev]||g['other']).push(r);return g;},[rows]);
  return x(Fragment,null,
    x('div',{className:'d-flex align-items-center px-3 py-2 bg-white border-bottom',style:{position:'sticky',top:0,zIndex:10}},
      x('button',{className:'btn btn-sm btn-light me-2',onClick:onClose},x('i',{className:'mdi mdi-arrow-left'})),
      x('div',{className:'flex-fill'},
        x('div',{className:'fw-semibold'},partName),
        rows[0]&&x('div',{className:'small text-muted'},rows[0].vehicle,' · ',rows[0].category)
      )
    ),
    x('div',{className:'d-flex gap-3 p-3 bg-light border-bottom'},
      [
        [rows.length,'Damage types','text-dark'],
        [rows.filter(r=>r.images.damaged.length).length,'With examples','text-primary'],
        [rows.filter(r=>r.sev==='SEV 1').length,'SEV 1','text-danger'],
        [damagedImgs.length,'Photos','text-secondary'],
      ].map(([n,l,c],i)=>x('div',{key:i},x('div',{className:`fs-4 fw-bold ${c}`},n),x('div',{className:'small text-muted'},l)))
    ),
    x('div',{className:'p-3 border-bottom'},
      x('div',{className:'small fw-semibold text-muted mb-2',style:{letterSpacing:'.5px'}},'HEALTHY REFERENCE'),
      x(Carousel,{images:healthyImgs,type:'healthy',label:`${healthyImgs.length} healthy views`,onImageClick:i=>onOpenLightbox(healthyImgs,i,'Healthy reference — '+partName)})
    ),
    x('div',{className:'p-3 border-bottom'},
      x('div',{className:'small fw-semibold text-muted mb-2',style:{letterSpacing:'.5px'}},'DAMAGE EXAMPLES'+(selDet?' · '+selDet:'')),
      x(Carousel,{images:filteredDamaged,type:'damaged',label:`${filteredDamaged.length} example${filteredDamaged.length!==1?'s':''}`,onImageClick:i=>onOpenLightbox(filteredDamaged,i,(selDet||partName))})
    ),
    x('div',{className:'p-3'},
      x('div',{className:'small fw-semibold text-muted mb-2',style:{letterSpacing:'.5px'}},'DAMAGE LINES'),
      ['SEV 1','SEV 2','SEV 3','other'].map(sk=>{
        const r=bySev[sk];if(!r?.length)return null;const cfg=SEV[sk];
        return x('div',{key:sk,className:'mb-3'},
          cfg&&x('div',{className:'d-flex align-items-center gap-2 mb-2'},x(SevBadge,{sev:sk,fleet}),x('span',{className:'small text-muted'},cfg.int)),
          r.map((row,i)=>{
            const thumb=row.images.damaged[0]||row.images.healthy[0],isSel=selDet===row.detection;
            return x('div',{key:i,className:`d-flex align-items-center gap-2 p-2 rounded mb-1${isSel?' border border-primary bg-primary-subtle':' border'}`,style:{cursor:'pointer'},onClick:()=>setSelDet(isSel?null:row.detection)},
              x('div',{style:{width:52,height:36,borderRadius:4,overflow:'hidden',background:'var(--bs-gray-200)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center'}},thumb&&x('img',{src:imgUrl(thumb.path),alt:'',style:{width:'100%',height:'100%',objectFit:'cover',filter:'brightness(1.75)'}})),
              x('div',{className:'flex-fill small'},x('div',{className:'fw-semibold'},row.detection),x('div',{className:'text-muted'},row.images.damaged.length>0?row.images.damaged.length+' example'+(row.images.damaged.length!==1?'s':''):'No example yet')),
              row.images.damaged.length>0&&x('button',{className:'btn btn-sm btn-outline-primary',onClick:e=>{e.stopPropagation();onOpenLightbox(row.images.damaged,0,row.detection+' · '+partName);}},x('i',{className:'mdi mdi-eye'}))
            );
          })
        );
      })
    )
  );
}

// ══ OVERVIEW ════════════════════════════════════════════════════════════════
const SEV_CFG={
  'SEV 1':{cls:'danger',action:'Ground it',desc:'Safety, compliance or out-of-service risk',advice:"Don't dispatch until it's fixed.",typical:'Tire damage and low tread, ABS and brake warnings, air and underbody leaks, windshield cracks, lights.'},
  'SEV 2':{cls:'warning',action:'Schedule PM',desc:'Significant issue',advice:'Highly recommended to schedule preventive maintenance.',typical:'Marginal tread, aero kits, IFTA sticker, vents, items due for service.'},
  'SEV 3':{cls:'secondary',action:'Next service',desc:'Minor issue',advice:'Fix during regular maintenance.',typical:'Body dents, bends and scratches, cosmetic items.'},
};
function Overview({data,fleet,onSetSevFilter}){
  const[showCats,setShowCats]=useState(true);
  const[expandedCats,setExpandedCats]=useState({});
  const sevList=['SEV 1','SEV 2','SEV 3'];

  // ── Computed stats ──────────────────────────────────────────────
  const stats=useMemo(()=>{
    const parts={all:new Set(),truck:new Set(),trailer:new Set(),both:new Set()};
    let dotOOS=0,dotViol=0,dotState=0,dotComm=0;
    const catDot={};
    for(const r of data){
      parts.all.add(r.carPart);
      if(r.vehicle==='Truck')parts.truck.add(r.carPart);
      else if(r.vehicle==='Trailer')parts.trailer.add(r.carPart);
      else parts.both.add(r.carPart);
      const tier=(r.dot?.regTier||'');
      if(tier.includes('1'))dotOOS++;
      else if(tier.includes('2'))dotViol++;
      else if(tier.includes('3'))dotState++;
      else dotComm++;
      if(tier.includes('1')||tier.includes('2')){
        const cat=r.category||'Other';
        catDot[cat]=(catDot[cat]||0)+1;
      }
    }
    const topDotCats=Object.entries(catDot).sort(([,a],[,b])=>b-a).slice(0,6);
    return{
      totalParts:parts.all.size,truckParts:parts.truck.size,
      trailerParts:parts.trailer.size,bothParts:parts.both.size,
      dotOOS,dotViol,dotState,dotComm,topDotCats,
      totalDot:dotOOS+dotViol,totalLines:data.length,
      withPhotos:data.filter(r=>r.images.damaged.length>0).length,
    };
  },[data]);

  const sevData=useMemo(()=>sevList.map(sev=>{
    const rows=data.filter(r=>r.sev===sev);
    const catMap={};
    for(const r of rows){
      if(!catMap[r.category])catMap[r.category]={parts:new Set(),lines:0};
      catMap[r.category].parts.add(r.carPart);
      catMap[r.category].lines++;
    }
    const cats=Object.entries(catMap).map(([cat,{parts,lines}])=>({cat,parts:parts.size,lines})).sort((a,b)=>b.lines-a.lines);
    return{sev,rows,cats,cfg:SEV_CFG[sev]};
  }),[data]);

  // ── Helper: stat tile ───────────────────────────────────────────
  function Tile({n,label,sub,cls,icon,onClick}){
    return x('div',{className:'col',onClick,style:onClick?{cursor:'pointer'}:{}},
      x('div',{className:'card shadow-sm h-100 '+(onClick?'border-'+cls:'')},
        x('div',{className:'card-body py-2 px-3'},
          x('div',{className:'d-flex align-items-center gap-2 mb-1'},
            x('i',{className:`mdi ${icon} text-${cls} fs-5`}),
            x('span',{className:`fs-4 fw-bold text-${cls}`},n)
          ),
          x('div',{className:'small fw-semibold'},label),
          sub&&x('div',{className:'small text-muted'},sub)
        )
      )
    );
  }

  return x('div',{className:'dashboard-container py-3'},

    // ── Stats panels ────────────────────────────────────────────
    x('div',{className:'mb-4'},
      x('div',{className:'d-flex align-items-center justify-content-between mb-2'},
        x('div',{className:'text-uppercase fw-bold small text-muted',style:{letterSpacing:'.8px'}},'Fleet Coverage')
      ),
      x('div',{className:'row row-cols-2 row-cols-md-4 g-3 mb-3'},
        x(Tile,{n:stats.totalParts,label:'Car Parts',sub:'across truck & trailer',cls:'primary',icon:'mdi-car-wrench'}),
        x(Tile,{n:stats.truckParts+stats.bothParts,label:'Truck Parts',sub:stats.bothParts+' shared with trailer',cls:'info',icon:'mdi-truck-fast-outline'}),
        x(Tile,{n:stats.trailerParts+stats.bothParts,label:'Trailer Parts',sub:stats.bothParts+' shared with truck',cls:'secondary',icon:'mdi-truck-trailer'}),
        x(Tile,{n:stats.withPhotos,label:'With Examples',sub:'of '+stats.totalLines+' damage types',cls:'success',icon:'mdi-image-multiple-outline'})
      ),
      x('div',{className:'d-flex align-items-center justify-content-between mb-2'},
        x('div',{className:'text-uppercase fw-bold small text-muted',style:{letterSpacing:'.8px'}},'DOT Compliance Coverage'),
        x('span',{className:'small text-muted'},stats.totalDot+' federally regulated damage types')
      ),
      x('div',{className:'row row-cols-2 row-cols-md-4 g-3 mb-3'},
        x(Tile,{n:stats.dotOOS,label:'DOT Out-of-Service',sub:'Tier 1 — ground the vehicle',cls:'danger',icon:'mdi-alert-octagon',onClick:()=>onSetSevFilter('SEV 1')}),
        x(Tile,{n:stats.dotViol,label:'DOT Violations',sub:'Tier 2 — fix before dispatch',cls:'warning',icon:'mdi-alert',onClick:()=>onSetSevFilter('SEV 2')}),
        x(Tile,{n:stats.dotState,label:'State DOT',sub:'Tier 3 — varies by state',cls:'info',icon:'mdi-map-marker-outline'}),
        x(Tile,{n:stats.dotComm,label:'Commercial',sub:'Tier 4 — operational standards',cls:'secondary',icon:'mdi-clipboard-check-outline'})
      ),
      // DOT by safety category
      stats.topDotCats.length>0&&x('div',null,
        x('div',{className:'d-flex align-items-center gap-2 mb-2 mt-1'},
          x('div',{className:'small text-muted text-uppercase fw-bold',style:{letterSpacing:'.8px'}},'DOT issues by safety category')
        ),
        x('div',{className:'d-flex flex-wrap gap-2'},
          stats.topDotCats.map(([cat,n])=>
            x('div',{key:cat,className:'badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-2 fs-6'},
              x('span',{className:'fw-bold me-2'},n),cat
            )
          )
        )
      )
    ),

    x('hr',{className:'my-3'}),

    // ── SEV headers ─────────────────────────────────────────────
    x('div',{className:'d-flex align-items-center justify-content-between mb-3'},
      x('div',{className:'text-uppercase fw-bold small text-muted',style:{letterSpacing:'.8px'}},'Severity breakdown'),
      x('button',{className:'btn btn-link btn-sm text-muted text-decoration-none p-0',onClick:()=>setShowCats(s=>!s)},(showCats?'Hide':'Show')+' category detail')
    ),
    x('div',{className:'row g-3 mb-2'},
      sevData.map(({sev,rows,cfg})=>
        x('div',{key:sev,className:'col-12 col-lg-4'},
          x('div',{className:'card shadow-sm mb-0',style:{borderLeft:`4px solid var(--bs-${cfg.cls})`}},
            x('div',{className:'card-body py-3'},
              x('div',{className:'d-flex align-items-center justify-content-between mb-1'},
                x('div',{className:'d-flex align-items-center gap-2'},
                  x('span',{className:`text-${cfg.cls} fw-bold`},sev),
                  x('span',{className:'fw-semibold'},cfg.action)
                ),
                x('span',{className:'small text-muted'},rows.length+' damage lines')
              ),
              x('div',{className:'fw-semibold small mb-1'},cfg.desc),
              x('div',{className:'small text-muted'},cfg.advice)
            )
          )
        )
      )
    ),
    x('div',{className:'d-flex align-items-center gap-2 my-2 px-1'},
      x('span',{className:'small text-danger fw-semibold flex-shrink-0'},'Act now'),
      x('div',{className:'flex-fill',style:{height:4,background:'linear-gradient(to right,var(--bs-danger),var(--bs-warning),var(--bs-secondary))',borderRadius:2}}),
      x('i',{className:'mdi mdi-arrow-right text-secondary flex-shrink-0'}),
      x('span',{className:'small text-secondary fw-semibold flex-shrink-0'},'Can wait')
    ),
    x('div',{className:'row g-3'},
      sevData.map(({sev,rows,cats,cfg})=>{
        const shown=showCats?cats.slice(0,5):[];
        const extra=showCats?Math.max(0,cats.length-5):0;
        const colMax=Math.max(...cats.map(c=>c.lines),1);
        return x('div',{key:sev,className:'col-12 col-lg-4'},
          x('div',{className:'card shadow-sm mb-0 h-100'},
            x('div',{className:'card-body'},
              x('div',{className:'small mb-3'},
                x('span',{className:`text-${cfg.cls} fw-semibold`},'Typical: '),cfg.typical
              ),
              showCats&&x(Fragment,null,
                shown.map((c,ci)=>{
                  const isOpen=expandedCats[sev+c.cat];
                  const catRows=data.filter(r=>r.sev===sev&&r.category===c.cat);
                  return x('div',{key:c.cat},
                    x('div',{className:'d-flex align-items-center gap-2 py-1 small',style:{cursor:'pointer'},
                      onClick:()=>setExpandedCats(e=>({...e,[sev+c.cat]:!e[sev+c.cat]}))},
                      x('i',{className:`mdi ${isOpen?'mdi-chevron-down':'mdi-chevron-right'} text-muted`,style:{fontSize:12}}),
                      x('span',{className:'fw-semibold flex-fill text-truncate',style:{maxWidth:130}},c.cat),
                      x('div',{style:{width:70,height:4,background:'var(--bs-gray-200)',borderRadius:2,flexShrink:0}},
                        x('div',{style:{width:Math.round(c.lines/colMax*100)+'%',height:'100%',background:`var(--bs-${cfg.cls})`,borderRadius:2}})
                      ),
                      x('span',{className:'text-muted flex-shrink-0',style:{fontSize:11,width:44,textAlign:'right'}},c.lines)
                    ),
                    isOpen&&x('div',{className:'ps-3 pb-1 small'},
                      catRows.slice(0,6).map((r,ri)=>
                        x('div',{key:ri,className:'d-flex align-items-center gap-2 py-1 border-bottom',style:{cursor:'pointer'},onClick:()=>onSetSevFilter(sev)},
                          x('span',{className:'text-truncate flex-fill'},r.detection),
                          r.images.damaged.length>0&&x('i',{className:'mdi mdi-image-outline text-primary flex-shrink-0'})
                        )
                      ),
                      catRows.length>6&&x('div',{className:'text-primary small mt-1',style:{cursor:'pointer'},onClick:()=>onSetSevFilter(sev)},`+ ${catRows.length-6} more`)
                    )
                  );
                }),
                extra>0&&x('div',{className:'small mt-1 text-primary',style:{cursor:'pointer'},onClick:()=>onSetSevFilter(sev)},`+ ${extra} more categories`)
              ),
              x('button',{className:`btn btn-outline-${cfg.cls} btn-sm w-100 mt-3`,onClick:()=>onSetSevFilter(sev)},`Show ${rows.length} damage lines`)
            )
          )
        );
      })
    )
  );
}

// ══ LOCATION COMPONENT ══════════════════════════════════════════
function Location({data,fleet,onSelectPart}){
  const[vehicle,setVehicle]=useState('tractor');
  const[view,setView]=useState('sides'); // 'sides' | 'topbottom'
  const[selZone,setSelZone]=useState(null);
  const[selPart,setSelPart]=useState(null);
  const img=useMemo(()=>view==='topbottom'
    ?(vehicle==='tractor'?TRUCK_TOP_BOTTOM:TRAILER_TOP_BOTTOM)
    :(vehicle==='tractor'?TRUCK_SIDES:UNIFIED_TRAILER),[view,vehicle]);
  const zones=view==='topbottom'
    ?(vehicle==='tractor'?TRACTOR_TOP_ZONES:TRAILER_TOP_ZONES)
    :(vehicle==='tractor'?TRACTOR_ZONES:TRAILER_ZONES);

  // normalize carPart name for fuzzy zone matching
  const nk=s=>(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

  const partRows=useMemo(()=>{
    const m={};
    for(const row of data){
      if(!m[row.carPart])m[row.carPart]=[];
      m[row.carPart].push(row);
    }
    return m;
  },[data]);

  // Also build a normalized-key index for zone→parts lookup
  const partRowsNorm=useMemo(()=>{
    const m={};
    for(const [k,v] of Object.entries(partRows)){m[nk(k)]=v;}
    return m;
  },[partRows]);

  const zoneData=useMemo(()=>zones.map(z=>{
    const partsInZone=z.parts.filter(p=>partRowsNorm[nk(p)]?.length>0).map(p=>{
      const rows=partRowsNorm[nk(p)]||[];
      const worstSev=rows.some(r=>r.sev==='SEV 1')?'SEV 1':rows.some(r=>r.sev==='SEV 2')?'SEV 2':'SEV 3';
      const withEx=rows.filter(r=>r.images.damaged.length>0).length;
      const totalEx=rows.reduce((s,r)=>s+r.images.damaged.length,0);
      const worstTier=rows.some(r=>r.dot?.regTier?.includes('Tier 1'))?'OOS':rows.some(r=>r.dot?.regTier?.includes('Tier 2'))?'Viol':null;
      return{name:p,rows,count:rows.length,worstSev,withEx,totalEx,worstTier};
    });
    return{...z,partsInZone,totalCount:partsInZone.reduce((s,p)=>s+p.count,0)};
  }),[zones,partRows]);

  const selZoneData=selZone?zoneData.find(z=>z.id===selZone):null;
  const selPartRows=selPart&&selZoneData?(partRows[selPart]||partRowsNorm[nk(selPart)]||[]):[];

  function handleZoneClick(zid){
    if(selZone===zid){setSelZone(null);setSelPart(null);}
    else{setSelZone(zid);setSelPart(null);}
  }

  return x('div',{className:'dashboard-container'},
    x('div',{className:'d-flex align-items-center gap-3 mb-3 mt-2 flex-wrap'},
      x('div',{className:'d-flex gap-2'},
        ['tractor','trailer'].map(v=>x('button',{key:v,
          className:'btn btn-sm '+(vehicle===v?'btn-primary':'btn-outline-secondary'),
          onClick:()=>{setVehicle(v);setSelZone(null);setSelPart(null);}
        },x('i',{className:'mdi '+(v==='tractor'?'mdi-truck-fast-outline':'mdi-truck-trailer')+' me-1'}),
        v.charAt(0).toUpperCase()+v.slice(1)))
      ),
      x('div',{className:'vr'}),
      x('div',{className:'btn-group btn-group-sm'},
        x('button',{className:'btn '+(view==='sides'?'btn-secondary':'btn-outline-secondary'),onClick:()=>{setView('sides');setSelZone(null);setSelPart(null);}},x('i',{className:'mdi mdi-axis-arrow me-1'}),'Sides'),
        x('button',{className:'btn '+(view==='topbottom'?'btn-secondary':'btn-outline-secondary'),onClick:()=>{setView('topbottom');setSelZone(null);setSelPart(null);}},x('i',{className:'mdi mdi-layers-triple me-1'}),'Top & Under')
      ),
      view==='topbottom'&&x('div',{className:'small text-muted d-flex align-items-center gap-1'},
        x('i',{className:'mdi mdi-information-outline'}),
        'Top half = roof view · Bottom half = underbody'
      )
    ),
    x('div',{className:'row g-3'},
      x('div',{className:'col-12 col-xl-8'},
        x('div',{className:'card shadow-sm'},
          x('div',{className:'card-body p-3'},
            x('div',{style:{position:'relative',display:'inline-block',width:'100%',lineHeight:0}},
              x('img',{src:img,alt:'truck diagram',className:'truck-diagram',style:{width:view==='topbottom'?'60%':'100%',display:'block',opacity:.92,margin:'0 auto'}}),
              zoneData.map(z=>x('div',{
                key:z.id,
                className:'zone-overlay'+(selZone===z.id?' active':''),
                style:{position:'absolute',left:z.left,top:z.top,width:z.width,height:z.height},
                onClick:()=>handleZoneClick(z.id),
                title:z.label+' · '+z.totalCount+' damage types'
              },
                selZone===z.id&&x('div',{style:{position:'absolute',bottom:4,left:4,background:'var(--bs-primary)',color:'#fff',fontSize:9,padding:'2px 5px',borderRadius:3,fontWeight:700,letterSpacing:.3,whiteSpace:'nowrap'}},z.label)
              ))
            ),
            x('div',{className:'d-flex flex-wrap gap-1 mt-2'},
              zoneData.filter(z=>z.totalCount>0).map(z=>x('button',{key:z.id,
                className:'btn btn-xs py-0 px-2 '+(selZone===z.id?'btn-primary':'btn-outline-secondary')+' d-flex align-items-center gap-1',
                style:{fontSize:11},
                onClick:()=>handleZoneClick(z.id)
              },
                x('i',{className:'mdi '+z.icon,style:{fontSize:12}}),
                z.label,' ',
                x('span',{className:'badge '+(selZone===z.id?'bg-white text-primary':'bg-secondary text-white'),style:{fontSize:9}},z.totalCount)
              ))
            )
          )
        )
      ),
      x('div',{className:'col-12 col-xl-4'},
        x('div',{className:'card shadow-sm h-100'},
          x('div',{className:'card-body p-0',style:{minHeight:300}},
            x('div',{className:'d-flex align-items-center px-3 py-2 border-bottom'},
              selPart&&x('button',{className:'btn btn-sm btn-link p-0 me-2',onClick:()=>setSelPart(null)},x('i',{className:'mdi mdi-arrow-left'})),
              x('div',{className:'fw-semibold small flex-fill'},selPart||selZoneData?.label||'Select a zone'),
              selZone&&!selPart&&x('button',{className:'btn btn-sm btn-link text-muted p-0',onClick:()=>{setSelZone(null);setSelPart(null);}},x('i',{className:'mdi mdi-close'}))
            ),
            x('div',{style:{maxHeight:460,overflowY:'auto'}},
              selPart&&selPartRows.length>0?selPartRows.map((row,i)=>{
                const thumb=row.images.damaged[0]||row.images.healthy[0];
                const tCls=row.dot?.regTier?.includes('1')?'danger':row.dot?.regTier?.includes('2')?'warning':null;
                const tLabel=row.dot?.regTier?.includes('1')?'OOS':row.dot?.regTier?.includes('2')?'Viol':null;
                return x('div',{key:i,className:'d-flex align-items-center gap-2 px-3 py-2 border-bottom',style:{cursor:'pointer'},onClick:()=>onSelectPart(row.carPart)},
                  x('div',{style:{width:44,height:30,borderRadius:3,overflow:'hidden',background:'var(--bs-gray-200)',flexShrink:0}},thumb&&x('img',{src:imgUrl(thumb.path),alt:'',style:{width:'100%',height:'100%',objectFit:'cover',filter:'brightness(1.75)'}})),
                  x('div',{className:'flex-fill small'},
                    x('div',{className:'fw-semibold text-truncate'},row.detection),
                    row.images.damaged.length>0&&x('div',{className:'text-primary',style:{fontSize:10}},row.images.damaged.length+' photo'+(row.images.damaged.length!==1?'s':''))
                  ),
                  tLabel&&tCls&&x('span',{className:'badge bg-'+tCls+'-subtle text-'+tCls+'-emphasis border small'},tLabel),
                  x(SevBadge,{sev:row.sev,fleet}),
                  x('i',{className:'mdi mdi-open-in-new text-muted ms-1'})
                );
              })
              :selZoneData?.partsInZone.length>0?selZoneData.partsInZone
                .sort((a,b)=>(['SEV 1','SEV 2','SEV 3'].indexOf(a.worstSev)+1||9)-(['SEV 1','SEV 2','SEV 3'].indexOf(b.worstSev)+1||9))
                .map((p,i)=>{
                  const sc=p.worstSev==='SEV 1'?'danger':p.worstSev==='SEV 2'?'warning':'success';
                  return x('div',{key:i,
                    className:'d-flex align-items-center gap-2 px-3 py-2 border-bottom'+(selPart===p.name?' bg-primary-subtle':''),
                    style:{cursor:'pointer'},
                    onClick:()=>setSelPart(p.name)
                  },
                    x('div',{className:'rounded-circle flex-shrink-0 d-flex align-items-center justify-content-center bg-'+sc+'-subtle border border-'+sc+'-subtle',style:{width:28,height:28}},
                      x('i',{className:'mdi mdi-wrench text-'+sc,style:{fontSize:13}})
                    ),
                    x('div',{className:'flex-fill small'},
                      x('div',{className:'fw-semibold text-truncate'},p.name),
                      x('div',{className:'text-muted',style:{fontSize:10}},p.count+' detection'+(p.count!==1?'s':'')+(p.withEx>0?' · '+p.totalEx+' photo'+(p.totalEx!==1?'s':''):''))
                    ),
                    p.worstTier&&x('span',{className:'badge bg-'+(p.worstTier==='OOS'?'danger':'warning')+'-subtle text-'+(p.worstTier==='OOS'?'danger':'warning-emphasis')+' border small'},p.worstTier),
                    x('span',{className:'badge bg-'+sc+'-subtle text-'+sc+'-emphasis border border-'+sc+'-subtle small'},p.worstSev),
                    x('i',{className:'mdi mdi-chevron-right text-muted'})
                  );
                })
              :zoneData.filter(z=>z.totalCount>0).map((z,i)=>x('div',{key:i,className:'d-flex align-items-center gap-2 px-3 py-2 border-bottom',style:{cursor:'pointer'},onClick:()=>handleZoneClick(z.id)},
                x('i',{className:'mdi '+z.icon+' text-primary',style:{fontSize:18}}),
                x('div',{className:'flex-fill small'},
                  x('div',{className:'fw-semibold'},z.label),
                  x('div',{className:'text-muted',style:{fontSize:10}},z.partsInZone.length+' part'+(z.partsInZone.length!==1?'s':'')+' · '+z.totalCount+' damage types')
                ),
                x('span',{className:'badge bg-primary-subtle text-primary border border-primary-subtle'},z.totalCount)
              ))
            )
          )
        )
      )
    )
  );
}


// ══ DAMAGE LINES TABLE ═══════════════════════════
function DamageLines({data,fleet,onSelectPart}){
  const[sort,setSort]=useState({col:'sev',dir:1});
  const[expanded,setExpanded]=useState({});
  const sorted=useMemo(()=>[...data].sort((a,b)=>{
    const{col,dir}=sort,va=a[col]||'',vb=b[col]||'';
    if(col==='sev'){const si={'SEV 1':1,'SEV 2':2,'SEV 3':3,'':4};return(si[va]||4)-(si[vb]||4);}
    return va.localeCompare(vb)*dir;
  }),[data,sort]);

  function yardCls(action){
    const a=(action||'').toUpperCase();
    if(a.includes('HOLD'))return'danger';
    if(a.includes('PRIORITIZE'))return'warning';
    if(a.includes('FLAG'))return'success';
    return'secondary';
  }
  function yardLabel(action){
    const a=(action||'').toUpperCase();
    if(a.includes('HOLD'))return'HOLD AT GATE';
    if(a.includes('PRIORITIZE'))return'PRIORITIZE';
    if(a.includes('FLAG'))return'FLAG FOR PM';
    return'LOG & MONITOR';
  }
  function dotTierBadge(tier){
    if(!tier)return null;
    const cls=tier.includes('1')?'danger':tier.includes('2')?'warning':tier.includes('3')?'info':'secondary';
    const label=tier.includes('1')?'OOS':tier.includes('2')?'Violation':tier.includes('3')?'State DOT':'Commercial';
    return x('span',{className:`badge bg-${cls}-subtle text-${cls}-emphasis border border-${cls}-subtle small`},label);
  }

  function SortBtn({k,l}){
    const on=sort.col===k;
    return x('button',{className:'btn btn-sm '+(on?'btn-primary':'btn-outline-secondary'),
      onClick:()=>setSort(s=>s.col===k?{col:k,dir:-s.dir}:{col:k,dir:1})},
      l, on&&x('i',{className:`mdi mdi-sort-${sort.dir===1?'ascending':'descending'} ms-1`}));
  }

  return x('div',{className:'dashboard-container'},
    x('div',{className:'d-flex align-items-center gap-2 mb-3 mt-1 flex-wrap'},
      x('span',{className:'small text-muted me-1'},'Sort:'),
      x(SortBtn,{k:'sev',l:'Severity'}),
      x(SortBtn,{k:'carPart',l:'Car Part'}),
      x(SortBtn,{k:'category',l:'Category'}),
      x(SortBtn,{k:'vehicle',l:'Vehicle'}),
      x('span',{className:'ms-auto small text-muted'},sorted.length+' lines')
    ),
    x('div',{className:'d-flex flex-column gap-2'},
      sorted.map((row,i)=>{
        const dot=row.dot||{};
        const thumb=row.images.damaged[0]||row.images.healthy[0];
        const isOpen=expanded[i];
        const cls=yardCls(dot.yardAction);
        const ycl=`bg-${cls}-subtle text-${cls}-emphasis border-${cls}`;
        return x('div',{key:i,className:'card shadow-sm',style:{borderLeft:`4px solid var(--bs-${cls})`}},
          x('div',{className:'card-body py-2 px-3'},
            // ── Row 1: thumb + name + badges ──
            x('div',{className:'d-flex align-items-start gap-3'},
              thumb&&x('div',{style:{width:52,height:36,borderRadius:4,overflow:'hidden',flexShrink:0,background:'var(--bs-gray-200)'},onClick:()=>onSelectPart(row.carPart)},
                x('img',{src:imgUrl(thumb.path),alt:'',style:{width:'100%',height:'100%',objectFit:'cover',filter:'brightness(1.75)'},onError:e=>{e.target.style.display='none';}})),
              x('div',{className:'flex-fill',style:{minWidth:0}},
                x('div',{className:'d-flex align-items-center gap-2 flex-wrap mb-1'},
                  x('span',{className:'fw-semibold small',style:{cursor:'pointer'},onClick:()=>onSelectPart(row.carPart)},row.carPart),
                  x('span',{className:'text-muted small'},'·'),
                  x('span',{className:'small'},row.detection),
                  x(SevBadge,{sev:row.sev,fleet}),
                  dotTierBadge(dot.regTier)
                ),
                // ── Why find it (always visible) ──
                dot.whyFindIt&&x('div',{className:'small text-muted text-truncate',style:{maxWidth:'100%'}},
                  x('i',{className:'mdi mdi-alert-circle-outline me-1 text-'+cls}),
                  dot.whyFindIt
                )
              ),
              // ── Expand toggle ──
              x('button',{className:'btn btn-link btn-sm text-muted p-0 flex-shrink-0 ms-1',
                onClick:()=>setExpanded(e=>({...e,[i]:!e[i]}))},
                x('i',{className:`mdi mdi-chevron-${isOpen?'up':'down'}`}))
            ),
            // ── Expanded DOT detail ──
            isOpen&&x('div',{className:'mt-2 pt-2 border-top'},
              x('div',{className:'row g-2'},
                dot.yardAction&&x('div',{className:'col-12'},
                  x('div',{className:`rounded px-2 py-1 small border ${ycl} d-flex align-items-center gap-2`},
                    x('i',{className:`mdi ${cls==='danger'?'mdi-alert-octagon':cls==='warning'?'mdi-alert':'mdi-flag-outline'} fw-bold`}),
                    x('span',{className:'fw-semibold'},yardLabel(dot.yardAction)),
                    x('span',{className:'text-muted'},dot.yardAction.replace(/HOLD AT GATE.*|PRIORITIZE.*|FLAG.*|LOG.*/i,'').trim())
                  )
                ),
                dot.oosTrigger&&dot.oosTrigger!=='N/A'&&dot.oosTrigger!=='No CVSA OOS Criteria'&&x('div',{className:'col-12'},
                  x('div',{className:'small'},x('span',{className:'fw-semibold text-danger'},'OOS Trigger: '),dot.oosTrigger)
                ),
                dot.fleetImpact&&x('div',{className:'col-12 col-md-6'},
                  x('div',{className:'small'},x('span',{className:'fw-semibold'},'💰 Fleet Impact: '),dot.fleetImpact)
                ),
                dot.cfr&&x('div',{className:'col-12 col-md-6'},
                  x('div',{className:'small'},x('span',{className:'fw-semibold'},'📋 Regulation: '),dot.cfr)
                ),
                dot.csaPoints&&x('div',{className:'col-12'},
                  x('div',{className:'small text-muted'},x('i',{className:'mdi mdi-chart-line me-1'}),'CSA: ',dot.csaPoints)
                )
              ),
              x('div',{className:'d-flex align-items-center justify-content-between mt-2'},
                x('span',{className:'small text-muted'},row.category,' · ',row.vehicle),
                row.images.damaged.length>0&&x('button',{className:'btn btn-sm btn-outline-primary py-0',onClick:()=>onSelectPart(row.carPart)},
                  x('i',{className:'mdi mdi-image-multiple-outline me-1'}),row.images.damaged.length+' photo'+(row.images.damaged.length!==1?'s':''))
              )
            )
          )
        );
      })
    )
  );
}


function CarParts({data,fleet,onSelectPart}){
  const[open,setOpen]=useState({});
  const groups=useMemo(()=>{const g={};for(const r of data)(g[r.carPart]=g[r.carPart]||[]).push(r);return Object.entries(g).sort(([a],[b])=>a.localeCompare(b));},[data]);
  function toggle(p){setOpen(o=>({...o,[p]:!o[p]}));}
  return x('div',{className:'dashboard-container'},
    x('div',{className:'accordion mt-2',id:'parts-acc'},
      groups.map(([part,rows])=>{
        const isOpen=open[part],wEx=rows.filter(r=>r.images.damaged.length>0).length,worst=rows.some(r=>r.sev==='SEV 1')?'SEV 1':rows.some(r=>r.sev==='SEV 2')?'SEV 2':'SEV 3';
        return x('div',{key:part,className:'accordion-item',style:{marginBottom:4}},
          x('div',{className:'accordion-header'},
            x('button',{className:`accordion-button${isOpen?'':' collapsed'} py-2`,onClick:()=>toggle(part)},
              x('div',{className:'d-flex align-items-center gap-2 flex-fill me-2'},
                x('span',{className:'fw-semibold'},part),
                x(SevBadge,{sev:worst,fleet}),
                wEx===rows.length?x('span',{className:'badge bg-success-subtle text-success border border-success-subtle small'},'All covered'):wEx>0?x('span',{className:'badge bg-warning-subtle text-warning-emphasis small'},`${wEx}/${rows.length} covered`):x('span',{className:'badge bg-secondary-subtle text-secondary small'},'No examples'),
                x('span',{className:'text-muted small ms-auto'},rows.length+' type'+(rows.length!==1?'s':'')),
                x('button',{className:'btn btn-sm btn-outline-primary py-0 ms-2',onClick:e=>{e.stopPropagation();onSelectPart(part);}},x('i',{className:'mdi mdi-eye me-1'}),'View')
              )
            )
          ),
          isOpen&&x('div',{className:'accordion-collapse'},
            x('div',{className:'accordion-body py-2'},
              rows.map((r,i)=>x('div',{key:i,className:'d-flex align-items-center gap-2 py-1 small',style:{cursor:'pointer',borderBottom:i<rows.length-1?'1px solid var(--bs-border-color)':''},onClick:()=>onSelectPart(part)},
                x(SevBadge,{sev:r.sev,fleet}),
                x('span',{className:'flex-fill'},r.detection),
                r.images.damaged.length>0&&x('span',{className:'text-primary'},x('i',{className:'mdi mdi-image-outline me-1'}),r.images.damaged.length)
              ))
            )
          )
        );
      })
    )
  );
}

// ══ BROWSE ════════════════════════════════════
function Browse({data,fleet,onSelectPart,onOpenLightbox}){
  // Group by carPart — one card per part, no per-detection duplicates
  const parts=useMemo(()=>{
    const m={};
    for(const row of data){
      if(!m[row.carPart])m[row.carPart]={rows:[],totalPhotos:0};
      m[row.carPart].rows.push(row);
      m[row.carPart].totalPhotos+=row.images.damaged.length;
    }
    const so={'SEV 1':0,'SEV 2':1,'SEV 3':2};
    return Object.entries(m).map(([part,{rows,totalPhotos}])=>{
      const worstSev=rows.reduce((w,r)=>(so[r.sev]??3)<(so[w]??3)?r.sev:w,'SEV 3');
      const heroImg=rows.flatMap(r=>r.images.damaged)[0]||rows.flatMap(r=>r.images.healthy)[0];
      const vehicle=rows.every(r=>r.vehicle===rows[0].vehicle)?rows[0].vehicle:'Both';
      return{part,rows,totalPhotos,worstSev,heroImg,vehicle};
    }).sort((a,b)=>(so[a.worstSev]??3)-(so[b.worstSev]??3)||b.totalPhotos-a.totalPhotos||a.part.localeCompare(b.part));
  },[data]);

  return x('div',{className:'dashboard-container'},
    x('div',{className:'d-flex align-items-center mb-2 mt-1'},
      x('span',{className:'small text-muted'},parts.length+' car parts · '+data.length+' damage types')
    ),
    x('div',{className:'row g-3'},
      parts.map(({part,rows,totalPhotos,worstSev,heroImg,vehicle},i)=>{
        const cfg=SEV[worstSev];
        const detCount=rows.length;
        return x('div',{key:i,className:'col-6 col-md-4 col-lg-3'},
          x('div',{className:'card h-100 shadow-sm',style:{cursor:'pointer'},onClick:()=>onSelectPart(part)},
            x('div',{className:'position-relative damage-card-img'},
              heroImg
                ?x('img',{src:imgUrl(heroImg.path),alt:part,style:{width:'100%',height:'100%',objectFit:'cover',filter:'brightness(1.75)'},onError:e=>{e.target.style.display='none';}})
                :x('div',{className:'d-flex align-items-center justify-content-center w-100 h-100 text-muted'},x('i',{className:'mdi mdi-image-off-outline fs-3'})),
              cfg&&x('span',{className:`position-absolute top-0 start-0 m-2 badge bg-${cfg.cls}-subtle text-${cfg.cls}-emphasis border border-${cfg.cls}-subtle`},fleet?cfg.cust:worstSev)
            ),
            x('div',{className:'card-body py-2 px-3'},
              x('div',{className:'fw-semibold small text-truncate'},part),
              x('div',{className:'small text-muted'},detCount+' type'+(detCount!==1?'s':''))
            ),
            x('div',{className:'card-footer bg-transparent border-top d-flex align-items-center justify-content-between py-1 px-3'},
              x('span',{className:'badge bg-secondary-subtle text-secondary small'},vehicle),
              totalPhotos>0
                ?x('span',{className:'small text-primary'},x('i',{className:'mdi mdi-image-multiple-outline me-1'}),totalPhotos+' photo'+(totalPhotos!==1?'s':''))
                :x('span',{className:'small text-muted'},'No examples')
            )
          )
        );
      })
    )
  );
}
function FilterBar({data,filters,setFilters,totalVisible}){
  const cats=useMemo(()=>[...new Set(data.map(r=>r.category))].filter(Boolean).sort(),[data]);
  const dets=useMemo(()=>[...new Set(data.map(r=>r.detection))].filter(Boolean).sort(),[data]);
  const oris=useMemo(()=>[...new Set(data.map(r=>r.orientation))].filter(Boolean).sort(),[data]);
  const sc={'SEV 1':0,'SEV 2':0,'SEV 3':0};for(const r of data)sc[r.sev]=(sc[r.sev]||0)+1;
  function toggleSev(s){setFilters(f=>{const n=new Set(f.sevs);n.has(s)?n.delete(s):n.add(s);return({...f,sevs:n});}); }
  return x('div',{className:'d-flex align-items-center gap-2 px-3 py-2 bg-white border-bottom flex-wrap flex-shrink-0'},
    x('div',{className:'position-relative',style:{width:220}},
      x('i',{className:'mdi mdi-magnify position-absolute text-muted',style:{left:10,top:'50%',transform:'translateY(-50%)',pointerEvents:'none'}}),
      x('input',{type:'search',className:'form-control form-control-sm ps-4',placeholder:'Search damage lines…',value:filters.search,onChange:e=>setFilters(f=>({...f,search:e.target.value}))})
    ),
    x('div',{className:'vr'}),
    ['SEV 1','SEV 2','SEV 3'].map(s=>{
      const cls=s==='SEV 1'?'danger':s==='SEV 2'?'warning':'success';
      return x('button',{key:s,className:`btn btn-sm ${filters.sevs.has(s)?`btn-${cls}`:`btn-outline-${cls}`}`,onClick:()=>toggleSev(s)},s,' ',sc[s]||0);
    }),
    x('div',{className:'vr'}),
    x('select',{className:'form-select form-select-sm',style:{width:'auto'},value:filters.category,onChange:e=>setFilters(f=>({...f,category:e.target.value}))},x('option',{value:''},'Category'),cats.map(c=>x('option',{key:c,value:c},c))),
    x('select',{className:'form-select form-select-sm',style:{width:'auto'},value:filters.detection,onChange:e=>setFilters(f=>({...f,detection:e.target.value}))},x('option',{value:''},'Damage type'),dets.map(d=>x('option',{key:d,value:d},d))),
    x('div',{className:'vr'}),
    x('button',{className:`btn btn-sm ${filters.withExamples?'btn-primary':'btn-outline-secondary'}`,onClick:()=>setFilters(f=>({...f,withExamples:!f.withExamples}))},x('i',{className:'mdi mdi-image-outline me-1'}),'With examples',x('span',{className:'badge bg-white text-primary ms-1'},totalVisible))
  );
}


// ══ FEEDBACK MODAL ═══════════════════════════════
function FeedbackModal({data,onClose,onLineAdded}){
  const KINDS=['Proposed new line','Missing example','Wrong severity','Wrong detection name','Data correction','Other'];
  const[kind,setKind]=useState('Proposed new line');
  const[addedBy,setAddedBy]=useState(()=>{try{return localStorage.getItem('dd_user_name')||'';}catch(e){return '';}});
  const[carPart,setCarPart]=useState('');
  const[detection,setDetection]=useState('');
  const[sev,setSev]=useState('SEV 1');
  const[category,setCategory]=useState('');
  const[vehicle,setVehicle]=useState('Both');
  const[comment,setComment]=useState('');
  const[submitted,setSubmitted]=useState(false);
  const parts=[...new Set(data.map(r=>r.carPart))].sort();
  const categories=[...new Set(data.map(r=>r.category))].filter(Boolean).sort();
  const isNewLine=kind==='Proposed new line';

  function submit(){
    if(addedBy)localStorage.setItem('dd_user_name',addedBy);
    const entry={
      carPart:carPart||'(pending)',detection:detection||'(pending)',
      sev,category,vehicle,area:'',orientation:'',
      images:{damaged:[],healthy:[]},scanLink:'',
      _kind:kind,_addedBy:addedBy,_ts:new Date().toISOString(),_comment:comment,dot:null
    };
    if(isNewLine){
      const existing=JSON.parse(localStorage.getItem('dd_local_entries')||'[]');
      localStorage.setItem('dd_local_entries',JSON.stringify([...existing,entry]));
      onLineAdded&&onLineAdded(entry);
    }
    const fb=JSON.parse(localStorage.getItem('dd_feedback')||'[]');
    localStorage.setItem('dd_feedback',JSON.stringify([...fb,{...entry,kind,addedBy,comment}]));
    setSubmitted(true);
  }

  if(submitted)return x('div',{className:'p-4 text-center'},
    x('i',{className:'mdi mdi-check-circle fs-1 text-success d-block mb-2'}),
    x('div',{className:'fw-semibold mb-1'},isNewLine?'Line added to this session':'Feedback saved'),
    x('div',{className:'small text-muted mb-3'},isNewLine?'Now visible in Browse, Damage Lines, Coverage tabs.':'Stored in this browser. ',
      x('a',{href:'#',onClick:e=>{e.preventDefault();const all=JSON.parse(localStorage.getItem('dd_feedback')||'[]');const blob=new Blob([JSON.stringify(all,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mvt-feedback.json';a.click();}},'Export')
    ),
    x('button',{className:'btn btn-primary btn-sm',onClick:onClose},'Close')
  );

  return x('div',null,
    x('div',{className:'d-flex align-items-center justify-content-between p-3 border-bottom'},
      x('h5',{className:'m-0 d-flex align-items-center gap-2'},x('i',{className:'mdi mdi-plus-circle-outline text-primary'}),'Add / Flag'),
      x('button',{className:'btn-close',onClick:onClose})
    ),
    x('div',{className:'p-3'},
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},'YOUR NAME'),
        x('input',{type:'text',className:'form-control form-control-sm',placeholder:'Eric, Yelhan, Aaron…',value:addedBy,onChange:e=>setAddedBy(e.target.value)})
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},'TYPE'),
        x('div',{className:'d-flex flex-wrap gap-1'},KINDS.map(k=>x('button',{key:k,className:'btn btn-sm '+(kind===k?'btn-primary':'btn-outline-secondary'),onClick:()=>setKind(k)},k)))
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},isNewLine?'CAR PART *':'CAR PART'),
        x('input',{type:'text',className:'form-control form-control-sm',list:'part-list2',placeholder:'Type or select…',value:carPart,onChange:e=>setCarPart(e.target.value)}),
        x('datalist',{id:'part-list2'},parts.map(p=>x('option',{key:p,value:p})))
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},isNewLine?'DAMAGE TYPE *':'DETECTION NAME'),
        x('input',{type:'text',className:'form-control form-control-sm',placeholder:'e.g. Cracked, Missing, Loose…',value:detection,onChange:e=>setDetection(e.target.value)})
      ),
      isNewLine&&x(Fragment,null,
        x('div',{className:'mb-3'},
          x('label',{className:'form-label small fw-semibold text-muted'},'SEVERITY'),
          x('div',{className:'d-flex gap-2'},['SEV 1','SEV 2','SEV 3'].map(s=>{const c=s==='SEV 1'?'danger':s==='SEV 2'?'warning':'success';return x('button',{key:s,className:'btn btn-sm '+(sev===s?'btn-'+c:'btn-outline-'+c),onClick:()=>setSev(s)},s);}))
        ),
        x('div',{className:'mb-3'},
          x('label',{className:'form-label small fw-semibold text-muted'},'CATEGORY'),
          x('select',{className:'form-select form-select-sm',value:category,onChange:e=>setCategory(e.target.value)},x('option',{value:''},'Select…'),categories.map(c=>x('option',{key:c,value:c},c)))
        ),
        x('div',{className:'mb-3'},
          x('label',{className:'form-label small fw-semibold text-muted'},'VEHICLE'),
          x('div',{className:'d-flex gap-2'},['Truck','Trailer','Both'].map(v=>x('button',{key:v,className:'btn btn-sm '+(vehicle===v?'btn-primary':'btn-outline-secondary'),onClick:()=>setVehicle(v)},v)))
        )
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},'COMMENT'),
        x('textarea',{className:'form-control form-control-sm',rows:2,placeholder:'What did you notice?',value:comment,onChange:e=>setComment(e.target.value)})
      ),
      x('div',{className:'d-flex gap-2 justify-content-between align-items-center'},
        x('div',{className:'small text-muted d-flex align-items-center gap-1'},x('i',{className:'mdi mdi-lock-outline'}),isNewLine?'Session only':'Browser only'),
        x('div',{className:'d-flex gap-2'},
          x('button',{className:'btn btn-light btn-sm',onClick:onClose},'Cancel'),
          x('button',{className:'btn btn-'+(isNewLine?'primary':'success')+' btn-sm',onClick:submit,disabled:isNewLine&&(!carPart.trim()||!detection.trim())},x('i',{className:'mdi mdi-'+(isNewLine?'plus-circle':'send')+' me-1'}),isNewLine?'Add line':'Submit')
        )
      )
    )
  );
}


// ══ COVERAGE TABLE ════════════════════════════════
function Coverage({data}){
  const[filter,setFilter]=useState('all');
  const rows=useMemo(()=>{
    return data.filter(r=>{
      if(filter==='missing')return r.images.damaged.length===0;
      if(filter==='covered')return r.images.damaged.length>0;
      if(filter==='no-scan')return !r.scanLink;
      return true;
    }).sort((a,b)=>{
      const ha=a.images.damaged.length>0?1:0,hb=b.images.damaged.length>0?1:0;
      return ha-hb||a.carPart.localeCompare(b.carPart);
    });
  },[data,filter]);
  const stats={total:data.length,covered:data.filter(r=>r.images.damaged.length>0).length,links:data.filter(r=>r.scanLink).length};
  return x('div',{className:'dashboard-container'},
    x('div',{className:'d-flex align-items-center gap-3 mt-2 mb-3'},
      x('div',{className:'d-flex gap-2 flex-wrap'},
        [
          {id:'all',l:'All',n:stats.total},
          {id:'missing',l:'Missing photos',n:stats.total-stats.covered},
          {id:'covered',l:'Has photos',n:stats.covered},
          {id:'no-scan',l:'No scan link',n:stats.total-stats.links},
        ].map(f=>x('button',{key:f.id,className:`btn btn-sm ${filter===f.id?'btn-primary':'btn-outline-secondary'}`,onClick:()=>setFilter(f.id)},f.l,' ',x('span',{className:'badge bg-white text-primary ms-1'},f.n)))
      ),
      x('div',{className:'ms-auto small text-muted'},'Coverage: ',x('span',{className:'fw-semibold text-success'},Math.round(stats.covered/stats.total*100)+'%'),' · Scan links: ',x('span',{className:'fw-semibold text-primary'},Math.round(stats.links/stats.total*100)+'%'))
    ),
    x('div',{className:'card shadow-sm'},
      x('div',{className:'card-body p-0'},
        x('div',{className:'table-responsive'},
          x('table',{className:'table table-sm align-middle mb-0'},
            x('thead',null,x('tr',null,
              x('th',null,'Car part'),
              x('th',null,'Damage type'),
              x('th',null,'SEV'),
              x('th',{className:'text-center'},'Photos'),
              x('th',{className:'text-center'},'Scan link'),
              x('th',null,'Category'),
            )),
            x('tbody',null,rows.map((r,i)=>{
              const hasImg=r.images.damaged.length>0,hasLink=!!r.scanLink;
              return x('tr',{key:i,className:!hasImg?'table-warning':''},
                x('td',null,x('span',{className:'fw-semibold small'},r.carPart)),
                x('td',null,x('span',{className:'small'},r.detection)),
                x('td',null,x(SevBadge,{sev:r.sev})),
                x('td',{className:'text-center'},hasImg?x('span',{className:'badge bg-success-subtle text-success border border-success-subtle'},r.images.damaged.length+' ✓'):x('span',{className:'text-muted small'},'—')),
                x('td',{className:'text-center'},hasLink?x('a',{href:r.scanLink,target:'_blank',className:'btn btn-sm btn-outline-primary py-0 px-1',style:{fontSize:11}},x('i',{className:'mdi mdi-open-in-new me-1'}),'View'):x('span',{className:'text-muted small'},'—')),
                x('td',{className:'small text-muted'},r.category)
              );
            }))
          )
        )
      )
    )
  );
}


// ══ ERROR BOUNDARY ════════════════════════════════════
class TabErrorBoundary extends React.Component{
  constructor(p){super(p);this.state={err:null};}
  static getDerivedStateFromError(e){return{err:e};}
  render(){
    if(this.state.err)return React.createElement('div',{className:'d-flex flex-column align-items-center justify-content-center gap-3 p-5 text-center'},
      React.createElement('i',{className:'mdi mdi-alert-circle-outline fs-1 text-warning'}),
      React.createElement('div',{className:'fw-semibold'},'Something went wrong loading this view'),
      React.createElement('div',{className:'small text-muted'},this.state.err.message),
      React.createElement('button',{className:'btn btn-sm btn-outline-secondary',
        onClick:()=>this.setState({err:null})
      },'Try again')
    );
    return this.props.children;
  }
}

// ══ APP ROOT ══════════════════════════════════
const NAV=[
  {id:'overview',label:'Overview',icon:'mdi-view-grid-outline'},
  {id:'location',label:'Location',icon:'mdi-map-marker-outline'},
  {id:'lines',label:'Damage Lines',icon:'mdi-format-list-bulleted'},
  {id:'parts',label:'Car Parts',icon:'mdi-car-wrench'},
  {id:'browse',label:'Browse',icon:'mdi-image-multiple-outline'},
  {id:'coverage',label:'Coverage',icon:'mdi-clipboard-alert-outline'},
];

function App(){
  const[fetchedData,setFetchedData]=useState(null);
  const[localEntries,setLocalEntries]=useState(()=>{try{return JSON.parse(localStorage.getItem('dd_local_entries')||'[]');}catch(e){localStorage.removeItem('dd_local_entries');return [];}});
  const data=fetchedData!=null?[...fetchedData,...localEntries]:null;
  const[error,setError]=useState(null);
  const[tab,setTab]=useState('overview');
  const[activePart,setActivePart]=useState(null);
  const[lightbox,setLightbox]=useState(null);
  const[showFeedback,setShowFeedback]=useState(false);
  const[filters,setFilters]=useState({search:'',sevs:new Set(),withExamples:false,category:'',detection:'',orientation:''});
  const fleet=useMemo(()=>{const m=location.hash.match(/fleet=([a-z]+)/);return m?m[1]:null;},[]);

  useEffect(()=>{
    fetch(LIB_URL)
      .then(r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json();})
      .then(d=>{setFetchedData(d);})
      .catch(e=>setError(e.message));
  },[]);

  // Wire sidebar nav
  useEffect(()=>{
    const ul=document.getElementById('sidebar-nav-list');
    if(!ul)return;
    ul.innerHTML='';
    NAV.forEach(n=>{
      const li=document.createElement('li');li.className='nav-item';
      const a=document.createElement('a');
      a.href='#';a.className='nav-link d-flex align-items-center gap-2 text-white'+(tab===n.id?' active':'');
      a.innerHTML=`<i class="mdi ${n.icon} fs-5"></i><span>${n.label}</span>`;
      a.onclick=e=>{e.preventDefault();setTab(n.id);};
      li.appendChild(a);ul.appendChild(li);
    });
    // Fleet badge
    const fb=document.getElementById('fleet-badge'),fn=document.getElementById('fleet-name');
    if(fb&&fn){fb.style.display=fleet?'block':'none';if(fleet)fn.textContent=FLEETS[fleet]||fleet;}
  },[tab,fleet]);

  // Dark mode + share
  useEffect(()=>{
    const btn=document.getElementById('dark-mode-btn');
    const fbBtn=document.getElementById('feedback-sidebar-btn');
    if(fbBtn)fbBtn.onclick=()=>setShowFeedback(s=>!s);
    const shareBtn=document.getElementById('share-link-btn');
    const shareMenu=document.getElementById('share-menu');
    const shareItems=document.getElementById('share-menu-items');
    if(btn){
      const updateDarkBtn=()=>{
        const isDark=document.body.classList.contains('dark-mode');
        btn.innerHTML=`<i class="mdi ${isDark?'mdi-weather-sunny':'mdi-moon-waning-crescent'} me-2"></i>${isDark?'Light mode':'Dark mode'}`;
      };
      updateDarkBtn();
      btn.onclick=()=>{document.body.classList.toggle('dark-mode');localStorage.setItem('dd_dark',document.body.classList.contains('dark-mode'));updateDarkBtn();};
    }
    if(shareBtn&&shareMenu&&shareItems){
      shareBtn.onclick=()=>{shareMenu.style.display=shareMenu.style.display==='none'?'block':'none';};
      shareItems.innerHTML=Object.entries(FLEETS).map(([k,v])=>`<a class="list-group-item list-group-item-action small" href="#" onclick="event.preventDefault();navigator.clipboard.writeText(location.href.split('#')[0]+'#fleet=${k}');document.getElementById('share-menu').style.display='none'">${v}</a>`).join('');
    }
  },[]);

  const filtered=useMemo(()=>{
    if(!data)return[];
    return data.filter(row=>{
      if(fleet&&!row.images.damaged.length&&!row.images.healthy.length)return false;
      if(filters.withExamples&&!row.images.damaged.length)return false;
      if(filters.sevs.size&&!filters.sevs.has(row.sev))return false;
      if(filters.category&&row.category!==filters.category)return false;
      if(filters.detection&&row.detection!==filters.detection)return false;
      if(filters.search){const q=norm(filters.search);return norm(row.carPart).includes(q)||norm(row.detection).includes(q)||norm(row.category).includes(q);}
      return true;
    });
  },[data,filters,fleet]);

  const withExCount=useMemo(()=>filtered.filter(r=>r.images.damaged.length>0).length,[filtered]);
  const pdvRows=useMemo(()=>activePart?filtered.filter(r=>r.carPart===activePart):[],[activePart,filtered]);
  function openLightbox(images,idx,label){setLightbox({images,idx,label});}
  function onSetSevFilter(sev){setFilters(f=>({...f,sevs:new Set([sev])}));setTab('lines');}
  function onLineAdded(e){setLocalEntries(p=>[...p,e]);}

  if(error)return x('div',{className:'d-flex align-items-center justify-content-center flex-column gap-2',style:{height:'100%'}},x('i',{className:'mdi mdi-alert-circle fs-1 text-danger'}),x('div',{className:'fw-semibold'},'Failed to load data'),x('div',{className:'text-muted small'},error));
  if(!data)return x('div',{className:'d-flex align-items-center justify-content-center flex-column gap-2',style:{height:'100%'}},x('div',{className:'spinner-border text-primary'}),x('div',{className:'text-muted'},'Loading damage catalog…'));

  const tabTitles={overview:'Overview',location:'Location',lines:'Damage Lines',parts:'Car Parts',browse:'Browse Catalog',coverage:'Coverage & Links'};

  return x(Fragment,null,
    // Topbar (fleet banner or filter bar)
    fleet&&x('div',{className:'d-flex align-items-center px-3 py-2 bg-dark text-white border-bottom flex-shrink-0'},
      x('i',{className:'mdi mdi-truck-fast-outline me-2 opacity-75'}),
      x('span',{className:'fw-semibold small'},FLEETS[fleet]||fleet,' · Fleet view'),
      x('a',{href:'#',className:'ms-auto small text-secondary text-decoration-none'},'← Internal view')
    ),
    // Page title
    x('div',{className:'d-flex align-items-center justify-content-between px-3 pt-3 pb-0 bg-white border-bottom flex-shrink-0'},
      x('div',null,
        x('h3',{className:'mb-0'},tabTitles[tab]||tab),
        x('div',{className:'small text-muted pb-2'},filtered.length.toLocaleString()+' damage types')
      ),
      x('div',{className:'d-flex gap-2 align-items-center'},
        x('button',{className:'btn btn-sm btn-light d-inline-flex align-items-center gap-1'},x('i',{className:'mdi mdi-download'}),x('span',null,'Export'))
      )
    ),
    // Filter bar
    x(FilterBar,{data,filters,setFilters,totalVisible:withExCount}),
    // Content
    x('div',{className:'flex-fill overflow-auto'},
      x(TabErrorBoundary,{key:tab},
        tab==='overview'&&x(Overview,{data:filtered,fleet,onSetSevFilter}),
        tab==='location'&&x(Location,{data:filtered,fleet,onSelectPart:setActivePart}),
        tab==='lines'&&x(DamageLines,{data:filtered,fleet,onSelectPart:setActivePart}),
        tab==='parts'&&x(CarParts,{data:filtered,fleet,onSelectPart:setActivePart}),
        tab==='browse'&&x(Browse,{data:filtered,fleet,onSelectPart:setActivePart,onOpenLightbox:openLightbox}),
        tab==='coverage'&&x(Coverage,{data:data||[]})
      ),
    ),
    // PDV (slide-in)
    activePart&&pdvRows.length>0&&x('div',{style:{position:'fixed',inset:0,zIndex:200,display:'flex'}},
      x('div',{style:{flex:1,background:'rgba(0,0,0,.35)',backdropFilter:'blur(2px)'},onClick:()=>setActivePart(null)}),
      x('div',{className:'bg-white overflow-auto',style:{width:640,maxWidth:'100%',height:'100%',boxShadow:'-4px 0 32px rgba(0,0,0,.12)'}},x(PDV,{rows:pdvRows,partName:activePart,fleet,onClose:()=>setActivePart(null),onOpenLightbox:openLightbox}))
    ),
    showFeedback&&x('div',{style:{position:'fixed',inset:0,zIndex:400,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,.4)'},onClick:e=>{if(e.target===e.currentTarget)setShowFeedback(false);}},
      x('div',{className:'bg-white rounded-3 shadow-lg',style:{width:460,maxWidth:'95vw',maxHeight:'90vh',overflow:'auto'}},x(FeedbackModal,{data:data||[],onClose:()=>setShowFeedback(false),onLineAdded}))
    ),
    x('button',{className:'feedback-fab btn btn-primary',title:'Submit feedback',onClick:()=>setShowFeedback(true)},x('i',{className:'mdi mdi-comment-outline'})),
    lightbox&&x(Lightbox,{...lightbox,onClose:()=>setLightbox(null)})
  );
}

try{if(localStorage.getItem('dd_dark')==='true')document.body.classList.add('dark-mode');}catch(e){}
ReactDOM.createRoot(document.getElementById('root')).render(x(App));

})();
