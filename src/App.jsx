import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════════════════════ */
const CATS = [
  { id:"legal",         name:"Legal Sector",                       slots:2, monthly:5000,   fees:[{l:"3-Year",a:450000},{l:"5-Year",a:750000}] },
  { id:"realestate",    name:"Real Estate & Investments",          slots:1, monthly:20000,  fees:[{l:"3-Year",a:1500000},{l:"5-Year",a:2500000}] },
  { id:"insurance",     name:"Insurance Holding Firms",            slots:1, monthly:25000,  fees:[{l:"3-Year",a:1000000},{l:"5-Year",a:2500000}] },
  { id:"media",         name:"Media, Advertising & Entertainment", slots:1, monthly:5000,   fees:[{l:"3-Year",a:450000},{l:"5-Year",a:750000}], sub:"Photography & Videography: 3yr Ksh 45,000 · 5yr Ksh 75,000 · Monthly Ksh 1,500" },
  { id:"energy",        name:"Energy & Utilities",                 slots:1, monthly:50000,  fees:[{l:"3-Year",a:3000000},{l:"5-Year",a:5000000}] },
  { id:"banking",       name:"Banking & Financial Services",       slots:1, monthly:100000, fees:[{l:"3-Year",a:7500000},{l:"5-Year",a:12000000}] },
  { id:"manufacturing", name:"Manufacturing Industry",             slots:2, monthly:100000, fees:[{l:"3-Year",a:5000000},{l:"5-Year",a:7500000}], sub:"Construction products & equipment · Agricultural & food industry" },
  { id:"automotive",    name:"Automotive Industry",                slots:2, monthly:4500,   fees:[{l:"3-Year",a:150000},{l:"5-Year",a:300000}],  sub:"Automotive sales and repair services" },
];
const INIT_MEMBERS = [];
const INIT_ADMIN = { email:"admin@poundsnation.com", password:"Admin@2024!", name:"Club Admin", isAdmin:true };
const fmt = n => "Ksh " + Number(n).toLocaleString();

function useLS(key,init){ const[v,sv]=useState(()=>{try{const s=localStorage.getItem(key);return s?JSON.parse(s):init;}catch{return init;}}); const set=x=>{sv(x);try{localStorage.setItem(key,JSON.stringify(x));}catch{}}; return[v,set]; }

/* ═══════════════════════════════════════════════════════════════════════════
   DESIGN TOKENS  (Maybach palette)
═══════════════════════════════════════════════════════════════════════════ */
const T = {
  bg:       "#08080a",
  bgAlt:    "#0c0c0f",
  bgPanel:  "#101014",
  gold:     "#c8a45a",
  goldDim:  "rgba(200,164,90,0.55)",
  goldFaint:"rgba(200,164,90,0.12)",
  white:    "#f0ece4",
  dim:      "rgba(240,236,228,0.45)",
  faint:    "rgba(240,236,228,0.18)",
  line:     "rgba(200,164,90,0.13)",
  lineW:    "rgba(240,236,228,0.07)",
};

/* ═══════════════════════════════════════════════════════════════════════════
   TINY SVG ICONS
═══════════════════════════════════════════════════════════════════════════ */
const Ic = ({d,s=18,c="currentColor",w=1.2})=>(
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d={d}/>
  </svg>
);
const P={
  menu:"M3 12h18M3 6h18M3 18h18", close:"M6 18L18 6M6 6l12 12",
  user:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  mail:"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6",
  lock:"M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4",
  eye:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  eyeOff:"M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22",
  arrowR:"M5 12h14M12 5l7 7-7 7",
  chevD:"M6 9l6 6 6-6", chevU:"M18 15l-6-6-6 6",
  shield:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  check:"M20 6L9 17l-5-5", trash:"M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  logout:"M9 21H5a2 2 0 0 0-2-2V5a2 2 0 0 0 2-2h4M16 17l5-5-5-5M21 12H9",
  plus:"M12 5v14M5 12h14",
  fb:"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
  tw:"M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z",
  ig:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z",
  li:"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
};

/* ═══════════════════════════════════════════════════════════════════════════
   SHARED UI ATOMS
═══════════════════════════════════════════════════════════════════════════ */
// Maybach-style thin horizontal rule with centered ornament
const Rule = ({my=48})=>(
  <div style={{display:"flex",alignItems:"center",gap:16,margin:`${my}px 0`}}>
    <div style={{flex:1,height:1,background:`linear-gradient(90deg,transparent,${T.line})`}}/>
    <div style={{width:6,height:6,borderRadius:"50%",border:`1px solid ${T.goldDim}`}}/>
    <div style={{flex:1,height:1,background:`linear-gradient(90deg,${T.line},transparent)`}}/>
  </div>
);

// Uppercase spaced eyebrow label
const Label = ({children,color=T.goldDim,mb=12})=>(
  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:"0.45em",color,textTransform:"uppercase",marginBottom:mb}}>{children}</div>
);

// Large display heading
const H1 = ({children,style={}})=>(
  <h1 style={{fontFamily:"'Playfair Display',serif",fontWeight:400,fontSize:"clamp(52px,8vw,112px)",lineHeight:.92,letterSpacing:"-0.02em",color:T.white,margin:0,...style}}>{children}</h1>
);
const H2 = ({children,style={}})=>(
  <h2 style={{fontFamily:"'Playfair Display',serif",fontWeight:400,fontSize:"clamp(30px,4.5vw,58px)",lineHeight:1,letterSpacing:"-0.01em",color:T.white,margin:0,...style}}>{children}</h2>
);
const H3 = ({children,style={}})=>(
  <h3 style={{fontFamily:"'Playfair Display',serif",fontWeight:400,fontSize:"clamp(18px,2vw,26px)",color:T.white,margin:0,letterSpacing:"-0.005em",...style}}>{children}</h3>
);
const Body = ({children,style={}})=>(
  <p style={{fontSize:14,lineHeight:1.9,color:T.dim,margin:0,fontFamily:"'Cormorant Garamond',serif",...style}}>{children}</p>
);

// Primary CTA – gold filled
const BtnGold = ({children,onClick,full=false,sm=false})=>{
  const[hov,sh]=useState(false);
  return(
    <button onClick={onClick} onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{display:"inline-flex",alignItems:"center",gap:10,background:hov?"#d4b06a":T.gold,color:T.bg,border:"none",cursor:"pointer",
        fontFamily:"'Cormorant Garamond',serif",fontSize:sm?10:11,letterSpacing:"0.3em",fontWeight:600,textTransform:"uppercase",
        padding:sm?"10px 24px":"14px 36px",transition:"background .25s",width:full?"100%":"auto",justifyContent:"center"}}>
      {children}
    </button>
  );
};
// Ghost CTA – outlined
const BtnGhost = ({children,onClick,full=false,sm=false})=>{
  const[hov,sh]=useState(false);
  return(
    <button onClick={onClick} onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{display:"inline-flex",alignItems:"center",gap:10,background:"transparent",color:hov?T.gold:T.dim,
        border:`1px solid ${hov?T.goldDim:T.lineW}`,cursor:"pointer",
        fontFamily:"'Cormorant Garamond',serif",fontSize:sm?10:11,letterSpacing:"0.3em",fontWeight:500,textTransform:"uppercase",
        padding:sm?"9px 22px":"13px 34px",transition:"all .25s",width:full?"100%":"auto",justifyContent:"center"}}>
      {children}
    </button>
  );
};
// Text link CTA
const BtnText = ({children,onClick})=>{
  const[hov,sh]=useState(false);
  return(
    <button onClick={onClick} onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{display:"inline-flex",alignItems:"center",gap:8,background:"transparent",border:"none",cursor:"pointer",
        fontFamily:"'Cormorant Garamond',serif",fontSize:11,letterSpacing:"0.3em",textTransform:"uppercase",
        color:hov?T.gold:T.goldDim,transition:"color .2s",padding:"4px 0",borderBottom:`1px solid ${hov?T.goldDim:"transparent"}`}}>
      {children}
    </button>
  );
};

// Simple input following Maybach style: no box, just underline
const LineInput=({label,name,type="text",value,onChange,as="input",options=[]})=>(
  <div style={{display:"flex",flexDirection:"column",gap:8}}>
    <label style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:"0.45em",color:T.goldDim,textTransform:"uppercase"}}>{label}</label>
    {as==="select"
      ?<select name={name} value={value} onChange={onChange}
          style={{background:"transparent",border:"none",borderBottom:`1px solid ${T.lineW}`,padding:"10px 0",color:T.white,fontSize:14,outline:"none",fontFamily:"'Cormorant Garamond',serif",width:"100%"}}>
          {options.map(o=><option key={o.v??o} value={o.v??o} style={{background:T.bgPanel}}>{o.l??o}</option>)}
        </select>
      :as==="textarea"
      ?<textarea name={name} value={value} onChange={onChange} rows={3}
          style={{background:"transparent",border:"none",borderBottom:`1px solid ${T.lineW}`,padding:"10px 0",color:T.white,fontSize:14,outline:"none",fontFamily:"'Cormorant Garamond',serif",width:"100%",resize:"vertical"}}/>
      :<input name={name} type={type} value={value} onChange={onChange}
          style={{background:"transparent",border:"none",borderBottom:`1px solid ${T.lineW}`,padding:"10px 0",color:T.white,fontSize:14,outline:"none",fontFamily:"'Cormorant Garamond',serif",width:"100%"}}/>}
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   ABSTRACT CINEMATIC BACKGROUND  (canvas-drawn, no images needed)
═══════════════════════════════════════════════════════════════════════════ */
function CinematicBg({variant="dark",height="100vh",children,style={}}){
  // Variants: dark, deep, midtone
  const gradients={
    dark:"radial-gradient(ellipse 130% 90% at 65% 45%, #0e1018 0%, #08080a 55%, #050507 100%)",
    deep:"radial-gradient(ellipse 100% 80% at 30% 60%, #090b12 0%, #060608 50%, #030305 100%)",
    midtone:"radial-gradient(ellipse 120% 70% at 50% 40%, #111118 0%, #0a0a0e 60%, #070709 100%)",
  };
  return(
    <div style={{position:"relative",height,overflow:"hidden",background:gradients[variant],...style}}>
      {/* Diagonal mesh lines */}
      <svg style={{position:"absolute",inset:0,width:"100%",height:"100%",opacity:.06}} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={`gm-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#c8a45a" stopOpacity=".9"/><stop offset="100%" stopColor="#c8a45a" stopOpacity="0"/></linearGradient></defs>
        <line x1="0" y1="900" x2="1440" y2="0"   stroke={`url(#gm-${variant})`} strokeWidth=".6"/>
        <line x1="0" y1="600" x2="1440" y2="50"  stroke={`url(#gm-${variant})`} strokeWidth=".35"/>
        <line x1="200" y1="900" x2="1440" y2="100" stroke={`url(#gm-${variant})`} strokeWidth=".25"/>
        <line x1="900" y1="0" x2="1440" y2="900" stroke={`url(#gm-${variant})`} strokeWidth=".3"/>
        <circle cx="1100" cy="200" r="380" fill="none" stroke={`url(#gm-${variant})`} strokeWidth=".5"/>
        <circle cx="1100" cy="200" r="240" fill="none" stroke={`url(#gm-${variant})`} strokeWidth=".3"/>
        <circle cx="180"  cy="650" r="280" fill="none" stroke={`url(#gm-${variant})`} strokeWidth=".3"/>
      </svg>
      {/* Bottom fade */}
      <div style={{position:"absolute",bottom:0,left:0,right:0,height:"30%",background:"linear-gradient(transparent,rgba(8,8,10,.85))",pointerEvents:"none"}}/>
      <div style={{position:"relative",zIndex:1,height:"100%"}}>{children}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PN LOGO MARK
═══════════════════════════════════════════════════════════════════════════ */
const Logo=({size=38})=>(
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    <circle cx="20" cy="20" r="19" stroke={T.gold} strokeWidth=".7" opacity=".6"/>
    <circle cx="20" cy="20" r="14" stroke={T.gold} strokeWidth=".4" opacity=".25"/>
    <text x="20" y="25" textAnchor="middle" fontFamily="'Playfair Display',serif" fontWeight="700" fontSize="13" fill={T.gold}>PN</text>
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════════
   TOAST
═══════════════════════════════════════════════════════════════════════════ */
const Toast=({t})=>t?(
  <div style={{position:"fixed",top:84,right:24,zIndex:9999,background:T.bgPanel,
    border:`1px solid ${t.type==="err"?"rgba(180,60,60,.5)":T.line}`,
    color:t.type==="err"?"rgba(220,100,100,.85)":T.dim,
    padding:"14px 24px",fontSize:13,fontFamily:"'Cormorant Garamond',serif",letterSpacing:".05em",
    boxShadow:"0 12px 48px rgba(0,0,0,.7)"}}>
    {t.msg}
  </div>
):null;

/* ═══════════════════════════════════════════════════════════════════════════
   NAVIGATION  (Maybach-style: glass blur, thin rule beneath, sparse links)
═══════════════════════════════════════════════════════════════════════════ */
function Nav({page,nav,user,logout,menu,setMenu,scrolled}){
  const links=[{id:"home",l:"Home"},{id:"about",l:"About"},{id:"categories",l:"Membership"},{id:"leadership",l:"Leadership"},{id:"apply",l:"Apply"},{id:"contact",l:"Contact"}];
  return(
    <>
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:1000,
        background:scrolled?"rgba(8,8,10,.96)":"transparent",
        backdropFilter:scrolled?"blur(16px)":"none",
        borderBottom:scrolled?`1px solid ${T.line}`:"1px solid transparent",
        transition:"all .4s",height:72,display:"flex",alignItems:"center",
        justifyContent:"space-between",padding:"0 40px"}}>

        {/* Left – wordmark */}
        <button onClick={()=>nav("home")} style={{background:"none",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:14}}>
          <Logo size={36}/>
          <div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:13,letterSpacing:".22em",color:T.white,lineHeight:1}}>POUNDS NATION</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:8,letterSpacing:".5em",color:T.goldDim,marginTop:3}}>CLUB</div>
          </div>
        </button>

        {/* Center – links (desktop) */}
        <div className="desk-links" style={{display:"flex",gap:0,alignItems:"center"}}>
          {links.map(l=>(
            <NavLink key={l.id} active={page===l.id} onClick={()=>nav(l.id)}>{l.l}</NavLink>
          ))}
        </div>

        {/* Right – auth */}
        <div style={{display:"flex",alignItems:"center",gap:12}} className="desk-links">
          {user?(
            <>
              <BtnGhost sm onClick={()=>nav(user.isAdmin?"admin":"portal")}>{user.isAdmin?"Dashboard":"Portal"}</BtnGhost>
              <button onClick={logout} style={{background:"none",border:"none",cursor:"pointer",color:T.goldDim,display:"flex",padding:4}}><Ic d={P.logout} s={15} c={T.goldDim}/></button>
            </>
          ):(
            <BtnGhost sm onClick={()=>nav("login")}>Member Login</BtnGhost>
          )}
        </div>

        {/* Hamburger */}
        <button className="mob-ham" onClick={()=>setMenu(!menu)} style={{background:"none",border:"none",cursor:"pointer",color:T.white,display:"none",padding:4}}>
          <Ic d={menu?P.close:P.menu} s={22} c={T.white}/>
        </button>
      </nav>

      {/* Mobile overlay */}
      {menu&&(
        <div style={{position:"fixed",inset:0,zIndex:999,background:"rgba(8,8,10,.98)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:36}}>
          {links.map(l=>(
            <button key={l.id} onClick={()=>nav(l.id)} style={{background:"none",border:"none",fontFamily:"'Playfair Display',serif",fontSize:32,color:T.white,cursor:"pointer",letterSpacing:".08em"}}>{l.l}</button>
          ))}
          {!user&&<BtnGold onClick={()=>nav("login")}>Member Login</BtnGold>}
        </div>
      )}
    </>
  );
}
function NavLink({children,active,onClick}){
  const[h,sh]=useState(false);
  return(
    <button onClick={onClick} onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{background:"none",border:"none",cursor:"pointer",fontFamily:"'Cormorant Garamond',serif",
        fontSize:10,letterSpacing:".32em",textTransform:"uppercase",padding:"6px 16px",
        color:active?T.gold:h?T.white:T.dim,
        borderBottom:active?`1px solid ${T.gold}`:"1px solid transparent",
        transition:"all .2s"}}>
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PAGE BANNER  (reusable section header – fullscreen cinematic)
═══════════════════════════════════════════════════════════════════════════ */
const PageBanner=({eyebrow,title,height="52vh",variant="dark"})=>(
  <CinematicBg variant={variant} height={height} style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
    {/* Large watermark letter */}
    <div style={{position:"absolute",right:"-3vw",top:"50%",transform:"translateY(-50%)",fontFamily:"'Playfair Display',serif",fontSize:"clamp(160px,22vw,300px)",color:"rgba(200,164,90,0.035)",lineHeight:1,userSelect:"none",pointerEvents:"none"}}>
      {title[0]}
    </div>
    {/* Horizontal accent lines */}
    <div style={{position:"absolute",top:"28%",left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${T.line},transparent)`}}/>
    <div style={{position:"absolute",bottom:"28%",left:0,right:0,height:1,background:`linear-gradient(90deg,transparent,${T.line},transparent)`}}/>
    <div style={{textAlign:"center",position:"relative",zIndex:2}}>
      <Label>{eyebrow}</Label>
      <H2>{title}</H2>
    </div>
  </CinematicBg>
);

/* ═══════════════════════════════════════════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════════════════════════════════════════ */
function HomePage({nav}){
  const[scrollY,setY]=useState(0);
  useEffect(()=>{const h=()=>setY(window.scrollY);window.addEventListener("scroll",h,{passive:true});return()=>window.removeEventListener("scroll",h);},[]);

  const pillars=[
    {n:"01",t:"Mutual Benefit",      d:"We share opportunities, refer businesses internally and transact exclusively with fellow members."},
    {n:"02",t:"Professionalism",     d:"Members uphold high standards of quality, timely delivery and respectful communication."},
    {n:"03",t:"Accountability",      d:"Members honour contracts and follow club rules without exception."},
    {n:"04",t:"Controlled Membership",d:"The club governs slots per sector, protecting each member's market and eliminating internal duplication."},
    {n:"05",t:"Autonomy",            d:"Members retain full authority over their business decisions without excessive club oversight."},
  ];
  return(
    <div>
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <CinematicBg variant="dark" height="100vh" style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
        {/* Parallax watermark */}
        <div style={{position:"absolute",right:"-5vw",top:"50%",transform:`translateY(calc(-50% + ${scrollY*.08}px))`,
          fontFamily:"'Playfair Display',serif",fontSize:"clamp(200px,28vw,420px)",fontWeight:700,
          color:"rgba(200,164,90,0.04)",lineHeight:1,userSelect:"none",pointerEvents:"none",letterSpacing:-20}}>
          PN
        </div>
        {/* Top & bottom thin rules */}
        <div style={{position:"absolute",top:"18%",left:0,right:0,height:1,background:`linear-gradient(90deg,transparent 5%,${T.line} 40%,${T.line} 60%,transparent 95%)`}}/>
        <div style={{position:"absolute",bottom:"18%",left:0,right:0,height:1,background:`linear-gradient(90deg,transparent 5%,${T.line} 40%,${T.line} 60%,transparent 95%)`}}/>

        <div style={{textAlign:"center",position:"relative",zIndex:2,padding:"0 24px",transform:`translateY(${scrollY*.06}px)`}}>
          <Label mb={24}>Nairobi, Kenya · Business Excellence</Label>

          {/* Logo ring */}
          <div style={{marginBottom:28,animation:"fadeDown .8s ease both"}}>
            <Logo size={54}/>
          </div>

          {/* Headline – Maybach-scale typography */}
          <div style={{animation:"fadeDown .9s .1s ease both"}}>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(58px,10vw,128px)",fontWeight:400,color:T.white,lineHeight:.88,letterSpacing:"-0.025em"}}>
              POUNDS
            </div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(58px,10vw,128px)",fontWeight:400,fontStyle:"italic",color:T.gold,lineHeight:.88,letterSpacing:"-0.025em",marginTop:4}}>
              NATION
            </div>
          </div>

          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(9px,1vw,11px)",letterSpacing:".6em",color:T.faint,marginTop:18,animation:"fadeDown .9s .2s ease both"}}>
            CLUB
          </div>

          {/* Tag lines */}
          <div style={{maxWidth:540,margin:"36px auto 0",animation:"fadeDown .9s .3s ease both"}}>
            <p style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(15px,1.8vw,20px)",fontStyle:"italic",color:T.dim,lineHeight:1.7,marginBottom:12}}>
              Many clubs exist for entertainment,<br/>but this club exists for <em style={{color:T.goldDim}}>opportunity.</em>
            </p>
            <p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:13,letterSpacing:".1em",color:"rgba(200,164,90,.45)"}}>
              "Fun clubs create memories, business clubs create opportunities."
            </p>
          </div>

          {/* CTAs */}
          <div style={{display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap",marginTop:44,animation:"fadeDown .9s .45s ease both"}}>
            <BtnGold onClick={()=>nav("apply")}>Apply for Membership <Ic d={P.arrowR} s={13} c={T.bg}/></BtnGold>
            <BtnGhost onClick={()=>nav("about")}>Discover More</BtnGhost>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{position:"absolute",bottom:32,left:"50%",transform:"translateX(-50%)",display:"flex",flexDirection:"column",alignItems:"center",gap:8,animation:"fadeDown 1.2s .7s ease both"}}>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:8,letterSpacing:".5em",color:T.faint}}>SCROLL</div>
          <div style={{width:1,height:44,background:`linear-gradient(${T.goldDim},transparent)`,animation:"scrollPulse 2s ease-in-out infinite"}}/>
        </div>
      </CinematicBg>

      {/* ── GOLDEN RULE ──────────────────────────────────────────────────── */}
      <CinematicBg variant="deep" height="auto" style={{padding:"110px 0"}}>
        <div style={{maxWidth:900,margin:"0 auto",padding:"0 48px",textAlign:"center"}}>
          <Label>The Golden Rule</Label>
          <div style={{width:1,height:52,background:`linear-gradient(${T.goldDim},transparent)`,margin:"0 auto 40px"}}/>
          <blockquote style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(17px,2.2vw,24px)",fontStyle:"italic",color:T.dim,lineHeight:1.85,margin:0,borderLeft:"none",padding:0}}>
            "Every member shall support the business of at least one fellow member within every forty-five (45) days through purchase, referral, promotion, or collaboration. Members providing long-term contractual services — such as banking, insurance, or advertising — may be exempt from this cycle where applicable."
          </blockquote>
        </div>
      </CinematicBg>

      {/* ── CORE PRINCIPLES ──────────────────────────────────────────────── */}
      <div style={{background:T.bg,padding:"120px 0"}}>
        <div style={{maxWidth:1120,margin:"0 auto",padding:"0 48px"}}>
          <div style={{textAlign:"center",marginBottom:72}}>
            <Label>The Foundation</Label>
            <H2>Core Principles</H2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:1,border:`1px solid ${T.line}`}}>
            {pillars.map((p,i)=>(
              <PrincipleCard key={i} n={p.n} t={p.t} d={p.d}/>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}

function PrincipleCard({n,t,d}){
  return(
    <div style={{padding:"52px 32px",borderRight:`1px solid ${T.line}`}}>
      <div style={{fontFamily:"'Playfair Display',serif",fontSize:28,color:"rgba(200,164,90,0.08)",fontWeight:700,marginBottom:20,lineHeight:1}}>{n}</div>
      <H3 style={{fontSize:16,marginBottom:12}}>{t}</H3>
      <Body style={{fontSize:13}}>{d}</Body>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ABOUT PAGE
═══════════════════════════════════════════════════════════════════════════ */
function AboutPage(){
  const[exp,se]=useState(false);
  const extra=[
    "The core philosophy of the club is that business growth is stronger within a trusted network. Members are encouraged to prioritise fellow members when seeking goods, services, partnerships, and referrals, ensuring that opportunities circulate within the community.",
    "The club provides a platform where businesses can expand their reach, build reliable partnerships, and strengthen their market presence through a culture of cooperation and shared success. Through regular interaction, referrals, and strategic collaboration, members contribute to a sustainable ecosystem where each member's success strengthens the entire network.",
    "Membership is reserved for committed businesses and professionals who value integrity, reciprocity, and long-term economic collaboration. By fostering a culture of trust and accountability, the club aims to build a powerful community where members do not compete within the network but instead create value for one another.",
    "At its core, Pounds Nation Club represents a circle of influence, opportunity, and prosperity — where every member contributes to and benefits from the collective strength of the network.",
  ];
  return(
    <div style={{paddingTop:72}}>
      <PageBanner eyebrow="The Club" title="About Pounds Nation"/>
      <div style={{background:T.bg,padding:"100px 0"}}>
        <div style={{maxWidth:860,margin:"0 auto",padding:"0 48px"}}>
          <p style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(17px,2.2vw,22px)",fontStyle:"italic",color:T.dim,lineHeight:1.85,borderLeft:`2px solid ${T.gold}`,paddingLeft:32,marginBottom:36}}>
            Pounds Nation Club is an exclusive business network that brings together entrepreneurs, companies, and professionals committed to mutual growth through structured collaboration and economic support. The club operates on a closed-chain principle, where members actively promote, support, and create opportunities for one another.
          </p>
          {!exp&&<BtnText onClick={()=>se(true)}>Read More <Ic d={P.chevD} s={13} c={T.goldDim}/></BtnText>}
          {exp&&(
            <>
              {extra.map((t,i)=><Body key={i} style={{marginBottom:24}}>{t}</Body>)}
              <BtnText onClick={()=>se(false)}>Show Less <Ic d={P.chevU} s={13} c={T.goldDim}/></BtnText>
            </>
          )}
          <Rule/>
          {/* Vision & Mission */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:1,border:`1px solid ${T.line}`,marginBottom:80}}>
            {[
              {l:"Club Vision",t:"To build one of the most powerful and trusted business networks, where entrepreneurs and companies grow through cooperation, shared opportunities, and mutual support."},
              {l:"Club Mission",t:"To create a structured community where members promote, support, and collaborate with each other, ensuring continuous growth and long-term success for every member."},
            ].map((v,i)=>(
              <div key={i} style={{padding:"52px 40px",borderRight:`1px solid ${T.line}`}}>
                <Label mb={16}>{v.l}</Label>
                <p style={{fontFamily:"'Playfair Display',serif",fontStyle:"italic",fontSize:"clamp(15px,1.8vw,19px)",color:T.dim,lineHeight:1.8,margin:0}}>{v.t}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   CATEGORIES PAGE
═══════════════════════════════════════════════════════════════════════════ */
function CategoriesPage({members}){
  const[openFees,sof]=useState(null);
  const memOf=id=>members.filter(m=>m.category===id);

  return(
    <div style={{paddingTop:72}}>
      <PageBanner eyebrow="Exclusive Sectors" title="Membership Categories" variant="midtone"/>
      <div style={{background:T.bg,padding:"100px 0"}}>
        <div style={{maxWidth:1120,margin:"0 auto",padding:"0 48px"}}>

          {/* Membership types */}
          <div style={{textAlign:"center",marginBottom:56}}>
            <Label>Choose Your Standing</Label>
            <H2>Membership Types</H2>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:1,border:`1px solid ${T.line}`,marginBottom:100}}>
            {[
              {n:"Ordinary",   d:"For individual sole proprietors and small business owners seeking growth through the network."},
              {n:"Corporate",  d:"For registered companies and firms leveraging the full power of the club's collective reach."},
              {n:"Associate",  d:"For professionals and organisations with an affiliate interest in the club's activities."},
            ].map((m,i)=>(
              <MemberTypeCard key={i} n={`0${i+1}`} title={m.n} desc={m.d}/>
            ))}
          </div>

          <Rule my={0}/>
          <div style={{height:80}}/>

          {/* Sectors */}
          <div style={{textAlign:"center",marginBottom:56}}>
            <Label>Controlled Slots</Label>
            <H2>Business Sectors</H2>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:1}}>
            {CATS.map((cat,i)=>{
              const ms=memOf(cat.id);
              const avail=cat.slots-ms.length;
              return(
                <SectorRow key={i} cat={cat} ms={ms} avail={avail} open={openFees===i} toggle={()=>sof(openFees===i?null:i)} idx={i}/>
              );
            })}
          </div>

          <Rule my={80}/>

          {/* Eligibility + Revocation */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:80,flexWrap:"wrap"}}>
            {/* Eligibility */}
            <div>
              <Label mb={16}>Who May Apply</Label>
              <H2 style={{fontSize:"clamp(22px,3vw,36px)",marginBottom:36}}>Eligibility &<br/>Requirements</H2>
              {[
                "Registered sole proprietors, firms and companies.",
                "Professionals in businesses offering services and products.",
                "A written application with the name of the business.",
                "Certificate of registration and location/address.",
                "Executive approval and payment of membership fees.",
              ].map((e,i)=>(
                <div key={i} style={{display:"flex",gap:16,alignItems:"flex-start",marginBottom:20}}>
                  <div style={{width:1,height:40,background:`linear-gradient(${T.goldDim},transparent)`,flexShrink:0,marginTop:4}}/>
                  <Body style={{fontSize:13}}>{e}</Body>
                </div>
              ))}
            </div>
            {/* Revocation */}
            <div>
              <Label mb={16}>Grounds for Removal</Label>
              <H2 style={{fontSize:"clamp(22px,3vw,36px)",marginBottom:36}}>Revocation &<br/>Process</H2>
              {[
                "Membership obtained through fraud or false representation.",
                "Conviction for any business fraud-related offence.",
                "Declaration of bankruptcy or incompetence.",
                "3+ months of unpaid subscriptions without written notice.",
                "Failure to renew an expired membership.",
              ].map((r,i)=>(
                <div key={i} style={{display:"flex",gap:14,alignItems:"flex-start",marginBottom:16}}>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:11,color:T.goldDim,minWidth:20,marginTop:2}}>0{i+1}</div>
                  <Body style={{fontSize:13}}>{r}</Body>
                </div>
              ))}
              <div style={{borderTop:`1px solid ${T.line}`,paddingTop:24,marginTop:24}}>
                <Label mb={12}>The Process</Label>
                {["Secretary General issues a formal written notice with stated reasons.","Member has 21 days to present their written defence.","Executive committee convenes to deliver a final verdict."].map((s,i)=>(
                  <div key={i} style={{display:"flex",gap:14,alignItems:"flex-start",marginBottom:14}}>
                    <div style={{fontFamily:"'Playfair Display',serif",fontSize:11,color:T.goldDim,minWidth:20}}>{i+1}.</div>
                    <Body style={{fontSize:13}}>{s}</Body>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MemberTypeCard({n,title,desc}){
  const[h,sh]=useState(false);
  return(
    <div onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{padding:"56px 36px",borderRight:`1px solid ${T.line}`,background:h?T.bgPanel:"transparent",transition:"background .3s",textAlign:"center"}}>
      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".5em",color:T.goldDim,marginBottom:20}}>{n}</div>
      <H3 style={{marginBottom:16}}>{title} Membership</H3>
      <Body style={{fontSize:13}}>{desc}</Body>
    </div>
  );
}

function SectorRow({cat,ms,avail,open,toggle,idx}){
  const[h,sh]=useState(false);
  return(
    <div style={{border:`1px solid ${T.line}`,background:h?T.bgPanel:T.bg,transition:"background .25s"}}
      onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"28px 36px",flexWrap:"wrap",gap:16}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:28}}>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".5em",color:T.goldDim,paddingTop:4}}>0{idx+1}</div>
          <div>
            <H3 style={{fontSize:17,marginBottom:6}}>{cat.name}</H3>
            {cat.sub&&<Body style={{fontSize:12,fontStyle:"italic",marginBottom:8}}>{cat.sub}</Body>}
            <div style={{display:"flex",gap:24,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:12,color:T.faint,fontFamily:"'Cormorant Garamond',serif"}}>Monthly: <span style={{color:T.goldDim}}>{fmt(cat.monthly)}</span></span>
              <span style={{fontSize:12,color:T.faint,fontFamily:"'Cormorant Garamond',serif"}}>
                <span style={{color:avail>0?"rgba(120,190,120,.8)":"rgba(190,80,80,.7)"}}>{ms.length}/{cat.slots}</span> filled
              </span>
              <SlotBadge avail={avail}/>
            </div>
          </div>
        </div>
        <BtnGhost sm onClick={toggle}>{open?"Hide Fees":"View Fees"}</BtnGhost>
      </div>

      {open&&(
        <div style={{borderTop:`1px solid ${T.line}`,padding:"24px 36px 28px",background:"rgba(0,0,0,.25)",display:"flex",gap:16,flexWrap:"wrap"}}>
          {cat.fees.map((f,j)=>(
            <div key={j} style={{border:`1px solid ${T.line}`,padding:"20px 28px",minWidth:180}}>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".45em",color:T.goldDim,marginBottom:8}}>{f.l.toUpperCase()} CONTRACT</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,color:T.gold}}>{fmt(f.a)}</div>
            </div>
          ))}
        </div>
      )}

      {ms.length>0&&(
        <div style={{borderTop:`1px solid ${T.line}`,padding:"16px 36px 20px",background:"rgba(0,0,0,.2)"}}>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".5em",color:T.goldDim,marginBottom:12}}>CURRENT MEMBERS</div>
          <div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
            {ms.map(m=>(
              <div key={m.id} style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:32,height:32,borderRadius:"50%",border:`1px solid ${T.line}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:13,color:T.goldDim}}>{m.name[0]}</div>
                <div>
                  <div style={{fontSize:13,color:T.white,fontFamily:"'Playfair Display',serif"}}>{m.name}</div>
                  <div style={{fontSize:10,color:T.faint,fontFamily:"'Cormorant Garamond',serif"}}>{m.memberType} · {m.classType}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const SlotBadge=({avail})=>(
  <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".4em",
    padding:"3px 12px",
    border:`1px solid ${avail>0?"rgba(120,190,120,.25)":"rgba(190,80,80,.25)"}`,
    color:avail>0?"rgba(120,190,120,.75)":"rgba(190,80,80,.65)"}}>
    {avail>0?`${avail} OPEN`:"FULL"}
  </span>
);

/* ═══════════════════════════════════════════════════════════════════════════
   LEADERSHIP PAGE
═══════════════════════════════════════════════════════════════════════════ */
function LeadershipPage({members}){
  const roles=[
    {t:"Patron",           d:"Appointed by members. Must hold membership for over 5 years. Has no voting rights."},
    {t:"President & Founder",d:"Responsible for the overall direction and administration of the club."},
    {t:"Chairperson",      d:"Elected. Has voting rights. Membership of more than 5 years. Chairs all meetings."},
    {t:"Director — Small Scale",d:"Voted. Membership 2+ years. Businesses within the last decade with fewer than 50 employees."},
    {t:"Director — Large Scale",d:"Voted. Membership 5+ years. Businesses operating 10+ years with 50+ employees."},
    {t:"Secretary General",d:"Appointed by the President. Reviews rules, manages all documents, writes minutes and agendas. 5+ years membership."},
    {t:"Members",          d:"Registered sole proprietors, firms and companies approved by the executive board."},
  ];
  const exec=members.filter(m=>["President","Chairperson","Director"].some(r=>m.role.includes(r.split(" ")[0])));

  return(
    <div style={{paddingTop:72}}>
      <PageBanner eyebrow="Organisational Structure" title="Leadership" variant="deep"/>
      <div style={{background:T.bg,padding:"100px 0"}}>
        <div style={{maxWidth:900,margin:"0 auto",padding:"0 48px"}}>
          <div style={{display:"flex",flexDirection:"column",gap:1}}>
            {roles.map((r,i)=>(
              <RoleRow key={i} idx={i} t={r.t} d={r.d}/>
            ))}
          </div>
          {exec.length>0&&(
            <>
              <Rule my={72}/>
              <div style={{textAlign:"center",marginBottom:52}}>
                <Label>The Executive</Label>
                <H2>Club Officers</H2>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:1,border:`1px solid ${T.line}`}}>
                {exec.map(m=>{
                  const cat=CATS.find(c=>c.id===m.category);
                  return(
                    <div key={m.id} style={{padding:"44px 32px",borderRight:`1px solid ${T.line}`}}>
                      <div style={{width:56,height:56,borderRadius:"50%",border:`1px solid ${T.line}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:22,color:T.goldDim,marginBottom:22}}>{m.name[0]}</div>
                      <H3 style={{fontSize:16,marginBottom:6}}>{m.name}</H3>
                      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".2em",color:T.goldDim,marginBottom:4}}>{m.role}</div>
                      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:11,color:T.faint}}>{cat?.name}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
function RoleRow({idx,t,d}){
  const[h,sh]=useState(false);
  return(
    <div onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{border:`1px solid ${T.line}`,padding:"28px 36px",display:"flex",gap:28,background:h?T.bgPanel:"transparent",transition:"background .25s"}}>
      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".5em",color:T.goldDim,paddingTop:3,minWidth:24}}>0{idx+1}</div>
      <div>
        <H3 style={{fontSize:16,marginBottom:8}}>{t}</H3>
        <Body style={{fontSize:13}}>{d}</Body>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   APPLY PAGE
═══════════════════════════════════════════════════════════════════════════ */
function ApplyPage({apps,setApps,showToast}){
  const init={name:"",businessName:"",email:"",phone:"",location:"",category:"",memberType:"Ordinary",classType:"Full Member",regNumber:""};
  const[f,sf]=useState(init);
  const[done,sd]=useState(false);
  const ch=e=>sf({...f,[e.target.name]:e.target.value});

  const submit=()=>{
    if(["name","businessName","email","phone","location","category","regNumber"].some(k=>!f[k])){ showToast("All fields are required.","err"); return; }
    setApps([...apps,{...f,id:Date.now(),status:"Pending",date:new Date().toISOString().split("T")[0]}]);
    sd(true); showToast("Application submitted successfully.");
  };

  if(done) return(
    <div style={{paddingTop:72,minHeight:"80vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:24,textAlign:"center",padding:"120px 24px",background:T.bg}}>
      <Ic d={P.check} s={44} c={T.goldDim}/>
      <H2>Application Received</H2>
      <Body style={{maxWidth:480}}>The executive board will review your application and contact you at <em style={{color:T.goldDim}}>{f.email}</em> within 5–7 business days.</Body>
    </div>
  );

  return(
    <div style={{paddingTop:72}}>
      <PageBanner eyebrow="Join the Circle" title="Apply for Membership" variant="dark"/>
      <div style={{background:T.bg,padding:"100px 0"}}>
        <div style={{maxWidth:700,margin:"0 auto",padding:"0 48px"}}>
          <div style={{border:`1px solid ${T.line}`,padding:"64px 52px"}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"36px 48px",marginBottom:36}}>
              <LineInput label="Full Name"                  name="name"         value={f.name}         onChange={ch}/>
              <LineInput label="Business Name"             name="businessName" value={f.businessName} onChange={ch}/>
              <LineInput label="Email Address" type="email" name="email"        value={f.email}        onChange={ch}/>
              <LineInput label="Phone Number"  type="tel"   name="phone"        value={f.phone}        onChange={ch}/>
              <LineInput label="Business Location"         name="location"     value={f.location}     onChange={ch}/>
              <LineInput label="Registration Number"       name="regNumber"    value={f.regNumber}    onChange={ch}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"36px 48px",marginBottom:52}}>
              <LineInput label="Business Category" name="category" as="select" value={f.category} onChange={ch}
                options={[{v:"",l:"Select category…"},...CATS.map(c=>({v:c.id,l:c.name}))]}/>
              <LineInput label="Membership Type" name="memberType" as="select" value={f.memberType} onChange={ch}
                options={["Ordinary","Corporate","Associate"]}/>
              <LineInput label="Member Class" name="classType" as="select" value={f.classType} onChange={ch}
                options={["Full Member","Associate Member"]}/>
            </div>
            <BtnGold onClick={submit} full>Submit Application <Ic d={P.arrowR} s={13} c={T.bg}/></BtnGold>
            <p style={{textAlign:"center",fontFamily:"'Cormorant Garamond',serif",fontSize:11,letterSpacing:".15em",color:T.faint,marginTop:20}}>Applications reviewed by the executive board</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   CONTACT PAGE
═══════════════════════════════════════════════════════════════════════════ */
function ContactPage(){
  const socials=[
    {n:"Facebook", i:"fb", h:"https://facebook.com/poundnationclub"},
    {n:"Twitter",  i:"tw", h:"https://twitter.com/poundnationclub"},
    {n:"Instagram",i:"ig", h:"https://instagram.com/poundnationclub"},
    {n:"LinkedIn", i:"li", h:"https://linkedin.com/company/poundnationclub"},
  ];
  return(
    <div style={{paddingTop:72}}>
      <PageBanner eyebrow="Reach Us" title="Contact" variant="midtone"/>
      <div style={{background:T.bg,padding:"100px 0"}}>
        <div style={{maxWidth:700,margin:"0 auto",padding:"0 48px",textAlign:"center"}}>
          <Label mb={16}>Write to Us</Label>
          <a href="mailto:poundsnationclub@gmail.com" style={{fontFamily:"'Playfair Display',serif",fontStyle:"italic",fontSize:"clamp(18px,2.5vw,28px)",color:T.goldDim,textDecoration:"none",display:"block",marginBottom:12}}>
            poundsnationclub@gmail.com
          </a>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:11,letterSpacing:".35em",color:T.faint,marginBottom:72}}>@poundnationclub</div>
          <Rule/>
          <Label mb={24}>Follow Us</Label>
          <div style={{display:"flex",justifyContent:"center",gap:36,flexWrap:"wrap"}}>
            {socials.map(s=><SocialBtn key={s.n} {...s}/>)}
          </div>
        </div>
      </div>
    </div>
  );
}
function SocialBtn({n,i,h}){
  const[hv,sh]=useState(false);
  return(
    <a href={h} target="_blank" rel="noreferrer"
      onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,color:hv?T.gold:T.faint,textDecoration:"none",transition:"color .2s"}}>
      <Ic d={P[i]} s={20} c="currentColor"/>
      <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".45em"}}>{n.toUpperCase()}</span>
    </a>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   LOGIN PAGE
═══════════════════════════════════════════════════════════════════════════ */
function LoginPage({members,adminCreds,setUser,nav,showToast,adminDone}){
  const[tab,st]=useState("member");
  const[email,se]=useState("");
  const[pw,sp]=useState("");
  const[vis,sv]=useState(false);
  const[loading,sl]=useState(false);

  const login=()=>{
    sl(true);
    setTimeout(()=>{
      sl(false);
      if(tab==="admin"){
        if(email===adminCreds.email&&pw===adminCreds.password){ setUser({...adminCreds,isAdmin:true}); nav("admin"); showToast("Welcome, Admin."); }
        else showToast("Invalid admin credentials.","err");
      } else {
        const m=members.find(x=>x.email.toLowerCase()===email.toLowerCase());
        if(m&&pw===(m.password||"Member@2024!")){ setUser(m); nav("portal"); showToast(`Welcome, ${m.name.split(" ")[0]}.`); }
        else showToast("Invalid credentials. Contact administration.","err");
      }
    },500);
  };

  return(
    <div style={{minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:"100px 24px",position:"relative",overflow:"hidden"}}>
      <CinematicBg variant="dark" height="100%" style={{position:"absolute",inset:0}}><div/></CinematicBg>
      <div style={{width:"100%",maxWidth:420,position:"relative",zIndex:2}}>
        <div style={{textAlign:"center",marginBottom:52}}>
          <Logo size={50}/>
          <div style={{marginTop:20}}><Label>Member Access</Label></div>
          <H2 style={{fontSize:36}}>Sign In</H2>
        </div>
        {/* Tabs */}
        <div style={{display:"flex",borderBottom:`1px solid ${T.line}`,marginBottom:44}}>
          {["member","admin"].map(t=>(
            <TabBtn key={t} active={tab===t} onClick={()=>st(t)}>{t==="member"?"Member":"Admin"}</TabBtn>
          ))}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:32,marginBottom:40}}>
          <LineInput label="Email Address" name="email" type="email" value={email} onChange={e=>se(e.target.value)}/>
          <div style={{position:"relative"}}>
            <LineInput label="Password" name="pw" type={vis?"text":"password"} value={pw} onChange={e=>sp(e.target.value)}/>
            <button onClick={()=>sv(!vis)} style={{position:"absolute",right:0,bottom:10,background:"none",border:"none",cursor:"pointer",color:T.goldDim}}><Ic d={vis?P.eyeOff:P.eye} s={15} c={T.goldDim}/></button>
          </div>
        </div>
        <BtnGold onClick={login} full>{loading?"Authenticating…":"Sign In"} {!loading&&<Ic d={P.arrowR} s={13} c={T.bg}/>}</BtnGold>
        <div style={{display:"flex",alignItems:"center",gap:12,margin:"28px 0"}}>
          <div style={{flex:1,height:1,background:T.line}}/>
          <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".5em",color:T.faint}}>OR</span>
          <div style={{flex:1,height:1,background:T.line}}/>
        </div>
        <BtnGhost onClick={()=>showToast("Configure your Google Client ID to enable Google Sign-In.","err")} full>
          <svg width="16" height="16" viewBox="0 0 24 24" style={{flexShrink:0}}>
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </BtnGhost>
        {!adminDone&&(
          <div style={{textAlign:"center",marginTop:32}}>
            <BtnText onClick={()=>nav("admin-setup")}>First-time Admin Setup <Ic d={P.arrowR} s={12} c={T.goldDim}/></BtnText>
          </div>
        )}
      </div>
    </div>
  );
}
function TabBtn({children,active,onClick}){
  return(
    <button onClick={onClick} style={{flex:1,background:"none",border:"none",cursor:"pointer",
      fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".4em",textTransform:"uppercase",
      padding:"10px 0",color:active?T.gold:T.faint,
      borderBottom:active?`1px solid ${T.gold}`:"1px solid transparent",marginBottom:-1,transition:"all .2s"}}>
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ADMIN SETUP
═══════════════════════════════════════════════════════════════════════════ */
function AdminSetup({adminCreds,setAdminCreds,setAdminDone,nav,showToast,adminDone}){
  const[f,sf]=useState({name:adminCreds.name,email:adminCreds.email,pw:"",confirm:""});
  const[done,sd]=useState(false);
  const ch=e=>sf({...f,[e.target.name]:e.target.value});

  if(adminDone&&!done) return(
    <div style={{minHeight:"80vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:24,textAlign:"center",padding:"100px 24px",background:T.bg}}>
      <Ic d={P.lock} s={40} c={T.goldDim}/>
      <H2>Admin Already Configured</H2>
      <Body style={{maxWidth:380}}>Your admin account is set up. Please proceed to login.</Body>
      <BtnGold onClick={()=>nav("login")}>Go to Login</BtnGold>
    </div>
  );

  const save=()=>{
    if(!f.name||!f.email||!f.pw){ showToast("All fields required.","err"); return; }
    if(f.pw!==f.confirm){ showToast("Passwords do not match.","err"); return; }
    if(f.pw.length<8){ showToast("Minimum 8 characters required.","err"); return; }
    setAdminCreds({email:f.email,password:f.pw,name:f.name,isAdmin:true});
    setAdminDone(true); sd(true); showToast("Admin account created.");
  };

  if(done) return(
    <div style={{minHeight:"80vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:24,textAlign:"center",padding:"100px 24px",background:T.bg}}>
      <Ic d={P.check} s={40} c={T.goldDim}/>
      <H2>Account Created</H2>
      <Body>Sign in with <em style={{color:T.goldDim}}>{f.email}</em></Body>
      <BtnGold onClick={()=>nav("login")}>Proceed to Login</BtnGold>
    </div>
  );

  return(
    <div style={{minHeight:"100vh",background:T.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:"100px 24px"}}>
      <div style={{width:"100%",maxWidth:480}}>
        <div style={{textAlign:"center",marginBottom:52}}>
          <Ic d={P.shield} s={40} c={T.goldDim}/>
          <div style={{marginTop:20}}><Label>Initial Configuration</Label></div>
          <H2 style={{fontSize:36}}>Admin Setup</H2>
        </div>
        <div style={{border:`1px solid ${T.line}`,padding:"52px 48px",display:"flex",flexDirection:"column",gap:32}}>
          {[{l:"Admin Name",n:"name",t:"text"},{l:"Admin Email",n:"email",t:"email"},{l:"Password",n:"pw",t:"password"},{l:"Confirm Password",n:"confirm",t:"password"}].map(x=>(
            <LineInput key={x.n} label={x.l} name={x.n} type={x.t} value={f[x.n]} onChange={ch}/>
          ))}
          <BtnGold onClick={save} full>Create Admin Account</BtnGold>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MEMBER PORTAL
═══════════════════════════════════════════════════════════════════════════ */
function MemberPortal({user}){
  const[tab,st]=useState("profile");
  const cat=CATS.find(c=>c.id===user.category);
  const sops=[
    {t:"Acquiring a Service or Product",d:"Write a letter or email of inquiry detailing the product/service, price, and terms & conditions to poundsnationclub@gmail.com. The club forwards the inquiry to relevant category members, who submit pro-forma invoices with price, terms, and validity. The member with the most favourable terms proceeds."},
    {t:"Offering a Service or Product",d:"Write an email to poundsnationclub@gmail.com specifying the service or product you are offering. The inquiry is circulated to all club members. The member with the most favourable terms and conditions is selected for the business opportunity."},
  ];

  return(
    <div style={{paddingTop:72,minHeight:"100vh",background:T.bg,padding:"100px 48px 80px",maxWidth:860,margin:"0 auto"}}>
      <Label mb={8}>Member Area</Label>
      <H2 style={{marginBottom:36}}>Welcome, <em>{user.name.split(" ")[0]}</em></H2>
      <div style={{display:"flex",gap:0,borderBottom:`1px solid ${T.line}`,marginBottom:52}}>
        {["profile","sops","messages"].map(t=>(
          <TabBtn key={t} active={tab===t} onClick={()=>st(t)}>{t==="sops"?"SOPs":t.charAt(0).toUpperCase()+t.slice(1)}</TabBtn>
        ))}
      </div>

      {tab==="profile"&&(
        <div>
          <div style={{display:"flex",alignItems:"center",gap:24,marginBottom:52}}>
            <div style={{width:72,height:72,borderRadius:"50%",border:`1px solid ${T.line}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:28,color:T.goldDim}}>{user.name[0]}</div>
            <div>
              <H3 style={{marginBottom:4}}>{user.name}</H3>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".2em",color:T.goldDim}}>{user.role}</div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:1,border:`1px solid ${T.line}`}}>
            {[{l:"Email",v:user.email},{l:"Category",v:cat?.name},{l:"Membership Type",v:user.memberType},{l:"Member Class",v:user.classType},{l:"Member Since",v:user.joined}].map((fi,i)=>(
              <div key={i} style={{padding:"24px 28px",borderRight:`1px solid ${T.line}`}}>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".45em",color:T.goldDim,marginBottom:8}}>{fi.l.toUpperCase()}</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:14,color:T.white}}>{fi.v||"—"}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab==="sops"&&(
        <div>
          <div style={{border:`1px solid rgba(120,190,120,.15)`,background:"rgba(120,190,120,.03)",padding:"14px 24px",marginBottom:36,display:"flex",gap:12,alignItems:"center"}}>
            <Ic d={P.lock} s={14} c="rgba(120,190,120,.6)"/>
            <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:12,letterSpacing:".15em",color:"rgba(120,190,120,.7)"}}>Exclusive to club members</span>
          </div>
          {sops.map((s,i)=>(
            <div key={i} style={{border:`1px solid ${T.line}`,padding:"36px",marginBottom:2}}>
              <H3 style={{fontSize:16,marginBottom:16}}>{s.t}</H3>
              <Body style={{fontSize:13}}>{s.d}</Body>
              <div style={{marginTop:20,fontFamily:"'Cormorant Garamond',serif",fontSize:12,fontStyle:"italic",color:T.goldDim}}>poundsnationclub@gmail.com</div>
            </div>
          ))}
        </div>
      )}

      {tab==="messages"&&(
        <div style={{border:`1px solid ${T.line}`,padding:"72px 36px",textAlign:"center"}}>
          <Ic d={P.mail} s={36} c={T.goldDim}/>
          <Body style={{marginTop:20,marginBottom:28}}>No messages from club management yet. Communications will appear here.</Body>
          <BtnGhost onClick={()=>window.open("mailto:poundsnationclub@gmail.com")}>Contact Management</BtnGhost>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
═══════════════════════════════════════════════════════════════════════════ */
function AdminDash({members,setMembers,apps,setApps,showToast}){
  const[tab,st]=useState("overview");
  const init={name:"",email:"",role:"",category:"",memberType:"Corporate",classType:"Full Member",bio:"",joined:new Date().toISOString().split("T")[0],password:"Member@2024!"};
  const[f,sf]=useState(init);
  const ch=e=>sf({...f,[e.target.name]:e.target.value});

  const addMember=()=>{
    if(!f.name||!f.email||!f.category){ showToast("Name, email and category are required.","err"); return; }
    setMembers([...members,{...f,id:Date.now()}]);
    sf(init); showToast("Member added."); st("members");
  };
  const del=id=>{ if(window.confirm("Remove this member?")){ setMembers(members.filter(m=>m.id!==id)); showToast("Member removed."); } };
  const approve=app=>{
    setMembers([...members,{id:Date.now(),name:app.name,email:app.email,role:"Member",category:app.category,memberType:app.memberType,classType:app.classType,bio:"",joined:new Date().toISOString().split("T")[0],password:"Member@2024!"}]);
    setApps(apps.map(a=>a.id===app.id?{...a,status:"Approved"}:a));
    showToast(`${app.name} approved.`);
  };
  const reject=id=>{ setApps(apps.map(a=>a.id===id?{...a,status:"Rejected"}:a)); showToast("Application rejected."); };
  const pending=apps.filter(a=>a.status==="Pending");

  return(
    <div style={{paddingTop:72,minHeight:"100vh",background:T.bg,padding:"100px 48px 80px",maxWidth:1120,margin:"0 auto"}}>
      <Label mb={8}>Administration</Label>
      <H2 style={{marginBottom:40}}>Club Dashboard</H2>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:1,border:`1px solid ${T.line}`,marginBottom:52}}>
        {[{l:"Total Members",v:members.length},{l:"Applications",v:apps.length},{l:"Pending Review",v:pending.length},{l:"Business Sectors",v:CATS.length}].map((s,i)=>(
          <div key={i} style={{padding:"32px 28px",borderRight:`1px solid ${T.line}`}}>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:40,color:T.goldDim,fontWeight:400,lineHeight:1}}>{s.v}</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".45em",color:T.faint,marginTop:10}}>{s.l.toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{display:"flex",borderBottom:`1px solid ${T.line}`,marginBottom:44}}>
        {[["overview","Overview"],["members","Members"],["add","Add Member"],["apps",`Applications${pending.length>0?` (${pending.length})`:""}`]].map(([id,l])=>(
          <TabBtn key={id} active={tab===id} onClick={()=>st(id)}>{l}</TabBtn>
        ))}
      </div>

      {tab==="overview"&&(
        <div style={{display:"flex",flexDirection:"column",gap:1}}>
          {CATS.map((cat,i)=>{
            const ms=members.filter(m=>m.category===cat.id);
            return(
              <div key={i} style={{border:`1px solid ${T.line}`,padding:"24px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:16}}>
                <div>
                  <H3 style={{fontSize:15,marginBottom:4}}>{cat.name}</H3>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".2em",color:T.goldDim}}>{ms.length}/{cat.slots} filled</div>
                </div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {ms.map(m=><span key={m.id} style={{fontFamily:"'Cormorant Garamond',serif",fontSize:11,border:"1px solid rgba(120,190,120,.2)",color:"rgba(120,190,120,.7)",padding:"3px 14px",letterSpacing:".1em"}}>{m.name}</span>)}
                  {ms.length<cat.slots&&<span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:11,border:`1px solid ${T.line}`,color:T.faint,padding:"3px 14px"}}>{cat.slots-ms.length} open</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab==="members"&&(
        <div style={{display:"flex",flexDirection:"column",gap:1}}>
          {members.map(m=>{
            const cat=CATS.find(c=>c.id===m.category);
            return(
              <div key={m.id} style={{border:`1px solid ${T.line}`,padding:"22px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
                <div style={{display:"flex",alignItems:"center",gap:20}}>
                  <div style={{width:40,height:40,borderRadius:"50%",border:`1px solid ${T.line}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Playfair Display',serif",fontSize:16,color:T.goldDim}}>{m.name[0]}</div>
                  <div>
                    <H3 style={{fontSize:15,marginBottom:2}}>{m.name}</H3>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:11,color:T.faint}}>{m.email} · {cat?.name}</div>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,color:T.goldDim,letterSpacing:".1em",marginTop:2}}>{m.memberType} · {m.classType}</div>
                  </div>
                </div>
                <button onClick={()=>del(m.id)} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(190,80,80,.5)",padding:8}}><Ic d={P.trash} s={15} c="rgba(190,80,80,.5)"/></button>
              </div>
            );
          })}
        </div>
      )}

      {tab==="add"&&(
        <div style={{maxWidth:640,border:`1px solid ${T.line}`,padding:"52px 48px"}}>
          <Label mb={8}>New Member</Label>
          <H3 style={{marginBottom:40}}>Add to Network</H3>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"36px 48px",marginBottom:32}}>
            {[{l:"Full Name",n:"name",t:"text"},{l:"Email",n:"email",t:"email"},{l:"Role / Title",n:"role",t:"text"},{l:"Join Date",n:"joined",t:"date"},{l:"Temp Password",n:"password",t:"text"}].map(x=>(
              <LineInput key={x.n} label={x.l} name={x.n} type={x.t} value={f[x.n]} onChange={ch}/>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"36px 48px",marginBottom:36}}>
            <LineInput label="Category" name="category" as="select" value={f.category} onChange={ch}
              options={[{v:"",l:"Select…"},...CATS.map(c=>({v:c.id,l:c.name}))]}/>
            <LineInput label="Type" name="memberType" as="select" value={f.memberType} onChange={ch}
              options={["Ordinary","Corporate","Associate"]}/>
            <LineInput label="Class" name="classType" as="select" value={f.classType} onChange={ch}
              options={["Full Member","Associate Member"]}/>
          </div>
          <LineInput label="Bio / Notes" name="bio" as="textarea" value={f.bio} onChange={ch}/>
          <div style={{marginTop:36}}><BtnGold onClick={addMember} full>Add Member <Ic d={P.arrowR} s={13} c={T.bg}/></BtnGold></div>
        </div>
      )}

      {tab==="apps"&&(
        <div style={{display:"flex",flexDirection:"column",gap:1}}>
          {apps.length===0&&<p style={{fontFamily:"'Cormorant Garamond',serif",color:T.faint,textAlign:"center",padding:60,fontSize:15}}>No applications received yet.</p>}
          {apps.map(app=>{
            const cat=CATS.find(c=>c.id===app.category);
            return(
              <div key={app.id} style={{border:`1px solid ${T.line}`,padding:"28px 32px`"}}>
                <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:16}}>
                  <div>
                    <H3 style={{fontSize:16,marginBottom:6}}>{app.name}</H3>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:12,color:T.faint,marginBottom:4}}>{app.businessName} · {app.email} · {app.phone}</div>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:11,color:T.faint,marginBottom:4}}>{cat?.name} · {app.memberType} · {app.classType}</div>
                    <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:11,color:T.faint}}>{app.location} · Reg: {app.regNumber} · {app.date}</div>
                    <div style={{display:"inline-block",marginTop:10,fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".4em",padding:"3px 14px",
                      border:`1px solid ${app.status==="Pending"?T.line:app.status==="Approved"?"rgba(120,190,120,.3)":"rgba(190,80,80,.3)"}`,
                      color:app.status==="Pending"?T.goldDim:app.status==="Approved"?"rgba(120,190,120,.7)":"rgba(190,80,80,.65)"}}>
                      {app.status.toUpperCase()}
                    </div>
                  </div>
                  {app.status==="Pending"&&(
                    <div style={{display:"flex",gap:12,flexShrink:0}}>
                      <BtnGold sm onClick={()=>approve(app)}><Ic d={P.check} s={12} c={T.bg}/> Approve</BtnGold>
                      <BtnGhost sm onClick={()=>reject(app.id)}>Reject</BtnGhost>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   FOOTER  (Maybach-style: sparse, wide margins, small caps)
═══════════════════════════════════════════════════════════════════════════ */
function SiteFooter({nav}){
  return(
    <footer style={{background:T.bgPanel,borderTop:`1px solid ${T.line}`,padding:"80px 0 36px"}}>
      <div style={{maxWidth:1120,margin:"0 auto",padding:"0 48px"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr",gap:64,marginBottom:64,flexWrap:"wrap"}}>
          <div>
            <Logo size={40}/>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,letterSpacing:".2em",color:T.white,marginTop:14,lineHeight:1}}>POUNDS NATION</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:8,letterSpacing:".55em",color:T.goldDim,marginTop:4,marginBottom:24}}>CLUB</div>
            <Body style={{fontSize:12,maxWidth:280}}>Kenya's premier closed-chain business network — where opportunity meets community and every member contributes to collective prosperity.</Body>
          </div>
          <div>
            <Label mb={20}>Navigation</Label>
            {["home","about","categories","leadership","apply","contact"].map(p=>(
              <FootLink key={p} onClick={()=>nav(p)}>{p.charAt(0).toUpperCase()+p.slice(1)}</FootLink>
            ))}
          </div>
          <div>
            <Label mb={20}>Contact</Label>
            <a href="mailto:poundsnationclub@gmail.com" style={{fontFamily:"'Cormorant Garamond',serif",color:T.faint,fontSize:12,textDecoration:"none",display:"block",marginBottom:20,lineHeight:1.7}}>poundsnationclub@gmail.com</a>
            <Label mb={16}>Social</Label>
            <div style={{display:"flex",gap:16}}>
              {[{i:"fb",h:"https://facebook.com/poundnationclub"},{i:"tw",h:"https://twitter.com/poundnationclub"},{i:"ig",h:"https://instagram.com/poundnationclub"},{i:"li",h:"https://linkedin.com/company/poundnationclub"}].map(s=>(
                <a key={s.i} href={s.h} target="_blank" rel="noreferrer" style={{color:T.faint,transition:"color .2s"}}
                  onMouseEnter={e=>e.currentTarget.style.color=T.goldDim}
                  onMouseLeave={e=>e.currentTarget.style.color=T.faint}>
                  <Ic d={P[s.i]} s={16} c="currentColor"/>
                </a>
              ))}
            </div>
          </div>
        </div>
        <div style={{borderTop:`1px solid ${T.line}`,paddingTop:24,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:10,letterSpacing:".3em",color:T.faint}}>© {new Date().getFullYear()} POUNDS NATION CLUB. ALL RIGHTS RESERVED.</div>
          <button onClick={()=>nav("admin-setup")} style={{background:"none",border:"none",fontFamily:"'Cormorant Garamond',serif",fontSize:9,letterSpacing:".4em",color:"rgba(200,164,90,0.1)",cursor:"pointer"}}>ADMIN</button>
        </div>
      </div>
    </footer>
  );
}
function FootLink({children,onClick}){
  const[h,sh]=useState(false);
  return(
    <button onClick={onClick} onMouseEnter={()=>sh(true)} onMouseLeave={()=>sh(false)}
      style={{display:"block",background:"none",border:"none",fontFamily:"'Cormorant Garamond',serif",fontSize:12,color:h?T.goldDim:T.faint,cursor:"pointer",padding:"4px 0",textAlign:"left",letterSpacing:".05em",transition:"color .2s"}}>
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════════════════════════ */
export default function App(){
  const[page,sp]=useState("home");
  const[menu,sm]=useState(false);
  const[scrolled,ss]=useState(false);
  const[members,setMembers]=useLS("pn4_members",INIT_MEMBERS);
  const[apps,setApps]=useLS("pn3_apps",[]);
  const[user,su]=useState(null);
  const[adminDone,sad]=useLS("pn3_admindone",false);
  const[adminCreds,sac]=useLS("pn3_admin",INIT_ADMIN);
  const[toast,st]=useState(null);

  useEffect(()=>{
    const h=()=>ss(window.scrollY>60);
    window.addEventListener("scroll",h,{passive:true});
    return()=>window.removeEventListener("scroll",h);
  },[]);

  const nav=p=>{sp(p);sm(false);window.scrollTo(0,0);};
  const showToast=(msg,type="ok")=>{st({msg,type});setTimeout(()=>st(null),3400);};
  const logout=()=>{su(null);nav("home");showToast("Signed out.");};

  return(
    <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif",background:T.bg,minHeight:"100vh",color:T.white}}>
      {/* Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500;1,700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&display=swap" rel="stylesheet"/>

      <Toast t={toast}/>
      <Nav page={page} nav={nav} user={user} logout={logout} menu={menu} setMenu={sm} scrolled={scrolled}/>

      {page==="home"        && <HomePage nav={nav}/>}
      {page==="about"       && <AboutPage/>}
      {page==="categories"  && <CategoriesPage members={members}/>}
      {page==="leadership"  && <LeadershipPage members={members}/>}
      {page==="apply"       && <ApplyPage apps={apps} setApps={setApps} showToast={showToast}/>}
      {page==="contact"     && <ContactPage/>}
      {page==="login"       && <LoginPage members={members} adminCreds={adminCreds} setUser={su} nav={nav} showToast={showToast} adminDone={adminDone}/>}
      {page==="admin-setup" && <AdminSetup adminCreds={adminCreds} setAdminCreds={sac} setAdminDone={sad} nav={nav} showToast={showToast} adminDone={adminDone}/>}
      {page==="portal"      && user&&!user.isAdmin && <MemberPortal user={user}/>}
      {page==="admin"       && user?.isAdmin && <AdminDash members={members} setMembers={setMembers} apps={apps} setApps={setApps} showToast={showToast} adminCreds={adminCreds}/>}

      <SiteFooter nav={nav}/>

      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        ::selection{background:rgba(200,164,90,.2);color:#f0ece4;}
        ::-webkit-scrollbar{width:3px;}::-webkit-scrollbar-track{background:#08080a;}::-webkit-scrollbar-thumb{background:#1c1c24;border-radius:2px;}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:none}}
        @keyframes scrollPulse{0%,100%{opacity:.3}50%{opacity:.9}}
        @media(max-width:800px){.desk-links{display:none!important}.mob-ham{display:flex!important}}
      `}</style>
    </div>
  );
}