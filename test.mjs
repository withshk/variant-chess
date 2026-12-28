// node test.mjs — 규칙(perft), 무승부 판정, 기보 표기, AI 난이도 순서를 확인한다
// 일부만: node test.mjs rules | giant | ball | atomic | dozer | commander | big | big-mid | big-hard | endgame | mid | hard | atomic-mid | atomic-hard | four | four-plain | four-giant | four-atomic | four-ball | four-pieces | four-all | four-mid  (서로 독립이라 동시에 돌려도 된다)
import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const src=readFileSync(new URL('index.html',import.meta.url),'utf8').match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const {Chess,LEVELS,sqName,SUMMON,RISE,KICK,newGame,CROSS}=new Function(src+';return{Chess,LEVELS,sqName,SUMMON,RISE,KICK,newGame,CROSS}')();
const OFF=0x318,only=process.argv[2],part=n=>!only||only===n;
const perft=(g,d)=>{const l=g.legal();if(d===1)return l.length;let n=0;for(const m of l){g.make(m);n+=perft(g,d-1);g.unmake()}return n};
const go=(g,...s)=>s.map(x=>{const m=g.legal().find(m=>g.san(m)===x);assert(m!==undefined,'없는 수 '+x);g.make(m)});
if(part('rules')){
for(const [fen,d,n] of [[undefined,4,197281],
 ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',3,97862],
 ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',5,674624],
 ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',4,422333],
 ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 1',3,62379]]){
 const g=Chess(fen),e=g.evaluate();assert.equal(perft(g,d),n,fen);assert.equal(g.evaluate(),e)}
console.log('perft ok');

let g=Chess();go(g,'f3','e5','g4','Qh4#');assert.equal(g.result(),'mate');
g=Chess();for(let i=0;i<2;i++)go(g,'Nf3','Nf6','Ng1','Ng8');assert.equal(g.result(),'three');
g=Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');go(g,'O-O','O-O-O');
g=Chess('7k/P7/8/8/8/8/8/K7 w - - 0 1');go(g,'a8=Q+');g=Chess('7k/P7/8/8/8/8/8/K7 w - - 0 1');go(g,'a8=N');
g=Chess('6k1/8/8/8/R6R/8/8/K6R w - - 0 1');assert(g.legal().map(g.san).includes('Rad4'));assert(g.legal().map(g.san).includes('R1h2'));
for(const [f,r] of [['7k/5Q2/6K1/8/8/8/8/8 b - - 0 1','stale'],['7k/8/8/8/8/8/8/K6N w Xx - 0 1','bare'],['7k/8/8/8/8/8/8/K7 w - - 0 9','bare'],['7k/8/8/8/8/8/8/K6N w - - 0 9','bare'],['7k/8/8/8/8/8/8/KN5N w Xx - 0 1',''],
 ['5b1k/8/8/8/8/8/8/K1B5 w Xx - 0 1','bare'],['2b4k/8/8/8/8/8/8/K1B5 w Xx - 0 1',''],['7k/8/8/8/8/8/8/K6R w - - 100 80','fifty'],['7k/8/8/8/8/8/P7/K7 w - - 0 1','']])
 assert.equal(Chess(f).result(),r,f);
console.log('rules ok')}

const san=(g,re)=>g.legal().map(g.san).filter(x=>re.test(x));
const naive=(b,c,diag,n=8)=>{const at=(r,f)=>r<0||r>=n||f<0||f>=n?null:b[r*32+f],L=[];let K,O;
 for(let r=0;r<n;r++)for(let f=0;f<n;f++){const p=at(r,f)*c;if(p===-6)K=[r,f];if(p===6)O=[r,f];if(p===7)L.push([r,f])}
 for(let r=0;r<n;r++)for(let f=0;f<n;f++){const p=at(r,f)*c,dr=K[0]-r,df=K[1]-f,m=Math.max(Math.abs(dr),Math.abs(df));if(!(p>0)||p===7)continue;
  if(p===1&&dr===-c&&Math.abs(df)===1||p===2&&Math.abs(dr*df)===2||p===6&&m===1)return true;
  const line=!dr||!df,diag=Math.abs(dr)===Math.abs(df);if((p===4||p===5)&&line||(p===3||p===5)&&diag){let clear=true;for(let i=1;i<m;i++)if(at(r+dr/m*i,f+df/m*i))clear=false;if(clear)return true}}
 for(const [y,x] of [[0,1],[0,-1],[1,0],[-1,0],...diag?[[1,1],[1,-1],[-1,1],[-1,-1]]:[]])for(let i=1;i<=(n>8?5:7)&&L.length&&L.every(([r,f])=>at(r+y*i,f+x*i)!==null&&!(r+y*i===O[0]&&f+x*i===O[1]));i++)if(L.some(([r,f])=>r+y*i===K[0]&&f+x*i===K[1]))return true;
 for(let f=-2;f<3;f++)if(at(K[0]+c,K[1]+f)*c===9)return true;
 {const mad=!b.some(p=>p===c||p===2*c);for(let r=0;r<n;r++)for(let f=0;f<n;f++)if(at(r,f)*c===10){const dr=K[0]-r,df=K[1]-f;if(Math.abs(dr*df)===2||(mad?!dr||!df:!df&&(dr===-2*c||dr===-3*c)))return true}}
 // 공: 옆의 말이 반대편으로 찼을 때 처음 맞는 말이 킹인가
 for(let r=0;r<n;r++)for(let f=0;f<n;f++)if(at(r,f)===8)for(const [y,x] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const k=at(r-y,f-x)*c;if(!(k>0&&k<7||k>8))continue;let i=1;while(at(r+y*i,f+x*i)===0)i++;if(r+y*i===K[0]&&f+x*i===K[1])return true}
 return false};

if(part('giant')){
// 소환 시점과 조건: 양쪽 5턴 뒤, 폰 8개와 나이트, 내 진영 4줄 안의 빈 세 칸
let g=Chess();const quiet=['Nf3','Nf6','Ng1','Ng8','Nc3','Nc6','Nb1','Nb8','a3'];go(g,...quiet);assert.equal(san(g,/@/).length,0);go(g,'a6');
assert.equal(san(g,/@/).length,2*18); // 나이트 둘 × 2~4번 줄에 6자리씩
assert.equal(san(g,/^N.*@/).length,2*18);
{const q=newGame({gentle:true,ball:-1});go(q,...quiet,'a6');assert.equal(san(q,/@/).length,2*9);assert.equal(san(q,/@.*[+#]/).length,0);const o=newGame({giant:false,ball:-1});go(o,...quiet,'a6');assert.equal(san(o,/@/).length,0)} // 체크 금지: e줄에 걸치는 자리 제외
let k=g.key,bd=g.b.join();go(g,'Nb1=G@e3#');assert.equal(g.result(),'mate');assert.equal([...g.b].filter(p=>p===7).length,3);assert.equal([...g.b].filter(p=>p>0).length,10);g.unmake();assert.equal(g.key,k);assert.equal(g.b.join(),bd);
go(g,'Nb1=G@b3');assert.equal(g.num[1][1],0);assert.equal(g.num[1][2],1);assert.equal(g.side,-1);assert(san(g,/@/).length>0);go(g,'e6');assert.equal(san(g,/@/).length,0); // 소환은 한 턴을 쓰고, 두 번은 못 한다
for(const f of ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPP1/RNBQKBNR w KQkq - 0 9','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/R1BQKB1R w KQkq - 0 9'])assert.equal(san(Chess(f),/@/).length,0); // 폰 7개, 나이트 없음
// 사용자가 물어본 국면: d8 퀸이 d줄을 막으면 메이트, 없으면 킹이 옆으로 피한다
g=Chess('3qkb2/4gg2/8/8/4PP2/6P1/8/4KBN1 w X - 0 12');assert.equal(g.result(),'mate');assert.deepEqual([...g.guards()].map(q=>sqName(q)).sort(),['d8','e7','f7']);
g=Chess('4kb2/4gg2/8/8/4PP2/6P1/8/4KBN1 w X - 0 12');assert.deepEqual(g.legal().map(g.san).sort(),['Kd1','Kd2']);
// 룩처럼 움직이며 전부 뛰어넘고 아군·적군을 모두 먹는다
g=Chess('7k/8/1p6/1n6/8/1B6/GGG5/7K w - - 0 9');assert.equal(san(g,/^G/).length,6+1+5);
go(g,'Ga2xa8+');assert.equal([...g.b].filter(Boolean).length,5); // 비숍, 나이트, 폰이 사라지고 다리 3 + 킹 2
// 자기 킹은 넘지 못하고, 그 너머는 공격하지도 못한다
g=Chess('1k6/8/8/1K6/8/8/GGG5/8 b - - 0 9');assert.equal(g.inCheck(),false);
g=Chess('1k6/8/8/8/1p6/8/GGG5/7K b - - 0 9');assert.equal(g.inCheck(),true);assert.equal(g.result(),'mate'); // 가운데 줄 킹은 못 빠져나간다
// 다리를 하나씩 자른다. 가운데가 잘리면 b줄은 안전해진다
g=Chess('1k6/8/8/8/8/2n5/r7/GGG4K b - - 0 9');go(g,'Nxb1');assert.equal(g.legs[1].length,2);assert.equal(g.inCheck(),false);
g=Chess('8/8/7k/8/8/8/1r6/1G5K b - - 0 9');go(g,'Rxb1+');assert.equal(g.legs[1].length,0);
g=Chess('7k/8/8/8/8/8/8/GnG4K w - - 0 9');go(g,'Ga1xb1');assert.equal(g.legs[1].length,2); // 다리 사이의 적도 밟는다
g=Chess('r3k3/8/8/8/8/8/6K1/GGG5 w q - 0 9');go(g,'Ga1xa8+');assert(!g.key.split(',')[1].includes('8')); // 먹힌 룩으로는 캐슬링 못 함

// 회복: 소환부터 양쪽 3턴 뒤, 비숍 둘 + 나이트. 다리 셋을 되찾고 대각선이 열린다
g=Chess();go(g,...quiet,'a6','Nb1=G@b3','e6','Nf3','h6');assert.equal(san(g,/G\*/).length,0);go(g,'Ng1','h5');assert.deepEqual(san(g,/G\*/),['G*b3']);
k=g.key;bd=g.b.join();go(g,'G*b3');assert.equal([...g.b].filter(p=>p===2||p===3).length,0);assert.equal(g.side,-1);assert.equal(g.legs[1].length,3);g.unmake();assert.equal(g.key,k);assert.equal(g.b.join(),bd);
const rise=f=>san(Chess(f+' w X - 0 20'),/G\*/).map(x=>x.replace(/[+#]/,''));
assert.deepEqual(rise('7k/8/8/8/8/G1G5/8/2B1KBN1'),['G*b3']);assert.deepEqual(rise('7k/8/8/8/8/1GG5/8/2B1KBN1'),['G*b3','G*c3']);assert.deepEqual(rise('7k/8/8/8/8/2G5/8/2B1KBN1'),['G*b3','G*c3','G*d3']);
assert.deepEqual(rise('7k/8/8/8/8/G7/8/2B1KBN1'),['G*b3']);assert.deepEqual(rise('k7/8/8/8/8/7G/8/2B1KBN1'),['G*g3']);assert.deepEqual(rise('7k/8/8/8/8/2GB4/8/4KBN1'),['G*b3','G*c3','G*d3']); // 바칠 비숍 자리도 된다
assert.deepEqual(rise('7k/8/8/8/8/GnG5/8/2B1KBN1'),[]);assert.deepEqual(rise('7k/8/8/8/8/2G5/8/4KBN1'),[]);assert.deepEqual(rise('7k/8/8/8/8/2G5/8/2B1KB2'),[]);assert.deepEqual(rise('7k/8/8/8/8/8/8/2B1KBN1'),[]); // 사이에 적, 비숍 하나, 나이트 없음, 거신병 없음
g=Chess('7k/8/8/8/8/G1G5/8/2B1KBN1 w X - 0 20');assert.equal(san(g,/^Ga3.b4/).length,0);go(g,'G*b3+','Kh7');assert.equal(san(g,/^Ga3.b4/).length,1);assert.equal(san(g,/G\*/).length,0); // c3-h8 대각선 체크
g=Chess('6k1/8/8/4p3/2n5/8/GGG5/K7 w XZ - 0 20');go(g,'Ga2xd5');assert.deepEqual(g.log.at(-1).took.map(x=>sqName(x[0])).sort(),['c4','e5']); // 대각선으로도 지나간 칸을 모두 밟는다

// 무작위 대국: 되돌리기가 완전한지, 체크 판정이 따로 짠 단순 판정과 같은지
let seed=7,pos=0,sum=0,rose=0;const rnd=n=>(seed=seed*48271%2147483647)%n;
for(let i=0;i<400;i++){const g=Chess();for(let j=0;j<120&&!g.result();j++){const l=g.legal(),b0=g.b.join(),k0=g.key;
  assert.equal(g.inCheck(),naive(g.b,-g.side,g.diag[-g.side]));
  for(const m of l){g.make(m);assert(!naive(g.b,g.side,g.diag[g.side]),'자기 킹이 잡히는 수');g.unmake();assert.equal(g.key,k0)}assert.equal(g.b.join(),b0);
  // 폰을 아끼고 소환을 자주 골라 거신병이 있는 국면을 많이 만든다
  const s=l.filter(m=>m>>18===SUMMON),q=l.filter(m=>!g.b[m>>9&511]);const up=l.filter(m=>m>>18===RISE);rose+=up.length>0;let m=up.length?up[rnd(up.length)]:s.length&&rnd(3)?s[rnd(s.length)]:j<12&&q.length?q[rnd(q.length)]:l[rnd(l.length)];
  sum+=m>>18===SUMMON;pos++;g.make(m)}
 while(g.log.length)g.unmake();assert.equal(g.key,Chess().key)}
assert(sum>100&&rose>20);console.log(`giant ok (국면 ${pos}개, 소환 ${sum}번, 회복 ${rose}번)`)}

if(part('ball')){
const kicks=f=>san(Chess(f+' - 0 1'),/ball/).map(x=>x.replace(/[+#]/,'')).sort(),at=(g,q)=>g.b[(8-q[1])*32+'abcdefgh'.indexOf(q[0])];
// 오른쪽 아래의 말은 왼쪽 위로 찬다. 처음 만나는 상대 하나를 먹고 그 자리에 멈춘다. 찬 말은 그대로
let g=Chess('7k/p7/1p6/8/3o4/4P3/8/K7 w - - 5 1');let k=g.key;assert.deepEqual(san(g,/ball/),['ballxb6']);go(g,'ballxb6');assert.equal(at(g,'b6'),8);assert.equal(at(g,'d4'),0);assert.equal(at(g,'a7'),-1);assert.equal(at(g,'e3'),1);assert.equal(g.ball,65);assert.equal(g.side,-1);g.unmake();assert.equal(g.key,k);assert.equal(g.ball,131);
// 여덟 방향 모두, 아무도 없으면 판 끝까지
for(const [f,e] of [['8/8/8/8/3o4/2N5','h8'],['8/8/8/8/2No4/8','h4'],['8/8/8/2N5/3o4/8','g1'],['8/8/8/8/3o4/3N4','d8'],['8/8/8/3N4/3o4/8','d1'],['8/8/8/8/3o4/4N3','a7'],['8/8/8/8/3oN3/8','a4'],['8/8/8/4N3/3o4/8','a1']])assert.deepEqual(kicks(f.replace('8/','1k6/')+'/7K/8 w'),['ball-'+e]);
// 팀킬은 없다: 아군(킹 포함)을 만나면 그 앞에 멈추고, 바로 붙어 있으면 못 찬다
assert.deepEqual(kicks('7k/8/1K6/8/3o4/4P3/8/8 w'),['ball-c5']);assert.deepEqual(kicks('k7/8/8/2NNN3/2NoN3/2NNN3/8/7K w'),[]);
// 패스: 흑 룩이 f7 폰 앞(f6), e6 폰 앞(e5)에 세우거나 끝까지 차서 b2를 먹는다. 받은 폰은 다음 턴에 찬다
g=Chess('r1bqkbnr/pppp1pop/4p3/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1');k=g.key;assert.deepEqual(san(g,/ball/).sort(),['ball-e5','ball-f6','ball-h6','ballxb2','ballxg2']);
go(g,'ball-e5');assert.equal(g.ball,100);assert.equal(at(g,'g7'),0);assert.equal(at(g,'h8'),-4);go(g,'a3','ballxe2');while(g.log.length)g.unmake();assert.equal(g.key,k);
// 구석이나 벽 쪽으로는 못 찬다
assert.deepEqual(kicks('6No/6NN/8/8/8/8/8/K6k w'),[]);assert.deepEqual(kicks('8/8/8/8/oR6/RR6/8/K6k w'),['ball-a8']);
// 거신병 말고는 아무도 못 먹고, 길을 막는다
for(const f of ['7k/8/8/8/R2o3R/4P3/8/3Q3K w','7k/3q4/8/4p3/r2o3r/2n5/8/7K b'])assert(!Chess(f+' - - 0 1').legal().some(m=>m>>18!==KICK&&(m>>9&511)===131));
g=Chess('7k/8/8/8/1o6/8/GGG5/7K w X - 0 1');k=g.key;go(g,'Ga2xa5');assert.equal(g.ball,-1);assert(![...g.b].includes(8));g.unmake();assert.equal(g.key,k);assert.equal(g.ball,129);assert.equal(san(Chess('7k/8/8/8/8/1o6/GGG5/7K w X - 0 1'),/ball/).length,0);
// 킹이 맞을 수 있으면 체크, 사이를 막으면 풀린다
assert.equal(Chess('3k4/8/8/3o4/3N4/8/8/K7 b - - 0 1').inCheck(),true);assert.equal(Chess('3k4/3p4/8/3o4/3N4/8/8/K7 b - - 0 1').inCheck(),false);assert.equal(Chess('3k4/8/8/3o4/3n4/8/8/K7 b - - 0 1').inCheck(),false);
// 킹이 공을 차도 캐슬링 권리는 남는다. 폰이 차도 50수는 이어진다
g=Chess('4k3/8/8/8/8/8/3o4/R3K2R w KQ - 7 1');go(g,'ball-a5');assert.equal(g.key.split(',')[3],'8');go(g,'Kf8','O-O+');
// 킹 둘과 공만 남으면 무승부, 나이트가 있으면 계속
assert.equal(Chess('7k/8/8/3o4/8/8/8/K7 w - - 0 1').result(),'bare');assert.equal(Chess('7k/8/8/3o4/8/8/8/KN6 w - - 0 1').result(),'');
// 무작위 대국: 되돌리기, 체크 판정, 공은 거신병에게만 사라진다
let seed=11,pos=0,shot=0,mates=0,pass=0;const rnd=n=>(seed=seed*48271%2147483647)%n;
for(let i=0;i<300;i++){const g=newGame({ball:[99,100,131,132][i%4]}),k1=g.key;for(let j=0;j<120&&!g.result();j++){const l=g.legal(),k0=g.key,b0=g.b.join();
  assert.equal(g.inCheck(),naive(g.b,-g.side,g.diag[-g.side]));
  for(const m of l){const had=g.ball,leg=Math.abs(g.b[m&511])===7;g.make(m);assert(!naive(g.b,g.side,g.diag[g.side]),'자기 킹이 잡히는 수');assert.equal([...g.b].filter(p=>p===8).length,g.ball<0?0:1);if(had>=0&&g.ball<0)assert(leg);g.unmake();assert.equal(g.key,k0)}assert.equal(g.b.join(),b0);
  // 찰 수 있는 칸을 따로 계산해 맞춰 본다
  {const want=new Set(),c=g.side,B=g.ball,P=s=>s&OFF?NaN:g.b[s]*c;if(B>=0)for(const d of [1,-1,32,-32,31,-31,33,-33]){const f=B-d;if(!(P(f)>0&&P(f)<7||P(f)===9))continue;let e=B;while(P(e+d)===0){e+=d;const a=P(e+32*c);if(a>0&&a<7||a===9)want.add(f|e<<9|KICK<<18)}if(P(e+d)<0)e+=d;if(e!==B)want.add(f|e<<9|KICK<<18)}
   for(const m of want){g.make(m);if(naive(g.b,g.side,g.diag[g.side]))want.delete(m);g.unmake()}
   assert.deepEqual(l.filter(m=>m>>18===KICK).sort(),[...want].sort());for(const m of want){const x=g.b[m>>9&511];assert(x*c<=0);pass+=!x}}
  const q=l.filter(m=>m>>18===KICK),s=l.filter(m=>m>>18===SUMMON),m=q.length&&rnd(2)?q[rnd(q.length)]:s.length&&rnd(3)?s[rnd(s.length)]:l[rnd(l.length)];shot+=m>>18===KICK;pos++;g.make(m)}
 mates+=g.result()==='mate';while(g.log.length)g.unmake();assert.equal(g.key,k1)}
assert(shot>500);console.log(`ball ok (국면 ${pos}개, 슛 ${shot}번, 메이트 ${mates}판)`)}

if(part('atomic')){
const A={atomic:true,giant:false},at=(g,q)=>g.b[(8-q[1])*32+'abcdefgh'.indexOf(q[0])],list=(f,re=/./)=>san(Chess(f+' - 0 1',A),re);
for(const [fen,d,n] of [[undefined,4,197326],['rn2kb1r/1pp1p2p/p2q1pp1/3P4/2P3b1/4PN2/PP3PPP/R2QKB1R b KQkq - 0 1',4,1434825],['rn1qkb1r/p5pp/2p5/3p4/N3P3/5P2/PPP4P/R1BQK3 w Qkq - 0 1',4,714499]])assert.equal(perft(Chess(fen,A),d),n,'아토믹 perft '+fen);
console.log('atomic perft ok');
// 킹 옆을 잡으면 바로 이긴다. 폰은 남고, 되돌리면 모두 살아난다
let g=Chess(undefined,A);go(g,'Nf3','a6','Ng5','a5');let k=g.key;go(g,'Nxf7#');assert.equal(g.result(),'boom');for(const q of ['e8','f7','f8','g8'])assert.equal(at(g,q),0,q);assert.equal(at(g,'d8'),-5);assert.equal(at(g,'e7'),-1);assert.equal(at(g,'g7'),-1);assert.equal(g.inCheck(),false);g.unmake();assert.equal(g.key,k);assert.equal(g.result(),'');
// 폰이 잡아도 폭발하고 그 폰도 사라진다. 옆의 폰은 남는다. 앙파상도 도착한 칸에서 폭발한다
g=Chess('k7/8/2n1p3/3p4/2N1P3/8/8/7K w - - 0 1',A);go(g,'exd5');for(const q of ['c6','d5','e4','c4'])assert.equal(at(g,q),0,q);assert.equal(at(g,'e6'),-1);
g=Chess('k7/3p4/2n5/4P3/8/8/8/7K b - - 0 1',A);go(g,'d5','exd6');for(const q of ['c6','d5','d6','e5'])assert.equal(at(g,q),0,q);
// 끝줄에서 잡는 폰은 승진 없이 터진다. 킹은 아무도 못 잡고, 내 킹이 터지는 수도 못 둔다
assert.deepEqual(list('k5r1/7P/8/8/8/8/8/K7 w -',/x/),['hxg8']);assert.deepEqual(list('k7/8/8/8/8/8/1p6/K7 w -',/x/),[]);assert.deepEqual(list('k7/8/8/8/8/1R6/1n6/K7 w -',/x/),[]);
// 체크 중이라도 상대 킹을 터뜨리면 이긴다. 킹끼리 붙어 있으면 체크가 아니다
assert(list('kr5R/8/8/8/8/8/8/K3r3 w -').includes('Rxb8#'));assert.equal(Chess('8/8/8/3kK2q/8/8/8/8 w - - 0 1',A).inCheck(),false);assert.equal(Chess('8/8/3k4/8/4K2q/8/8/8 w - - 0 1',A).inCheck(),true);
// 터진 룩 쪽으로는 캐슬링할 수 없다
g=Chess('6rk/8/8/8/8/8/6P1/R3K2R b KQ - 0 1',A);go(g,'Rxg2');assert.equal(at(g,'h1'),0);assert.deepEqual(san(g,/O/),['O-O-O']);
// ball이 먹어도 폭발하고 ball은 남는다. 거신병은 먹은 칸마다 폭발하고 거기 든 다리만 잘린다
g=Chess('7k/8/8/6n1/4o1b1/3P2p1/8/K7 w - - 0 1',{atomic:true});k=g.key;assert.deepEqual(san(g,/ball/),['ball-h7']);
g=Chess('7k/1r6/n1p5/3o4/4N3/8/8/K7 w - - 0 1',{atomic:true});k=g.key;go(g,'ballxc6');assert.equal(at(g,'c6'),8);assert.equal(at(g,'b7'),0);assert.equal(at(g,'a6'),-2);assert.equal(at(g,'e4'),2);g.unmake();assert.equal(g.key,k);
g=Chess('7k/8/8/8/n7/8/GGG5/7K w X - 0 1',{atomic:true});k=g.key;go(g,'Ga2xa4');assert.equal(g.legs[1].length,1);assert.equal(at(g,'c4'),7);g.unmake();assert.equal(g.key,k);go(g,'Ga2xa6');assert.equal(g.legs[1].length,3);g.unmake();assert.equal(g.key,k);
// AI: 킹 옆이 노려지면 형세가 나빠지고, 보통 난이도는 3수 만에 터지는 공격을 막고, 터뜨릴 수 있으면 터뜨린다
{const v=l=>{const g=Chess(undefined,A);go(g,...l.split(' '));return g.evaluate()};assert(v('Nf3 a6 Ng5 a5')>v('Nf3 a6 Nh4 a5')+60);
 for(let i=0;i<20;i++){const g=Chess(undefined,A);go(g,'Nf3','a6','Ng5');g.make(g.think('mid'));assert.equal(san(g,/#/).length,0,'f7을 막지 않음')}
 for(const lv of ['easy','mid']){const g=Chess(undefined,A);go(g,'Nf3','a6','Ng5','a5');g.make(g.think(lv));assert.equal(g.result(),'boom')}}
// 무작위 대국: 폭발한 뒤의 판을 따로 계산해 맞춰 본다 (ball·거신병도 켠다)
let seed=5,pos=0,bang=0,win=0;const rnd=n=>(seed=seed*48271%2147483647)%n,touch=b=>{const K=[6,-6].map(p=>b.indexOf(p));return Math.abs((K[0]>>5)-(K[1]>>5))<2&&Math.abs((K[0]&15)-(K[1]&15))<2};
for(let i=0;i<400;i++){const g=newGame({atomic:true,ball:i%2?[99,100,131,132][i%4]:-1}),k1=g.key;for(let j=0;j<120&&!g.result();j++){const l=g.legal(),k0=g.key,b0=g.b.slice(),c=g.side;assert.equal(g.inCheck(),!touch(g.b)&&naive(g.b,-c,g.diag[-c]));
  for(const m of l){const f=m&511,t=m>>9&511,k=m>>18,a=Math.abs(b0[f]),B=g.ball,w=b0.slice(),at0=[];
   if(k===RISE||k===SUMMON){g.make(m);assert.equal(g.log.at(-1).core.length,0)}
   else{if(k===KICK){if(b0[t])at0.push(t);w[B]=0;w[t]=8}
    else if(a===7){const L=[...g.legs[c]],d=t-f,u=32*Math.sign((t>>5)-(f>>5))+Math.sign((t&15)-(f&15));for(const x of L)w[x]=0;for(const x of L)for(let q=x+u;;q+=u){if(w[q]){if(!at0.includes(q))at0.push(q);w[q]=0}if(q===x+d)break}for(const x of L)w[x+d]=7*c}
    else{const e=a===1&&(t&15)!==(f&15)&&!b0[t];if(b0[t]||e)at0.push(t);if(e)w[t+32*c]=0;w[t]=k?k*c:b0[f];w[f]=0;if(a===6&&Math.abs(t-f)===2){w[(f+t)/2]=4*c;w[t>f?f+3:f-4]=0}}
    if(at0.length){if(a===1&&k!==KICK)w[t]=0;for(const s of at0)for(let y=-32;y<33;y+=32)for(let x=-1;x<2;x++){const q=s+y+x;if(!(q&OFF)&&w[q]!==8&&Math.abs(w[q])!==1)w[q]=0}}
    const see=[...g.blast(m)].length;g.make(m);assert.deepEqual([...g.b],[...w],'폭발 뒤의 판');assert.equal(see>0,at0.length>0);assert(a!==6||k===KICK||!at0.length,'킹이 잡음')}
   assert(g.b.includes(6*c));if(g.b.includes(-6*c))assert(touch(g.b)||!naive(g.b,-c,g.diag[-c]));else assert.equal(g.result(),'boom');g.unmake();assert.equal(g.key,k0)}
  assert.deepEqual([...g.b],[...b0]);const x=l.filter(m=>g.blast(m).size),s=l.filter(m=>m>>18===SUMMON),q=x.length&&!rnd(4)?x[rnd(x.length)]:s.length&&rnd(3)?s[rnd(s.length)]:l[rnd(l.length)];bang+=x.includes(q);pos++;g.make(q)}
 win+=g.result()==='boom';while(g.log.length)g.unmake();assert.equal(g.key,k1)}
assert(bang>500&&win>50);console.log(`atomic ok (국면 ${pos}개, 폭발 ${bang}번, 킹 폭발 ${win}판)`)}

if(part('dozer')){
const N=q=>(8-q[1])*32+'abcdefgh'.indexOf(q[0]),O={giant:false,ball:-1},ds=g=>san(g,/^D/).map(x=>x.replace(/[+#]/,'')).sort();
// c3에서는 a4 b4 c4 d4 e4. 흑은 아래로. 판 끝에서는 줄어들고, 끝줄에서는 못 간다
let g=newGame({...O,dozer:[[N('c3'),1],[N('g6'),-1]]});assert.deepEqual(ds(g),['Da4','Db4','Dc4','Dd4','De4']);go(g,'Da4');assert.deepEqual(ds(g),['De5','Df5','Dg5','Dh5']);
assert.deepEqual(ds(Chess('D6k/8/8/8/8/8/8/K7 w - - 0 1')),[]);assert.equal(Chess('D6k/8/8/8/8/8/8/K7 w - - 0 1').legal().some(m=>m>>18),false);
// 막혀 있어도 뛰어넘고, 상대만 잡고, 아군 칸에는 못 간다. 끝줄에 닿아도 승진하지 않는다
g=Chess('7k/8/8/8/nNpP4/1PDP4/8/K7 w - - 0 1');let k=g.key;assert.deepEqual(ds(g),['De4','Dxa4','Dxc4']);go(g,'Dxa4');assert.equal(g.b[N('a4')],9);g.unmake();assert.equal(g.key,k);
g=Chess('7k/D7/8/8/8/8/8/K7 w - - 0 1');go(g,'Db8');assert.equal(g.b[N('b8')],9);
// 체크, 자리 겹침 표기
assert.equal(Chess('8/8/3k4/1D6/8/8/8/K7 b - - 0 1').inCheck(),true);assert.equal(Chess('8/8/8/1D1k4/8/8/8/K7 b - - 0 1').inCheck(),false);assert.equal(Chess('8/1D6/3k4/8/8/8/8/K7 b - - 0 1').inCheck(),false);
assert.deepEqual(ds(Chess('7k/8/8/8/8/D1D5/8/K7 w - - 0 1')).filter(x=>/b4/.test(x)),['Dab4','Dcb4']);
// ball을 차고 받는다. 말이 있던 칸에 놓으면 그 말을 대신하고, 룩 자리면 캐슬링도 없어진다
assert.deepEqual(san(Chess('6k1/8/8/8/3o4/2D5/8/K7 w - - 0 1'),/ball/),['ball-h8']);assert.deepEqual(san(Chess('6k1/8/8/8/3oD3/2B5/8/K7 w - - 0 1'),/ball/).sort(),['ball-a4','ball-c4','ball-e5','ball-h8']);
g=newGame({...O,dozer:[[N('h1'),1],[N('b8'),-1]]});assert.equal(g.b[231],9);assert.equal(g.b[1],-9);assert.equal(g.key.split(',')[1],String(newGame(O).key.split(',')[1]&~1));
// 흑 킹이 바로 잡히는 배치는 알아본다
assert.equal(newGame({...O,dozer:[[N('d7'),1]]}).exposed,true);assert.equal(newGame({...O,dozer:[[N('d6'),1]]}).exposed,false);
// 무작위 배치·대국: dozer의 수와 체크를 따로 계산해 맞춰 본다 (아토믹·ball도 섞는다)
let seed=3,pos=0,moves=0,n=0;const rnd=n=>(seed=seed*48271%2147483647)%n;
while(n<300){const at=new Set(),dozer=[];for(let i=0;i<2+rnd(5);i++){const s=rnd(8)*32+rnd(8);if(s!==4&&s!==228&&s!==100&&!at.has(s)){at.add(s);dozer.push([s,i%2?-1:1])}}
 const R={dozer,atomic:!!(n&1),ball:n&2?100:-1},g=newGame(R);if(g.exposed||g.result()||!dozer.length)continue;n++;const k1=g.key;
 for(let j=0;j<100&&!g.result();j++){const l=g.legal(),k0=g.key,c=g.side,K=[6,-6].map(p=>g.b.indexOf(p)),touch=R.atomic&&Math.abs((K[0]>>5)-(K[1]>>5))<2&&Math.abs((K[0]&15)-(K[1]&15))<2;assert.equal(g.inCheck(),!touch&&naive(g.b,-c,g.diag[-c]));
  const want=[];g.b.forEach((p,f)=>{if(p===9*c)for(let x=-2;x<3;x++){const r=(f>>5)-c,y=(f&15)+x,t=r*32+y;if(r>=0&&r<8&&y>=0&&y<8&&g.b[t]!==8&&g.b[t]*c<=0)want.push(f|t<<9)}});
  const got=l.filter(m=>g.b[m&511]===9*c&&!(m>>18));for(const m of got)assert(want.includes(m));
  for(const m of want)if(!got.includes(m)){g.make(m);const own=!g.b.includes(6*c)||naive(g.b,-c,g.diag[-c]);g.unmake();assert(own,'빠진 dozer 수')}
  for(const m of l){g.make(m);g.unmake();assert.equal(g.key,k0)}
  const m=got.length&&rnd(2)?got[rnd(got.length)]:l[rnd(l.length)];moves+=got.includes(m);pos++;g.make(m)}
 while(g.log.length)g.unmake();assert.equal(g.key,k1)}
assert(moves>500);console.log(`dozer ok (국면 ${pos}개, dozer 수 ${moves}번)`)}

if(part('commander')){
const N=q=>(8-q[1])*32+'abcdefgh'.indexOf(q[0]),O={giant:false,ball:-1},cs=(g,re=/^C/)=>san(g,re).map(x=>x.replace(/[+#]/,'')).sort(),F=(f,o)=>Chess(f+' - 0 1',o),at=(g,q)=>g.b[N(q)];
// 나이트 자리 여덟 칸 + 앞 두 칸·세 칸. 흑은 아래로. 사이의 말은 뛰어넘고, 아군 칸에는 못 간다
let g=F('7k/8/8/8/8/3C4/P7/K7 w -');assert.deepEqual(cs(g),['Cb2','Cb4','Cc1','Cc5','Cd5','Cd6','Ce1','Ce5','Cf2','Cf4']);
g=F('7k/p7/3c4/8/8/8/8/K7 b -');assert.deepEqual(cs(g),['Cb5','Cb7','Cc4','Cc8','Cd3','Cd4','Ce4','Ce8','Cf5','Cf7']);
g=F('7k/8/3n4/3P4/3p4/3C4/8/K7 w -');assert.deepEqual(cs(g,/^C.*d/),['Cxd6']);assert.equal(g.requiem(1),false);
// 폰이나 나이트가 하나라도 있으면 그대로, 마지막 하나가 죽는 순간 변한다. 무르면 돌아온다
for(const [f,w] of [['7k/8/8/8/8/3C4/8/K6N w -',false],['7k/8/8/8/8/3C4/P7/K7 w -',false],['7k/pn6/8/8/8/3C4/8/KBRQ4 w -',true]])assert.equal(F(f).requiem(1),w,f);
g=F('r6k/8/8/8/8/3C4/P7/7K b -');let k=g.key;assert.equal(g.requiem(1),false);go(g,'Rxa2');assert.equal(g.requiem(1),true);assert(cs(g).includes('Cd8'));g.unmake();assert.equal(g.requiem(1),false);assert.equal(g.key,k);
// 레퀴엠: 나이트 자리 + 룩. 지나간 상대는 모두 먹고, 아군은 다치지 않게 지나가되 그 칸에 서지는 못한다
g=F('3r3k/8/3p4/3B4/3r4/3C4/8/K7 w -');k=g.key;assert.deepEqual(cs(g,/^C.*d/),['Cd1','Cd2','Cxd4','Cxd6','Cxd7','Cxd8']);go(g,'Cxd7');
assert.deepEqual(['d8','d7','d6','d5','d4','d3'].map(q=>at(g,q)),[-4,10,0,3,0,0]);assert.deepEqual(g.log.at(-1).took.map(x=>sqName(x[0])),['d4','d6']);g.unmake();assert.equal(g.key,k);
g=F('7k/8/8/8/8/ggg1C3/8/K7 w x');go(g,'Cxa3');assert.equal(g.legs[-1].length,0); // 가로로 선 거신병의 다리 셋도 한꺼번에
g=F('r3k3/8/8/8/8/8/8/C3K3 w q');go(g,'Cxa8+');assert(!g.key.split(',')[1].includes('8'));
// 체크: 보통 때는 앞 두 칸·세 칸과 나이트 자리, 레퀴엠은 같은 줄이면 무엇으로도 못 막는다
for(const [f,w] of [['3k4/8/8/3C4/8/8/P7/K7 b -',true],['3k4/8/3C4/8/8/8/P7/K7 b -',true],['3k4/3C4/8/8/8/8/P7/K7 b -',false],['3k4/8/8/8/3C4/8/P7/K7 b -',false],['3k4/3p4/3r4/8/8/8/8/K2C4 b -',true],['4k3/8/8/8/8/8/8/K2C4 b -',false],['8/8/8/C1p1Kn1k/8/8/8/8 b -',true]])assert.equal(F(f).inCheck(),w,f);
// 상대의 마지막 폰을 잡아 레퀴엠이 되면 내 킹이 노려지는 자리에서는 그 폰을 못 잡는다
assert.deepEqual(san(F('c6k/8/8/8/8/8/p7/KR6 w -'),/a2/),[]);assert.deepEqual(san(F('1c5k/8/8/8/8/8/p7/K1R5 w -'),/a2/),['Kxa2']);
// ball을 차고 받는다. 레퀴엠은 ball도 지나가지만 먹지는 못한다
assert.deepEqual(san(F('6k1/8/8/8/3o4/2C5/7P/K7 w -'),/ball/),['ball-h8']);g=F('6k1/8/8/8/8/3o4/8/K2C4 w -');assert.deepEqual(cs(g,/^C.*d/),['Cd2','Cd4','Cd5','Cd6','Cd7','Cd8']);go(g,'Cd8+');assert.equal(g.ball,N('d3'));
// 아토믹: 먹은 칸마다 폭발하고, 폭발에 들지 않으면 살아남는다
g=F('7k/8/8/2b5/3r4/8/8/K2C4 w -',{atomic:true});k=g.key;go(g,'Cxd8+');assert.equal(at(g,'d4'),0);assert.equal(at(g,'c5'),0);assert.equal(at(g,'d8'),10);g.unmake();assert.equal(g.key,k);go(g,'Cxd5');assert.equal(at(g,'d5'),0);g.unmake();assert.equal(g.key,k);
// 거신병을 소환하고 회복까지 하면 폰과 나이트를 다 바쳐서 변한다
g=Chess('4k3/8/8/8/8/6C1/PPPPPPPP/RNBQKBNR w KQ - 0 20');go(g,'Nb1=G@b3','Kf8','Ra2','Kf7','Ra1','Ke8');assert.equal(g.requiem(1),false);go(g,g.legal().map(g.san).find(x=>x.startsWith('G*b3')));assert.equal(g.requiem(1),true);
// 원하는 칸에 놓고 시작한다
g=newGame({...O,commander:[[N('b1'),1],[N('f6'),-1]],dozer:[[N('c3'),1]]});assert.equal(at(g,'b1'),10);assert.equal(at(g,'f6'),-10);assert.equal(at(g,'c3'),9);
assert.equal(newGame({...O,commander:[[N('e5'),1]]}).exposed,true);assert.equal(newGame({...O,commander:[[N('e4'),1]]}).exposed,false);
// AI: 쉬움도 기사단장의 다음 수는 본다. 1.Cg4 뒤 2.Ce5#에 걸리지 않고, 지켜진 폰을 기사단장으로 먹지 않는다
for(const lv of ['easy','mid'])for(let i=0;i<60;i++){const g=newGame({...O,dozer:[[N('a1'),1],[N('h8'),-1]],commander:[[N('g1'),1],[N('b8'),-1]]});go(g,'Cg4');g.make(g.think(lv));assert.equal(san(g,/#/).length,0,lv+': 다음 수에 메이트당함')}
for(let i=0;i<30;i++){const g=F('4k3/3p4/2p5/8/8/2C5/4P3/4K3 w -');assert.notEqual(g.san(g.think('easy')),'Cxc6')}
{const g=F('4k3/3ppp2/8/8/6C1/8/4P3/4K3 w -');for(const lv of ['easy','mid'])for(let i=0;i<10;i++){const k=g.key,b0=g.b.join();g.think(lv);assert.equal(g.key,k);assert.equal(g.b.join(),b0)}} // 읽기가 끝나면 판이 그대로다
// 무작위 판: 갈 수 있는 칸, 체크, 두고 난 판을 따로 계산해 맞춰 본다 (아토믹·ball도 섞는다)
let seed=9,pos=0,moves=0,mads=0,multi=0,turn=0,n=0;const rnd=n=>(seed=seed*48271%2147483647)%n,mad=(b,c)=>b.includes(10*c)&&!b.includes(c)&&!b.includes(2*c);
while(n<400){const at={},few=n%3?1+rnd(2):8,sq=()=>{let s;do s=rnd(8)*32+rnd(8);while(at[s]);return s},add=(ch,s=sq())=>at[s]=ch;add('K');add('k');
 for(const up of [1,0]){const X=x=>up?x.toUpperCase():x;for(let i=0;i<1+rnd(2);i++)add(X('c'));for(let i=0;i<rnd(6);i++)add(X('rbqdc'[rnd(5)]));for(let i=0;i<rnd(few+1);i++){let s;do s=sq();while(s<32||s>=224);add(X('p'),s)}if(!rnd(3))add(X('n'))}
 if(n&2)add('o');const atomic=!!(n&1),fen=[0,1,2,3,4,5,6,7].map(r=>[0,1,2,3,4,5,6,7].map(f=>at[r*32+f]||1).join('')).join('/').replace(/1+/g,x=>x.length),g=Chess(fen+' w - - 0 1',{atomic,giant:false}),k1=g.key;
 if(g.exposed||g.result())continue;n++;
 for(let j=0;j<60&&!g.result();j++){const l=g.legal(),k0=g.key,c=g.side,B=[...g.b],K=[6,-6].map(p=>B.indexOf(p)),touch=atomic&&Math.abs((K[0]>>5)-(K[1]>>5))<2&&Math.abs((K[0]&15)-(K[1]&15))<2,M=mad(B,c);
  assert.equal(g.requiem(c),M);assert.equal(g.inCheck(),!touch&&naive(B,-c,false));mads+=M;
  const want=new Map();B.forEach((p,f)=>{if(p!==10*c)return;for(let t=0;t<256;t++){if(t&OFF||t===f||B[t]*c>0||t===g.ball)continue;const y=(t>>5)-(f>>5),x=(t&15)-(f&15),line=!x||!y;
   if(Math.abs(x*y)===2)want.set(f|t<<9,B[t]?[t]:[]);else if(M?line:!x&&(y===-2*c||y===-3*c)){const eat=[];if(M){const u=Math.max(Math.abs(x),Math.abs(y));for(let i=1;i<=u;i++){const q=f+(y/u*32+x/u)*i;if(q!==g.ball&&B[q]*c<0)eat.push(q)}}else if(B[t])eat.push(t);want.set(f|t<<9,eat)}}});
  const got=l.filter(m=>B[m&511]===10*c&&!(m>>18));for(const m of got)assert(want.has(m),'없어야 할 수 '+sqName(m&511)+sqName(m>>9&511));
  for(const [m,eat] of want){const w=[...B];for(const q of eat)w[q]=0;w[m>>9&511]=10*c;w[m&511]=0;
   if(atomic)for(const s of eat)for(let y=-32;y<33;y+=32)for(let x=-1;x<2;x++){const q=s+y+x;if(!(q&OFF)&&w[q]!==8&&Math.abs(w[q])!==1)w[q]=0}
   g.make(m);assert.deepEqual([...g.b],w,'두고 난 판');const Q=[6,-6].map(p=>w.indexOf(p)),near=atomic&&Math.abs((Q[0]>>5)-(Q[1]>>5))<2&&Math.abs((Q[0]&15)-(Q[1]&15))<2,own=!w.includes(6*c)||w.includes(-6*c)&&!near&&naive(w,-c,false);
   g.unmake();assert.equal(got.includes(m),!own,'기사단장의 수');multi+=eat.length>1}
  for(const m of l){g.make(m);const w=[...g.b];if(w.includes(6)&&w.includes(-6)){const Q=[6,-6].map(p=>w.indexOf(p));assert(atomic&&Math.abs((Q[0]>>5)-(Q[1]>>5))<2&&Math.abs((Q[0]&15)-(Q[1]&15))<2||!naive(w,-c,false),'자기 킹이 잡히는 수')}g.unmake();assert.equal(g.key,k0)}assert.deepEqual([...g.b],B);
  const m=got.length&&rnd(2)?got[rnd(got.length)]:l[rnd(l.length)];moves+=got.includes(m);pos++;g.make(m);turn+=!mad(B,1)&&g.requiem(1)||!mad(B,-1)&&g.requiem(-1)}
 while(g.log.length)g.unmake();assert.equal(g.key,k1)}
assert(moves>1000&&mads>1000&&multi>300&&turn>50);console.log(`commander ok (국면 ${pos}개, 기사단장 수 ${moves}번, 레퀴엠 국면 ${mads}개, 둘 이상 관통 ${multi}번, 변신 ${turn}번)`)}

if(part('big')){
const N=q=>(16-q.slice(1))*32+'abcdefghijklmnop'.indexOf(q[0]),B={size:16,giant:false,ball:-1},at=(g,q)=>g.b[N(q)],F=(f,o)=>Chess(f+' - 0 1',{size:16,giant:false,...o}),e=n=>Array(n).fill('16').join('/');
// 시작 배치: 가운데 여덟 열은 보통 체스와 같다. 폰은 첫 수에 1~6칸
let g=newGame(B);assert.equal([...g.b].filter(p=>p>0).length,32);assert.deepEqual(['a1','d1','e1','h1','i1','l1','m1','p1','i16','h16'].map(q=>at(g,q)),[4,2,4,5,6,4,2,4,-6,-5]);assert.equal(g.legal().length,16*6+6*2);assert.equal(sqName(N('p16'),16),'p16');
assert.deepEqual(san(g,/^a/),['a3','a4','a5','a6','a7','a8']);go(g,'e8','e9','a3','a14');assert.equal(san(g,/^e/).length,0);
// 앙파상: 여섯 칸 뛰며 지나친 칸 어디서든 잡힌다. 바로 다음 수에만
g=newGame(B);go(g,'e7','a10','e8','a9','e9','a8','e10','f10');let k=g.key;assert.deepEqual(san(g,/^e/),['e11','exf11']);go(g,'exf11');assert.equal(at(g,'f10'),0);assert.equal(at(g,'f11'),1);assert.equal(at(g,'e10'),0);g.unmake();assert.equal(g.key,k);go(g,'a3','b13');assert.equal(san(g,/exf/).length,0);
g=newGame(B);go(g,'a3','c10','a4','c9','a5','c8','a6','c7','a7','c6','a8','c5','b8','cxb4');assert.equal(at(g,'b8'),0);assert.equal(at(g,'b4'),-1); // 흑도, 가운데쯤의 지나친 칸에서
// 캐슬링은 안쪽 룩과, 승진은 끝줄에서
g=F('4r3k2r4/16/'+e(12)+'/16/4R3K2R4 w KQkq');k=g.key;assert(san(g,/O/).join()==='O-O,O-O-O');go(g,'O-O');assert.equal(at(g,'k1'),6);assert.equal(at(g,'j1'),4);g.unmake();assert.equal(g.key,k);go(g,'O-O-O');assert(!san(g,/O-O-O/).length);go(g,'O-O');assert.equal(at(g,'g1'),6);assert.equal(at(g,'h1'),4);assert.equal(at(g,'k16'),-6);
g=F('15k/P15/'+e(13)+'/K15 w -');assert.deepEqual(san(g,/a16/).map(x=>x.replace('+','')).sort(),['a16=B','a16=N','a16=Q','a16=R']);
g=F('r7k7/'+e(14)+'/R6RK7 w -');assert(g.legal().some(m=>g.san(m)==='Rad1'));assert.equal(F('8k7/'+e(14)+'/8K7 w -').result(),'bare');
g=F('k15/'+e(5)+'/R15/'+e(5)+'/R15/'+e(2)+'/7K8 w -');assert(san(g,/^R4a8/).length===1&&san(g,/^R10a8/).length===1); // 두 자리 줄 번호
// 50수 규칙은 100수로 늘린다
assert.equal(Chess('7k8/'+e(14)+'/K14R w - - 100 80',{size:16}).result(),'');assert.equal(Chess('7k8/'+e(14)+'/K14R w - - 200 200',{size:16}).result(),'fifty');
// 거신병은 두 배로 바친다: 폰 16개와 고른 나이트, 가장 가까운 나이트. 한 판에 한 번. 회복은 비숍 넷과 가까운 나이트 둘
g=newGame({size:16,ball:-1,gentle:true});go(g,'a3','a14','a4','a13','a5','a12','a6','a11','b3');assert.equal(san(g,/@/).length,0);go(g,'b14');
assert.equal(san(g,/@/).length>0,true);k=g.key;const call=g.legal().find(m=>g.san(m)==='Nd1=G@c4');assert.deepEqual(g.cost(call).map(q=>sqName(q,16)).sort(),['a6','b3',...[...'cdefghijklmnop'].map(x=>x+'2'),'b1','d1'].sort());g.make(call);assert.equal(g.num[1][1],0);assert.equal(g.num[1][2],4);assert.equal(g.legs[1].length,3);g.unmake();assert.equal(g.key,k);g.make(call);go(g,'a10');assert.equal(san(g,/@/).length,0);
g=F('15k/'+e(11)+'/1G1G12/16/16/BNB1K1BN1B6 w X',{giant:true});const up=g.legal().filter(m=>m>>18===RISE);assert.equal(up.length,1);assert.deepEqual(g.cost(up[0]).map(q=>sqName(q,16)).sort(),['a1','b1','c1','g1','h1','j1']);k=g.key;g.make(up[0]);assert.deepEqual([g.num[1][2],g.num[1][3],g.legs[1].length],[0,0,3]);g.unmake();assert.equal(g.key,k);
for(const row of ['BNB1K1BN8','BNB1K1B2B6'])assert(!F('15k/'+e(11)+`/1G1G12/16/16/${row} w X`,{giant:true}).legal().some(m=>m>>18===RISE),row); // 비숍 셋, 나이트 하나
{const T=['a3','a14','a4','a13','a5','a12','a6','a11','b3','b14'],q=newGame({size:16,ball:-1});go(q,...T);go(q,'Nk1=G@e3','h14');assert.deepEqual([q.num[1][1],q.num[1][2]],[0,4]);
 const x=newGame({size:16,ball:-1});go(x,'e8','f9','exf9','a14','a3','a13','a4','a12','a5','b14','b3','b13','c3','c14');assert.equal(san(x,/@/).length>0,true);go(x,'d3');assert.equal(san(x,/@/).length,0); // 백은 16개 그대로, 흑은 하나 잃어 못 한다
 const o=newGame({size:16,ball:-1,cheap:true});go(o,...T,'Nd1=G@c4');assert.deepEqual([o.num[1][1],o.num[1][2]],[8,5])} // cheap: 두 배가 되기 전의 저장본
// 무작위 대국: 갈 수 있는 수 전체를 따로 짠 생성기와 맞춰 본다
const J=[[1,2],[2,1],[1,-2],[2,-1],[-1,2],[-2,1],[-1,-2],[-2,-1]],R4=[[0,1],[0,-1],[1,0],[-1,0]],B4=[[1,1],[1,-1],[-1,1],[-1,-1]];
const all=(b,c,last,ball)=>{const o=[],P=(r,f)=>r<0||r>15||f<0||f>15?null:b[r*32+f];for(let r=0;r<16;r++)for(let f=0;f<16;f++){const p=P(r,f)*c,s=r*32+f;if(!(p>0)||P(r,f)===8)continue;
  const add=(y,x,cap)=>{const q=P(r+y,f+x);if(q===null||q===8||q*c>0||cap&&!q)return false;o.push(s|((r+y)*32+f+x)<<9);return q===0},ray=ds=>{for(const [y,x] of ds)for(let i=1;add(y*i,x*i);i++);};
  if(p===1){const go=(t,l)=>{if(l===0||l===15)for(const q of [2,3,4,5])o.push(s|t<<9|q<<18);else o.push(s|t<<9)};
   for(let i=1;i<=(r===(c>0?14:1)?6:1)&&P(r-c*i,f)===0;i++)go((r-c*i)*32+f,r-c*i);
   for(const x of [1,-1]){const q=P(r-c,f+x);if(q===null)continue;if(q!==8&&q*c<0)go((r-c)*32+f+x,r-c);else if(q===0&&last&&last[2]===-c&&(last[0]&31)===f+x){const [u,v]=[last[0]>>5,last[1]>>5];if(Math.abs(u-v)>1&&(r-c-u)*(r-c-v)<0)o.push(s|((r-c)*32+f+x)<<9)}}}
  if(p===2||p===10)for(const [y,x] of J)add(y,x);if(p===10)for(const i of [2,3])add(-c*i,0);if(p===9)for(let x=-2;x<3;x++)add(-c,x);if(p===6)for(const [y,x] of [...R4,...B4])add(y,x);if(p===4||p===5)ray(R4);if(p===3||p===5)ray(B4)}
 return o};
let seed=13,pos=0,ep=0,sum=0,rose=0;const rnd=n=>(seed=seed*48271%2147483647)%n;
for(let i=0;i<60;i++){const G=i%3===2;let g=newGame({size:16,giant:G,gentle:true,ball:i%2&&!G?N('i9'):-1,...G?{}:{dozer:[[N('c3'),1],[N('n14'),-1]],commander:[[N('d1'),1],[N('m16'),-1]]}});if(i%3===1){const y=x=>(x+'1').repeat(8),z=x=>('1'+x).repeat(8);g=F(`rnbnrnbqkbnrnbnr/${y('p')}/16/16/16/${z('P')}/16/16/16/16/${z('p')}/16/16/16/${y('P')}/RNBNRNBQKBNRNBNR w KQkq`)}const k1=g.key; // 셋 중 하나는 앙파상이 잘 나오는 배치
 let last=null;
 for(let j=0;j<140&&!g.result();j++){const l=g.legal(),k0=g.key,c=g.side,b0=[...g.b];assert.equal(g.inCheck(),naive(b0,-c,g.diag[-c],16));
  if(!g.requiem(1)&&!g.requiem(-1)){const plain=l.filter(m=>!((m>>18)===KICK||m>>18>=RISE||b0[m&511]===7*c||Math.abs(b0[m&511])===6&&Math.abs((m>>9&511)-(m&511))===2)).sort(),want=all(b0,c,last).filter(m=>{const w=[...b0],f=m&511,t=m>>9&511;if(Math.abs(b0[f])===1&&(t&31)!==(f&31)&&!b0[t])w[last[1]]=0;w[t]=m>>18?(m>>18)*c:b0[f];w[f]=0;return!naive(w,-c,g.diag[-c],16)}).sort();assert.deepEqual(plain,want)}
  if(j%5===0)for(const m of l){g.make(m);g.unmake();assert.equal(g.key,k0)}assert.deepEqual([...g.b],b0);
  const x=l.filter(m=>Math.abs(b0[m&511])===1&&!(m>>18)&&(m>>9&31)!==(m&31)&&!b0[m>>9&511]),s=l.filter(m=>m>>18===SUMMON),q=l.filter(m=>m>>18===RISE),pw=l.filter(m=>Math.abs(b0[m&511])===1&&!(m>>18)),m=x.length?x[rnd(x.length)]:q.length&&rnd(2)?q[rnd(q.length)]:s.length&&!rnd(4)?s[rnd(s.length)]:pw.length&&!rnd(3)?pw[rnd(pw.length)]:l[rnd(l.length)];
  ep+=x.length>0;sum+=m>>18===SUMMON;rose+=m>>18===RISE;last=m>>18?null:[m&511,m>>9&511,Math.abs(b0[m&511])===1?c:0];pos++;g.make(m)}
 while(g.log.length)g.unmake();assert.equal(g.key,k1)}
assert(ep>40&&sum>10&&rose>3,[ep,sum,rose].join());
// AI: 넓은 판에서도 공짜 말을 먹고, 한 수 메이트를 찾는다
for(const lv of ['easy','mid']){g=F('15k/16/'+e(5)+'/3q12/16/16/16/3R12/'+e(3)+'/K15 w -');assert.equal(g.san(g.think(lv)),'Rxd9',lv);g=F('15k/R15/'+e(12)+'/1R14/K15 w -');assert.equal(g.san(g.think(lv)),'Rb16#',lv)}
console.log(`big ok (국면 ${pos}개, 앙파상 기회 ${ep}번, 소환 ${sum}번, 회복 ${rose}번)`)}

// 규칙 하나씩: 탈락, 회색 말, 마지막 한 명, 거신병이 무너지는 것, 폭발로 여럿이 함께 탈락, 막힌 킹을 뚫는 레퀴엠나이트
if(part('four')){const at=n=>CROSS.xy.findIndex((_,s)=>CROSS.name(s)===n),F4=(t,r={},u={})=>newGame({size:24,...r,setup:{men:t.split(' ').map(x=>[at(x.slice(2)),x[1]==='o'?88:+x[0]*16+'.PNBRQKG.DC'.indexOf(x[1])]),...u}}),mv=(g,a,b,k=0)=>{const m=g.legal().find(m=>(m&511)===at(a)&&(m>>9&511)===at(b)&&m>>18===k);assert(m!==undefined,'없는 수 '+a+b);g.make(m)};
let g=newGame({size:24});assert.equal(g.b.filter(Boolean).length,64);assert.equal(g.legal().length,8*6+4);assert.deepEqual(g.king.map(CROSS.name),['m1','a12','l24','x13']);
g=F4('0Km1 0Rl9 1Ka12 2Kl24 3Kx13');mv(g,'l9','l24');assert(!g.live[2]&&g.alive===3&&g.side===1);g.unmake();assert(g.live[2]&&g.alive===4);
g=F4('0Km1 0Qj10 0Rp23 1Ka12 2Kl24 3Kx13');mv(g,'j10','j24');assert(g.live.every(Boolean));mv(g,'a12','a11');assert(!g.live[2]&&g.side===3&&g.b[at('l24')]===70);
g=F4('0Km1 0Qj10 0Rp23 2Kl24');mv(g,'j10','j24');assert.equal(g.result(),'last');
g=F4('0Km1 0Rl9 2Gk22 2Gl22 2Gm22 2Pj20 2Kl24 1Ka12 3Kx13',{giant:true});assert.equal(g.legs[2].length,3);g=F4('0Km1 0Bh20 2Gk22 2Gl22 2Gm22 2Pj20 2Kl24 1Ka12 3Kx13'.replace('0Bh20','0Ni23'),{giant:true});mv(g,'i23','k22');assert.equal(g.legs[2].length,2);
g=F4('0Km1 0Nj23 2Kl24 2Gk20 2Gl20 2Gm20 2Pj20 1Ka12 3Kx13',{giant:true});mv(g,'j23','l24');assert(!g.live[2]&&!g.legs[2].length&&!g.b[at('k20')]&&g.b[at('j20')]===65);g.unmake();assert(g.legs[2].length===3&&g.b[at('j20')]===33);
g=F4('0Km1 0Rl9 1Kk14 2Km14 3Nl13 3Kx13',{atomic:true});mv(g,'l9','l13');assert(!g.live[1]&&!g.live[2]&&g.live[3]&&g.alive===2&&!g.b[at('l13')]);
g=F4('0Km1 0Cl9 2Kl24 2Pl20 2Pl15 1Ka12 3Kx13');assert(g.requiem(0)&&g.inCheck(2));
g=F4('0Km1 0Pi8 0Cl9 2Kl24 1Ka12 3Kx13');assert(!g.requiem(0)&&!g.inCheck(2));
g=F4('0Km1 0Nl10 .ol11 2Kl14 1Ka12 3Kx13');assert(g.inCheck(2));mv(g,'l10','l14',1);assert(!g.live[2]&&g.ball===at('l14')&&g.b[at('l10')]===2);
// AI: 킹을 잡을 수 있으면 잡고, 왔던 칸만 오가지 않는다
for(const lv of ['easy','mid','hard']){g=F4('0Km1 0Rl9 0Pi2 1Ka12 1Qa14 2Kl24 2Qj24 3Kx13 3Qx15');assert.equal(g.san(g.think(lv)).slice(0,5),'Rxl24',lv)}
let won=0;for(const men of ['0Km1 0Qk1 2Kl20','0Km1 0Rk1 2Kl20'])for(let i=0;i<4;i++){g=F4(men);while(!g.result())g.make(g.think('mid'));won+=g.result()==='last'}assert(won>4,`홀로 남은 킹을 끝낸 판 ${won}/8`);
let back=0,ply=0;for(let i=0;i<4;i++){const g=newGame({size:24}),was=[[],[],[],[]];while(!g.result()&&g.log.length<400){const c=g.side,m=g.think(c%2?'mid':'easy'),t=m>>9&511;ply++;back+=was[c].some(x=>x[0]===t&&x[1]===g.b[m&511]);g.make(m);was[c].push([m&511,g.b[t]]);if(was[c].length>6)was[c].shift()}}
assert(back/ply<.2,`제자리걸음 ${back}/${ply}`);console.log('four ok, 되돌아가는 수',(back/ply*100).toFixed(1)+'%')}
// 4인 기믹: 줄·열만 쓰는 따로 짠 생성기. 수마다 두고 난 판까지 만들어 엔진의 판과 맞춘다
const F=[[-1,0],[0,1],[1,0],[0,-1]],Q=[[-1,0],[0,1],[1,0],[0,-1],[-1,1],[1,1],[1,-1],[-1,-1]],on=(r,f)=>r>=0&&f>=0&&r<24&&f<24&&(r>7&&r<16||f>7&&f<16),land=(r,f)=>r>15?0:r<8?2:f<8?1:f>15?3:4;
const id=(r,f)=>CROSS.id[r*24+f],grid=b=>{const o=Array.from({length:24},()=>Array(24).fill(0));b.forEach((p,s)=>{const [r,f]=CROSS.xy[s];o[r][f]=p});return o};
const all=function*(B,c,k){for(let r=0;r<24;r++)for(let f=0;f<24;f++)if(B[r][f]&&B[r][f]>>4===c&&(!k||(B[r][f]&15)===k))yield[r,f,B[r][f]&15]};
// R: 규칙, X: 사람마다 {diag, called, went, born}. 돌려주는 수: [from, to, 종류, 사라진 칸들, 새로 놓는 칸들]
function pseudo(B,c,R,X,rites=true){const o=[],P=(r,f)=>on(r,f)?B[r][f]:-1,[y,x]=F[c],[v,u]=[F[c+1&3][0],F[c+1&3][1]],foe=p=>p>0&&p>>4!==c&&p!==88,cnt=k=>[...all(B,c,k)].length,mad=cnt(10)&&!cnt(1)&&!cnt(2);
 const go=(r,f,a,e,k,gone,put)=>o.push([id(r,f),id(a,e),k,gone,put]);
 for(const [r,f,k] of all(B,c)){const me=B[r][f],hop=(a,e)=>{const q=P(a,e);if(q===0||foe(q)&&!(k===6&&R.atomic))go(r,f,a,e,0,q?[[a,e]]:[],[[a,e,me]])};
  if(k===1){const to=(a,e,hit)=>{const l=land(a,e);if(l===4||l===c||hit&&R.atomic)go(r,f,a,e,0,hit?[[a,e]]:[],[[a,e,me]]);else for(const z of [2,3,4,5])go(r,f,a,e,z,hit?[[a,e]]:[],[[a,e,c*16+z]])};
   for(let i=1;i<=((c%2?f:r)===[22,1,1,22][c]?6:1)&&P(r+y*i,f+x*i)===0;i++)to(r+y*i,f+x*i);for(const z of [1,-1])if(foe(P(r+y+v*z,f+x+u*z)))to(r+y+v*z,f+x+u*z,true)}
  if(k===2||k===10)for(const [a,e] of [[1,2],[2,1]])for(const i of [1,-1])for(const j of [1,-1])hop(r+a*i,f+e*j);
  if(k===10&&!mad)for(const n of [2,3])hop(r+y*n,f+x*n);
  if(k===9)for(let z=-2;z<3;z++)hop(r+y+v*z,f+x+u*z);
  if(k===6)for(const [a,e] of Q)hop(r+a,f+e);
  if(k===10&&mad)for(const [a,e] of Q.slice(0,4)){const got=[];for(let i=1;P(r+a*i,f+e*i)>=0;i++){const q=P(r+a*i,f+e*i);if(foe(q))got.push([r+a*i,f+e*i]);if(q===0||foe(q))go(r,f,r+a*i,f+e*i,0,[...got],[[r+a*i,f+e*i,me]])}}
  if(k>2&&k<6)Q.forEach(([a,e],d)=>{if(k===5||k===4&&d<4||k===3&&d>3)for(let i=1;;i++){const q=P(r+a*i,f+e*i);if(q===0||foe(q))hop(r+a*i,f+e*i);if(q!==0)break}});
  if(k!==7)for(const [a,e] of Q)if(P(r+a,f+e)===88){const cells=[];let i=2,end=null;for(;;i++){const q=P(r+a*i,f+e*i);if(q===0){cells.push([r+a*i,f+e*i]);continue}if(foe(q))end=[r+a*i,f+e*i];break}
   for(const [j,[g,h]] of cells.entries()){const w=P(g-y,h-x);if(j===cells.length-1&&!end||w>0&&w>>4===c&&(w&15)!==7)go(r,f,g,h,1,[],[[g,h,88]])}if(end)go(r,f,...end,1,[end],[[...end,88]])}}
 const L=[...all(B,c,7)].map(([r,f])=>[r,f]),low=L.length?L.reduce((p,q)=>id(...p)<id(...q)?p:q):0,mine=k=>[...all(B,c,k)].map(([r,f])=>[r,f]);
 if(L.length)for(const [a,e] of X[c].diag?Q:Q.slice(0,4))for(let n=1;n<6;n++){if(L.some(([r,f])=>P(r+a*n,f+e*n)<0||P(r+a*n,f+e*n)===c*16+6))break;const eat=new Map();for(const [r,f] of L)for(let i=1;i<=n;i++)if(P(r+a*i,f+e*i)>0&&!L.some(l=>l[0]===r+a*i&&l[1]===f+e*i))eat.set(id(r+a*i,f+e*i),[r+a*i,f+e*i]);
  go(...low,low[0]+a*n,low[1]+e*n,0,[...eat.values()],L.map(([r,f])=>[r+a*n,f+e*n,c*16+7]))}
 const far=(l,r,f,n)=>l.map(q=>[(q[0]-r)**2+(q[1]-f)**2,id(...q),q]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]).slice(0,n).map(q=>q[2]);
 if(rites&&R.giant&&!X[c].called&&X[c].went>=5&&cnt(1)>=8)for(const g of mine(2))for(let r=0;r<24;r++)for(let f=0;f<24;f++){if(!on(r,f)||land(r,f)!==c)continue;const back=[23-r,f,r,23-f][c];if(back>3)continue;const T=[-1,0,1].map(z=>[r+v*z,f+u*z]);if(!T.every(t=>on(...t)&&land(...t)===c))continue;const gone=[g,...mine(1)];if(T.every(t=>!P(...t)||gone.some(q=>q[0]===t[0]&&q[1]===t[1])))go(...g,r,f,7,gone,T.map(t=>[...t,c*16+7]))}
 if(rites&&R.rise&&L.length&&!X[c].diag&&cnt(3)>1&&cnt(2)&&X[c].went>=X[c].born+3)for(let r=0;r<24;r++)for(let f=0;f<24;f++){const T=[-1,0,1].map(z=>[r+v*z,f+u*z]);if(!T.every(t=>on(...t))||!L.every(l=>T.some(t=>t[0]===l[0]&&t[1]===l[1])))continue;const gone=[...far(mine(3),r,f,2),...far(mine(2),r,f,1)];if(T.every(t=>!P(...t)||P(...t)===c*16+7||gone.some(q=>q[0]===t[0]&&q[1]===t[1])))go(...low,r,f,6,gone,T.map(t=>[...t,c*16+7]))}
 return o}
// 수를 두고 난 판. 킹을 잃은 사람은 회색이 된다
function after(B,c,[f,t,k,gone,put],R){const W=B.map(x=>[...x]),[r0,f0]=CROSS.xy[f],big=(B[r0][f0]&15)===7,dead=[];const kill=(r,x)=>{if((W[r][x]&15)===6&&W[r][x]<64)dead.push(W[r][x]>>4);W[r][x]=0};
 if(k===1)for(const row of W)for(let i=0;i<24;i++)if(row[i]===88)row[i]=0;
 for(const g of gone)kill(...g);if(big)for(const [r,x] of all(B,c,7))W[r][x]=0;else if(k!==1)W[r0][f0]=0;for(const [r,x,p] of put)W[r][x]=p;
 if(R.atomic&&gone.length&&k<6){const line=big||put.length===1&&(B[r0][f0]&15)===10&&k!==1&&gone.length>0,cs=line?gone:[CROSS.xy[t]];const boom=[];for(const [r,x] of cs)for(let a=-1;a<2;a++)for(let e=-1;e<2;e++)if(on(r+a,x+e)&&W[r+a][x+e]&&W[r+a][x+e]!==88&&((W[r+a][x+e]&15)>1||id(r+a,x+e)===t))boom.push([r+a,x+e]);for(const q of boom)if(W[q[0]][q[1]])kill(...q)}
 for(const d of dead)for(const row of W)for(let i=0;i<24;i++)if(row[i]&&row[i]>>4===d)row[i]=(row[i]&15)===7?0:64|row[i]&15;
 return{W,dead}}
const kingOf=(B,c)=>[...all(B,c,6)][0];
const threat=(B,c,live,R,X,by=-1)=>{const K=kingOf(B,c);return[0,1,2,3].some(o=>{if(o===c||!live[o]||by>=0&&o!==by)return false;const E=kingOf(B,o);if(!E||!K)throw Error(JSON.stringify({c,o,live,K,E,k:B.flat().filter(p=>(p&15)===6)}));if(R.atomic&&Math.max(Math.abs(E[0]-K[0]),Math.abs(E[1]-K[1]))<2)return false;
 return pseudo(B,o,R,X,false).some(m=>m[3].some(g=>g[0]===K[0]&&g[1]===K[1]))})};
const four=(mode,games,need)=>{let seed=7;const rnd=n=>(seed=seed*48271%2147483647)%n,N={pos:0,moves:0},ends={},add=(k,v=1)=>N[k]=(N[k]||0)+v;
for(let i=0;i<games;i++){const flag=k=>mode==='all'?rnd(3)>0:mode.includes(k),R={giant:flag('giant'),atomic:flag('atomic')};R.rise=R.giant&&rnd(4)>0;R.gentle=R.giant&&rnd(2)>0;const useBall=flag('ball'),kinds=[1,2,3,4,5,...flag('dozer')?[9,9]:[],...flag('commander')?[10,10]:[]];
 const men=[],used=new Set(),free=()=>{let s;do s=rnd(320);while(used.has(s));used.add(s);return s},opening=rnd(4)===0,rich=rnd(3)===0;let g;
 if(opening){const pick=(k,i,j)=>kinds.includes(k)?[0,1,2,3].map(c=>[CROSS.seat(c,i,j),c]):[];g=newGame({size:24,...R,ball:useBall?CROSS.seat(0,3+rnd(2),11+rnd(2)):-1,dozer:pick(9,2,2),commander:pick(10,1,0)})}
 else{const used2=[0,1,2,3];for(const c of used2){men.push([free(),c*16+6]);if(rich){for(let i=0;i<8;i++){let s;do s=CROSS.seat(c,rnd(8),1+rnd(7));while(used.has(s));used.add(s);men.push([s,c*16+1])}for(const k of [2,2,3,3])men.push([free(),c*16+k])}
   for(let n=2+rnd(7);n--;)men.push([free(),c*16+kinds[+rich+rnd(kinds.length-rich)]]);if(rnd(5)===0)men.push([free(),c*16+10])}
  if(R.giant&&!rich)for(const c of used2)if(rnd(2)){const s=free(),l=CROSS.row[c][s];if(l.every(t=>t>=0&&(t===s||!used.has(t)))){l.forEach(t=>used.add(t));men.push(...l.map(t=>[t,c*16+7]))}}
  for(let n=rnd(6);n--;)men.push([free(),64+1+rnd(6)]);if(useBall){const l=men.flatMap(([s])=>CROSS.near[s]).filter(s=>!used.has(s));men.push([l.length&&rnd(4)?l[rnd(l.length)]:free(),88])}g=newGame({size:24,...R,setup:{men,side:rnd(4),went:rich?9:rnd(9),diag:used2.map(()=>R.rise&&!rich&&rnd(2)>0)}})}
 const k1=g.key,b1=g.b.join();if(!g.legal().length)continue;const lim=opening?120:rich?60:90;
 for(let j=0;j<lim&&!g.result();j++){const c=g.side,l=g.legal(),k0=g.key,b0=g.b.join(),B=grid(g.b),live=[...g.live],X=[0,1,2,3].map(o=>({diag:g.diag[o],called:g.called[o],went:g.went[o],born:g.born[o]}));N.pos++;
  for(let o=0;o<4;o++)if(live[o])assert.equal(g.inCheck(o),threat(B,o,live,R,X),'체크 '+o);
  const deep=j%3===0||l.some(m=>m>>18>5);
  if(deep){const isC=m=>(g.b[m&511]&15)===6&&!(m>>18)&&!CROSS.near[m&511].includes(m>>9&511),want=new Map();
   for(const m of pseudo(B,c,R,X)){const {W,dead}=after(B,c,m,R),lv=live.map((v,o)=>v&&!dead.includes(o));if(!lv[c])continue;const Y=m[2]===6?X.map((x,o)=>o===c?{...x,diag:true}:x):X;if(threat(W,c,lv,R,Y))continue;if(R.gentle&&m[2]===7&&lv.some((v,o)=>v&&o!==c&&threat(W,o,lv,R,Y,c)))continue;const code=m[0]|m[1]<<9|m[2]<<18;assert(!want.has(code),'겹침');want.set(code,[W,dead])}
   assert.deepEqual(l.filter(m=>!isC(m)).sort(),[...want.keys()].sort());add('moves',l.length);
   for(const m of l){const cost=m>>18>5&&g.cost(m).length,wide=m>>18<6&&g.wide(m)&&g.sweep(m),fire=g.blast(m).size,castle=isC(m);g.make(m);const u=g.log.at(-1);if(want.has(m)&&u.fell.length===want.get(m)[1].length)assert.deepEqual(grid(g.b),want.get(m)[0]);else assert(castle||u.fell.length>want.get(m)[1].length);if(cost)assert.equal(cost,u.took.length);if(wide)assert.deepEqual(wide,u.took);assert.equal(fire>0,u.core.length>0);g.unmake();assert.equal(g.key,k0)}assert.equal(g.b.join(),b0)}
  const v=m=>{const q=g.b[m>>9&511];return m>>18>5?9:(g.b[m&511]&15)===7?4:g.wide(m)?6:m>>18===1?3+(q>0)*3:(q&15)===6&&q<64?20:q?3:1},best=l.filter(m=>v(m)>rnd(8)),m=(best.length?best:l)[rnd((best.length?best:l).length)];
  const a=g.b[m&511]&15,k=m>>18;add(k===7?'소환':k===6?'회복':k===1?'차기':g.wide(m)?a===7?'거신병':'관통':a===9?'dozer':a===10?'기사단장':'보통');if(k===1&&g.b[m>>9&511])add('공으로 잡기');
  const mad=[0,1,2,3].map(g.requiem);g.san(m);assert.equal(g.key,k0);g.make(m);const u=g.log.at(-1);if([0,1,2,3].some(o=>g.requiem(o)&&!mad[o]))add('변신');if(u.core.length)add('폭발');for(const f of u.fell){add('탈락');if([...u.took,...u.boom].some(x=>x[1]===f.c*16+6))add(u.boom.some(x=>x[1]===f.c*16+6)?'킹 폭발':'킹 잡힘');if(f.men.some(x=>(x[1]&15)===7))add('무너진 거신병')}}
 const r=g.result()||'cut';ends[r]=(ends[r]||0)+1;while(g.log.length)g.unmake();assert.equal(g.key,k1);assert.equal(g.b.join(),b1)}
for(const [k,n] of Object.entries(need))assert(N[k]>=n,`${mode}: ${k} ${N[k]}번뿐`);console.log(`4인 ${mode} ok`,JSON.stringify(N),JSON.stringify(ends))};
if(part('four-plain'))four('none',130,{탈락:20,'킹 잡힘':15});
if(part('four-giant'))four('giant',60,{소환:20,회복:10,거신병:300,'무너진 거신병':8});
if(part('four-atomic'))four('atomic',80,{폭발:200,'킹 폭발':10});
if(part('four-ball'))four('ball',90,{차기:20,'공으로 잡기':6});
if(part('four-pieces'))four('dozer+commander',80,{dozer:100,기사단장:100,관통:100,변신:5});
if(part('four-all'))four('all',70,{소환:20,회복:3,폭발:100,차기:5,관통:100,탈락:20});
if(part('four-mid')){let won=0,lost=0;for(let i=0;i<10;i++){const g=newGame({size:24});while(!g.result())g.make(g.think(g.side===i%4?'mid':'easy'));if(g.result()==='last')g.live[i%4]?won++:lost++}
console.log(`4인 mid 하나 vs easy 셋: 10판 중 ${won}승, easy ${lost}승`);assert(won>3&&lost<3)}

LEVELS.hard.ms=150;
const match=(w,b,fen,rules)=>{const g=rules?.size?newGame(rules):Chess(fen,rules);let r;while(!(r=g.result()))g.make(g.think(g.side>0?w:b));return r==='mate'||r==='boom'?-g.side:0};
if(part('endgame')){for(const f of ['8/8/8/3k4/8/8/8/K6R w - - 0 1','8/8/8/3k4/8/8/8/K6Q w - - 0 1'])assert.equal(match('hard','hard',f),1,'종반 '+f);
console.log('endgame ok')}
for(const [a,b,name=a,rules] of [['mid','easy'],['hard','mid'],['mid','easy','atomic-mid',{atomic:true}],['hard','mid','atomic-hard',{atomic:true}],['mid','easy','big-mid',{size:16,giant:true,gentle:true,ball:-1}],['hard','mid','big-hard',{size:16,giant:true,gentle:true,ball:-1}]]){if(!part(name))continue;let s=0;const N=rules?.size?4:10;for(let i=0;i<N;i++)s+=i%2?-match(b,a,undefined,rules):match(a,b,undefined,rules);
 console.log(`${rules?.size?'16×16 ':rules?'아토믹 ':''}${a} vs ${b}: ${N}판 (승-패) = ${s}`);assert(rules?.size?s>0:s>=N*.4,`${a}가 ${b}보다 뚜렷이 강해야 함`)}
