#!/usr/bin/env node
// Postaví celý web z jednoho zdroje:  node kc-private/stavba/postav.mjs
// zdroj.html = česká verze (vzhled, texty, 3D), preklad.mjs = angličtina rozhraní, projekty.mjs = adresy, SEO a anglické texty projektů.
// Vygenerované: index.html, projekty/, sochy/, na-miru/, special/, tobias-equipment/, en/, assets/, sitemap.xml. Ručně je neupravovat.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import {PROJ,COLS,LIST} from './projekty.mjs';import {HTML,JS} from './preklad.mjs';
const DIR=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(DIR,'../..'),SITE='https://kopecak.com';
// Jazyky v přepínači (pořadí = pořadí v nabídce)
const JAZYKY=[
 {kod:'cs',zkratka:'CZ',nazev:'Čeština',popis:'Jazyk',vlajka:'<path fill="#fff" d="M0 0h24v12H0z"/><path fill="#d7141a" d="M0 12h24v12H0z"/><path fill="#11457e" d="M0 0l13 12L0 24z"/>'},
 {kod:'en',zkratka:'EN',nazev:'English',popis:'Language',vlajka:'<path fill="#012169" d="M0 0h24v24H0z"/><path stroke="#fff" stroke-width="5" d="M0 0l24 24M24 0L0 24"/><path stroke="#c8102e" stroke-width="2" d="M0 0l24 24M24 0L0 24"/><path stroke="#fff" stroke-width="8" d="M12 0v24M0 12h24"/><path stroke="#c8102e" stroke-width="4.6" d="M12 0v24M0 12h24"/>'}
];
const vlajka=j=>`<svg class="flag" viewBox="0 0 24 24" aria-hidden="true">${j.vlajka}</svg>`;
const prepinac=(k,i)=>{const j=JAZYKY[i];return `<details class="lang"><summary aria-label="${j.popis}: ${j.nazev}">${vlajka(j)}<span class="lname">${j.popis}</span><span class="lcode">${j.zkratka}</span><svg class="chev" viewBox="0 0 10 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1.5l4 4 4-4"/></svg></summary><div class="lmenu">${JAZYKY.map((x,n)=>`<a href="${url(k,n)}" hreflang="${x.kod}" lang="${x.kod}"${n===i?' aria-current="true"':''}>${vlajka(x)}${x.nazev}</a>`).join('')}</div></details>`};
const die=m=>{console.error('CHYBA: '+m);process.exit(1)};
const SRC=fs.readFileSync(DIR+'/zdroj.html','utf8');
const LANGS=['cs','en'],HOME=['/','/en/'];
const url=(k,i)=>k==='home'?HOME[i]:k==='projekty'?HOME[i]+LIST.u[i]+'/':COLS[k]?HOME[i]+COLS[k].u[i]+'/':HOME[i]+LIST.u[i]+'/'+PROJ[k].u[i]+'/';
const rep=(t,a,b,min=1)=>{if(t.split(a).length-1<min)die('ve zdroji chybí: '+String(a).slice(0,90));return t.split(a).join(b)};
const hash=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,8);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');

// 1) rozebrat zdroj
const css=[];let doc=SRC.replace(/<style>([\s\S]*?)<\/style>\n?/g,(_,c)=>(css.push(c),''));
const blocks=[];doc=doc.replace(/<script(?: type="module")?>([\s\S]*?)<\/script>\n?/g,(_,c)=>`@@S${blocks.push(c)-1}@@`);
const at=s=>{const i=blocks.findIndex(b=>b.includes(s));if(i<0)die('nenalezen skript: '+s);return i};
const iTS=at('kcTurnstile='),iPre=at('location.hash.slice(1),b=document.body'),iApp=at('const COL={'),iEng=at('const route=()=>'),iMod=at("import * as THREE"),iMenu=at("querySelector('.burger')");
if(blocks.length!==6)die('nečekaný počet skriptů: '+blocks.length);

const absAttr=t=>t.replace(/\b(src|href|poster)="((?:img|vid|thumbs|podpis|mg?)\/|[\w-]+\.(?:png|jpg|webp)")/g,'$1="/$2');
// 2) skript s daty a šablonami
const absJS=t=>{t=absAttr(t);t=rep(t,'`thumbs/','`/thumbs/');for(const k of['src="${g.s}"','href="${g.s}"','poster="${g.poster}"'])t=rep(t,k,k.replace('${','/${'));return t};
const dataSrc=blocks[iApp].match(/const P=\[[\s\S]*?\n\];/)?.[0]||die('P');
const colSrc=blocks[iApp].match(/const COL=\{[\s\S]*?\n\};/)?.[0]||die('COL');
const P=vm.runInNewContext(dataSrc+';P'),COL=vm.runInNewContext(colSrc+';COL');
for(const p of P)if(!PROJ[p.s])die(`projekt „${p.s}“ nemá záznam v projekty.mjs`);
for(const k in PROJ)if(!P.some(p=>p.s===k))die(`projekty.mjs má navíc „${k}“`);
for(const k in COL){if(!COLS[k])die('rozcestník '+k);for(const s of COL[k].items)if(!PROJ[s])die(`rozcestník ${k}: neznámý ${s}`)}
const enP=P.map(p=>{const e=PROJ[p.s].en,o={...p,n:e.n,cat:e.cat,d:e.d,story:e.story};if(p.linkt&&e.linkt)o.linkt=e.linkt;
 if(p.gal)o.gal=p.gal.map((g,i)=>{const c=typeof g==='object'&&g.cap?(e.caps||[])[i]||(p.s==='flares'?null:die(`${p.s}: chybí anglický popisek fotky ${i+1}`)):null;return c?{...g,cap:c}:g});return o});
const enC=Object.fromEntries(Object.entries(COL).map(([k,c])=>[k,{...c,...COLS[k].en}]));
const tr=(t,L)=>{for(const[a,b]of[...L].sort((x,y)=>y[0].length-x[0].length))t=rep(t,a,b);return t};
const maps=[0,1].map(i=>Object.fromEntries([...['projekty',...Object.keys(COLS)].map(k=>[k,url(k,i)]),...P.map(p=>['projekt-'+p.s,url(p.s,i)])]));
const linkJS=(t,i)=>t.replace(/href="#projekt-\$\{([^}]+)\}"/g,`href="\${KU['projekt-'+$1]}"`).replace(/href="#\$\{([^}]+)\}"/g,`href="\${KU[$1]}"`).replace(/href="#([\w-]+)"/g,(m,k)=>maps[i][k]?`href="${maps[i][k]}"`:m);
const app=[0,1].map(i=>{let t=blocks[iApp];
 if(i){t=t.replace(dataSrc,()=>'const P='+JSON.stringify(enP)+';').replace(colSrc,()=>'const COL='+JSON.stringify(enC)+';');t=tr(t,JS)}
 t=linkJS(absJS(t),i);
 t=t.replaceAll('document.getElementById(','$i(');
 // $i: prvek, který na stránce není nebo už je předgenerovaný (data-pre), skript nepřepisuje
 return `const KU=${JSON.stringify(maps[i])};\nconst $i=id=>{const e=document.getElementById(id);return e&&e.dataset.pre===undefined?e:document.createElement('div')};\n`+t});
// 3) 3D engine + směrování: místo #kotvy se řídí atributem data-page na <body>
let eng=blocks[iEng];
eng=rep(eng,'location.hash.slice(1)',"(document.body.dataset.page||location.hash.slice(1))",3);
eng=rep(eng,"const top=()=>scrollTo({top:0,behavior:'instant'});",'const top=()=>{};');
eng=rep(eng,"addEventListener('hashchange',route);route();","route();");
eng=rep(eng,"if(mount(em,'K'","if(em&&mount(em,'K'");
eng=rep(eng,"whenMoon(()=>{feat=","if(document.getElementById('feat-moon'))whenMoon(()=>{feat=");
eng=rep(eng,"{const st=document.getElementById('fn-stage');","if(document.getElementById('fn-stage')){const st=document.getElementById('fn-stage');");
let mod=blocks[iMod];mod=rep(mod,"const loadGlb=src=>fetch(src)","const loadGlb=src=>fetch('/'+src)");mod=rep(mod,":fetch(src).then",":fetch('/'+src).then");
if(/[ěščřžýáíéúůťďň]/i.test((eng+mod).replace(/\/\*[\s\S]*?\*\//g,'')))die('český text ve 3D enginu, přidat do překladu');
const style=css.join('\n').replace(/url\((moonshot-logo\.png)\)/g,'url(/$1)');

// 4) výstupní soubory
const out={};const asset=(n,s)=>{out['assets/'+n]=s;return `/assets/${n}?v=${hash(s)}`};
const A={css:asset('web.css',style),app:[asset('app.cs.js',app[0]),asset('app.en.js',app[1])],eng:asset('engine.js',eng),mod:asset('model.js',mod)};
// předgenerování obsahu: spustí šablony webu nanečisto a vezme jejich HTML
const render=code=>{const els={};const stub=()=>new Proxy(function(){},{get:(t,k)=>k in t?t[k]:k===Symbol.toPrimitive?()=>'':k==='then'?undefined:stub(),set:(t,k,v)=>(t[k]=v,true),apply:()=>stub()});
 const g={els,document:{getElementById:id=>els[id]||(els[id]={dataset:{},innerHTML:'',addEventListener(){},classList:{add(){},remove(){},toggle(){}},querySelector:()=>null,style:{}}),querySelectorAll:()=>[],createElement:()=>({style:{}}),head:{appendChild(){}}},localStorage:{getItem:()=>null},setTimeout(){},scrollY:0,addEventListener(){},IntersectionObserver:class{observe(){}},console};g.window=g;
 vm.runInNewContext(code,g);return g};
const sandbox=app.map(render);
const tpl=[0,1].map(i=>{let t=doc.replace(`@@S${iPre}@@`,'').replace(`@@S${iEng}@@`,'').replace(`@@S${iTS}@@`,'@@TS@@').replace(`@@S${iMenu}@@`,`<script>${blocks[iMenu]}</script>`);
 let ts=blocks[iTS];if(i){t=tr(t+'\n@@X@@'+ts,HTML);[t,ts]=t.split('\n@@X@@')}
 t=t.replace('@@TS@@',`<script>${ts}</script>\n`).replace(`@@S${iApp}@@`,`<script src="${A.app[i]}"></script>\n<script src="${A.eng}"></script>\n`).replace(`@@S${iMod}@@`,`<script type="module" src="${A.mod}"></script>\n`);
 return absAttr(t).replace('https://kopecak.com/og-en.jpg','https://kopecak.com/og-en.jpg')});
const main=(t,id)=>{const m=t.match(new RegExp(`<main id="${id}"[\\s\\S]*?</main>`));return m?m[0]:die(id)};
const firstImg=p=>{for(const g of p.gal||[]){const s=typeof g==='string'?g:/\.(jpg|png)$/.test(g.s)?g.s:null;if(s)return s}const g=(p.gal||[]).find(g=>g.poster);return g?g.poster:null};
const jpg=f=>{const b=fs.readFileSync(ROOT+'/'+f);let i=2;while(i<b.length){if(b[i]!==255)break;const m=b[i+1],l=b.readUInt16BE(i+2);if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m))return[b.readUInt16BE(i+7),b.readUInt16BE(i+5)];i+=2+l}die('rozměr '+f)};
const ORG={'@type':'Organization','@id':SITE+'/#studio',name:'kopecak',url:SITE+'/',logo:SITE+'/icon-512.png',email:'inquiries@kopecak.com',founder:{'@type':'Person',name:'Marek Kopecký'},sameAs:['https://www.instagram.com/kopecak','https://www.tiktok.com/@kopecakthemaker','https://www.youtube.com/@kopecak','https://soundcloud.com/kopecak','https://www.linkedin.com/company/kopecak']};
const pages=[];
const page=(k,view,i,body,meta)=>{const u=url(k,i),o=1-i;let t=tpl[i];
 const h=main(t,'home'),first=t.indexOf(h),last=main(t,'det-view');
 t=t.slice(0,first)+body+t.slice(t.indexOf(last)+last.length);
 t=t.replace('<body>',()=>`<body${view?` class="${view}" data-page="${meta.key}"`:''}>`);
 const key=k==='home'?null:k;
 if(k!=='home'){t=t.replace(/<title>[^<]*<\/title>/,()=>`<title>${esc(meta.t)} | kopecak</title>`).replace(/(<meta name="description" content=")[^"]*/,(_,a)=>a+esc(meta.m)).replace(/(<meta property="og:title" content=")[^"]*/,(_,a)=>a+esc(meta.t)).replace(/(<meta property="og:description" content=")[^"]*/,(_,a)=>a+esc(meta.m));
  if(meta.img){const[w,hh]=jpg(meta.img);t=t.replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*/g,(_,a)=>a+SITE+'/'+meta.img).replace(/(og:image:width" content=")\d+/,`$1${w}`).replace(/(og:image:height" content=")\d+/,`$1${hh}`)}}
 t=t.replace(/(<meta property="og:url" content=")[^"]*/,(_,a)=>a+SITE+u);
 const ld=k==='home'?[ORG,{'@type':'WebSite','@id':SITE+'/#web',url:SITE+u,name:'kopecak',inLanguage:LANGS[i],publisher:{'@id':ORG['@id']}}]:meta.ld;
 const css1=`<link rel="canonical" href="${SITE+u}">\n<link rel="alternate" hreflang="cs" href="${SITE+url(k,0)}">\n<link rel="alternate" hreflang="en" href="${SITE+url(k,1)}">\n<link rel="alternate" hreflang="x-default" href="${SITE+url(k,1)}">\n<link rel="stylesheet" href="${A.css}">\n<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':ld}).replace(/</g,'\\u003c')}</script>\n`;
 // staré odkazy typu kopecak.com/#projekt-moonshot
 const old=k==='home'?`<script>{const m=${JSON.stringify({...maps[i],prace:maps[i].projekty,'projekt-phantom':maps[i].projekty,'projekt-smack':maps[i].projekty})},u=m[location.hash.slice(1)];if(u)location.replace(u)}</script>\n`:'';
 t=t.replace('</head>',()=>old+css1+'</head>');
 t=t.replace(/href="#([\w-]+)"/g,(m,a)=>maps[i][a]?`href="${maps[i][a]}"`:k!=='home'&&['vyrobim','dilna','omne'].includes(a)?`href="${HOME[i]}#${a}"`:m);
 if(k!=='home')t=t.replace('class="brand" href="#top"',`class="brand" href="${HOME[i]}"`).replace(/class="btn ghost" href="#top"/g,`class="btn ghost" href="${HOME[i]}"`);
 t=rep(t,'<div data-jazyky></div>',prepinac(k,i));
 const cur=k==='projekty'||PROJ[k]?'nav-work':COLS[k]?'nav-'+k:null;if(cur)t=t.replace(`id="${cur}"`,`id="${cur}" aria-current="page"`);
 if(/@@/.test(t))die('nezpracovaná značka v '+u);
 out[(u.slice(1)||'')+'index.html']=t;pages.push({k,i,u,img:meta?.img})};
const crumbs=(i,...L)=>({'@type':'BreadcrumbList',itemListElement:[['kopecak','home'],...L].map(([name,k],n)=>({'@type':'ListItem',position:n+1,name,item:SITE+url(k,i)}))});
const listName=['Projekty','Projects'];
for(const i of[0,1]){const g=sandbox[i],data=i?enP:P;
 const fill=(t,id,h)=>{const r=new RegExp(`(<div[^>]*id="${id}")([^>]*>)\\s*</div>`);if(!r.test(t))die('místo '+id);return t.replace(r,(_,a,b)=>`${a}${id==='vit'||id==='chips'?'':' data-pre'}${b}${h}</div>`)};
 let h=main(tpl[i],'home');for(const id of['make','spec','who','feat-small'])h=fill(h,id,g.els[id].innerHTML);
 page('home','',i,h,{});
 let v=main(tpl[i],'proj-view').replace(/<h2( style="margin-top:36px")>([^<]*)<\/h2>/,'<h1$1 class="dtitle">$2</h1>');for(const id of['chips','vit'])v=fill(v,id,g.els[id].innerHTML);
 page('projekty','v-proj',i,v,{key:'projekty',t:LIST.t[i],m:LIST.m[i],ld:[{'@type':'CollectionPage',name:LIST.t[i],url:SITE+url('projekty',i),inLanguage:LANGS[i],publisher:ORG},crumbs(i,[listName[i],'projekty'])]});
 for(const k in COL){g.renderCol(k);const c=(i?enC:COL)[k];page(k,'v-col',i,fill(main(tpl[i],'col-view'),'col',g.els.col.innerHTML),{key:k,t:COLS[k].t[i],m:COLS[k].m[i],img:firstImg(data.find(p=>p.s===c.hero)),ld:[{'@type':'CollectionPage',name:COLS[k].t[i],url:SITE+url(k,i),inLanguage:LANGS[i],publisher:ORG},crumbs(i,[c.t,k])]})}
 for(const p of data){g.renderDet(p);const m=PROJ[p.s],img=firstImg(p);page(p.s,'v-det',i,fill(main(tpl[i],'det-view'),'det',g.els.det.innerHTML),{key:'projekt-'+p.s,t:m.t[i],m:m.m[i],img,ld:[{'@type':'CreativeWork',name:p.n,headline:m.t[i],description:m.m[i],url:SITE+url(p.s,i),inLanguage:LANGS[i],...(img?{image:SITE+'/'+img}:{}),provider:ORG},crumbs(i,[listName[i],'projekty'],[p.n,p.s])]})}
}
// kontrola: v angličtině nesmí zůstat čeština (vlastní jména jsou povolená)
const OK=/Kopecký|Matouš|Lukáš|Prudík|Malý|Láska|Zetová|Ondřej|Enžl|Flaresák|Čeština/g;
for(const f in out)if(f.startsWith('en/')||f==='assets/app.en.js'){const s=out[f].replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g,'').replace(OK,'');const m=s.match(/.{0,50}[ěščřžýáíéúůťďň].{0,50}/i);if(m)die(`nepřeloženo v ${f}: ${m[0]}`)}
const day=new Date().toISOString().slice(0,10);
out['sitemap.xml']=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`+pages.map(p=>`<url><loc>${SITE+p.u}</loc><lastmod>${day}</lastmod><xhtml:link rel="alternate" hreflang="cs" href="${SITE+url(p.k,0)}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE+url(p.k,1)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE+url(p.k,1)}"/></url>`).join('\n')+'\n</urlset>\n';
for(const d of['projekty','en','assets',...Object.values(COLS).map(c=>c.u[0])])fs.rmSync(path.join(ROOT,d),{recursive:true,force:true});
for(const f in out){const p=path.join(ROOT,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,out[f])}
console.log(`Hotovo: ${pages.length} stránek, ${P.length} projektů, 2 jazyky.`);
