import React from 'react'
const repeat = (n,draw)=>Array.from({length:n},(_,i)=>draw(i))
function Train(){
  return <g className="train" transform="translate(-80 345) scale(.88)">
    <path fill="#203e48" d="M0 68L497 101 501 127 0 84Z"/>
    {repeat(4,i=><g key={i} transform={`translate(${[-191,-73,70,237][i]} ${[14,9,3,-6][i]}) scale(${[.52,.63,.74,1][i]})`}>
      <path d="M0 11Q3 0 15 0H225V121H0Z" fill="#344f55"/>
      <path d="M14 8L24-5H76L85 8M156 8L166-5H208L215 8" fill="#657877"/>
      <rect x="3" y="8" width="222" height="99" rx="4" fill="#fff1cc"/>
      <path fill="#e55531" d="M3 67H225V107H3zM3 58H225V62H3z"/>
      {repeat(6,j=><g key={j} transform={`translate(${35+j*31} 24)`}>
        <rect width="24" height="28" rx="4" fill="#183b4b"/>
        <path fill="#42606a" d="M2 3H22L8 25H2Z"/>
      </g>)}
      <rect x="9" y="17" width="20" height="87" rx="3" fill="none" stroke="#995537"/>
      <rect x="13" y="24" width="12" height="29" rx="3" fill="#224450"/>
      <path d="M22 111v18h47v-18M165 111v18h48v-18" fill="#193540"/>
    </g>)}
    <path fill="#fef1cd" d="M454 2Q455-9 476-9H530Q550-9 555 10L564 55V98L547 111H455Z"/>
    <path fill="#e55531" d="M453 62L473 62 516 79 564 58V99L546 112H453Z"/>
    <path d="M463 48L468 14Q468 9 475 9H541Q548 9 549 16L555 48Q555 53 548 53H469Q463 53 463 48" fill="#143748"/>
    <path d="M471 17H504V46H467ZM510 17H545L550 46H510Z" fill="#446675"/>
    <path fill="#739099" d="M472 17H491L473 46H468ZM516 17H532L515 46H510Z"/>
    <path stroke="#fcf1d1" strokeWidth="4" d="M462 67L515 88 564 66" fill="none"/>
    <path fill="#263e49" d="M453 105H564L554 126H471Z"/>
    <rect x="490" y="-6" width="33" height="11" rx="5" fill="#263e49"/>
    {[499,514].map(x=><circle key={x} cx={x} cy="0" r="4" fill="#ffdd87"/>)}
    {[476,550].map(x=><circle key={x} cx={x} cy="88" r="6" stroke="#9d422b" strokeWidth="3" fill="#ffeb9c"/>)}
    <path stroke="#354f55" strokeWidth="4" d="M306-10l-44-27 52-19h-41 66" fill="none"/>
  </g>
}

function Goose(){
  return <g className="goose" transform="translate(815 295)">
    <ellipse cx="88" cy="207" rx="115" ry="12" fill="#618849"/>
    <path fill="#fa8626" d="M76 158L50 188 11 177 25 198 48 207 66 199 93 164ZM110 157L129 199 138 206 178 204 172 193 151 188 140 191 129 155Z"/>
    <path fill="#fefef9" d="M-23 85Q22 104 61 90C96 76 121 93 144 79C166 63 155 24 177 4C190-9 218-7 223 11L223 26C216 37 198 32 192 51C181 87 196 145 146 166C115 179 46 178 19 143Z"/>
    <path fill="#e4e7e5" d="M10 110C46 127 100 98 125 125C91 117 54 162 10 110"/>
    <circle cx="210" cy="12" r="3.6" fill="#242f34"/>
    <path fill="#ff8824" d="M221 10L261 23Q265 31 222 28Z"/>
    <g transform="translate(239 21) rotate(16)">
      <path d="M0 0H70V13a6 6 0 0 0 0 12V40H0V25a6 6 0 0 0 0-12Z" fill="#ffcd56"/>
      <path stroke="#a06931" strokeWidth="3" strokeDasharray="5 3" d="M49 0V40"/>
      <path stroke="#a06931" strokeWidth="4" d="M12 13H39M12 22H28"/>
    </g>
    <path fill="#243238" d="M265 7L305-11 301-18ZM259-4L276-35 269-37ZM275 19L312 20 313 13Z"/>
  </g>
}
function Tree({x,y,s}){
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy="0" rx="72" ry="12" fill="#63894f"/>
    <path fill="#715445" d="M-10 0L-7-100H6L11 0Z"/>
    <path fill="#356c4c" d="M-13-255C-56-253-37-211-69-180C-113-126-81-62-24-64C30-45 95-64 79-138C63-178 50-257-13-255"/>
    <path fill="#498352" d="M-13-255C-56-253-37-211-69-180C-113-126-72-86-40-96C6-93 26-148 16-199Q13-247-13-255"/>
  </g>
}
export default function Scene(){
  return <svg className="scene" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#c4dfe8" d="M0 0H1440V800H0Z"/>
    <path fill="#acc585" d="M0 295Q260 241 572 324T1053 311T1440 269V800H0Z"/>
    <path fill="#87ac60" d="M0 316L1440 347V800H0Z"/>
    <Tree x={92} y={347} s={1.06}/><Tree x={222} y={348} s={.67}/>
    <Tree x={1275} y={361} s={.78}/><Tree x={1390} y={371} s={1.12}/>
    <path fill="#7fb8d0" d="M115 362Q357 329 655 346T1082 351Q1270 333 1365 384Q1215 438 1044 389Q995 376 861 406T551 403Z"/>
    <path fill="#d5e6e9" d="M563 366H644L628 370H548ZM706 389H769L745 393H691ZM1138 371H1237L1188 375H1127Z"/>
    <path fill="#55794b" d="M0 405L809 476 806 491 0 438Z"/>
    <path stroke="#475359" strokeWidth="6" d="M0 410L807 480M0 429L801 487"/>
    <Train/>
    <path fill="#90b264" d="M0 442Q385 481 673 440Q785 412 935 427T1440 398V800H0Z"/>
    <path fill="#e7d3ab" d="M1440 475Q1080 526 799 502Q501 471 381 530Q126 630 0 584V706Q248 736 549 586Q635 546 923 566T1440 526Z"/>
    <g transform="translate(1165 418) skewY(-8)">
      <path d="M0 0H310M0 39H310" stroke="#d9d8c7" strokeWidth="14"/>
      {repeat(9,i=><path key={i} transform={`translate(${38*i} 0)`} d="M0 62V-23L10-33 20-23V62Z" fill="#fff9e7"/>)}
    </g>
    {repeat(89,i=><path key={i} transform={`translate(${(i*371)%1440} ${485+(i*41)%315})`} fill="#628d49" d="M0 0L-8-18 2-8 6-23 9-6 17-14 12 0Z"/>)}
    <Goose/>
    {repeat(23,i=><g key={i} transform={`translate(${(i*325)%1440} ${534+(i*79)%266})`}>
      {repeat(5,k=><ellipse key={k} transform={`rotate(${72*k})`} cy="-7" rx="4" ry="7" fill="#fffdee"/>)}
      <circle r="4" fill="#ffbe27"/>
    </g>)}
  </svg>
}
