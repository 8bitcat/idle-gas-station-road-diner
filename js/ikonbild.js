// Road Diner – ikonerna (12×12 bildpunkter), pratbubblorna och effekterna. Varje ikon är en liten karta där bokstaven
// är en färg i paletten; konturen läggs på av sig själv.
import { A, bild, R, VIT, KONT } from './konst.js';

const FARG = { w: VIT, f: R.kram[1], c: R.kram[2], C: R.kram[3], k: KONT, a: R.gul[0], b: R.gul[1], d: R.gul[2], e: R.gul[3], r: R.rod[0], s: R.rod[1], t: R.rod[2], u: R.rod[3],
  1: R.krom[0], 2: R.krom[1], 3: R.krom[2], 4: R.krom[3], 5: R.krom[4], g: R.gron[0], h: R.gron[1], i: R.gron[2], j: R.gron[3], l: R.tur[0], m: R.tur[1], n: R.tur[2], o: R.tur[3],
  x: R.bla[0], y: R.bla[1], z: R.bla[2], Z: R.bla[3], p: R.rosa[0], P: R.rosa[1], Q: R.rosa[2], O: R.rosa[3], q: R.tra[0], B: R.tra[1], D: R.tra[2], E: R.tra[3], N: R.tra[4],
  F: R.glas[0], G: R.glas[1], H: R.glas[2], I: R.glas[3], M: R.dack[0], K: R.dack[1], L: R.dack[2], v: R.lila[0], V: R.lila[1], W: R.lila[2], S: 0xf8c8a0, T: 0xdc9a62, X: 0x6a4028, Y: 0x8a5a38 };
const KARTA = {
  mynt: '............/....bbbb..../...baaabd.../..baabbbde../..babeebbde./..abeabbbde./..abeabebde./..abbeebbde./..babbbbdde./...bbbbdde../....ddeee...',
  gem: '............/............/...llllmm.../..lwwlmmnn../.lwllmmmnno./.lllmmmnnoo./..mmmnnnoo../...mmnnoo.../....mnoo..../.....oo.....',
  stjarna: '............/.....aa...../.....ab...../....aabb..../.aaaabbbbdd./..aabbbbdd../...abbbdd.../...abbbdd.../..aabddbdd../..abd..ddd../..d......e..',
  stjarnaTom: '............/.....22...../.....23...../....2233..../.2222333344./..22333344../...233344.../...233344.../..22344344../..234..444../..4......5..',
  pump: '............/...ffff...../...fssf...../..rsssst..../..swwwwt5.../..swkwwt.5../..swwwwt.5../..sssstt.5../..stttut5.../..stttut..../..stttuu..../.222233333..',
  kassa: '............/....lmmn..../....lggn..../....nnno..../..21111123../..2t2i2z23../..21111123../.2222222233./.3bbbbbbd34./.3333333344./.4444444445.',
  diner: '............/.....aa...../....aabb..../..qqqqqqBD../..NbNNNNbN../..qqBBBBDD../..NNNNbNNN../..qqBBBBDD../..NNNNNNNN../.w11111122c./..ccccccCC..',
  kaffe: '....1..1..../...1..1...../....1..1..../..EEEEEE..../.wNNNNNNwww./.wwwwwwfc.w./.wwsssffc.w./.wwwsfffcww./..wwffcc..../...wfcc...../.1111112233.',
  burgare: '............/....qqqB..../...qwqBwBD../..qBBwBBBBD./..gghhhhhii./..sbsssbstt./..NEEEEEEN../..NNNNNNNN../..BBBBBBBD../...DDDDDD...',
  paj: '............/......ww..../.....wwfc.../...qqwfqB.../..qBqBqBqBD./.qsBssBssBDE/.BqBqBqBqBDE/..DDDDDDDE../..12222233../...333344...',
  shake: '......st..../......s...../....wws...../...wwwwc..../..wPwPwPc.../..pPPPPPQ.../..pPPPPPQ.../...pPPPQ..../...pPPPQ..../...pPPQO..../....2233..../...122334...',
  pannkaka: '............/....aab...../...qaabBB.../..qqBabBBD../..EBBBbbDE../..qqBBBbBD../..EBBBBbDE../..qqBBBBBD../.1EEEEEEEE3./..11222233..',
  kiosk: '............/....t......./....s.b...../...rs.ab..../...sshbab.../..rssthbe.../..ssstjhg.../..tsstjhj.../...ttuihj.../..DDDDDDDD../..qBBBBBDE..',
  verkstad: '............/...2....2.../..12....23../..12....23../..122..233../...1222233../....2233..../....2233..../....2333..../...122333.../...2.33.4../............',
  dack: '............/....MMMM..../..MMKKKKLL../..MKLLLLKL../.MKL1222LKL./.MKL2352LLL./.MKL2532LLL./.MKL2223LLL./..KLLLLLLL../..KKLLLLLL../....LLLL....',
  ladd: '......aaa.../.....aab..../....aab...../...aabbb..../..aabbbbd.../.....bbd..../....bbd...../....bd....../...bd......./...d......../............',
  lastbil: '............/.wwwwwww..../.wfffffcrss./.wffffFcsGGs/.wsssssusGGt/.wbbbbbesstt/.cccccccsttb/.5L25555L25./..KLK...KLK./...K.....K..',
  personal: '....ssss..../...srssst.../...XSSSSXs../...XkSSkX.../...SSSSST.../....SssT..../...yzzzzZ.../..yybzzbZZ../..SzzzzzZT../...zzzZZZ.../...ZZ..ZZ.../...NN..NN...',
  karta: '............/..ff..cc..../.fwffcccCff./.fhwfgccCcf./.fhhfcbbCsf./.fwbbbccsssf/.fbffcccCsf./.fGGfcgcCcf./.fGGwcccChf./.wffwccccCf./...ff.cc....',
  mal: '..D........./..Bss..ss.../..Brsssstt../..Bswswstu../..Bwswsttu../..Bswswstu../..Bss..ttu../..B......u../..B........./..B........./.qBE......../.DDEE.......',
  gava: '...bb..bb.../..b.db.b.d../...bbbbbd.../.rsssabssst./.sttbabbttu./.tuuubbuuuu./.rssabdssst./.sttabdtttu./.sttabdtttu./.sttabdtttu./.uuuddeuuuu.',
  butik: '....DDDD..../...D....E.../..lDllllEo../..mmmmmmno../..mwwwwwno../..mwsssfno../..mwwwwfno../..mwsssfno../..mmmmmnno../..nnnnnnoo../..oooooooo..',
  kugge: '....2..2..../..2222233.../..12222334../.22245422334/..225..5233./..224..4233./.22225422334/..22222334../..2333333.../....3..4....',
  vanner: '............/..XXX.dbb.../.XXYX.bbbb../.XSSS.bSSb../.XkSk.SkSk../..SSS.SSST../...S...S..../.stttlmnn.../rsttulmnno../SstTulmnnT../.sttulmnno../............',
  flerspel: '............/............/...vVVVVW.../..vVVVVVVW../.vVwVVVVsVW./.vwwwVVbVhW./.VVwVVVVyVW./.VVVWWWWVVW./.VVW....WVW./..W......W..',
  las: '............/....2222..../...21..33.../...2....3.../...2....3.../..abbbbbde../..abbeebde../..abekkede../..abbekbde../..abbbbdde../..ddddeeee..',
  bock: '............/.........g../........ghi./.......ghi../.g....ghi.../.hg..ghi..../.ihgghi...../..ihhi....../...ii......./............',
  klocka: '....tttt..../..twwwwwfu../..wwwkwwfc../.twwwkwwwfu./.wwwwkwwwfc./.wwwwkkkwfc./.twwwwwwwcu./..wwwwwwfc../..tfwwwccu../....tuuu....',
  boost: '.....r....../....rss...../....wwf...../...wwffc..../...wGHfc..../...wHIfc..../..swwffcu.../.sswwffcuu../.su.tuu.uu../....aab...../....abd...../.....b......',
  notis: '.....bb...../....aabb..../...aabbdd.../...abbbdd.../...abbbdd.../..aabbbbdd../..abbbbbde../.aabbbbbdde./.dddddddeee./.....de.....',
  ljud: '............/.....1..z.../....12...z../.11122.z.z../.12222..zz../.12223..zz../.23333.z.z../....33...z../.....3..z...',
  musik: '............/....zyyyyy../....yzzzzz../....y....z../....y....z../....y....z../..yyy..yyz../.yyzz.yyzz../.yzzZ.yzzZ../..ZZ...ZZ...',
  rok: '............/.....111..../...1111122../..111122223./..11222223../.1112222233./.1222222333./.2222333334./..33334444..',
  droppe: '.....s....../.....s....../....rst...../....sst...../...rsstt..../..rrssttt.../..rwssttu.../..rsssttu.../..ssstttu.../...ttuuu..../............',
  diesel: '.....h....../.....h....../....ghi...../....hhi...../...ghhii..../..gghhiii.../..gwhhiij.../..ghhhiij.../..hhhiiij.../...iijjj..../............',
  plus: '............/....ggh...../....ghi...../....ghi...../.gggghhhhi../.ghhhhhiii../.iiihhiijj../....hii...../....hii...../....ijj.....',
  pil: '.....gg...../....gghh..../...gghhii.../..gghhhiii../.gghhhhhiij./....ghhi..../....ghhi..../....iijj..../....ghhi..../....ghii..../....jjjj....',
  krona: '............/.....aa...../.b...ab...d./.ab..bb..bd./.aab.bb.bde./.aabbbbbbde./.absbbybbse./.abbbbbbdde./.ddddddeeee./..aaaabbbd..',
  eld: '......s...../.....ss...../....rss..t../..s.rsst.t../..ssrssttt../.rssbbsstt../.rsbaabstu../.sbaawabtu../.sbawwabtu../..tbaabtu.../...tttuu....',
  husbil: '............/.wwwwwwwwf../.wwyyffffff./.wGHfGHfGGf./.wGHfGHfGGIf/.wffffffwffc/.nnnnnnnwnno/.nnnnnnnwnnb/.4LL44444LL4/..LL.....LL.',
  mc: '............/....rss...../....sGGs..../....sss...../...zyzz.2.../...zzzSS2b../..Kzzzss2.../.uKKssst.2../.LLLttt4LLL./.L2L4344L2L./.LLL....LLL.',
  buss: '............/.aabbbbbb.../.abbbbbbbd../.dGGdGGdGd../.dHHdHHdHd../.bbbbbbbbbbd/.kkkkkkkkkkk/.dddddddddds/.4LL44444LL4/..LL.....LL.',
  mattruck: '....qBB...../...hhhhh..../...EEEEE..../.wwwwwwwwf../.pswswsPPGG./.PNaNbNPPGHQ/.P2222223PPQ/.wwwwwwwwwwf/.4LL44444LL4/..LL.....LL.',
  veteran: '............/....sssss.../...sGGsGGu../...sHHsHHu../.rrsssssssaa/.sssssssssst/rstttttttttu/1LL1111111LL/.L2L.....L2L/..L.......L.',
  luft: '........y.../.......yz.../..MMMMM.y2../.MKKKKKL.y../MKL222LKL.y./MKL2342LL.y./MKL2432LL.y./MKL222LLLy../.KLLLLLL..../..LLLLL.....',
  tvatt: '...GG..w..../..GwwG...G../..GwGG..GwG./.w.GG.ww.G../..wwwwwwww../.wwwwfwwwww./.wwfwwwwfwG./.xwwwwwwwGG./..xxGGGGGG../.zyyyyyyyzZ./..ZZZZZZZZ..',
  dela: '............/........ll../.......lmmn./.......mmno./...ll.o.oo../..lmmno...../..mmnoo...../...oo.o.ll../.......lmmn./.......mmno./........oo..',
};
function ritaKarta(P, namn, x0 = 0, y0 = 0) {
  const k = KARTA[namn]; if (!k) return;
  k.split('/').forEach((rad, y) => { for (let x = 0; x < rad.length; x++) if (rad[x] !== '.') P.px(x0 + x, y0 + y, FARG[rad[x]]); });
}
export function ikon(namn, st = 12) { return bild(`i/${namn}/${st}`, st, st, (P) => ritaKarta(P, namn)); }
// en liten pratbubbla med en ikon i (beställningen eller vad bilen vill)
export function bubbla(namn) {
  return bild(`bub/${namn}`, 20, 21, (P) => {
    P.rect(2, 1, 16, 15, VIT); P.rect(1, 2, 18, 13, VIT); P.rect(2, 15, 16, 1, R.kram[2]); P.rect(18, 3, 1, 12, R.kram[1]); P.rect(2, 14, 16, 1, R.kram[1]);
    P.rect(8, 16, 5, 1, VIT); P.rect(9, 17, 3, 1, R.kram[1]); P.px(10, 18, R.kram[2]);
    const ik = A().Pix(12, 12); ritaKarta(ik, namn); ik.kontur();
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const c = ik.get(x, y); if (c >= 0) P.px(4 + x, 2 + y, c); }
  });
}
export function gnista() { return bild('fx/gnista', 7, 7, (P) => { P.rect(3, 0, 1, 7, R.gul[0]); P.rect(0, 3, 7, 1, R.gul[0]); P.rect(2, 2, 3, 3, R.gul[1]); P.rect(3, 2, 1, 3, VIT); P.rect(2, 3, 3, 1, VIT); }, false); }
export function rokpuff(n) { return bild(`fx/rok/${n}`, 11, 11, (P) => { const r = 2 + n; P.ellips(5, 5, r, r, n > 1 ? R.krom[1] : R.krom[2]); P.ellips(4, 4, r - 1, r - 1, n > 1 ? R.krom[0] : R.krom[1]); if (n) P.ellips(3, 3, 1, 1, VIT); }, false); }

// ---------- nattens ljus: ljuskäglor framför bilarna och ljuspölar under lyktorna (ritas med ljusläge) ----------
export function kagla() {   // pekar åt höger, 22 × 15
  return bild('fx/kagla', 22, 15, (P) => { for (let x = 0; x < 22; x++) { const b = 2 + x * 0.26; for (let y = -7; y <= 7; y++) { if (Math.abs(y) > b) continue; const l = 1 - x / 22; if (l < 0.34 && (x + y + 40) % 2) continue; P.px(x, 7 + y, l > 0.66 && Math.abs(y) < b - 1 ? 0x7a6a38 : l > 0.34 ? 0x544826 : 0x3a321c); } } }, false);
}
export function kaglaNed() {   // pekar neråt, 15 × 18
  return bild('fx/kagla2', 15, 18, (P) => { for (let y = 0; y < 18; y++) { const b = 4 + y * 0.18; for (let x = -7; x <= 7; x++) { if (Math.abs(x) > b) continue; const l = 1 - y / 18; if (l < 0.34 && (x + y + 40) % 2) continue; P.px(7 + x, y, l > 0.66 && Math.abs(x) < b - 1 ? 0x7a6a38 : l > 0.34 ? 0x544826 : 0x3a321c); } } }, false);
}
export function ljuspol(rx, ry) {
  return bild(`fx/pol/${rx}/${ry}`, rx * 2 + 1, ry * 2 + 1, (P) => { P.ellips(rx, ry, rx, ry, 0x3a2e18); P.ellips(rx, ry, Math.round(rx * 0.7), Math.round(ry * 0.7), 0x5a4824); P.ellips(rx, ry, Math.round(rx * 0.4), Math.round(ry * 0.4), 0x7a6434); }, false);
}
