// Abre o painel em celular e computador, nos temas claro e escuro, e confere telas, cliques e erros.
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','docs','index.html'));
const srv=http.createServer((q,r)=>{r.writeHead(q.url==='/'?200:404,{'content-type':'text/html; charset=utf-8'});r.end(q.url==='/'?html:'')});

(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const F=`http://127.0.0.1:${srv.address().port}/`;
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});let bad=0;const ck=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',n,x)};
for(const [w,th] of [[1280,'light'],[1280,'dark'],[390,'light'],[390,'dark']]){const p=await b.newPage({viewport:{width:w,height:w<600?844:900},colorScheme:th});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('request',q=>{if(!q.url().startsWith(F)&&!/^(data|blob):/.test(q.url()))errs.push('pedido externo: '+q.url())});
await p.goto(F+'#ministros');await p.waitForTimeout(2200);const T=w+th;
ck(T+' seats',await p.locator('#v-ministros .seat').count()===41);
ck(T+' overflow',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
ck(T+' tables fit',await p.evaluate(()=>[...document.querySelectorAll('#v-ministros .tablewrap')].every(t=>t.scrollWidth<=t.clientWidth+1)));
await p.locator('#mn-tab').scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('#mn-q').scrollIntoView());await p.waitForTimeout(200);
const n=await p.locator('#v-ministros .seat').count();const out=[];
for(let i=0;i<n;i++){await p.locator('#v-ministros .seat').nth(i).click();const d=p.locator('.drawer');const t=await d.innerText();if(!/No governo/.test(t)||/undefined|null|NaN/.test(t)||(t.match(/No governo/g)||[]).length!==1)out.push(i+t.slice(0,80));await p.click('#ficha-x');await p.waitForTimeout(60)}
ck(T+' fichas por círculo',!out.length,out.join('|'));
await p.fill('#mn-q','fatima');ck(T+' busca',(await p.locator('#mn-t tr').count())===1);await p.locator('#mn-t .lnkbtn').last().click();ck(T+' ficha nome',/Fátima Bezerra/.test(await p.locator('.drawer').innerText()));await p.keyboard.press('Escape');await p.waitForTimeout(150);ck(T+' esc fecha',!(await p.evaluate(()=>document.querySelector('.drawer').classList.contains('on'))));
await p.fill('#mn-q','zzz');ck(T+' vazio',/Nenhuma pasta/.test(await p.innerText('#mn-t')));await p.fill('#mn-q','');for(const [k,c] of [['fica',7],['troca',10],['nova',3],['sem',21]]){await p.selectOption('#mn-s',k);ck(T+' filtro '+k,await p.locator('#mn-t tr').count()===c)}
await p.locator('#v-ministros .seat').first().focus();await p.keyboard.press('Enter');ck(T+' teclado',/Vinícius|Messias/.test(await p.locator('.drawer').innerText()));await p.click('#ficha-x');
await p.click('#v-ministros .n30 summary');await p.click('#v-ministros [data-goto=judiciario]');await p.waitForTimeout(300);ck(T+' leva ao STF',(await p.evaluate(()=>location.hash))==='#judiciario');
for(const h of ['executivo','panorama','fontes']){await p.goto(F+'#'+h);await p.waitForTimeout(1200);const s={executivo:'#ex-min',panorama:'#ciclo a[href="#ministros"]',fontes:'#f-min'}[h];ck(T+' '+h,await p.locator(s).count()===1);await p.locator(s).scrollIntoViewIfNeeded();if(h!=='fontes'){await p.click(s);await p.waitForTimeout(400);ck(T+' '+h+' leva à seção',(await p.evaluate(()=>location.hash))==='#ministros')}}
if(w===1280&&th==='light')for(const h of await p.evaluate(()=>[...document.querySelectorAll('section.view')].map(s=>s.id.slice(2)))){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(350)}
await p.evaluate(()=>location.hash='ministros');await p.click('#theme');await p.waitForTimeout(500);ck(T+' troca tema',await p.locator('#v-ministros .seat').count()===41);
ck(T+' sem erro',!errs.length,errs.join('|'));await p.close()}
console.log('falhas',bad);await b.close();srv.close();process.exitCode=bad?1:0})()
