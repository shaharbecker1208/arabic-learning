// Passenger on the phone by the bus window. Light comes from the left, through the glass.
export const Scene=()=><svg className="scene-art" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#faeb95"/><stop offset="1" stopColor="#f5c46b"/></linearGradient><clipPath id="win"><rect x="40" y="26" width="720" height="290" rx="34"/></clipPath></defs>
  <rect width="800" height="420" style={{fill:"var(--teal)"}}/>
  <g clipPath="url(#win)"><rect x="40" y="26" width="720" height="290" fill="url(#sky)"/><circle cx="190" cy="170" r="46" fill="#fffbe3"/>
    <path d="M40 236q120-58 250-22t250-18 220-10v140H40z" fill="#90dcca"/>
    <path d="M40 262h60v-34h44v20h50v-44h16v-16q14-20 28 0v16h16v44h56v-26h60v34h70v-46h52v30h64v-20h50v36h154v80H40z" fill="#4ba796"/>
    <path d="M40 292q180-34 360-10t360-14v60H40z" fill="#1f7c74"/>
    <path d="M470 26h60L390 316h-60z" fill="#fff" opacity=".13"/></g>
  <rect x="40" y="26" width="720" height="290" rx="34" fill="none" stroke="#00484c" strokeWidth="14"/>
  <path d="M0 8h800" stroke="#f5c46b" strokeWidth="12"/><path d="M96 8v44M704 8v44" stroke="#00484c" strokeWidth="6"/><circle cx="96" cy="70" r="18" fill="none" stroke="#f5c46b" strokeWidth="8"/>
  <path d="M470 420V286q0-44 44-44h150q44 0 44 44v134z" fill="#00484c"/><path d="M494 420V292q0-26 26-26h70v154z" fill="#07595d"/>
  <path d="M452 420q4-112 88-124h64q80 10 90 124z" fill="#e65747"/><path d="M600 296q86 4 94 124h-68q4-70-26-124z" fill="#b93d30"/>
  <path d="M546 262h52v44q-26 26-52 0z" fill="#a9643f"/>
  <path d="M514 188q0-62 58-62t58 62v32q0 58-54 58-62 0-62-58z" fill="#c98154"/><path d="M596 130q34 14 34 58v32q0 58-54 58 34-20 30-74z" fill="#a9643f"/>
  <path d="M506 184q-8-76 66-76 74 0 66 88l-14 6q0-34-22-48-44 14-80-2-10 10-12 34z" fill="#2b1a26"/>
  <path d="M536 196q8-7 16 0M578 196q8-7 16 0" stroke="#2b1a26" strokeWidth="5" fill="none" strokeLinecap="round"/><path d="M540 236q20 20 42 0-20 8-42 0z" fill="#fff" stroke="#7a3d2a" strokeWidth="4" strokeLinejoin="round"/>
  <path d="M664 420q30-90-6-168l-34 12q14 70-18 156z" fill="#d04839"/><rect x="616" y="176" width="26" height="78" rx="7" fill="#10201f" transform="rotate(8 629 215)"/><path d="M620 232q22-20 40-6 10 20-4 40l-32 4z" fill="#c98154"/>
  <path d="M0 420v-84q0-34 34-34h120q34 0 34 34v84z" fill="#00484c"/><path d="M16 420v-78q0-22 22-22h54v100z" fill="#07595d"/>
</svg>;
