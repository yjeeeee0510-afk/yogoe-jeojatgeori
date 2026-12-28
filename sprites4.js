// PROTOTYPE - NOT FOR PRODUCTION
// Question: 실시간으로 요괴를 약하게 만들어 봉인하고, 봉인한 요괴가 옆에서 같이 싸우는 손맛이 마을→들판→레이드 한 판 동안 계속 재미있는가?
// Date: 2026-12-18
// 그래픽 시안 v4 B (굵은 검은 선 만화풍): 사람 넷과 도깨비불·도깨비·물귀신·장승·어둑시니를 앞모습 42×56칸으로, 두꺼비는 42×34칸, 장산범은 42×44칸,
// 구미호는 옆모습 78×46칸, 불가사리는 84×52칸으로 그린다. 마을 사람(주모·대장장이·훈장·보부상·아이)도 사람 밑그림으로.
// 밑그림(SVG)을 칸마다 가장 많은 색으로 도트화하고, 정리 → 재질 경계 안쪽 선 → 손으로 찍은 얼굴 → 검은 외곽선 순서.
// 밑그림을 읽는 일은 비동기라서, 다 구워질 때까지(ART.READY) 게임은 '준비 중' 화면을 보여 준다. 실패하면 art.js 그림을 쓴다.
(() => {
  const ART = window.ART;
const RAMPS = {
  hat:['h4','h3','h2','h1'], gold:['g','G'], hair:['c','b','a'], skin:['s','t','u','U'], eye:['i','v','e'], red:['r','q','Q'],
  bead:['Y'], white:['w','x','y'], vest:['j','k','K2'], leather:['J','K'], pants:['L','M','N'], boot:['F','D','E'],
  scab:['Z'], charm:['C1','C2'], wood:['n'], metal:['m1','m2'], jade:['o1','o2','o3'], demon:['R1','R2','R3'], horn:['H1','H2'], fire:['f1','f2','f3','f4'], blush:['p'], pale:['P1','P2','P3'], wet:['W1','W2','W3'], log:['T1','T2','T3'], toad:['D1','D2','D3'], tiger:['O1','O2','O3'] };
const GROUP = {}, DEEP = {};
for (const gname in RAMPS) { const r = RAMPS[gname]; r.forEach(k => GROUP[k] = gname); DEEP[gname] = r[r.length - 1]; }
DEEP.skin = 'U'; DEEP.eye = 'e'; DEEP.blush = 'U'; DEEP.bead = 'G';
const KEEP = new Set(['i', 'Y', 'v', 'p', 'g']);
const BASE = {
  h4:'#7a7698', h3:'#4c4868', h2:'#2e2a44', h1:'#1b1828', g:'#f0c25a', G:'#a8702c', c:'#6a5a84', b:'#3e3454', a:'#221d34',
  s:'#fcd8b2', t:'#efab86', u:'#c4765e', U:'#8e4c4c', e:'#24162a', v:'#4a6ab8', i:'#ffffff', p:'#f08a80',
  r:'#f2645a', q:'#c2384a', Q:'#7e2242', Y:'#f8e2a0', w:'#f6f1e6', x:'#cfc6cc', y:'#958aa4', j:'#5a8ccc', k:'#335696', K2:'#22305e',
  J:'#9a6440', K:'#5e3a2c', L:'#ead7ab', M:'#c4a27c', N:'#8c6c5a', F:'#a26a48', D:'#6e4232', E:'#3c2428', Z:'#3c2c40', n:'#7a5040',
  m1:'#e4ecf4', m2:'#8e9ab0', o1:'#c4e2c4', o2:'#84b29a', o3:'#4e7468', C1:'#c2384a', C2:'#7e2242', R1:'#ff9e6e', R2:'#e0603e', R3:'#9e3640',
  H1:'#f6ead0', H2:'#c8a870', f1:'#effdff', f2:'#82d8ff', f3:'#3a8ae0', f4:'#1e46a0',
  P1:'#eef4f2', P2:'#b8d0d4', P3:'#7c98a8', W1:'#4a6272', W2:'#263644', W3:'#151d28',
  T1:'#d8a468', T2:'#a8744a', T3:'#6e4632', D1:'#7ccaa4', D2:'#3e9078', D3:'#245c50', O1:'#f6b45a', O2:'#d07a32', O3:'#8a4424' };
const SV = s => `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320" shape-rendering="crispEdges">${s}</svg>`;
function head(P, o) {
  let s = '';
  if (o.topknot) s += `<circle cx="120" cy="66" r="18" fill="${P.b}"/><circle cx="114" cy="60" r="8" fill="${P.c}"/>`;
  s += `<ellipse cx="66" cy="150" rx="9" ry="13" fill="${P.t}"/><ellipse cx="174" cy="150" rx="9" ry="13" fill="${P.u}"/>
   <ellipse cx="120" cy="142" rx="54" ry="50" fill="${P.t}"/>
   <ellipse cx="108" cy="150" rx="38" ry="34" fill="${P.s}"/>
   <path d="M158,116 C180,150 170,186 136,192 L150,178 C164,164 166,140 158,116Z" fill="${P.u}"/>
   <path d="M64,138 C60,96 90,80 120,80 C150,80 180,96 176,138 L168,126 L160,108 L148,130 L136,104 L122,128 L108,104 L96,130 L84,108 L74,126Z" fill="${P.b}"/>
   <path d="M76,112 C86,92 102,86 118,86 L100,104 L90,120Z" fill="${P.c}"/>
   <path d="M150,92 C164,100 172,114 176,138 L168,126 L160,108Z" fill="${P.a}"/>
   <rect x="60" y="116" width="14" height="58" fill="${P.b}"/><rect x="166" y="116" width="14" height="58" fill="${P.a}"/>
   ${o.noface ? '' : `<rect x="82" y="126" width="24" height="7" fill="${P.a}"/><rect x="134" y="126" width="24" height="7" fill="${P.a}"/>
   <rect x="84" y="138" width="20" height="32" fill="${P.e}"/><rect x="84" y="154" width="20" height="14" fill="${P.v}"/><rect x="86" y="140" width="9" height="10" fill="${P.i}"/>
   <rect x="136" y="138" width="20" height="32" fill="${P.e}"/><rect x="136" y="154" width="20" height="14" fill="${P.v}"/><rect x="138" y="140" width="9" height="10" fill="${P.i}"/>
   <rect x="70" y="172" width="16" height="8" fill="${P.p}"/><rect x="154" y="172" width="16" height="8" fill="${P.p}"/>
   <rect x="113" y="182" width="14" height="6" fill="${P.U}"/>`}`;
  return s;
}
function hat(P, o) {
  switch (o.hat) {
    case 'band': return `<rect x="60" y="102" width="120" height="14" fill="${P.q}"/><rect x="60" y="102" width="60" height="6" fill="${P.r}"/>
      <path d="M62,104 L34,122 L18,160 L30,164 L44,130 L66,116Z" fill="${P.q}"/><path d="M60,112 L40,150 L36,188 L48,188 L52,152 L68,120Z" fill="${P.Q}"/>`;
    case 'jeollip': return `<ellipse cx="120" cy="102" rx="80" ry="15" fill="${P.h1}"/><ellipse cx="116" cy="98" rx="74" ry="10" fill="${P.h2}"/>
      <ellipse cx="120" cy="74" rx="50" ry="34" fill="${P.h2}"/><ellipse cx="104" cy="66" rx="24" ry="20" fill="${P.h3}"/><path d="M150,52 C168,70 170,90 160,100 L140,100Z" fill="${P.h1}"/>
      <rect x="70" y="90" width="100" height="10" fill="${P.q}"/><circle cx="120" cy="36" r="15" fill="${P.r}"/><circle cx="126" cy="42" r="8" fill="${P.Q}"/><rect x="112" y="22" width="16" height="8" fill="${P.g}"/>`;
    case 'gokkal': return `<path d="M70,110 L120,14 L170,110Z" fill="${P.w}"/><path d="M120,14 L170,110 L140,110Z" fill="${P.x}"/>
      <rect x="66" y="98" width="108" height="14" fill="${P.q}"/><rect x="66" y="98" width="54" height="6" fill="${P.r}"/><circle cx="120" cy="62" r="10" fill="${P.g}"/>
      <path d="M100,54 L110,40 L114,66Z" fill="${P.j}"/><path d="M140,54 L130,40 L126,66Z" fill="${P.k}"/>`;
    case 'gat': return `<rect x="104" y="190" width="9" height="48" fill="${P.Y}"/><rect x="128" y="190" width="9" height="48" fill="${P.G}"/>
      <ellipse cx="120" cy="102" rx="100" ry="15" fill="${P.h1}"/><ellipse cx="114" cy="98" rx="92" ry="10" fill="${P.h2}"/><rect x="34" y="94" width="50" height="6" fill="${P.h3}"/>
      <path d="M90,34 Q120,24 150,34 L154,98 L86,98Z" fill="${P.h2}"/><path d="M90,34 L106,30 L104,98 L86,98Z" fill="${P.h3}"/><path d="M136,30 L150,34 L154,98 L136,98Z" fill="${P.h1}"/>
      <rect x="86" y="84" width="68" height="10" fill="${P.h4}"/>`;
  }
  return '';
}function person(P, o) {
  const bot = o.long ? 302 : 266, vb = o.long ? 258 : 262;
  let s = '';
  const ly = o.walk ? -12 : 0, bob = o.walk ? -6 : 0, A = !!o.act;
  const G = (t, str) => A && t ? `<g transform="${t}">${str}</g>` : str;
  const WT = { spear: 'rotate(-28 190 268)' };
  if (o.hold === 'spear') s += G(WT.spear, `<rect x="186" y="24" width="10" height="290" fill="${P.n}"/>`);
  if (o.hold === 'pack') s += `<path d="M146,128 C204,116 232,156 226,224 C222,256 196,266 166,258Z" fill="${P.q}"/><path d="M196,128 C222,146 230,190 226,224 C222,256 196,266 184,262Z" fill="${P.Q}"/><rect x="150" y="150" width="60" height="10" fill="${P.Y}"/>`;
  const SW = A && o.hold === 'sword'; // 칼 공격: 왼팔을 치켜들고 머리 위로 크게 내려친다
  if (SW) s += `<path d="M40,8 Q176,-6 228,112 L210,118 Q166,18 44,28Z" fill="${P.f1}"/><path d="M120,10 Q184,20 214,80 L204,84 Q174,30 120,22Z" fill="${P.f2}"/>
    <rect x="20" y="14" width="11" height="108" fill="${P.m1}"/><rect x="31" y="14" width="11" height="108" fill="${P.m2}"/><path d="M20,14 L31,0 L42,14Z" fill="${P.m1}"/>`;
  else if (o.hold === 'sword') s += `<path d="M62,240 L76,250 L36,308 L22,298Z" fill="${P.m2}"/><path d="M62,240 L68,244 L28,302 L22,298Z" fill="${P.m1}"/><rect x="18" y="292" width="16" height="16" fill="${P.G}"/>`;
  s += `<ellipse cx="98" cy="${308 + ly}" rx="19" ry="10" fill="${P.E}"/><ellipse cx="142" cy="308" rx="19" ry="10" fill="${P.E}"/>
    <ellipse cx="98" cy="${302 + ly}" rx="18" ry="10" fill="${P.D}"/><ellipse cx="142" cy="302" rx="18" ry="10" fill="${P.D}"/><ellipse cx="94" cy="${298 + ly}" rx="9" ry="5" fill="${P.F}"/><g transform="translate(0,${bob})">`;
  if (!o.long) s += `<rect x="86" y="256" width="68" height="44" fill="${P.L}"/><rect x="124" y="256" width="30" height="44" fill="${P.M}"/><rect x="116" y="268" width="8" height="34" fill="${P.N}"/>
    <rect x="86" y="282" width="68" height="14" fill="${P.w}"/><rect x="124" y="282" width="30" height="14" fill="${P.x}"/>`;
  s += `<path d="M72,192 L168,192 L180,${bot} L60,${bot}Z" fill="${P[o.body[0]]}"/><path d="M130,192 L168,192 L180,${bot} L136,${bot}Z" fill="${P[o.body[1]]}"/>`;
  if (o.long) s += `<path d="M74,192 L94,192 L84,${bot} L60,${bot}Z" fill="${P[o.body[2] || o.body[0]]}"/><rect x="116" y="262" width="8" height="40" fill="${P[o.body[1]]}"/>`;
  if (o.skirt) s += `<path d="M64,256 L176,256 L188,304 L52,304Z" fill="${P.q}"/><path d="M64,256 L96,256 L88,304 L52,304Z" fill="${P.r}"/><path d="M140,256 L176,256 L188,304 L148,304Z" fill="${P.Q}"/>`;
  if (o.vest) { const [v1, v2, v3] = o.vest;
    s += `<path d="M78,194 L162,194 L170,${vb} L70,${vb}Z" fill="${P[v2]}"/><path d="M78,194 L100,194 L94,${vb} L70,${vb}Z" fill="${P[v1]}"/>
      <path d="M140,194 L162,194 L170,${vb} L146,${vb}Z" fill="${P[v3]}"/><rect x="112" y="194" width="16" height="${vb - 194}" fill="${P[o.body[0]]}"/>`; }
  if (o.badge) s += `<circle cx="120" cy="226" r="17" fill="${P.g}"/><circle cx="120" cy="226" r="12" fill="${P.Q}"/><circle cx="116" cy="222" r="5" fill="${P.q}"/>`;
  s += `<path d="M100,190 L120,214 L140,190 L132,190 L120,204 L108,190Z" fill="${P.w}"/>`;
  s += `<rect x="64" y="246" width="112" height="13" fill="${P[o.belt[1]]}"/><rect x="64" y="246" width="56" height="5" fill="${P[o.belt[0]]}"/>`;
  if (o.tassel) s += `<rect x="146" y="256" width="9" height="36" fill="${P.q}"/><rect x="144" y="286" width="13" height="10" fill="${P.r}"/>`;
  if (o.pouch) s += `<path d="M76,256 L100,256 L100,280 C94,288 82,288 76,280Z" fill="${P.C1}"/><rect x="84" y="260" width="8" height="8" fill="${P.g}"/>`;
  const L = SW ? 'M76,198 L42,134 L20,150 L60,228Z' : 'M74,196 L50,212 L40,264 L70,268 L80,224Z', R = 'M166,196 L190,212 L200,264 L170,268 L160,224Z';
  s += `<path d="${L}" fill="${P[o.sleeve[0]]}"/><path d="${R}" fill="${P[o.sleeve[1]]}"/>`;
  if (o.saekdong) s += `<clipPath id="sl"><path d="${L}"/><path d="${R}"/></clipPath><g clip-path="url(#sl)">
    <rect x="30" y="214" width="180" height="10" fill="${P.r}"/><rect x="30" y="224" width="180" height="10" fill="${P.Y}"/><rect x="30" y="234" width="180" height="10" fill="${P.j}"/><rect x="30" y="244" width="180" height="10" fill="${P.o1}"/></g>`;
  s += (SW ? `<path d="M42,134 L20,150 L26,158 L48,142Z" fill="${P[o.cuff]}"/>` : `<path d="M40,254 L70,258 L70,268 L40,264Z" fill="${P[o.cuff]}"/>`) + `<path d="M200,254 L170,258 L170,268 L200,264Z" fill="${P[o.cuff]}"/>`;
  s += `<circle cx="${SW ? 30 : 55}" cy="${SW ? 140 : 272}" r="11" fill="${P.t}"/><circle cx="185" cy="272" r="11" fill="${P.u}"/>`;
  if (o.hold === 'spear') s += G(WT.spear, `<rect x="186" y="24" width="10" height="236" fill="${P.n}"/><path d="M191,0 L203,30 L179,30Z" fill="${P.m1}"/><path d="M191,0 L203,30 L191,30Z" fill="${P.m2}"/><ellipse cx="191" cy="40" rx="14" ry="10" fill="${P.r}"/>`) + `<circle cx="185" cy="268" r="11" fill="${P.u}"/>`;
  if (SW) s += `<rect x="12" y="118" width="38" height="9" fill="${P.g}"/><rect x="26" y="126" width="10" height="8" fill="${P.n}"/>`;
  else if (o.hold === 'sword') s += `<path d="M68,244 L84,222 L94,230 L78,252Z" fill="${P.n}"/><rect x="62" y="240" width="18" height="10" fill="${P.g}"/>`;
  if (o.hold === 'bells') s += G('translate(-6,-34)', `<rect x="52" y="262" width="6" height="22" fill="${P.G}"/><circle cx="46" cy="290" r="8" fill="${P.g}"/><circle cx="62" cy="292" r="8" fill="${P.g}"/><circle cx="54" cy="302" r="8" fill="${P.G}"/>`)
    + G('rotate(-35 186 270)', `<path d="M186,270 L232,236 L222,216 L194,214Z" fill="${P.r}"/><path d="M186,270 L222,216 L208,214Z" fill="${P.Y}"/>`);
  if (o.hold === 'hammer') s += G('rotate(-60 186 272)', `<rect x="181" y="196" width="10" height="78" fill="${P.n}"/><rect x="164" y="182" width="44" height="24" fill="${P.m2}"/><rect x="164" y="182" width="44" height="8" fill="${P.m1}"/>`) + `<circle cx="185" cy="272" r="11" fill="${P.u}"/>`;
  if (o.hold === 'book') s += G('translate(0,-26)', `<rect x="30" y="250" width="30" height="40" fill="${P.k}"/><rect x="34" y="254" width="26" height="32" fill="${P.w}"/><rect x="30" y="250" width="8" height="40" fill="${P.K2}"/>`)
    + G('rotate(-55 184 278)', `<path d="M182,276 L214,230 L224,238 L192,282Z" fill="${P.H2}"/><path d="M182,276 L210,234 L214,238 L186,280Z" fill="${P.H1}"/>`);
  s += `<rect x="108" y="180" width="24" height="16" fill="${P.u}"/>` + head(P, o) + hat(P, o);
  if (o.beard) s += `<path d="M96,178 L144,178 L136,216 L120,230 L104,216Z" fill="${P.x}"/><path d="M120,178 L144,178 L136,216 L120,230Z" fill="${P.y}"/>`;
  s += '</g>';
  return SV(s);
}
const wisp = (P, nf, f2) => SV(`<g transform="${f2 ? 'translate(120,300) scale(1.06,0.94) translate(-120,-300)' : ''}"><path d="M120,24 C142,70 198,100 190,190 C184,264 152,300 120,300 C88,300 56,264 50,190 C46,130 90,110 94,58 C104,80 114,60 120,24Z" fill="${P.f3}"/>
  <path d="M64,124 C54,92 72,70 64,44 C94,70 100,100 92,132Z" fill="${P.f3}"/><path d="M180,120 C196,96 186,74 196,52 C212,86 200,112 186,140Z" fill="${P.f4}"/>
  <path d="M182,168 C190,232 162,286 124,298 L148,272 C168,242 176,212 182,168Z" fill="${P.f4}"/>
  <ellipse cx="120" cy="208" rx="58" ry="72" fill="${P.f2}"/><ellipse cx="108" cy="214" rx="34" ry="46" fill="${P.f1}"/>
  ${nf ? '' : `<rect x="94" y="196" width="18" height="26" fill="${P.e}"/><rect x="132" y="196" width="18" height="26" fill="${P.e}"/><rect x="112" y="236" width="18" height="9" fill="${P.e}"/>`}</g>`);
const dokkaebi = (P, nf, act, walk) => SV(`<g transform="${act ? 'rotate(-40 184 250)' : walk ? 'translate(0,-6)' : ''}"><path d="M172,256 L214,118 L240,128 L196,266Z" fill="${P.J}"/><path d="M214,118 L240,128 L232,150 L206,142Z" fill="${P.K}"/>
  <circle cx="212" cy="160" r="7" fill="${P.Y}"/><circle cx="202" cy="196" r="7" fill="${P.Y}"/><circle cx="192" cy="230" r="7" fill="${P.Y}"/></g>
  <ellipse cx="96" cy="${walk ? 288 : 300}" rx="22" ry="12" fill="${P.R3}"/><ellipse cx="146" cy="300" rx="22" ry="12" fill="${P.R3}"/>
  <rect x="82" y="254" width="30" height="${walk ? 32 : 44}" fill="${P.R2}"/><rect x="128" y="254" width="30" height="44" fill="${P.R3}"/><g transform="translate(0,${walk ? -6 : 0})">
  <ellipse cx="120" cy="218" rx="58" ry="48" fill="${P.R2}"/><ellipse cx="104" cy="208" rx="34" ry="30" fill="${P.R1}"/><path d="M168,200 C178,240 156,262 130,266 L150,246 C164,232 168,216 168,200Z" fill="${P.R3}"/>
  <path d="M66,226 L174,226 L180,266 L60,266Z" fill="${P.Y}"/><path d="M84,226 L96,226 L90,266 L76,266Z" fill="${P.e}"/><path d="M118,226 L130,226 L126,266 L112,266Z" fill="${P.e}"/><path d="M152,226 L164,226 L164,266 L150,266Z" fill="${P.e}"/>
  <path d="M70,188 L40,214 L36,256 L58,258 L66,220Z" fill="${P.R1}"/><circle cx="48" cy="262" r="12" fill="${P.R2}"/><circle cx="182" cy="244" r="13" fill="${P.R2}"/>
  <path d="M104,62 L120,8 L136,62Z" fill="${P.H1}"/><path d="M120,8 L136,62 L124,62Z" fill="${P.H2}"/>
  <ellipse cx="120" cy="120" rx="66" ry="60" fill="${P.R2}"/><ellipse cx="104" cy="108" rx="44" ry="38" fill="${P.R1}"/><path d="M170,92 C192,130 176,170 140,178 L158,160 C172,144 174,120 170,92Z" fill="${P.R3}"/>
  <path d="M56,108 L48,70 L76,84 L84,56 L104,74 L120,60 L136,74 L156,56 L164,84 L192,70 L184,108 L168,90 L120,82 L72,90Z" fill="${P.a}"/>
  <rect x="74" y="96" width="34" height="9" fill="${P.a}"/><rect x="132" y="96" width="34" height="9" fill="${P.a}"/>
  ${nf ? `<rect x="64" y="118" width="112" height="44" fill="${P.R1}"/><rect x="120" y="118" width="56" height="44" fill="${P.R2}"/>` : `<circle cx="92" cy="122" r="15" fill="${P.w}"/><circle cx="148" cy="122" r="15" fill="${P.x}"/><rect x="92" y="114" width="12" height="16" fill="${P.e}"/><rect x="146" y="114" width="12" height="16" fill="${P.e}"/>
  <path d="M82,148 Q120,190 158,148Z" fill="${P.e}"/><rect x="92" y="148" width="12" height="12" fill="${P.w}"/><rect x="136" y="148" width="12" height="12" fill="${P.w}"/>`}</g>`);

// 물귀신: 앞모습. 젖은 긴 머리가 얼굴을 반쯤 가리고, 해진 흰 소복, 창백한 손, 옷자락에서 물방울
const ghost = (P, act, walk) => {
  const sw = walk ? 8 : 0;
  const arms = act
    ? `<path d="M82,200 L44,148 L22,166 L62,234Z" fill="${P.w}"/><path d="M158,200 L196,148 L218,166 L178,234Z" fill="${P.x}"/>
       <ellipse cx="34" cy="142" rx="14" ry="14" fill="${P.P2}"/><rect x="22" y="112" width="6" height="26" fill="${P.P2}"/><rect x="31" y="106" width="6" height="30" fill="${P.P2}"/><rect x="40" y="112" width="6" height="26" fill="${P.P2}"/>
       <ellipse cx="206" cy="142" rx="14" ry="14" fill="${P.P3}"/><rect x="194" y="112" width="6" height="26" fill="${P.P3}"/><rect x="203" y="106" width="6" height="30" fill="${P.P3}"/><rect x="212" y="112" width="6" height="26" fill="${P.P3}"/>`
    : `<path d="M78,196 L54,214 L40,268 L78,272 L86,226Z" fill="${P.w}"/><path d="M162,196 L186,214 L200,268 L162,272 L154,226Z" fill="${P.x}"/>
       <g transform="translate(${-sw / 2},${-sw / 2})"><ellipse cx="58" cy="282" rx="12" ry="12" fill="${P.P2}"/><rect x="47" y="284" width="6" height="20" fill="${P.P2}"/><rect x="56" y="286" width="6" height="22" fill="${P.P2}"/><rect x="65" y="284" width="6" height="18" fill="${P.P2}"/></g><g transform="translate(${sw / 2},${sw / 2})">
       <ellipse cx="182" cy="282" rx="12" ry="12" fill="${P.P3}"/><rect x="171" y="284" width="6" height="18" fill="${P.P3}"/><rect x="180" y="286" width="6" height="22" fill="${P.P3}"/><rect x="189" y="284" width="6" height="20" fill="${P.P3}"/></g>`;
  const hem = walk ? 'L194,292 L178,300 L166,288 L152,306 L140,290 L126,308 L114,292 L100,306 L86,290 L74,304 L58,292' : 'L188,298 L172,288 L160,306 L146,290 L132,308 L120,292 L108,308 L94,290 L80,306 L68,288 L52,298';
  const drops = walk ? [[90, 312], [142, 314], [174, 318]] : [[82, 314], [134, 316], [166, 312]];
  return SV(`<path d="M58,120 C50,190 52,250 ${44 + sw},292 L${64 + sw},280 L${72 + sw},298 L${88 + sw},282 L${100 + sw},300 L${120 + sw},286 L${140 + sw},300 L${152 + sw},282 L${168 + sw},298 L${176 + sw},280 L${196 + sw},292 C188,250 190,190 182,120Z" fill="${P.W2}"/>
  <path d="M152,130 C162,200 172,250 ${196 + sw},292 L${176 + sw},280 L${168 + sw},298 L${152 + sw},282Z" fill="${P.W3}"/>
  <path d="M76,190 L164,190 ${hem}Z" fill="${P.w}"/>
  <path d="M132,190 L164,190 L${188 + sw},298 L${172 + sw},288 L${160 + sw},306 L${146 + sw},290 L${136 + sw},300Z" fill="${P.x}"/>
  <path d="M100,190 L120,222 L140,190 L132,190 L120,206 L108,190Z" fill="${P.y}"/><rect x="72" y="244" width="96" height="9" fill="${P.y}"/>
  <path d="M96,262 L100,300 L92,296Z" fill="${P.x}"/><path d="M146,258 L150,296 L142,292Z" fill="${P.y}"/>
  ${drops.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${i < 2 ? 5 : 4}" ry="${i < 2 ? 6 : 5}" fill="${i < 2 ? P.f2 : P.f3}"/>`).join('')}
  ${arms}
  <rect x="108" y="180" width="24" height="16" fill="${P.P3}"/>
  <ellipse cx="120" cy="146" rx="46" ry="46" fill="${P.P2}"/><ellipse cx="110" cy="150" rx="30" ry="32" fill="${P.P1}"/>
  <path d="M152,118 C172,150 162,184 132,190 L146,176 C158,162 160,140 152,118Z" fill="${P.P3}"/>
  <path d="M58,150 C52,92 84,72 120,72 C156,72 188,92 182,150 L172,124 L164,150 L154,118 L142,140 L132,112 L122,128 L112,110 L102,138 L92,118 L80,146 L70,126Z" fill="${P.W2}"/>
  <path d="M120,74 C150,74 180,92 182,150 L172,124 L164,150 L154,118 L142,140 L132,112 L124,124Z" fill="${P.W3}"/>
  <path d="M58,110 L84,110 L80,250 L70,236 L62,256 L56,232Z" fill="${P.W2}"/><path d="M156,110 L182,110 L184,232 L178,256 L170,236 L160,250Z" fill="${P.W3}"/>
  <path d="M70,90 C80,80 94,76 104,76 L88,96 L76,150 L70,140Z" fill="${P.W1}"/>`);
};
// 구미호: 옆모습(오른쪽을 본다), 78×46칸 단위로 그린다. 꼬리는 따로
const SV2 = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 6}" height="${h * 6}" shape-rendering="crispEdges"><g transform="scale(6)">${s}</g></svg>`;
const foxBody = (P, wk) => SV2(78, 46, `<path d="${wk ? 'M19,31 L25,31 L21,43 L15,43Z' : 'M19,31 L25,31 L24,43 L18,43Z'}" fill="${P.x}"/><path d="${wk ? 'M43,30 L49,30 L53,43 L47,43Z' : 'M43,30 L49,30 L49,43 L43,43Z'}" fill="${P.x}"/>
  <rect x="${wk ? 14 : 17}" y="42" width="8" height="2" fill="${P.G}"/><rect x="${wk ? 46 : 42}" y="42" width="8" height="2" fill="${P.G}"/>
  <ellipse cx="30" cy="27" rx="18" ry="9" fill="${P.w}"/><ellipse cx="31" cy="32" rx="12" ry="3" fill="${P.x}"/>
  <ellipse cx="16" cy="28" rx="9" ry="10" fill="${P.w}"/><path d="${wk ? 'M9,32 L19,33 L21,42 L13,42Z' : 'M9,32 L19,33 L17,42 L9,42Z'}" fill="${P.w}"/><rect x="${wk ? 12 : 8}" y="41" width="10" height="3" fill="${P.g}"/>
  <ellipse cx="46" cy="24" rx="9" ry="10" fill="${P.w}"/><path d="M39,31 L42,35 L44,32 L47,36 L49,32 L52,34 L53,29Z" fill="${P.w}"/>
  <path d="${wk ? 'M48,28 L55,28 L52,41 L45,41Z' : 'M48,28 L55,28 L55,41 L48,41Z'}" fill="${P.w}"/><rect x="${wk ? 44 : 47}" y="41" width="9" height="3" fill="${P.g}"/>
  <path d="M12,20 C22,16 34,16 42,18 L42,21 C34,20 22,20 13,23Z" fill="${P.g}"/>
  <path d="M21,25 L26,22 L30,25 L26,24Z" fill="${P.q}"/><path d="M32,28 L37,25 L40,27 L36,27Z" fill="${P.q}"/>
  <path d="M50,8 L52,0 L57,5Z" fill="${P.x}"/><path d="M51.5,6 L52.5,2.5 L55,5Z" fill="${P.p}"/>
  <ellipse cx="60" cy="13" rx="12" ry="10" fill="${P.w}"/><path d="M66,9 L76,12.5 L76,15 L67,19 L60,18Z" fill="${P.w}"/><path d="M63,17 L75,15 L67,19Z" fill="${P.x}"/>
  <path d="M70,10 C71,16 68,21 61,22 L57,20 C64,20 68,16 70,10Z" fill="${P.x}"/>
  <path d="M51,15 L47,22 L52,20 L51,25 L56,20Z" fill="${P.w}"/>
  <path d="M56,5 L62,0 L65,7Z" fill="${P.w}"/><path d="M57.5,5 L61.5,1.5 L63.5,6Z" fill="${P.p}"/>
  <path d="M59,4 L60.5,5.5 L59,7 L57.5,5.5Z" fill="${P.r}"/>
  <path d="M47,18 L57,22 L56,25 L46,21Z" fill="${P.q}"/><circle cx="52" cy="26" r="2" fill="${P.g}"/>`);
const foxTail = P => SV2(24, 40, `<path d="M12,40 C8,36 6,30 5,24 C3,16 6,8 13,2 C16,0 19,1 20,3 C17,6 17,9 19,13 C22,19 21,28 17,34 C16,37 14,39 12,40Z" fill="${P.L}"/>
  <path d="M19,13 C22,19 21,28 17,34 C16,37 14,39 12,40 C16,32 18,24 16,15Z" fill="${P.M}"/>
  <path d="M5,20 C4,13 7,7 13,2 C16,0 19,1 20,3 C17,6 17,9 19,13 L16,12 L14,16 L11,13 L8,17 L6,15Z" fill="${P.w}"/>
  <path d="M12,40 C10,38 8,36 8,34 L17,34 C16,37 14,39 12,40Z" fill="${P.g}"/>
  <path d="M9,22 L12,26 L10,26Z" fill="${P.M}"/><path d="M11,29 L14,31 L12,31Z" fill="${P.M}"/>`);

// 장승 귀신: 앞모습 나무 기둥. 검은 관모(양옆 날개), 성난 눈썹, 부릅뜬 눈, 주먹코, 송곳니, 몸에 새긴 글씨, 돌 받침
const jangPost = (P, act, walk) => SV(`<g transform="translate(0,${walk ? -11.43 : 0})"><rect x="50" y="290" width="140" height="26" fill="${P.m2}"/><rect x="50" y="290" width="140" height="7" fill="${P.m1}"/>
  <path d="M70,92 L170,92 L178,294 L62,294Z" fill="${P.T2}"/><path d="M70,92 L96,92 L92,294 L62,294Z" fill="${P.T1}"/><path d="M146,92 L170,92 L178,294 L150,294Z" fill="${P.T3}"/>
  <rect x="100" y="226" width="6" height="60" fill="${P.T3}"/><rect x="140" y="236" width="5" height="50" fill="${P.T3}"/><rect x="78" y="250" width="5" height="34" fill="${P.T1}"/>
  <rect x="110" y="234" width="22" height="6" fill="${P.a}"/><rect x="118" y="234" width="6" height="22" fill="${P.a}"/><rect x="108" y="250" width="26" height="6" fill="${P.a}"/>
  <rect x="110" y="264" width="22" height="6" fill="${P.a}"/><rect x="112" y="270" width="6" height="16" fill="${P.a}"/><rect x="126" y="270" width="6" height="16" fill="${P.a}"/>
  <rect x="26" y="58" width="50" height="14" fill="${P.h2}"/><rect x="164" y="58" width="50" height="14" fill="${P.h1}"/>
  <path d="M80,94 L80,40 C80,26 98,20 120,20 C142,20 160,26 160,40 L160,94Z" fill="${P.h2}"/><path d="M80,94 L80,40 C80,28 92,22 104,21 L100,94Z" fill="${P.h3}"/>
  <path d="M140,22 C154,26 160,32 160,40 L160,94 L142,94Z" fill="${P.h1}"/>
  <ellipse cx="120" cy="96" rx="72" ry="11" fill="${P.h1}"/><rect x="82" y="80" width="76" height="8" fill="${P.h4}"/>
  <path d="M74,112 L114,124 L112,134 L72,122Z" fill="${P.a}"/><path d="M166,112 L126,124 L128,134 L168,122Z" fill="${P.a}"/>
  <circle cx="96" cy="150" r="21" fill="${P.w}"/><circle cx="144" cy="150" r="21" fill="${P.x}"/>
  <rect x="89" y="141" width="15" height="19" fill="${act ? P.r : P.e}"/><rect x="137" y="141" width="15" height="19" fill="${act ? P.r : P.e}"/>
  <ellipse cx="120" cy="182" rx="19" ry="16" fill="${P.T1}"/><path d="M128,168 C140,176 140,192 126,198 L120,198Z" fill="${P.T3}"/>
  <rect x="108" y="190" width="8" height="6" fill="${P.a}"/><rect x="124" y="190" width="8" height="6" fill="${P.a}"/>
  <ellipse cx="74" cy="182" rx="10" ry="8" fill="${P.q}"/><ellipse cx="166" cy="182" rx="10" ry="8" fill="${P.q}"/>
  <rect x="80" y="204" width="80" height="${act ? 34 : 22}" fill="${P.Q}"/><rect x="80" y="204" width="80" height="6" fill="${P.w}"/>
  <path d="M86,204 L98,204 L92,${act ? 226 : 220}Z" fill="${P.w}"/><path d="M142,204 L154,204 L148,${act ? 226 : 220}Z" fill="${P.w}"/></g>`);
// 두꺼비 요괴: 앞모습으로 납작하게 앉은 몸(42×34칸). 툭 튀어나온 금빛 눈, 넓은 입, 혹, 크림색 배. 공격 땐 뛰어올라 혀를 내민다
const toadBody = (P, act, hop) => SV2(42, 34, `${act || hop
    ? `<path d="M8,22 L2,33 L7,33 L12,24Z" fill="${P.D3}"/><path d="M34,22 L40,33 L35,33 L30,24Z" fill="${P.D3}"/><rect x="0" y="32" width="9" height="2" fill="${P.D2}"/><rect x="33" y="32" width="9" height="2" fill="${P.D2}"/>`
    : `<ellipse cx="7" cy="26" rx="6" ry="6" fill="${P.D3}"/><ellipse cx="35" cy="26" rx="6" ry="6" fill="${P.D3}"/><ellipse cx="6" cy="32" rx="5" ry="2" fill="${P.D2}"/><ellipse cx="36" cy="32" rx="5" ry="2" fill="${P.D2}"/>`}
  <g transform="translate(0,${act ? -5 : hop ? -3 : 0})">
  <ellipse cx="21" cy="22" rx="17" ry="11" fill="${P.D2}"/><ellipse cx="16" cy="19" rx="10" ry="6" fill="${P.D1}"/>
  <path d="M30,13 C38,17 39,27 32,32 L26,32 C33,27 34,19 30,13Z" fill="${P.D3}"/>
  <ellipse cx="21" cy="27" rx="10" ry="5.5" fill="${P.L}"/><ellipse cx="24" cy="28" rx="6" ry="4" fill="${P.M}"/>
  <rect x="11" y="27" width="4" height="${act || hop ? 7 : 6}" fill="${P.D2}"/><rect x="27" y="27" width="4" height="${act || hop ? 7 : 6}" fill="${P.D3}"/>
  <rect x="9" y="${act || hop ? 33 : 32}" width="8" height="2" fill="${P.D3}"/><rect x="25" y="${act || hop ? 33 : 32}" width="8" height="2" fill="${P.D3}"/>
  <circle cx="13" cy="10" r="5.5" fill="${P.D2}"/><circle cx="29" cy="10" r="5.5" fill="${P.D3}"/>
  <circle cx="13" cy="9.5" r="3.4" fill="${P.g}"/><circle cx="29" cy="9.5" r="3.4" fill="${P.g}"/>
  <rect x="11" y="9" width="4.4" height="1.6" fill="${P.e}"/><rect x="27" y="9" width="4.4" height="1.6" fill="${P.e}"/>
  ${act ? `<ellipse cx="21" cy="19" rx="10" ry="4.5" fill="${P.Q}"/><path d="M19,19 L23,19 L24,27 L18,27Z" fill="${P.r}"/>`
        : `<path d="M7,17 Q21,23 35,17 L35,19 Q21,25 7,19Z" fill="${P.a}"/>`}
  <circle cx="9" cy="23" r="1.2" fill="${P.D3}"/><circle cx="33" cy="22" r="1.2" fill="${P.D3}"/><circle cx="20" cy="13" r="1.1" fill="${P.D3}"/>
  <circle cx="6" cy="18" r="1" fill="${P.D3}"/><circle cx="36" cy="18" r="1" fill="${P.g}"/><circle cx="23" cy="15" r="0.9" fill="${P.g}"/></g>`);

// 장산범: 앞모습으로 웅크린 흰 털짐승(42×44칸). 긴 흰 갈기, 고양이 같은 얼굴, 금빛 눈. 공격 땐 앞발을 치켜든다
const jangsan = (P, act, walk) => SV2(42, 44, `<path d="M5,14 C0,22 1,34 3,42 L7,38 L9,43 L12,38 L14,42 L16,37 L26,37 L28,42 L30,38 L33,43 L35,38 L39,42 C41,34 42,22 37,14Z" fill="${P.x}"/>
  <path d="M30,14 L37,14 C42,22 41,34 39,42 L35,38 L33,43 L32,30Z" fill="${P.y}"/>
  ${act ? `<rect x="11" y="34" width="7" height="8" fill="${P.w}"/><rect x="24" y="34" width="7" height="8" fill="${P.x}"/><rect x="10" y="41" width="9" height="2" fill="${P.y}"/><rect x="23" y="41" width="9" height="2" fill="${P.y}"/>`
    : `<g transform="translate(0,${walk ? -3 : 0})"><rect x="11" y="31" width="7" height="10" fill="${P.w}"/><ellipse cx="14.5" cy="41" rx="4.5" ry="2.2" fill="${P.w}"/><rect x="12" y="41" width="1" height="2" fill="${P.y}"/><rect x="16" y="41" width="1" height="2" fill="${P.y}"/></g>
       <rect x="24" y="31" width="7" height="10" fill="${P.x}"/><ellipse cx="27.5" cy="41" rx="4.5" ry="2.2" fill="${P.x}"/><rect x="25" y="41" width="1" height="2" fill="${P.y}"/><rect x="29" y="41" width="1" height="2" fill="${P.y}"/>`}
  <g transform="translate(0,${act ? -4 : walk ? -1 : 0})">
  <ellipse cx="21" cy="27" rx="13" ry="10" fill="${P.w}"/><path d="M27,19 C34,22 35,32 29,36 L24,36 C30,32 31,24 27,19Z" fill="${P.x}"/>
  <path d="M10,23 L15,25 L10,27Z" fill="${P.y}"/><path d="M32,23 L27,25 L32,27Z" fill="${P.y}"/><path d="M11,29 L16,30 L11,32Z" fill="${P.y}"/><path d="M31,29 L26,30 L31,32Z" fill="${P.y}"/>
  ${act ? `<path d="M12,26 L4,16 L7,13 L16,23Z" fill="${P.w}"/><ellipse cx="5" cy="14" rx="3.5" ry="3.5" fill="${P.x}"/><path d="M2,12 L2,8 L4,11Z" fill="${P.m1}"/><path d="M5,11 L6,7 L7,11Z" fill="${P.m1}"/>
          <path d="M30,26 L38,16 L35,13 L26,23Z" fill="${P.x}"/><ellipse cx="37" cy="14" rx="3.5" ry="3.5" fill="${P.y}"/><path d="M40,12 L40,8 L38,11Z" fill="${P.m1}"/><path d="M37,11 L36,7 L35,11Z" fill="${P.m1}"/>` : ''}
  <path d="M8,10 C4,16 5,24 8,31 L12,27 L12,14Z" fill="${P.w}"/><path d="M34,10 C38,16 37,24 34,31 L30,27 L30,14Z" fill="${P.x}"/>
  <path d="M9,9 L10,0 L17,5Z" fill="${P.w}"/><path d="M11,7 L11.5,3 L15,6Z" fill="${P.p}"/><path d="M33,9 L32,0 L25,5Z" fill="${P.x}"/><path d="M31,7 L30.5,3 L27,6Z" fill="${P.p}"/>
  <ellipse cx="21" cy="13" rx="11" ry="9" fill="${P.w}"/><path d="M26,6 C32,9 33,16 29,21 L25,21 C29,17 29,11 26,6Z" fill="${P.x}"/>
  <rect x="17" y="5" width="8" height="1" fill="${P.a}"/><rect x="18" y="7" width="6" height="1" fill="${P.a}"/><rect x="12" y="9" width="3" height="1" fill="${P.y}"/><rect x="27" y="9" width="3" height="1" fill="${P.y}"/>
  <rect x="14" y="11" width="4" height="3" fill="${P.g}"/><rect x="24" y="11" width="4" height="3" fill="${P.g}"/>
  <ellipse cx="21" cy="18" rx="5" ry="3" fill="${P.w}"/><path d="M19,15 L23,15 L21,17Z" fill="${P.U}"/>
  ${act ? `<ellipse cx="21" cy="19.5" rx="4.5" ry="3" fill="${P.Q}"/><rect x="17" y="17" width="1" height="3" fill="${P.w}"/><rect x="24" y="17" width="1" height="3" fill="${P.w}"/>`
        : `<path d="M17,18 L21,19 L25,18 L25,19 L21,20 L17,19Z" fill="${P.a}"/>`}</g>`);
// 어둑시니: 앞모습 그림자 덩어리(42×56칸). 커다란 빛나는 눈, 하얀 이빨, 몸에 박힌 작은 눈들. 공격 땐 부풀어 오른다
const eoduk = (P, act, walk) => { const w = walk ? 1 : 0;
  return SV2(42, 56, `<g transform="${act ? 'translate(21,55) scale(1.1) translate(-21,-55)' : ''}">
  ${act ? `<path d="M8,24 L1,9 L4,8 L11,21Z" fill="${P.b}"/><path d="M0,9 L0,3 L2,6 L3,2 L4,6 L6,4 L5,10Z" fill="${P.a}"/><path d="M34,24 L41,9 L38,8 L31,21Z" fill="${P.a}"/><path d="M42,9 L42,3 L40,6 L39,2 L38,6 L36,4 L37,10Z" fill="${P.a}"/>`
        : `<path d="M8,26 L${3 - w},40 L${5 - w},41 L11,30Z" fill="${P.b}"/><path d="M${2 - w},40 L${1 - w},46 L${3 - w},44 L${4 - w},47 L${5 - w},43 L${7 - w},45 L${6 - w},40Z" fill="${P.a}"/>
           <path d="M34,26 L${39 + w},40 L${37 + w},41 L31,30Z" fill="${P.a}"/><path d="M${40 + w},40 L${41 + w},46 L${39 + w},44 L${38 + w},47 L${37 + w},43 L${35 + w},45 L${36 + w},40Z" fill="${P.a}"/>`}
  <path d="M21,4 C31,4 36,12 36,22 C37,32 39,42 ${40 + w},52 L${36 + w},49 L${33 - w},54 L${29 + w},50 L${25 - w},55 L${21 + w},51 L${17 - w},55 L${13 + w},50 L${9 - w},54 L${6 + w},49 L${2 - w},52 C3,42 5,32 6,22 C6,12 11,4 21,4Z" fill="${P.b}"/>
  <path d="M21,4 C14,4 9,10 8,20 C7,30 6,40 ${4 - w},50 L9,46 C10,36 11,26 13,16 C15,10 18,6 21,4Z" fill="${P.c}"/>
  <path d="M28,6 C34,10 36,18 36,24 C37,34 38,42 ${40 + w},52 L${36 + w},49 L${33 - w},54 C33,40 32,26 28,6Z" fill="${P.a}"/>
  <ellipse cx="21" cy="21" rx="11" ry="10" fill="${P.a}"/>
  <ellipse cx="16.5" cy="18.5" rx="3.5" ry="4" fill="${P.Y}"/><ellipse cx="25.5" cy="18.5" rx="3.5" ry="4" fill="${P.Y}"/>
  <path d="M13,25 Q21,32 29,25 L28,28 Q21,34 14,28Z" fill="${P.w}"/>
  <circle cx="12" cy="34" r="1.6" fill="${P.Y}"/><circle cx="30" cy="39" r="1.6" fill="${P.Y}"/><circle cx="18" cy="45" r="1.3" fill="${P.Y}"/><circle cx="26" cy="31" r="1.2" fill="${P.Y}"/></g>`); };
// 불가사리(두 번째 보스): 옆모습(오른쪽을 본다) 84×52칸. 쇠바늘 털이 돋은 곰 몸, 코끼리 코, 엄니, 범 다리, 소 꼬리, 몸에 쇳물 금
const bulBody = (P, act, walk) => { let spikes = '';
  for (let i = 0; i < 11; i++) { const x = 13 + i * 4.8, y = 27 - 16 * Math.sqrt(Math.max(0, 1 - ((x - 38) / 29) ** 2)) + 2, h = 7 + (i % 3) * 2;
    spikes += `<path d="M${x - 2.5},${y + 2} L${x + 2.5},${y + 2} L${x - 2},${y - h}Z" fill="${P.m2}"/><path d="M${x - 1.5},${y} L${x},${y} L${x - 2},${y - h + 1}Z" fill="${P.m1}"/>`; }
  const L = (x0, x1, shift, col) => `<path d="M${x0 + shift},33 L${x1 + shift},33 L${x1 - shift},49 L${x0 - shift},49Z" fill="${col}"/><rect x="${x0 - shift - 1}" y="48" width="${x1 - x0 + 3}" height="3" fill="${P.O1}"/>`;
  const st = (x0, s) => `<rect x="${x0 + s}" y="38" width="6" height="1" fill="${P.a}"/><rect x="${x0 - s / 2}" y="43" width="6" height="1" fill="${P.a}"/>`;
  return SV2(84, 52, `<g transform="${act ? 'rotate(-9 30 48)' : ''}">
  <path d="M12,24 C6,22 3,16 4,9 L7,9 C7,15 9,19 13,21Z" fill="${P.n}"/><path d="M1,3 L8,3 L9,11 L3,11Z" fill="${P.a}"/>
  ${L(21, 28, walk ? 2 : 0, P.O3)}${L(58, 64, walk ? -2 : 0, P.O3)}
  ${spikes}
  <ellipse cx="38" cy="27" rx="29" ry="16" fill="${P.h3}"/><ellipse cx="35" cy="21" rx="22" ry="8" fill="${P.h4}"/><ellipse cx="41" cy="37" rx="22" ry="5" fill="${P.h2}"/>
  <path d="M18,24 L25,28 L23,29 L30,33 L28,34 L21,30 L23,29 L17,25Z" fill="${P.R2}"/><path d="M42,25 L48,30 L46,31 L52,35 L50,36 L45,32 L47,31 L41,26Z" fill="${P.R2}"/><path d="M32,30 L36,34 L34,35Z" fill="${P.R1}"/>
  ${L(28, 36, walk ? -2 : 0, P.O2)}${st(29, walk ? -2 : 0)}${L(53, 61, walk ? 2 : 0, P.O2)}${st(54, walk ? 2 : 0)}
  <ellipse cx="68" cy="22" rx="11" ry="10" fill="${P.h3}"/><ellipse cx="66" cy="18" rx="7" ry="5" fill="${P.h4}"/>
  <path d="M59,14 L60,6 L66,11Z" fill="${P.h2}"/><path d="M66,15 L76,14 L76,17 L66,18Z" fill="${P.a}"/><rect x="70" y="18" width="4" height="3" fill="${P.r}"/>
  ${act ? `<path d="M76,22 C82,18 84,10 80,3 L76,5 C79,11 77,17 73,20Z" fill="${P.h3}"/><rect x="77" y="9" width="4" height="1" fill="${P.h2}"/><rect x="78" y="14" width="4" height="1" fill="${P.h2}"/><path d="M63,26 L74,25 L73,32 L64,31Z" fill="${P.Q}"/>`
        : `<path d="M75,21 C81,25 82,34 80,42 C79,46 75,46 74,43 L77,41 C78,35 76,29 72,26Z" fill="${P.h3}"/><rect x="77" y="31" width="4" height="1" fill="${P.h2}"/><rect x="77" y="36" width="4" height="1" fill="${P.h2}"/><path d="M64,27 L72,26 L72,28 L64,29Z" fill="${P.a}"/>`}
  <path d="M70,28 C73,34 78,35 82,32 L82,34 C77,38 71,36 69,30Z" fill="${P.w}"/></g>`); };

const EYE5 = [[0,0,'e'],[1,0,'e'],[2,0,'e'],[0,1,'i'],[1,1,'i'],[2,1,'e'],[0,2,'i'],[1,2,'e'],[2,2,'e'],[0,3,'e'],[1,3,'v'],[2,3,'v'],[0,4,'v'],[1,4,'v'],[2,4,'v']];
const at = (list, ox, oy) => list.map(([x, y, k]) => [x + ox, y + oy, k]);
const FACES = {
  bright: { eye: at(EYE5, 15, 24), dx: 9, mirror: [[12,30,'p'],[13,30,'p']], center: [[20,32,'U'],[21,32,'U']] },
  stern:  { eye: at(EYE5, 15, 25), dx: 9, mirror: [[13,22,'a'],[14,22,'a'],[15,23,'a'],[16,23,'a'],[17,24,'a']], center: [[19,32,'U'],[20,32,'U'],[21,32,'U'],[22,32,'U']] },
  smile:  { eye: [], dx: 0, mirror: [[14,27,'e'],[15,26,'e'],[16,26,'e'],[17,26,'e'],[18,27,'e'],[13,29,'p'],[14,29,'p'],[15,29,'p']], center: [[19,31,'U'],[20,32,'U'],[21,32,'U'],[22,31,'U']] },
  calm:   { eye: [[0,0,'a'],[1,0,'a'],[2,0,'a'],[0,1,'e'],[1,1,'e'],[2,1,'e'],[0,2,'i'],[1,2,'e'],[2,2,'e'],[0,3,'v'],[1,3,'v'],[2,3,'v']].map(([x, y, k]) => [x + 15, y + 25, k]), dx: 9, mirror: [], center: [[20,32,'U'],[21,32,'U']] },
  wisp:   { eye: [[0,0,'e'],[1,0,'e'],[2,0,'e'],[0,1,'i'],[1,1,'e'],[2,1,'e'],[0,2,'e'],[1,2,'e'],[2,2,'e'],[0,3,'e'],[1,3,'e'],[2,3,'e']].map(([x, y, k]) => [x + 17, y + 35, k]), dx: 6, mirror: [], center: [[20,42,'e'],[21,42,'e']] },
  goblin: { eye: [], dx: 0, mirror: [[13,18,'a'],[14,18,'a'],[15,18,'a'],[16,18,'a'],[17,18,'a'],[18,19,'a'],
      [14,19,'w'],[15,19,'w'],[16,19,'w'],[13,20,'w'],[14,20,'w'],[15,20,'w'],[16,20,'e'],[17,20,'e'],[13,21,'w'],[14,21,'w'],[15,21,'w'],[16,21,'e'],[17,21,'e'],[14,22,'w'],[15,22,'w'],[16,22,'w'],[17,22,'w'],
      [15,26,'e'],[16,26,'e'],[17,26,'w'],[18,26,'e'],[19,26,'e'],[20,26,'e'],[16,27,'e'],[17,27,'w'],[18,27,'e'],[19,27,'e'],[20,27,'e'],[18,28,'e'],[19,28,'e'],[20,28,'e']], center: [] },
  ghost:  { eye: [[0,0,'e'],[1,0,'e'],[2,0,'e'],[0,1,'r'],[1,1,'Y'],[2,1,'r'],[0,2,'e'],[1,2,'r'],[2,2,'e']].map(([x, y, k]) => [x + 15, y + 26, k]), dx: 9, mirror: [], center: [[19,31,'e'],[20,31,'e'],[21,31,'e'],[22,31,'e'],[20,32,'e'],[21,32,'e']] },
  jang:   { eye: [], dx: 0, mirror: [], center: [[16,25,'i'],[25,25,'i']] },
  toad:   { eye: [], dx: 0, mirror: [], center: [[12,8,'i'],[28,8,'i']] },
  beast:  { eye: [], dx: 0, mirror: [], center: [[16,11,'i'],[16,12,'e'],[16,13,'e'],[25,11,'i'],[25,12,'e'],[25,13,'e']] },
  shade:  { eye: [], dx: 0, mirror: [], center: [[16,18,'e'],[16,19,'e'],[17,18,'e'],[17,19,'e'],[25,18,'e'],[25,19,'e'],[24,18,'e'],[24,19,'e']] },
  bul:    { eye: [], dx: 0, mirror: [], center: [[72,18,'Y']] },
  fox:    { eye: [], dx: 0, mirror: [], center: [[62,11,'e'],[63,11,'e'],[64,11,'e'],[65,11,'r'],[66,10,'r'],[61,12,'r'],[62,12,'i'],[63,12,'g'],[64,12,'e'],[65,12,'r'],[62,13,'e'],[63,13,'g'],[64,13,'e'],
      [75,13,'e'],[76,13,'e'],[75,14,'e'],[68,17,'e'],[69,17,'e'],[70,17,'e'],[71,16,'e'],[56,15,'r'],[57,15,'r'],[56,17,'r'],[57,17,'r']] } };

  // ---- 밑그림 → 칸 글자 (비동기, 한 번만)
  const W = 42, H = 56, CELL = 6;
  // 여우구슬(작은 그림이라 직접 칸으로), 새 그림이 실패했을 때 art.js 그림에 맞춘 구미호 자리
  ART.BEAD = ART.build(['..FFF..', '.FIIIF.', 'FIIeIIF', 'FIIIIIF', 'FIIIIIF', '.FIIIF.', '..FFF..'], true, Object.assign({}, ART.PAL, { F: '#bff4ff', I: '#fffbe8', e: '#ffffff' }));
  ART.FOX_HIP = [5, 9]; ART.FOX_NOSE = [31, 5];
  if (!ART.SPR.jang.act) ART.SPR.jang.act = ART.SPR.jang.idle;
  // 새 요괴·마을 사람의 자리 그림 (새 그림을 굽지 못했을 때만 보인다)
  Object.assign(ART.SPR, { jangsan: ART.SPR.club, eoduk: ART.SPR.water, bul: ART.SPR.club, jumo: ART.SPR.mudang, smith: ART.SPR.pojol, hunjang: ART.SPR.seonbi, peddler: ART.SPR.seonbi, child: ART.SPR.mudang });
  const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (h1, h2, t) => { const a = hex2rgb(h1), b = hex2rgb(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  async function toGrid(svgText, P, W = 42, H = 56) {
    const KEYS = Object.keys(P), RGB = KEYS.map(k => hex2rgb(P[k]));
    const near = (r, g, b) => { let best = 0, bd = 1e9; RGB.forEach((c, i) => { const d = (c[0]-r)**2 + (c[1]-g)**2 + (c[2]-b)**2; if (d < bd) { bd = d; best = i; } }); return KEYS[best]; };
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText); await img.decode();
    const big = document.createElement('canvas'); big.width = W * CELL; big.height = H * CELL;
    const bg = big.getContext('2d'); bg.drawImage(img, 0, 0, big.width, big.height); const d = bg.getImageData(0, 0, big.width, big.height).data;
    let grid = [];
    for (let y = 0; y < H; y++) { const row = []; for (let x = 0; x < W; x++) { const cnt = {}; let empty = 0;
      for (let yy = 0; yy < CELL; yy++) for (let xx = 0; xx < CELL; xx++) { const q = ((y*CELL+yy)*big.width + x*CELL+xx)*4;
        if (d[q+3] < 128) { empty++; continue; } const k = near(d[q], d[q+1], d[q+2]); cnt[k] = (cnt[k]||0) + 1; }
      let best = '.', bn = empty; for (const k in cnt) if (cnt[k] > bn) { bn = cnt[k]; best = k; }
      for (const k of ['i', 'p', 'Y']) if ((cnt[k]||0) >= 10 && best !== '.') best = k;
      row.push(best); } grid.push(row); }
    const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H) ? grid[y][x] : '.';
    // 명암 단순하게 (시안 B)
    grid = grid.map(r => r.map(k => { const gname = GROUP[k]; if (!gname || gname === 'eye' || gname === 'skin') return k;
      const rr = RAMPS[gname]; if (rr.length >= 3 && k === rr[rr.length - 1]) return rr[rr.length - 2]; if (rr.length === 4 && k === rr[0]) return rr[1]; return k; }));
    for (let pass = 0; pass < 2; pass++) { const ng = grid.map(r => r.slice());
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = grid[y][x]; if (k === '.' || KEEP.has(k)) continue;
        let same = 0; const cnt = {};
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const n = at(x+dx, y+dy);
          if (n === k) same++; if (Math.abs(dx) + Math.abs(dy) === 1) cnt[n] = (cnt[n]||0) + 1; }
        if (!same) { let b2 = k, bn = 0; for (const n in cnt) if (cnt[n] > bn) { bn = cnt[n]; b2 = n; } ng[y][x] = b2; } }
      grid = ng; }
    return grid;
  }
  // ---- 칸 글자 → 게임 그림 {c, white, w, h} (동기: 색만 바꿔 다시 칠할 수 있다)
  function paint(grid, P, face, dy = 0) {
    const H = grid.length, W = grid[0].length;
    const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H) ? grid[y][x] : '.';
    const col = grid.map(r => r.map(k => k === '.' ? null : P[k]));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = grid[y][x]; if (k === '.' || KEEP.has(k)) continue;
      const gk = GROUP[k]; if (gk === 'eye' || gk === 'blush') continue;
      const up = at(x, y-1), lf = at(x-1, y), isE = n => GROUP[n] === 'eye' || GROUP[n] === 'blush';
      if ((up !== '.' && GROUP[up] !== gk && !isE(up)) || (lf !== '.' && GROUP[lf] !== gk && !isE(lf))) col[y][x] = mix(P[DEEP[gk]], '#120a14', 0.45); }
    if (face) { const F = FACES[face], put = (x, y, k) => { y += dy; if (y >= 0 && y < H && col[y][x]) col[y][x] = P[k]; };
      for (const [x, y, k] of F.eye) { put(x, y, k); put(x + F.dx, y, k); }
      for (const [x, y, k] of F.mirror) { put(x, y, k); put(W - 1 - x, y, k); }
      for (const [x, y, k] of F.center) put(x, y, k); }
    const PW = W + 2, PH = H + 2, c = document.createElement('canvas'); c.width = PW; c.height = PH;
    const g = c.getContext('2d'), im = g.createImageData(PW, PH);
    const set = (x, y, hex) => { im.data.set([...hex2rgb(hex), 255], (y * PW + x) * 4); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (col[y][x]) set(x+1, y+1, col[y][x]);
    for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) { if (at(x, y) !== '.') continue;
      if ([at(x+1, y), at(x, y+1), at(x-1, y), at(x, y-1)].some(k => k !== '.')) set(x+1, y+1, '#140c14'); }
    g.putImageData(im, 0, 0);
    const wc = document.createElement('canvas'); wc.width = PW; wc.height = PH;
    const wg = wc.getContext('2d'); wg.drawImage(c, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#ffffff'; wg.fillRect(0, 0, PW, PH);
    return { c, white: wc, w: PW, h: PH };
  }

  const HUN = { hat:'band', topknot:true, body:['w','x'], vest:['j','k','K2'], belt:['J','K'], sleeve:['w','x'], cuff:'k', hold:'sword', pouch:true };
  const POJ = { hat:'jeollip', body:['k','K2'], vest:['r','q','Q'], badge:true, belt:['r','q'], sleeve:['k','K2'], cuff:'w', hold:'spear' };
  const MUD = { hat:'gokkal', body:['w','x'], skirt:true, long:true, vest:['j','k','K2'], belt:['Y','G'], sleeve:['w','x'], saekdong:true, cuff:'w', hold:'bells' };
  const SEO = { hat:'gat', body:['o2','o3','o1'], long:true, belt:['r','q'], sleeve:['o1','o2'], cuff:'o1', hold:'book', tassel:true };
  const FR = { idle: {}, walk: { walk: true }, act: { act: true } };
  const BOB = 1; // 걷기 그림에서 몸이 올라간 칸 수 (6px ÷ 6)
  const ready = {};
  (async () => {
    const P = BASE, people = { hunter: [HUN, 'bright'], pojol: [POJ, 'stern'], mudang: [MUD, 'smile'], seonbi: [SEO, 'calm'] };
    for (const k in people) { const [o, face] = people[k]; ready[k] = { face };
      for (const f in FR) ready[k][f] = await toGrid(person(P, Object.assign({ noface: true }, o, FR[f])), P); }
    const wg = { idle: await toGrid(wisp(P, true), P), idle2: await toGrid(wisp(P, true, true), P) };
    const cg = { idle: await toGrid(dokkaebi(P, true), P), act: await toGrid(dokkaebi(P, true, true), P), walk: await toGrid(dokkaebi(P, true, false, true), P) };
    const ppl = (k, pal) => ({ idle: paint(ready[k].idle, pal, ready[k].face), walk: paint(ready[k].walk, pal, ready[k].face, -BOB), act: paint(ready[k].act, pal, ready[k].face) });
    for (const k of ['pojol', 'mudang', 'seonbi']) ART.SPR[k] = ppl(k, BASE);
    ART.SPR.wisp = { idle: paint(wg.idle, BASE, 'wisp'), idle2: paint(wg.idle2, BASE, 'wisp'), float: 3 };
    ART.SPR.club = { idle: paint(cg.idle, BASE, 'goblin'), act: paint(cg.act, BASE, 'goblin'), walk: paint(cg.walk, BASE, 'goblin', -1) };
    const gg = { idle: await toGrid(ghost(P), P), act: await toGrid(ghost(P, true), P), walk: await toGrid(ghost(P, false, true), P) };
    ART.SPR.water = { idle: paint(gg.idle, BASE, 'ghost'), act: paint(gg.act, BASE, 'ghost'), walk: paint(gg.walk, BASE, 'ghost'), float: 2 };
    const jg = { idle: await toGrid(jangPost(P), P), act: await toGrid(jangPost(P, true), P), walk: await toGrid(jangPost(P, false, true), P) };
    ART.SPR.jang = { idle: paint(jg.idle, BASE, 'jang'), act: paint(jg.act, BASE, 'jang'), walk: paint(jg.walk, BASE, 'jang', -2) };
    const tg = { idle: await toGrid(toadBody(P), P, 42, 34), act: await toGrid(toadBody(P, true), P, 42, 34), walk: await toGrid(toadBody(P, false, true), P, 42, 34) };
    ART.SPR.toad = { idle: paint(tg.idle, BASE, 'toad'), act: paint(tg.act, BASE, 'toad', -5), walk: paint(tg.walk, BASE, 'toad', -3) };
    const fb = await toGrid(foxBody(P), P, 78, 46), fw = await toGrid(foxBody(P, true), P, 78, 46), ft = await toGrid(foxTail(P), P, 24, 40);
    ART.SPR.fox = { idle: paint(fb, BASE, 'fox'), walk: paint(fw, BASE, 'fox') }; ART.TAIL = paint(ft, BASE, null);
    ART.FOX_HIP = [11, 22]; ART.FOX_NOSE = [79, 9]; // 바깥선 1칸을 더한 그림 기준
    const js = { idle: await toGrid(jangsan(P), P, 42, 44), act: await toGrid(jangsan(P, true), P, 42, 44), walk: await toGrid(jangsan(P, false, true), P, 42, 44) };
    ART.SPR.jangsan = { idle: paint(js.idle, BASE, 'beast'), act: paint(js.act, BASE, 'beast', -4), walk: paint(js.walk, BASE, 'beast', -1) };
    const ed = { idle: await toGrid(eoduk(P), P, 42, 56), act: await toGrid(eoduk(P, true), P, 42, 56), walk: await toGrid(eoduk(P, false, true), P, 42, 56) };
    ART.SPR.eoduk = { idle: paint(ed.idle, BASE, 'shade'), act: paint(ed.act, BASE, null), walk: paint(ed.walk, BASE, 'shade'), float: 2 };
    if (window.BUL5) { // 쇳물 불가사리 (bul5.js, 칸마다 직접 찍은 그림): 숨쉬기 4장, 걷기 2장, 포효 4장
      const B = window.BUL5, mk = s => { const rows = s.split('|'), h = rows.length, c = document.createElement('canvas'); c.width = B.W; c.height = h;
        const g = c.getContext('2d'), im = g.createImageData(B.W, h);
        rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const k = r[x]; if (k !== '.') im.data.set([...hex2rgb(B.pal[B.keys.indexOf(k)]), 255], (y * B.W + x) * 4); } });
        g.putImageData(im, 0, 0);
        const wc = document.createElement('canvas'); wc.width = B.W; wc.height = h; const wg = wc.getContext('2d');
        wg.drawImage(c, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#ffffff'; wg.fillRect(0, 0, B.W, h);
        return { c, white: wc, w: B.W, h }; };
      const F = B.frames, idles = F.idle.map(mk), roars = F.roar.map(mk), walks = F.walk.map(mk);
      ART.SPR.bul = { idle: idles[0], idles, act: roars[3], roars, walk: walks[1], walks };
    } else {
      const bb = { idle: await toGrid(bulBody(P), P, 84, 52), act: await toGrid(bulBody(P, true), P, 84, 52), walk: await toGrid(bulBody(P, false, true), P, 84, 52) };
      ART.SPR.bul = { idle: paint(bb.idle, BASE, 'bul'), act: paint(bb.act, BASE, null), walk: paint(bb.walk, BASE, 'bul') };
    }
    // 마을 사람: 주모, 대장장이, 훈장, 보부상, 길 잃은 아이
    const NPC = { jumo: [{ hat:'none', topknot:true, body:['w','x'], long:true, skirt:true, vest:['o1','o2','o3'], belt:['r','q'], sleeve:['o1','o2'], cuff:'w' }, 'smile'],
      smith: [{ hat:'band', body:['M','N'], vest:['J','K','K'], belt:['K','E'], sleeve:['M','N'], cuff:'K', hold:'hammer' }, 'stern'],
      hunjang: [{ hat:'gat', body:['w','x','w'], long:true, belt:['y','x'], sleeve:['w','x'], cuff:'w', hold:'book', beard:true }, 'calm'],
      peddler: [{ hat:'gat', body:['M','N','M'], long:true, belt:['J','K'], sleeve:['M','N'], cuff:'w', hold:'pack' }, 'bright'],
      child: [{ hat:'none', topknot:true, body:['Y','G'], belt:['r','q'], sleeve:['r','q'], cuff:'w' }, 'bright'] };
    for (const k in NPC) { const [o, face] = NPC[k]; ready[k] = { face };
      for (const f of ['idle', 'walk', 'act']) ready[k][f] = await toGrid(person(P, Object.assign({ noface: true }, o, FR[f])), P);
      ART.SPR[k] = ppl(k, BASE); }
    // 사냥꾼: 장비 색(A 옷, X 칼날, C 부적)으로 조끼·칼·주머니를 다시 칠한다
    const old = ART.hunter, cache = {}, sh = ART.shade;
    ART.hunter = colors => {
      const key = JSON.stringify(colors); if (cache[key]) return cache[key];
      const pal = Object.assign({}, BASE);
      if (colors.A && colors.A.toLowerCase() !== '#e8e2d0') { pal.j = sh(colors.A, 0.12); pal.k = sh(colors.A, -0.25); pal.K2 = sh(colors.A, -0.5); }
      if (colors.X) { pal.m1 = sh(colors.X, 0.3); pal.m2 = sh(colors.X, -0.3); }
      if (colors.C) { pal.C1 = colors.C; pal.C2 = sh(colors.C, -0.45); }
      return cache[key] = ppl('hunter', pal);
    };
    if (window.YO5) { // 애니풍 구미호(은빛)·도깨비·물귀신·도깨비불·어둑시니·장승·두꺼비·장산범 (yo5.js, 칸마다 직접 찍은 그림): 숨쉬기 4장, 공격 4장
      const rle = (B, str) => { const rows = str.split('|'), h = rows.length, c = document.createElement('canvas'); c.width = B.W; c.height = h;
        const g = c.getContext('2d'), im = g.createImageData(B.W, h), rgb = B.pal.map(hex2rgb);
        rows.forEach((r, y) => { let i = 0, x = 0; while (i < r.length) { const ch = r[i++]; let n = ''; while (i < r.length && r[i] >= '0' && r[i] <= '9') n += r[i++];
          const k = n ? +n : 1; if (ch !== '.') { const v = rgb[B.keys.indexOf(ch)]; for (let j = 0; j < k; j++) im.data.set([...v, 255], (y * B.W + x + j) * 4); } x += k; } });
        g.putImageData(im, 0, 0);
        const wc = document.createElement('canvas'); wc.width = B.W; wc.height = h; const wg = wc.getContext('2d');
        wg.drawImage(c, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#ffffff'; wg.fillRect(0, 0, B.W, h);
        return { c, white: wc, w: B.W, h }; };
      const Y5 = window.YO5, fr = (B, k) => B.frames[k].map(t => rle(B, t));
      const d = { idles: fr(Y5.dok, 'idle'), atks: fr(Y5.dok, 'atk') };
      ART.SPR.club = { idle: d.idles[0], idles: d.idles, act: d.atks[2], acts: d.atks, walk: d.idles[2] };
      const m = { idles: fr(Y5.mul, 'idle'), atks: fr(Y5.mul, 'atk') };
      ART.SPR.water = { idle: m.idles[0], idles: m.idles, act: m.atks[1], acts: m.atks, walk: m.idles[2], float: 2 };
      const F = Y5.fox, tl = k => F.tails[k].map(f => f.map(t => rle(F, t)));
      ART.SPR.fox = { v5: true, idle: rle(F, F.frames.idle[0]), idles: fr(F, 'idle'), atks: fr(F, 'atk'), tails: { idle: tl('idle'), atk: tl('atk') } };
      // 도깨비불·어둑시니·장승 귀신·두꺼비·장산범: 게임 크기 그대로 그린 애니풍 (숨쉬기 4장, 공격 4장)
      for (const [k, fl] of [['wisp', 3], ['eoduk', 2], ['jang', 0], ['toad', 0], ['jangsan', 0]]) if (Y5[k]) {
        const idles = fr(Y5[k], 'idle'), acts = fr(Y5[k], 'atk');
        ART.SPR[k] = { idle: idles[0], idles, act: acts[2], acts, walk: idles[2] };
        if (fl) ART.SPR[k].float = fl;
      }
      const Y6 = window.YO6 || {}; // 용소 계곡 영노·두억시니, 세 번째 보스 이무기 (yo6.js)
      for (const [k, fl] of [['yeongno', 3], ['dueok', 0]]) if (Y6[k]) {
        const idles = fr(Y6[k], 'idle'), acts = fr(Y6[k], 'atk');
        ART.SPR[k] = { idle: idles[0], idles, act: acts[2], acts, walk: idles[2] };
        if (fl) ART.SPR[k].float = fl;
      }
      if (Y6.imugi) { const idles = fr(Y6.imugi, 'idle'), acts = fr(Y6.imugi, 'atk'), dives = Y6.imugi.frames.dive ? fr(Y6.imugi, 'dive') : acts;
        ART.SPR.imugi = { idle: idles[0], idles, act: acts[2], acts, dives, walk: idles[2] }; }
      const Y9 = window.YO9 || {}; // 설령 창귀·삼목구, 네 번째 보스 산군 (yo9.js)
      if (Y9.changgwi) for (const [k, fl] of [['changgwi', 2], ['sammokgu', 0]]) if (Y9[k]) {
        const idles = fr(Y9[k], 'idle'), acts = fr(Y9[k], 'atk');
        ART.SPR[k] = { idle: idles[0], idles, act: acts[2], acts, walk: idles[2] };
        if (fl) ART.SPR[k].float = fl;
      }
      const Y11 = window.YO11 || {}; // 구미호 150칸판 (yo11.js): 남은 꼬리 수(1~9)마다 서기·여우불(atk)·할퀴기(claw) 4장씩. 108장이라 처음 쓸 때 만든다
      if (Y11.fox2) { const B = Y11.fox2, memo = {};
        const get = (k, n, i) => memo[k + n + '_' + i] || (memo[k + n + '_' + i] = rle(B, B.frames[k][n][i]));
        ART.SPR.fox = { v6: true, idle: get('idle', 9, 0), get, near: B.near }; }
      const Y10 = window.YO10 || {}; // 넓힌 땅의 강철이·독각귀 (yo10.js)
      for (const k of ['gangcheol', 'dokgak']) if (Y10[k]) {
        const idles = fr(Y10[k], 'idle'), acts = fr(Y10[k], 'atk');
        ART.SPR[k] = { idle: idles[0], idles, act: acts[2], acts, walk: idles[1] };
      }
      if (Y9.sangun) { const idles = fr(Y9.sangun, 'idle'), acts = fr(Y9.sangun, 'atk'), roars = fr(Y9.sangun, 'roar');
        ART.SPR.sangun = { idle: idles[0], idles, act: acts[2], acts, roars, walk: idles[2] }; }
      const Y12 = window.YO12 || {}; // 새 요괴 16종 (yo12.js, 코덱스 원화에서 만든 그림): 위의 옛 그림을 덮어쓴다. 떠 있는 높이(float)는 옛 그림 값을 그대로 쓴다
      for (const [k, key] of [['wisp', 'wisp'], ['toad', 'toad'], ['dok', 'club'], ['jang', 'jang'], ['jangsan', 'jangsan'], ['eoduk', 'eoduk'], ['dokgak', 'dokgak'], ['yeongno', 'yeongno'],
        ['dueok', 'dueok'], ['gangcheol', 'gangcheol'], ['changgwi', 'changgwi'], ['sammokgu', 'sammokgu'], ['mul', 'water'], ['imugi', 'imugi'], ['sangun', 'sangun']]) if (Y12[k]) {
        const idles = fr(Y12[k], 'idle'), acts = fr(Y12[k], 'atk'), old = ART.SPR[key] || {};
        if (k === 'mul') for (const sp of [...idles, ...acts]) for (const n of ['c', 'white']) { // 물귀신 원화만 왼쪽을 본다: 다른 요괴처럼 오른쪽을 보게 뒤집는다
          const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.translate(sp.w, 0); g.scale(-1, 1); g.drawImage(sp[n], 0, 0); sp[n] = c; }
        const s = { idle: idles[0], idles, act: acts[key === 'water' ? 1 : 2], acts, walk: idles[2] };
        if (old.float) s.float = old.float;
        if (k === 'imugi') s.dives = Y12.imugi.frames.dive ? fr(Y12.imugi, 'dive') : acts; // 솟구치기
        if (k === 'sangun') s.roars = Y12.sangun.frames.roar ? fr(Y12.sangun, 'roar') : acts; // 포효
        ART.SPR[key] = s;
      }
      // 새 지역 요괴 (yo13.js, 코덱스 원화에서 만든 그림): 들어 있는 것만 끼우고, 없는 것은 아래 임시 그림으로 버틴다
      const HIT13 = { geuseun: 74, inmyeon: 80, samjok: 64, jangja: 50, ineo: 76, datbal: 84, yagwang: 84 }; // 임시 그림일 때의 키: 맞는 높이가 바뀌지 않게 남긴다
      const FLOAT13 = { geuseun: 2, inmyeon: 8, ineo: 2 }; // 떠 있는 높이도 임시 그림 때 값 그대로
      for (const [k, B] of Object.entries(window.YO13 || {})) { const fr13 = n => B.frames[n].map(t => rle(B, t)), idles = fr13('idle'), acts = fr13('atk');
        ART.SPR[k] = { idle: idles[0], idles, act: acts[2], acts, walk: idles[2] };
        if (FLOAT13[k]) ART.SPR[k].float = FLOAT13[k];
        ART.SPR[k].hitH = HIT13[k];
        if (B.frames.dive) ART.SPR[k].dives = fr13('dive'); }
      if (Y12.bul) { const idles = fr(Y12.bul, 'idle'), atks = fr(Y12.bul, 'atk'), walks = fr(Y12.bul, 'walk'); // 불가사리: 공격 그림은 돌진 예고·들이받기(옛 포효 자리), 걷기 4장
        ART.SPR.bul = { idle: idles[0], idles, act: atks[3], roars: atks, walk: walks[1], walks }; }
    }
    // 그림이 아직 없으면 비슷한 요괴 그림으로 버틴다
    for (const [k, base] of [['yeongno', 'wisp'], ['dueok', 'jang'], ['imugi', 'water'], ['changgwi', 'water'], ['sammokgu', 'jangsan'], ['sangun', 'jangsan'], ['gangcheol', 'sammokgu'], ['dokgak', 'dueok']]) if (!ART.SPR[k] && ART.SPR[base]) ART.SPR[k] = ART.SPR[base];
    // 장승골 요괴 임시 그림 (placeholder): 새 그림이 ART.SPR에 먼저 들어와 있으면 쓰지 않는다
    const dyed = (set, col) => { const memo = new Map(), one = sp => { if (memo.has(sp)) return memo.get(sp); const c = document.createElement('canvas'); c.width = sp.w; c.height = sp.h; const g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, sp.w, sp.h); const o = { ...sp, c }; memo.set(sp, o); return o; };
      return Object.fromEntries(Object.entries(set).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => x && x.c ? one(x) : x) : v && v.c ? one(v) : v])); };
    for (const [k, base, col, add] of [['geuseun', 'eoduk', 'rgba(16,40,34,0.55)'], ['inmyeon', 'yeongno', 'rgba(190,70,120,0.5)', { float: 8 }], ['samjok', 'sammokgu', 'rgba(226,64,24,0.5)'],
      ['jangja', 'toad', 'rgba(96,84,40,0.6)'], ['datbal', 'dokgak', 'rgba(196,120,40,0.5)'], ['ineo', 'water', 'rgba(40,190,180,0.45)'], ['yagwang', 'club', 'rgba(255,170,40,0.5)'], ['dalgyal', 'water', 'rgba(250,244,228,0.8)'], ['palcheok', 'jang', 'rgba(228,232,244,0.6)'],
      ['dungap', 'sammokgu', 'rgba(120,104,92,0.6)'], ['mongdal', 'changgwi', 'rgba(70,96,180,0.5)'], ['geolgwi', 'toad', 'rgba(214,150,96,0.6)']]) if (!ART.SPR[k] && ART.SPR[base]) ART.SPR[k] = { ...dyed(ART.SPR[base], col), ...add, placeholder: true };
    if (window.BARAM_SPR) window.BARAM_SPR(ART.SPR, dyed); // 바람섬 요괴 임시 그림 (foes-baram.js)
    if (window.HWANGCHEON_SPR) window.HWANGCHEON_SPR(ART.SPR, dyed); // 황천나루 요괴 임시 그림 (foes-hwangcheon.js)
    if (window.GUREUM_SPR) window.GUREUM_SPR(ART.SPR, dyed); // 구름재 요괴 임시 그림 (foes-gureum.js)
    if (window.PALACE_SPR) window.PALACE_SPR(ART.SPR, dyed); // 우물골 요괴 임시 그림 (foes-palace.js)
    if (window.VILLAGE_SPR) window.VILLAGE_SPR(ART.SPR); // 마을 새 요괴 임시 그림 (foes-villages.js)
    if (window.MOTION) await MOTION.install(ART.SPR); // 새 요괴 22종과 보스의 걷기·공격 그림 (motion.js): 위의 임시 그림을 바꾼다
    if (window.DENSE) DENSE.attach(ART.SPR, ['club', 'toad', 'wisp', 'jang', 'jangsan', 'eoduk', 'dokgak', 'yeongno', 'dueok', 'gangcheol', 'changgwi', 'sammokgu', 'bul', 'imugi', 'sangun', 'geuseun', 'inmyeon', 'samjok', 'jangja', 'ineo', 'datbal', 'ogong', 'yagwang']); // 두 배 촘촘한 그림 (dense.js)
    ART.HEAD_BOX = [8, 6, 28, 28]; // 사냥꾼 그림에서 얼굴 부분 (창의 초상화용)
    if (window.PPL6) { // 사람 다섯 네 방향 애니풍 (people6.js, siaan15·16 시안에서 뽑음): 방향마다 서기·걷기·동작 4장
      const P6 = window.PPL6, rgbH = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
      const hsl = h => { const [r, g, b] = rgbH(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
        if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [hh * 60 < 0 ? hh * 60 + 360 : hh * 60, s, l]; };
      const fromHsl = (hh, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = l - c / 2;
        const [r, g, b] = hh < 60 ? [c, x, 0] : hh < 120 ? [x, c, 0] : hh < 180 ? [0, c, x] : hh < 240 ? [0, x, c] : hh < 300 ? [x, 0, c] : [c, 0, x];
        return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(1, v + m)) * 255).toString(16).padStart(2, '0')).join(''); };
      // 같은 재료의 색을 새 색으로: 색조는 새 색, 밝기는 원래 그늘 차이를 그대로, 채도는 원래 비율대로
      const tint = (c, from, to) => { const [, s0, l0] = hsl(from), [h1, s1, l1] = hsl(to), [, s, l] = hsl(c);
        return fromHsl(h1, Math.min(1, s0 ? s * s1 / s0 : s1), Math.max(0.04, Math.min(0.97, l + (l1 - l0)))); };
      const mk = (B, pal, str) => { const rows = str.split('|'), h = rows.length, c = document.createElement('canvas'); c.width = B.W; c.height = h;
        const g = c.getContext('2d'), im = g.createImageData(B.W, h), rgb = pal.map(rgbH);
        rows.forEach((r, y) => { let i = 0, x = 0; while (i < r.length) { const ch = r[i++]; let n = ''; while (i < r.length && r[i] >= '0' && r[i] <= '9') n += r[i++];
          const k = n ? +n : 1; if (ch !== '.') { const v = rgb[ch.charCodeAt(0) - 0x100]; for (let j = 0; j < k; j++) im.data.set([...v, 255], (y * B.W + x + j) * 4); } x += k; } });
        g.putImageData(im, 0, 0);
        const wc = document.createElement('canvas'); wc.width = B.W; wc.height = h; const wg = wc.getContext('2d');
        wg.drawImage(c, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#ffffff'; wg.fillRect(0, 0, B.W, h);
        return { c, white: wc, w: B.W, h, by: B.by }; };
      const build = (B, pal) => { const dirs = {};
        for (const d of ['down', 'up', 'left', 'right']) { dirs[d] = {}; for (const k of ['idle', 'walk', 'atk', 'cast']) if (B.frames[d][k]) dirs[d][k] = B.frames[d][k].map(t => mk(B, pal, t)); }
        return { v6: true, dirs, idle: dirs.down.idle[0], idles: dirs.down.idle, walk: dirs.down.walk[1], act: dirs.down.atk[1], bw: B.bw, th: B.th || B.H - B.by }; };
      const N8 = window.NPC8 || {}; // 새 NPC 8명 (npc8.js). 이 파일을 빼면 people6.js의 옛 그림으로 돌아간다
      for (const k of ['pojol', 'seonbi', 'mudang', 'jumo', 'hunjang', 'smith', 'peddler', 'child']) { const B = N8[k] || P6[k]; if (B) ART.SPR[k] = build(B, B.pal); }
      for (const [k, B] of Object.entries(window.NPC13 || {})) ART.SPR[k] = build(B, B.pal); // 새 지역 NPC (npc13.js)
      for (const [k, old] of Object.entries({ sogeumjang: 'peddler', haenyeo: 'jumo', sagong: 'hunjang', halmeom: 'jumo', seolpi: 'peddler', bongsu: 'smith', sangin: 'peddler', ureong: 'jumo', chasa: 'seonbi', samchun: 'jumo', dolchaengi: 'smith', halmang: 'mudang', seomsagong: 'hunjang', umulji: 'hunjang', sanggung: 'mudang', napal: 'peddler', jongjigi: 'hunjang', mago: 'mudang', namukkun: 'peddler', gangnim: 'pojol', hallakgungi: 'mudang', hwangsagong: 'hunjang' })) { const B = (window.NPC9 || {})[k] || (window.NPC10 || {})[k]; ART.SPR[k] = B ? build(B, B.pal) : ART.SPR[old]; } // 세 마을 주민 아홉 명 (npc9.js)과 바람섬·우물골·구름재·황천나루 주민 13명 (npc10.js). 파일을 빼면 예전에 빌려 쓰던 그림
      if (P6.hunter) { const LK = window.HUNTER_LOOKS || {}, cache6 = {}, J0 = '#5c94de', S0 = '#b4c2dc';
        ART.hunter = colors => { // 전직 모습(hunter-looks.js)과 장비 색으로 굽는다. 아직 그림이 없는 전직은 견습 사냥꾼, 파일을 빼면 people6.js의 옛 그림
          const look = LK[colors.look] ? colors.look : 'hunter', HB = LK[look] || P6.hunter, key = JSON.stringify({ ...colors, look }); if (cache6[key]) return cache6[key];
          const recA = colors.A && colors.A.toLowerCase() !== '#e8e2d0', recX = !!colors.X;
          const pal = HB.pal.map((c, i) => HB.grp[i] === 'j' && recA ? tint(c, J0, colors.A) : HB.grp[i] === 'S' && recX ? tint(c, S0, colors.X) : c);
          return cache6[key] = Object.assign(build(HB, pal), { head: HB.head }); };
        ART.HEAD_BOX = [17, 4, 30, 30]; }
    }
    ART.V4 = true; ART.READY = true; void old;
  })().catch(e => { ART.READY = true; console.warn('v4 그림을 굽지 못해 art.js 그림을 씁니다', e); });
  setTimeout(() => { ART.READY = true; }, 6000); // 아주 느린 기기에서도 6초 넘게 막지 않는다
})();
