const h=require('../hesap.js');const near=(a,b,e=1e-6)=>{if(Math.abs(a-b)>e)throw Error(a+' != '+b);console.log('ok',b)};
// boru: elle: h=1.9+0.1=2.0 sabit (et 0), B=1, od 0.3, yatak .1 gömlek .3 → bölge .7 m², boru .0706858
const b={mod:'kot',cap:'300',et:'0',en:'1',yatak:'10',gomlek:'30',sev:'0',boy:'6',fire:'0',kabar:'25',rows:[{z:'-1',a:'-2,9'},{l:'50',z:'-1',a:'-2,9'}]};
let r=h.boruHesap(b);near(r.t.kazi,100);near(r.t.gomlek,50*(.7-Math.PI*.0225));near(r.t.geri,65);near(r.t.adet,9);near(r.t.fazla,43.75);near(r.t.minOrtu,1.6);
b.sev='0,5';near(h.boruHesap(b).t.kazi,200);
near(h.kabloHesap({fire:'10',makara:'500',rows:[{l:'100',dik:'4',pay:'3',adet:'4',tip:'x'}]}).L,484);
r=h.hacimHesap({yogA:'2,4',yogT:'2,2',rows:[{tip:'asfalt',l:'320',b:'7',h:'6'}]});near(r.top.asfalt.ton,322.56);
const k={rs:'4,250',son:'4,612',dagit:'hayir',rows:[['G','1,525'],['O','1,310','4,400'],['I','1,118'],['G','1,406'],['O','1,532'],['I','1,454']].map(([t,v,pk])=>({t,v,pk}))};
r=h.kotHesap(k);near(r.out[1].kot,4.465);near(r.out[1].fark,.065);near(r.out[1].oku,1.375);near(r.son,4.609);near(r.hata,-.003);
k.dagit='evet';r=h.kotHesap(k);near(r.out[5].kot,4.612);near(r.out[2].kot,4.6585);near(r.out[3].kot,4.6585);near(r.out[1].fark,r.out[1].kot-4.4);near(r.out[1].oku-1.31,r.out[1].fark);
const p={R:'2',C:'2',dx:'10',dy:'10',mod:'duz',pk:'1',z:{'0_0':'2','0_1':'2','1_0':'0','1_1':'0'}};
r=h.planHesap(p);near(r.kazi,25);near(r.dolgu,25);near(r.denge,1);
Object.assign(p,{pk:'0'});near(h.planHesap(p).kazi,100);
Object.assign(p,{mod:'egim',pk:'2',ey:'-20'});r=h.planHesap(p);near(r.kazi+r.dolgu,0);near(r.denge,2);
let e=h.egri({...p,mod:'duz'},.5);for(const s of e)near(s[1],1-s[4]/2,1e-3);
near(h.N('1.234,5'),1234.5);near(h.N('-2.9'),-2.9);if(!isNaN(h.N('1a')))throw 1;
let v=h.bakis(0,45,0),q=h.yerNokta(v,1.5);near(q.m,1.5);near(q.x,0);near(q.y,1.5);
q=h.yerNokta(h.bakis(270,60,0),1.5);near(q.x,1.5*Math.tan(Math.PI/3));near(q.y,0); // alpha 270 = doğu
q=h.yerNokta(h.bakis(0,0,-45),1.5);near(q.x,1.5);near(q.y,0); // yan tutuş: ekran sola eğik, arka kamera doğuya
near(h.yerNokta(h.bakis(0,45,0),1.5,90).x,1.5);
let w=h.utm(32.8872,13.1913);near(w.E,330812.48875812377,.01);near(w.N,3640232.3432233287,.01);w=h.utm(32.1167,20.0686);near(w.E,412134.2085664476,.01);near(w.N,3553750.834345931,.01);
for(const s of['32.8872, 13.1913','32,8872 13,1913','32,8872, 13,1913','32°53\'13.92" N 13°11\'28.68" E','32°53′13,92″ K  13°11′28,68″ D']){const c=h.koor(s);near(c.a,32.8872,1e-6);near(c.b,13.1913,1e-6)}
near(h.koor('330812,49 3640232,34').b,3640232.34);
const k0=h.koor('32.8872, 13.1913'),k1=h.yerKoor(k0,100,50),f=h.farkM(k0,k1);near(f.x,100,1e-3);near(f.y,50,1e-3);
const a0=h.utm(k0.a,k0.b),a1=h.utm(k1.a,k1.b);near(Math.hypot(a1.E-a0.E,a1.N-a0.N),Math.hypot(100,50),.05);
const g={k0:'',men:'2',mder:'2',mdis:'1',mtab:'10',kabar:'0',fiyat:{'Menhol|adet':'100'},hatlar:[{id:'a',tur:'boru',cap:'300',en:'1',der:'2',yatak:'10',gomlek:'30',boy:'6',fire:'0'},{id:'b',tur:'kablo',ad:'k',tip:'X',adet:'2',koruma:'0',en:'0,5',der:'1',kum:'20',pay:'1',fire:'0'},{id:'c',tur:'alan',mal:'asfalt',kal:'5',yog:'2,4'}],
rows:[['a','menhol',0,0],['a','nokta',30,0],['a','menhol',30,40],['b','menhol',30,40],['b','direk',30,50],['c','nokta',0,0],['c','nokta',10,0],['c','nokta',10,10],['c','nokta',0,10]].map(([hh,tip,x,y],i)=>({id:i,h:hh,tip,n:'n'+i,x:''+x,y:''+y}))};
const z=h.guzHesap(g),m=k=>z.kesif.find(q=>q.k===k)?.mik;
near(m('Boru Ø300 boru, 6 m boy|adet'),12);near(m('Dirsek Ø300|adet'),1);near(m('Menhol|adet'),2);near(m('Kablo X|m'),24);near(m('Asfalt (5 cm)|ton'),12);near(m('Kazı|m³'),140+5+16);near(m('Direk|adet'),1);near(z.tutar,200);near(m('Geri dolgu (kazıdan)|m³'),70*1.3+4+2*(8-.4-Math.PI/4*1.9));

{const u=h.utm(32.8872,13.1913),b=h.utmTers(u.E,u.N,13);near(b.a,32.8872,1e-8);near(b.b,13.1913,1e-8);
const K=h.koor('32.8872, 13.1913'),R=30*Math.PI/180,kon=(x,y)=>({x,y,...h.yerKoor(K,.05*(Math.cos(R)*x+Math.sin(R)*y)+7,.05*(Math.sin(R)*x-Math.cos(R)*y)+9)}),o=h.fotoOturt(K,[kon(100,200),kon(3000,2500)]);near(o.m,.05,1e-6);near(o.sr*1000+o.si*50+o.tx,.05*(Math.cos(R)*1000+Math.sin(R)*50)+7,1e-3);near(o.si*1000-o.sr*50+o.ty,.05*(Math.sin(R)*1000-Math.cos(R)*50)+9,1e-3);}

// kullanıcının örneği: 5 m'den 6 bağlantı, boru 6 m -> 6 boru, metraj 30
{let k=h.boruKesim([5,5,5,5,5,5],[6]);near(k.adet,6);near(k.net,30);near(k.artan,6);
near(h.boruKesim([2.5,2.5,2.5,2.5],[6]).adet,2);near(h.boruKesim([2.5,2.5,2.5,2.5],[6],false).adet,4);
near(h.boruKesim([14,4],[6]).adet,3+0);near(h.boruKesim([14,5],[6]).adet,4);k=h.boruKesim([8,2.5],[1,3,6]);near(k.say.get(6),1);near(k.say.get(3),2);near(h.boruKesim([12.01],[6]).adet,2);
near(h.boyOku('6, 3, 1').length,3);near(h.boyOku('5,8')[0],5.8);near(h.boyOku('6;3').length,2);
const R=(hh,l,kl='')=>l.map(([tip,x,y])=>({id:Math.random(),h:hh,kl,tip,n:'n',x:''+x,y:''+y})),d={k0:'',men:'1',mder:'1',mdis:'1',mtab:'0',kabar:'0',fiyat:{},hatlar:[{id:'a',tur:'boru',sinif:'ana',cins:'PVC',cap:'200',en:'1',der:'1',yatak:'0',gomlek:'0',boy:'6'},{id:'t',tur:'boru',sinif:'tali',cins:'PVC',cap:'160',en:'1',der:'1',yatak:'0',gomlek:'0',boy:'6'}],rows:[...R('a',[['menhol',0,0],['menhol',42,0]]),...[6,12,18,24,30,36].flatMap((x,i)=>R('t',[['bina',x,5],['catal',x,0]],'k'+i))]},z=h.guzHesap(d),m=k=>z.kesif.find(q=>q.k===k);
near(m('PVC Ø160 boru, 6 m boy|adet').mik,6);near(m('PVC Ø160 boru, 6 m boy|adet').m,30);near(m('PVC Ø200 boru, 6 m boy|adet').mik,7);near(m('PVC Ø200 boru, 6 m boy|adet').m,42);near(m('Çatal (Y) Ø200/160|adet').mik,6);near(z.ozet.kol,6);near(z.ozet.tali,30);near(m('Kazı|m³').mik,42+30+2);}

// eğim: M1 zemin 10, eğim %1, derinlik 1.5, yatak 10 cm -> akar 8.6; 50 m sonra 8.1; zemin 9.8 -> hendek 1.8
{const d={sistem:'pis',k0:'',men:'0',mder:'0',mdis:'0',mtab:'0',kabar:'0',fiyat:{},hatlar:[{id:'a',tur:'boru',sinif:'ana',cins:'P',cap:'200',en:'1',der:'1,5',yatak:'10',gomlek:'30',boy:'6',egim:'1',bak:''},{id:'t',tur:'boru',sinif:'tali',cins:'P',cap:'160',en:'1',der:'1',yatak:'10',gomlek:'30',boy:'6',egim:'2',bak:''}],rows:[['a','menhol',0,0,'10'],['a','menhol',50,0,'9,8'],['t','bina',25,5,'10'],['t','catal',25,0,'']].map(([hh,tip,x,y,z],i)=>({id:i,h:hh,kl:'',tip,n:'n'+i,x:''+x,y:''+y,z,zk:z?'elle':''}))};
let z=h.guzHesap(d),a=z.hatlar[0].kol[0],t=z.hatlar[1].kol[0];near(a[0].ak,8.6);near(a[1].ak,8.1);near(a[1].h,1.8);near(a[1].zeg,.4);near(t[1].ak,8.35);near(t[0].ak,8.45);near(t[1].z,9.9);near(t[0].h,1.65);near(z.kesif.find(q=>q.k==='Kazı|m³').mik,50*1.65+5*(1.65+1.65)/2);
d.rows[1].zk='gps';d.rows[1].ze='6';z=h.guzHesap(d);near(z.kesif.find(q=>q.k==='Kazı|m³').mik,75+5);if(!/GPS/.test(z.uyari.join()))throw 1;
d.rows.forEach(r=>r.z='');z=h.guzHesap(d);near(z.kesif.find(q=>q.k==='Kazı|m³').mik,80);d.sistem='temiz';z=h.guzHesap(d);near(z.kesif.find(q=>q.k==='Priz kolye Ø200/160|adet').mik,1);}

{const D=(w,b,a)=>{const r=a*Math.PI/180;return [[0,0],[w,0],[w,b],[0,b]].map(([x,y])=>({x:x*Math.cos(r)-y*Math.sin(r)+40,y:x*Math.sin(r)+y*Math.cos(r)-9}))};
for(const a of[0,30,71]){const P=D(23,15,a),n=h.yerDoldur(P,3,7,1,0,NaN);near(n.length,12);near(h.yerBozuk(n,3,7,1,0,P).size,0)}
near(h.yerDoldur(D(3,7,0),3,7,1,0,NaN).length,1);near(h.yerDoldur(D(2.9,7,0),3,7,1,0,NaN).length,0);near(h.yerDoldur(D(5,9,20),3,7,1,1,NaN).length,1);near(h.yerDoldur(D(14,3,0),3,7,0,0,NaN).length,2);near(h.yerDoldur(D(15,11,0),3,7,1,0,NaN).length,6);
const L=[[0,0],[40,0],[40,12],[17,12],[17,33],[0,33]].map(([x,y])=>({x,y})),n=h.yerDoldur(L,3,7,1,.5,NaN);near(h.yerBozuk(n,3,7,1,.5,L).size,0);console.log('L alan',n.length);
const C=Array.from({length:40},(_,i)=>({x:20*Math.cos(i*Math.PI/20),y:14*Math.sin(i*Math.PI/20)})),m=h.yerDoldur(C,3,7,1,0,NaN);near(h.yerBozuk(m,3,7,1,0,C).size,0);console.log('oval',m.length);
let s=h.yerYapis({x:4.2,y:.2,a:0},[{x:0,y:0,a:0}],3,7,1,0,[],.5);near(s.x,4);near(s.y,0);near(h.yerBozuk([{x:0,y:0,a:0},s],3,7,1,0,[]).size,0);near(h.yerBozuk([{x:0,y:0,a:0},{x:3.5,y:0,a:0}],3,7,1,0,[]).size,2);near(h.yerBozuk([{x:0,y:0,a:0},{x:3,y:0,a:0},{x:7,y:0,a:0}],3,7,1,0,[]).size,0);near(h.yerBozuk([{x:0,y:0,a:0},{x:2.8,y:0,a:0}],3,7,1,0,[]).size,2);near(h.yerBozuk([{x:0,y:0,a:0},{x:0,y:0,a:0}],3,7,1,0,[]).size,2);near(h.yerBozuk([{x:0,y:0,a:0},{x:3,y:0,a:0}],3,7,0,0,[]).size,0);
let z=Date.now();const B=D(180,140,17);const big=h.yerDoldur(B,3,7,1,0,NaN);console.log('büyük',big.length,Date.now()-z,'ms');z=Date.now();h.yerBozuk(big,3,7,1,0,B);console.log('denetim',Date.now()-z,'ms');}

// köşeler milimetreye yuvarlanınca tam oturan sıra kaybolmamalı
for(const a of[0,30,47,13.7]){const P=h.kose({x:12.345,y:-7.891,a},25,15).map(p=>({x:+p.x.toFixed(3),y:+p.y.toFixed(3)})),n=h.yerDoldur(P,3,7,1,0,NaN);near(n.length,12);near(h.yerBozuk(n,3,7,1,0,P).size,0);near(h.yerDoldur(h.kose({x:0,y:0,a},25,14.95),3,7,1,0,NaN).length<12?1:0,1)}

// ayrı alanlardaki nesneler üst üste binerse ikisi de işaretlenir; bitişikse sorun yok
{const H=(id,x)=>({id,tur:'yer',ad:id,nesne:'K',en:'3',boy:'7',ara:'1',kenar:'0',aci:'',nes:[{x,y:0,a:0}]}),S=x=>h.guzHesap({sistem:'yer',k0:'',fiyat:{},hatlar:[H('a',0),H('b',x)],rows:[]}).hatlar.map(o=>o.bozuk.size).join();if(S(1)!=='1,1'||S(3)!=='0,0')throw Error('üst üste '+S(1)+' '+S(3));}
// aralık seçilenden az diye nesne kırmızı olmaz; yalnız üst üste binen ve alandan taşan
{const S=(y,rows=[])=>h.guzHesap({sistem:'yer',k0:'',fiyat:{},hatlar:[{id:'a',tur:'yer',ad:'a',nesne:'K',en:'3',boy:'7',ara:'1',kenar:'0',aci:'',nes:[{x:0,y:0,a:0},{x:0,y,a:0},{x:9,y:0,a:20}]}],rows}).hatlar[0].bozuk.size;if(S(7.26)!==0||S(6.5)!==2)throw Error('aralık '+S(7.26)+' '+S(6.5));}
// ---- alan birleştirme ve karışık nesneler ----
{const pc=require('../birlestir.js'),es=(a,b,m)=>{if(Math.abs(a-b)>.12)throw Error(m+' '+a+' '+b)};const D=(x,y,en,boy,a=0)=>h.kose({x,y,a},en,boy).map(p=>({x:+p.x.toFixed(3),y:+p.y.toFixed(3)}));
let R=h.alanBirlestir([D(5,5,10,10),D(15,5,10,10)],pc);if(R.length!==4||R[0].pr)throw Error('bitişik '+JSON.stringify(R));es(h.alanHes(R),200,'bitişik');
R=h.alanBirlestir([D(5,5,10,10),D(15.012,3,10,6)],pc);es(h.alanHes(R),160,'1 cm aralık');if(R.length!==6)throw Error('basamak '+R.length);
R=h.alanBirlestir([D(0,0,10,10),D(30,0,10,10)],pc);es(h.alanHes(R),200,'ayrı');if(new Set(R.map(p=>p.pr)).size!==2||h.icinde({x:15,y:0},R)||!h.icinde({x:30,y:1},R))throw Error('ayrı parça');
const R2=h.alanBirlestir([R,D(15,0,20,4)],pc);es(h.alanHes(R2),280,'köprü');if(R2[0].pr)throw Error('köprü tek parça olmalı');
R=h.alanBirlestir([D(0,0,10,10),D(5,0,10,10)],pc);es(h.alanHes(R),150,'üst üste');
R=h.alanBirlestir([D(0,10,30,10),D(0,-10,30,10),D(-10,0,10,10),D(10,0,10,10)],pc);es(h.alanHes(R),800,'halka');if(h.icinde({x:0,y:0},R))throw Error('ortadaki boşluk alan sayıldı');
const f=h.yerDoldur(R,3,7,1,0,NaN);if(!f.length||h.yerBozuk(f,3,7,0,0,R).size)throw Error('halkada dizme');
for(const a of[17,33.69,-41]){const r=a*Math.PI/180,q=D(0,0,20,12,a),w=D(20*Math.cos(r),20*Math.sin(r),20,12,a);R=h.alanBirlestir([q,w],pc);es(h.alanHes(R),480,'eğik '+a);if(R.length!==4)throw Error('eğik köşe '+a+' '+R.length);}
const g=h.guzHesap({sistem:'yer',k0:'',fiyat:{},hatlar:[{id:'a',tur:'yer',ad:'a',nesne:'Konteyner',en:'3',boy:'7',ara:'1',kenar:'0',aci:'',nes:[{x:0,y:0,a:0},{x:3,y:0,a:0,ad:'Su deposu',en:2,boy:2},{x:2.6,y:5,a:0,ad:'Trafo',en:3,boy:2.5}]}],rows:[]});
if(g.hatlar[0].bozuk.size)throw Error('karışık çakışma');if(g.kesif.map(q=>q.ad+q.mik).join()!=='Konteyner 3×7 m1,Su deposu 2×2 m1,Trafo 3×2,5 m1')throw Error(g.kesif.map(q=>q.ad+q.mik).join());console.log('ok birleştirme');}

// katlar: üst katta olan, altındakiyle çakışmış sayılmaz; aynı kattakiler sayılır
{const S=(a,b)=>h.guzHesap({sistem:'yer',k0:'',fiyat:{},hatlar:[{id:'a',tur:'yer',ad:'a',nesne:'K',en:'3',boy:'7',ara:'0',kenar:'0',aci:'',nes:[{x:0,y:0,a:0,...a},{x:.5,y:0,a:0,...b}]}],rows:[]}).hatlar[0].bozuk.size;if(S({},{})!==2||S({},{kat:1})!==0||S({kat:1},{kat:1})!==2)throw Error('kat');}

// kapı yönü: açı ne olursa olsun istenen yöne en yakın yan; kısa yüzde çakışan pencere düşer
{const {KAPI0:K,kapiOto:o,kapiYon:y,kapiYerles:f}=h,b=(a,s)=>((a-90+90*s)%360+360)%360;for(const a of [0,30,90,-90,175,-140])for(const g of [0,90,180,270]){const d=Math.abs(((b(a,y(g,a))-g+540)%360)-180);if(d>45.01)throw Error('yön '+a+' '+g);}if(o(3,7,90)!==3||o(3,7,-90)!==1||o(7,3,0)!==0||o(7,3,180)!==2)throw Error('oto');const u=f(K,3,7,2.6,3),k=f(K,3,7,2.6,0);if(u[3].length!==3||Math.abs(u[3][0].u0-.698)>.01||k[0].length!==2||k[0][0].t!=='k')throw Error('yerleş '+JSON.stringify(k));if(f([{...K[0],y:1}],3,7,2.6,3)[0].length!==1)throw Error('sağ yüz');}

// ekip: üçlü birleştirme ve fark listesi
{require('../imza.js');const {EKH:E}=require('../ekip.js'),r=(h,x,y)=>({id:h+x+y,h,kl:'',x:''+x,y:''+y}),t=(id,o={})=>({id,tur:'boru',ad:'H'+id,...o}),d=(H,R,o={})=>({id:'a',ad:'A',k0:'1',hatlar:H,rows:R,t:1,fiyat:{a:1},...o}),t0=d([t('1'),t('2'),t('3')],[r('1',0,0),r('1',5,0)]),o=E.ozet(t0),b=E.birlestir(d([t('1'),t('2',{cap:'9'}),t('4')],[r('1',0,0),r('1',5,0)]),d([t('1'),t('2'),t('3'),t('5')],[r('1',0,0),r('1',8,0)],{ad:'B',fiyat:{z:1}}),o,true);
if(b.hatlar.map(q=>q.id+(q.cap||'')).join()!=='1,29,5,4'||b.ad!=='B'||b.fiyat.a!==1||b.rows.find(q=>q.x==='8')===undefined)throw Error('birleştir '+JSON.stringify(b));if(!E.ayni(E.ozet({...t0,ben:3}),o)||E.fark(o,E.ozet(b))[0][0]!=='H1: 5 m yerine 8 m')throw Error('fark');console.log('ok ekip');}
{const {EKH:E}=require('../ekip.js'),n=x=>({x,y:0,a:0}),d=l=>({id:'a',hatlar:[{id:'n',tur:'yer',ad:'N',nesne:'T',nes:l}],rows:[]}),o=E.ozet(d([n(1),n(2)]));for(const y of [true,false]){const b=E.birlestir(d([n(1),n(3)]),d([n(1),n(2),n(4)]),o,y).hatlar[0].nes.map(q=>q.x).sort().join();if(b!=='1,3,4')throw Error('nesne birleşimi '+b);}}
{const {EKH:E}=require('../ekip.js'),d=(H,R)=>({id:'a',hatlar:H,rows:R}),K={id:'k',tur:'kablo',ad:'K1'},r=(x,o={})=>({id:'r'+x,h:'k',kl:'',x:''+x,y:'0',n:'N',tip:'nokta',...o}),tr={tip:'nesne',nesne:'Trafo',en:3,boy:2.5,n:'TR-1'},a=E.ozet(d([{id:'n',tur:'yer',ad:'N',nesne:'Trafo',nes:[{x:0,y:0,a:0}]},K],[])),b=E.ozet(d([{id:'n',tur:'yer',ad:'N',nesne:'Trafo',nes:[]},K],[r(0,tr),r(10)]));const f=E.fark(a,b).map(q=>q[0]).join('|');if(f!=='K1 çizildi, 10 m')throw Error('taşınan nesne '+f);
const g=h.guzHesap({sistem:'elk',k0:'',fiyat:{},hatlar:[{...K,koruma:'0',fire:'0'},{...K,id:'k2',koruma:'0',fire:'0'}],rows:[r(0,tr),r(10),{...r(0,tr),h:'k2',id:'z'}]}).kesif.filter(q=>/Trafo/.test(q.ad||q.k));if(g.length!==1||g[0].mik!==1)throw Error('noktadaki nesne iki sayıldı '+JSON.stringify(g));}
{ // kablo kesiti: elle bulunan değerlerle
const r=(k,x,n)=>({id:k+x,h:k,kl:'',x:''+x,y:'0',n,tip:'nokta'}),c=(id,el,xs)=>[{id,tur:'kablo',ad:id,el:{kon:'',kw:'',es:'100',faz:3,cos:'0,9',cins:'NYY',dos:'toprak',...el}},xs],D=(...l)=>({gd:'5',hatlar:l.map(q=>q[0]),rows:l.flatMap(q=>q[1])});
const a=h.elkHes(D(c('k1',{kon:'10',kw:'3'},[r('k1',0,'TR-1'),r('k1',100,'P1')]))).K.get('k1');if(Math.abs(a.Ib-48.11)>.02||a.S!==16||a.n!==1||a.In!==50||Math.abs(a.du-2.71)>.01||a.tip!=='4×16 NYY'||a.ad!=='TR-1 → P1')throw Error('kesit '+JSON.stringify([a.Ib,a.S,a.In,a.du]));
// zincir: ilk kablo iki yükü taşır, toplam düşüm %5 altında kalır
const b=h.elkHes(D(c('k1',{kon:'10',kw:'3'},[r('k1',0,'TR-1'),r('k1',150,'P1')]),c('k2',{kon:'10',kw:'3'},[r('k2',150,'P1'),r('k2',300,'P2')]))),k1=b.K.get('k1'),k2=b.K.get('k2');if(k1.P!==60||k2.P!==30||k2.duT>5||Math.abs(k2.duT-k1.du-k2.du)>1e-9||k1.S<35)throw Error('zincir '+[k1.S,k2.S,k2.duT]);
const e=h.elkHes(D(c('k1',{kon:'10',kw:'3',elle:'1x6'},[r('k1',0,'TR-1'),r('k1',100,'P1')]))).K.get('k1');if(e.S!==6||e.uy.length!==2)throw Error('elle '+e.uy);
const g=h.elkHes(D(c('k1',{kon:'80',kw:'3'},[r('k1',0,'T'),r('k1',50,'P')]))).K.get('k1');if(g.n<2||g.Iz<g.In||g.uy.length||!h.elkHes(D(c('k1',{kon:'200',kw:'3'},[r('k1',0,'T'),r('k1',50,'P')]))).K.get('k1').uy.length)throw Error('çok kablo '+[g.n,g.S,g.Iz,g.In]);
const z=h.elkHes(D(c('k1',{kon:'1',kw:'3'},[r('k1',0,'A'),r('k1',50,'B')]),c('k2',{kon:'1',kw:'3'},[r('k2',50,'B'),r('k2',0,'A')])));if(z.K.size!==2)throw Error('halka');console.log('ok kablo');}
