import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
const html = readFileSync('public/index.html','utf8');
const css = readFileSync('public/styles.css','utf8');
const js = readFileSync('public/app.js','utf8');
const config = JSON.parse(readFileSync('wrangler.jsonc','utf8'));
test('Cloudflare static assets point at public directory', () => {assert.equal(config.assets.directory,'./public');assert.equal(config.name,'kaz-ai');});
test('main shell screens present',()=>{for(const id of ['welcome','chat','history','projects','tools','settings'])assert.match(html,new RegExp('id="view-'+id+'"'));});
test('composer has real accessible controls',()=>{for(const id of ['messageInput','sendButton','attachToggle','reasonToggle'])assert.match(html,new RegExp('id="'+id+'"'));assert.match(html,/aria-label="Отправить сообщение"/);assert.match(html,/ic-arrow/);assert.doesNotMatch(html,/telegram\.org/i);});
test('41 active tool entries exclude explicitly removed message actions',()=>{const matches=Array.from(js.matchAll(/\[([0-9]+),"/g),x=>Number(x[1]));assert.equal(matches.length,41);assert.equal(new Set(matches).size,41);for(const n of [8,11,12,14,26])assert.ok(!matches.includes(n),'Removed action '+n);assert.ok(matches.includes(46));assert.match(html,/<span class="nav-count">41<\/span>/);});
test('four levels visible, deep stays locked',()=>{for(const key of ['low','medium','high','deep'])assert.match(js,new RegExp(key+':\\{name:'));assert.match(js,/value==="deep"/);assert.match(html,/data-feature="deep-reason"/);});
test('no accidental live AI, Google or data persistence',()=>{assert.doesNotMatch(js,/fetch\s*\(|sessionStorage|indexedDB|google\.accounts|workers\.ai/i);assert.match(html,/История временная/);assert.match(js,/никакие данные аккаунта не запрашиваются/);});
test('responsive layouts including phones and reduced motion',()=>{assert.match(css,/@media\(max-width:760px\)/);assert.match(css,/@media\(max-width:390px\)/);assert.match(css,/prefers-reduced-motion/);assert.match(css,/safe-area-inset-bottom/);});
test('no external CDN or remote script injection',()=>{assert.doesNotMatch(html,/<script[^>]+src="https?:/);assert.doesNotMatch(html,/<link[^>]+href="https?:/);assert.doesNotMatch(js,/innerHTML\s*=/);});

test('reason selector initialization uses a collection of buttons',()=>{
  assert.ok(js.includes('$$("[data-reason]").forEach('));
  assert.ok(!js.includes('; $("[data-reason=medium]").forEach('));
  assert.ok(!js.includes(';$("[data-reason=medium]").forEach('));
});

test('approved compact logo stays in the sidebar, and the welcome center is empty',()=>{
 const preview=readFileSync('public/preview.html','utf8');
 for(const page of [html,preview]){
  assert.match(page,/<img class="brand-logo" src="data:image\/webp;base64,/);
  assert.match(page,/class="brand-wordmark">Kaz <b>AI<\/b>/);
  const welcome=page.match(/<section id="view-welcome"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(welcome,'Welcome view must exist');
  assert.equal(welcome[1].trim(),'','No central logo, heading or decoration in the chat center');
  assert.doesNotMatch(page,/class="hero-logo-line"/);
 }
 assert.match(css,/\.sidebar-header \.brand-logo\{display:block;width:28px;height:28px;flex:none;object-fit:contain;transform:translateY\(-3px\)\}/);
 assert.match(preview,/<script>[\s\S]*?FEATURE_GROUPS/);
});

test('standalone preview preserves exact active CSS and JavaScript',()=>{
  const preview=readFileSync('public/preview.html','utf8');
  assert.ok(preview.includes(css),'Preview must contain the current stylesheet without modification');
  assert.ok(preview.includes(js),'Preview must contain the current JavaScript without modification');
  assert.ok(js.includes('$$("[data-reason]").forEach'),'Startup must select a collection');
  assert.ok(preview.includes('$$("[data-reason]").forEach'),'Preview must keep double-dollar selector');
});
test('design preview provides interactive menus and an accessible Google dialog',()=>{
  const preview=readFileSync('public/preview.html','utf8');
  for(const id of ['languageToggle','languageMenu','settingsNavigation','sidebarCollapse','sidebarProfile','fontMenu','googleOverlay','googleDialogTitle','reasonMenu','attachMenu']){
    assert.match(html,new RegExp('id="'+id+'"'));
    assert.match(preview,new RegExp('id="'+id+'"'));
  }
  assert.match(html,/data-language="ru"/);
  assert.match(html,/data-language="kk"/);
  assert.match(html,/data-language="en"/);
  assert.match(html,/data-font="large"/);
  assert.match(html,/data-action="google-demo"/);
  assert.match(js,/function openGoogle\(/);
  assert.match(js,/function selectLanguage\(/);
  assert.match(js,/function selectFont\(/);
  assert.match(css,/body:not\(\.light\) \.view-welcome/);
  assert.match(css,/\.view-welcome \.hero-visual\{display:none!important\}/);
});

test('safely bundled session features are present without persistent storage',()=>{
  const session=readFileSync('public/session.js','utf8');
  const preview=readFileSync('public/preview.html','utf8');
  assert.ok(html.includes('src="./session.js"'));
  assert.ok(preview.includes(session),'Preview session code must exactly match live session module');
  const i18n=readFileSync('public/i18n.js','utf8');
  assert.ok(preview.includes(i18n),'Preview localization code must exactly match live module');
  assert.match(html,/src="\.\/i18n\.js"/);
  assert.ok(preview.includes(js),'Preview shell script must exactly match live shell module');
  assert.ok(preview.includes(css),'Preview styles must exactly match live styles');
  assert.doesNotMatch(session,/localStorage|sessionStorage|indexedDB|document\.cookie/);
  assert.match(session,/function renderSessionProjects\(/);
  assert.match(session,/function renderSessionHistory\(/);
  assert.match(session,/function showCalculator\(/);
  assert.doesNotMatch(session,/function configureAccess\(/);
  assert.match(session,/!c\.temporary/);
});
test('GPT-OSS route keeps the owner key server-side while accepting public requests',()=>{
  const session=readFileSync('public/session.js','utf8');
  const worker=readFileSync('src/index.js','utf8');
  const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
  assert.equal(config.main,'./src/index.js');
  assert.equal(config.ai.binding,'AI');
  assert.deepEqual(config.ratelimits.map(x=>x.name),['CHAT_IP_LIMITER','CHAT_GLOBAL_LIMITER']);
  assert.deepEqual(config.assets.run_worker_first,['/api/*','/robots.txt','/sitemap.xml']);
  assert.match(worker,/env\.KAZ_AI_ACCESS_KEY/);
  assert.doesNotMatch(session,/Bearer |ai-access|Настроить ключ/);
  assert.match(worker,/@cf\/openai\/gpt-oss-120b/);
  assert.doesNotMatch(html,/KAZ_AI_ACCESS_KEY|CLOUDFLARE_API_TOKEN/);
  assert.doesNotMatch(readFileSync('public/preview.html','utf8'),/CLOUDFLARE_API_TOKEN/);
});

test('About navigation is after Settings and the chat welcome has no SEO article',()=>{
  const settings=html.indexOf('data-screen="settings" class="nav-item"');
  const about=html.indexOf('data-screen="about" class="nav-item about-nav-link"');
  assert.ok(settings>0&&about>settings);
  assert.match(html,/data-screen="about" class="nav-item about-nav-link"/);
  assert.match(html,/id="view-about"/);
  assert.match(html,/id="aboutHelp"/);
  assert.doesNotMatch(html, /target="_blank"/);
  assert.doesNotMatch(html,/seo-home-intro|seo-home-links|info-links/);
  assert.doesNotMatch(css,/\.seo-home-intro\s*\{/);
  const aboutText=readFileSync('public/about/index.html','utf8');
  for(const word of ['116,83 миллиарда параметров','148,83 миллиарда параметров','Kaz AI Ultra','Kaz AI Vision','FLUX.2 dev']){assert.ok(aboutText.includes(word),'Static About: '+word);assert.ok(html.includes(word),'In-app About: '+word)}
  assert.ok(aboutText.includes('Помощь пользователям Kaz AI'));
});
test('user messages no longer render copy, edit or reply buttons',()=>{
  const session=readFileSync('public/session.js','utf8');
  for(const obsolete of ['copy-message','edit-message','branch-message','function copyValue','Ответвить']){
    assert.ok(!session.includes(obsolete),'Obsolete action remains: '+obsolete);
  }
  assert.match(session,/if\(message\.role==="assistant"\)\{/);
  assert.doesNotMatch(session,/if\(message\.role==="user"\)actions/);
  assert.match(session,/retry-answer/);
});

test('About introduces the Kazakhstan platform honestly and preserves full approved manifesto',()=>{
  const standalone=readFileSync('public/about/index.html','utf8');
  const preview=readFileSync('public/preview.html','utf8');
  const first='Kaz AI — создаваемый в Казахстане веб-сервис для общения с искусственным интеллектом. Он задуман для вопросов, подготовки текстов, переводов, программирования, обучения и помощи с документами.';
  const added='Он также задуман как пространство, где идеи превращаются в новые знания, полезные решения и собственные проекты.';
  const markers=[
    'Казахстанский искусственный интеллект нового поколения',
    'Интеллект. Технологии. Возможности будущего.',
    '116,83 миллиарда параметров','5,13 млрд','32 миллиарда параметров',
    '148,83 миллиарда параметров','Mixture of Experts (MoE)',
    'разработанной OpenAI','разработанной Black Forest Labs',
    'Технологическая основа','Масштаб технологий Kaz AI',
    'Возможности и развитие','Разработано в Казахстане','Текущий этап развития',
    'модель GPT-OSS 120B подключена через Cloudflare Workers AI',
    'Реализация зависит от технических возможностей и условий лицензирования.',
    'Большие технологии начинаются с больших идей.'
  ];
  for(const page of [html,standalone,preview]){
    assert.ok(page.includes(first));
    assert.ok(page.includes(added));
    for(const value of markers)assert.ok(page.includes(value),'Missing About text: '+value);
    assert.ok(!page.includes('ИИ для текста и изображений</h2>'));
    assert.ok(!page.includes('Kaz AI — создаваемый в Казахстане веб-сервис для общения с искусственным интеллектом на русском'));
  }
  assert.ok(html.includes('data-screen="about" class="nav-item about-nav-link"'));
  assert.ok(!html.includes('target="_blank"'));
  assert.match(standalone,/<section id="help">/);
});

test('the basic calculator is isolated from chat state and bundled before the session',()=>{
  const calculator=readFileSync('public/calculator.js','utf8');
  const preview=readFileSync('public/preview.html','utf8');
  assert.match(html,/<script src="\.\/calculator\.js" defer><\/script>\s*<script src="\.\/session\.js" defer><\/script>/);
  assert.ok(preview.includes(calculator));
  assert.ok(calculator.includes('window.KazCalculator=Object.freeze({compute,format})'));
  assert.doesNotMatch(calculator,/\beval\s*\(|\bFunction\s*\(|\bfetch\s*\(|localStorage|sessionStorage|indexedDB/);
});

test('Silver Kaz AI browser tab icon supports ICO and PNG at real URLs',()=>{
  const ico=readFileSync('public/favicon-v2.ico');
  assert.ok(ico.length>1000,'ICO file exists');
  assert.equal(ico.readUInt16LE(0),0,'ICO reserved field');
  assert.equal(ico.readUInt16LE(2),1,'ICO image format');
  assert.equal(ico.readUInt16LE(4),3,'ICO includes 3 sizes');
  const imageSizes=[16,32,48];
  for(const [i,size] of imageSizes.entries()){
    assert.equal(ico.readUInt8(6+i*16),size,'ICO width '+size);
    assert.equal(ico.readUInt8(7+i*16),size,'ICO height '+size);
    const len=ico.readUInt32LE(6+i*16+8),offset=ico.readUInt32LE(6+i*16+12);
    assert.equal(ico.subarray(offset,offset+8).toString('hex'),'89504e470d0a1a0a','PNG inside ICO '+size);
    const img=readFileSync('public/favicon-'+size+'-v2.png');
    assert.equal(img.readUInt32BE(16),size,'PNG width');
    assert.equal(img.readUInt32BE(20),size,'PNG height');
    assert.deepEqual(ico.subarray(offset,offset+len),img,'ICO embeds the same PNG '+size);
  }
  const preview=readFileSync('public/preview.html','utf8');
  for(const page of [html,preview]){
    for(const file of ['favicon-v2.ico','favicon-32-v2.png','favicon-16-v2.png']){
      assert.ok(page.includes('href="./'+file+'"'),'Missing browser favicon '+file);
    }
    assert.doesNotMatch(page,/href="data:image\/png;base64,/,'Avoid data URI favicon');
  }
});

test('main site labels text AI accurately and localized tool fields are available',()=>{
  assert.doesNotMatch(html,/Демо оболочки|Предварительный интерфейс/);
  assert.match(html,/GPT-OSS 120B доступен при наличии лимита Cloudflare/);
  const locale=readFileSync('public/i18n.js','utf8');
  assert.match(locale,/Programming task/);
  assert.match(locale,/Translation language/);
  assert.match(locale,/queueMicrotask/);
});

test('long reply context preserves both ends and modal close has an accessible name',()=>{
  const session=readFileSync('public/session.js','utf8');
  assert.match(session,/function fitAssistantContext\(item,limitBytes\)/);
  assert.match(session,/source\.slice\(-last\)/);
  assert.match(session,/latest\.content\.length>20000/);
  assert.match(session,/question\.content\.length>20000/);
  assert.match(session,/reply\.content\.length>20000/);
  assert.match(session,/compact\.content\.length<=20000/);
  assert.match(session,/uiText\("Закрыть окно"\)/);
  const locale=readFileSync('public/i18n.js','utf8');
  assert.match(locale,/Close dialog/);
});

test('existing long chat and text helpers share safe input limits',()=>{
  const html=readFileSync('public/index.html','utf8');
  const session=readFileSync('public/session.js','utf8');
  assert.match(html,/id="messageInput"[^>]+maxlength="8000"/);
  assert.match(session,/if\(text\.length>8000\)/);
  assert.match(session,/field\.maxLength=prefix===null\?8000:8000-prefix\.length/);
  assert.match(session,/if\(prompt\.length>8000\)/);
});

test('failed file exports cannot falsely claim a successful download',()=>{
  const session=readFileSync('public/session.js','utf8');
  assert.match(session,/function download\(name,body,mime\)/);
  assert.match(session,/Не удалось подготовить файл для скачивания/);
  assert.match(session,/if\(download\("Kaz-AI-history.txt"/);
  const translations=readFileSync('public/i18n.js','utf8');
  assert.match(translations,/Could not prepare the download/);
});

test('history search avoids per-character offsets and localization avoids full-page walks',()=>{
  const source=readFileSync('public/session.js','utf8');
  assert.match(source,/Map only the matched range/);
  assert.doesNotMatch(source,/let plain="",offsets=\[\]/);
  const locale=readFileSync('public/i18n.js','utf8');
  assert.match(locale,/const dirtyRoots=new Set\(\)/);
  assert.match(locale,/for\(const root of roots\)translateText\(root\)/);
});


test('internal settings direction exposes 17 languages and seven sections without activating accounts or billing',()=>{
  const internal=readFileSync('public/internal-settings.js','utf8');
  const preview=readFileSync('public/preview.html','utf8');
  assert.match(html,/id="internalSettingsRoot"/);
  assert.match(html,/src="\.\/internal-settings\.js"/);
  assert.ok(preview.includes(internal),'Preview includes the complete internal settings module');
  for(const tab of ['general','account','security','usage','billing','appearance','notifications'])
    assert.ok(internal.includes('data-is-panel="'+tab+'"'),tab);
  const supported=['en','ru','kk','pt','es','fr','ar','zh','ko','ja','de','it','tr','pl','hi','vi','id'];
  for(const lang of supported)assert.ok(internal.includes('["'+lang+'",'),'Missing language: '+lang);
  assert.match(internal,/language:"auto"/);
  for(const theme of ['kaz','ocean','aurora','sapphire','forest','sunset','violet','rose','sand','graphite'])
    assert.ok(internal.includes('["'+theme+'",'),'Missing theme: '+theme);
  assert.match(internal,/data-is-dialog="sessions"/);
  assert.match(internal,/data-is-dialog="transactions"/);
  assert.match(internal,/data-is-dialog="cancel"/);
  assert.match(internal,/Оплата и подписки отключены/);
  assert.doesNotMatch(internal,/\bfetch\s*\(|google\.accounts|Stripe\(|PaymentIntent/);
});


test('all 17 selectable languages are available as translation targets with safe fallback in writing tools',()=>{
  const session=readFileSync('public/session.js','utf8');
  for(const language of ['pt','es','fr','ar','zh','ko','ja','de','it','tr','pl','hi','vi','id'])
    assert.ok(session.includes('["'+language+'",'),'Missing translation destination '+language);
  assert.match(session,/const promptLocale=\["ru","kk","en"\]\.includes\(ui\)\?ui:"en"/);
  assert.match(session,/\}\[promptLocale\]\+value;/);
  // Calculator messages now use the shared 17-language dictionary rather than the retired three-language fallback.
  const window={addEventListener(){}};
  runInNewContext(readFileSync('public/i18n.js','utf8'),{window,MutationObserver:class{}});
  for(const key of ['Ответ:','На ноль делить нельзя.','Проверьте математическое выражение.','Число слишком большое для точного расчёта.']){
    const translations=["en","kk","pt","es","fr","ar","zh","ko","ja","de","it","tr","pl","hi","vi","id"].map(lang=>window.KazI18n.translateFor(lang,key));
    assert.ok(translations.every(v=>typeof v==='string'&&v.length&&v!==key),key);
    assert.ok(new Set(translations).size>=10,key);
    assert.ok(session.includes('uiText("'+key+'")')||session.includes('"'+key+'"'),key);
  }
  assert.match(session,/renderResult\(\)/);
  assert.match(session,/Неполный текст не сохранён/);
});

test('history and projects safely support all added interface languages',()=>{
  const session=readFileSync('public/session.js','utf8');
  const settings=readFileSync('public/internal-settings.js','utf8');
  for(const language of ['en','ru','kk','pt','es','fr','ar','zh','ko','ja','de','it','tr','pl','hi','vi','id'])
    assert.ok(session.includes(language+':{note:'),'Missing localized export label: '+language);
  assert.match(session,/\}\[lang\]\|\|\{note:/);
  assert.match(session,/if\(lang!=="ru"\)/);
  assert.match(session,/const unit=\{/);
  assert.match(session,/uiText\("Найдено переписок:"\)/);
  assert.match(session,/uiText\("Переписок в текущей вкладке:"\)/);
  assert.match(settings,/language:"auto",mode:"dark"/);
});

test('dictation transcript snapshots replace partials, finalize exactly once and discard cancellation',()=>{
  const session=readFileSync('public/session.js','utf8');
  const start=session.indexOf('  function createDictationTranscript(){');
  const end=session.indexOf('  async function transcribeComposerDictation(job){',start);
  assert.ok(start>=0&&end>start);
  const make=runInNewContext(session.slice(start,end)+'\ncreateDictationTranscript');
  for(const [first,partial,final] of [
    ['Сә','Сәлем','Сәлем, әлем!'],['При','Привет','Привет, мир!'],['Hel','Hello','Hello, world!']
  ]){
    const s=make();
    assert.equal(s.accept({seq:1,type:'partial',text:first}).text,first);
    assert.equal(s.accept({seq:2,type:'partial',text:partial}).text,partial);
    assert.throws(()=>s.accept({seq:2,type:'partial',text:'stale'}),/Invalid transcript/);
    assert.throws(()=>s.accept({seq:4,type:'final',text:final}),/Invalid transcript/);
    assert.equal(s.snapshot().text,partial);
    const result=s.accept({seq:3,type:'final',text:final});
    assert.equal(result.text,final);assert.equal(result.final,true);
    assert.throws(()=>s.accept({seq:4,type:'final',text:final}),/closed/);
    s.cancel();assert.equal(s.snapshot().text,'');assert.equal(s.snapshot().cancelled,true);
  }
  const s=make();
  for(const event of [null,[],{seq:1,type:'unknown',text:'x'},{seq:1,type:'partial',text:1},{seq:1,type:'partial',text:'a\0b'},{seq:1,type:'partial',text:'a'.repeat(24001)}])assert.throws(()=>s.accept(event),/Invalid transcript/);
  assert.equal(s.snapshot().seq,0);
  s.accept({seq:1,type:'partial',text:'discard'});
  s.cancel();assert.equal(s.snapshot().text,'');
  assert.throws(()=>s.accept({seq:2,type:'final',text:'late'}),/closed/);
  const batch=make();assert.equal(batch.accept({seq:1,type:'final',text:''}).final,true);
});

test('dictation NDJSON reader handles chunked UTF-8, malformed sequences and missing finals without inserting text',async()=>{
  const session=readFileSync('public/session.js','utf8');
  const start=session.indexOf('  function createDictationTranscript(){');
  const end=session.indexOf('  async function transcribeComposerDictation(job){',start);
  const readerStart=session.indexOf('  function mediaAwait('),readerEnd=session.indexOf('  async function mediaAudio(',readerStart);
  assert.ok(start>=0&&end>start&&readerStart>=0&&readerEnd>readerStart);
  const {createDictationTranscript:make,readDictationResponse:read}=runInNewContext(session.slice(readerStart,readerEnd)+'\n'+session.slice(start,end)+'\n({createDictationTranscript,readDictationResponse})',{TextDecoder,DOMException,Uint8Array,DataView});
  const encode=new TextEncoder();
  const events=[{seq:1,type:'partial',text:'Қазақша'},{seq:2,type:'partial',text:'Привет'},{seq:3,type:'final',text:'Hello!'}];
  function response(lines){
    const bytes=encode.encode(lines),stream=new ReadableStream({start(c){for(let i=0;i<bytes.length;i+=3)c.enqueue(bytes.slice(i,i+3));c.close()}});
    return new Response(stream,{headers:{'content-type':'application/x-ndjson; charset=utf-8'}});
  }
  const signal=new AbortController().signal,partials=[];
  const result=await read(response(events.map(x=>JSON.stringify(x)).join('\r\n')),signal,make(),s=>partials.push(s.text));
  assert.equal(result.text,'Hello!');assert.equal(result.final,true);assert.equal(partials.join('|'),'Қазақша|Привет');
  await assert.rejects(read(response(JSON.stringify(events[0])),signal,make(),()=>{}),/Incomplete transcript/);
  await assert.rejects(read(response(JSON.stringify(events[0])+'\n'+JSON.stringify(events[0])),signal,make(),()=>{}),/Invalid transcript/);
  await assert.rejects(read(response(events.map(x=>JSON.stringify(x)).join('\n')+'\n'+JSON.stringify({seq:4,type:'partial',text:'late'})),signal,make(),()=>{}),/closed/);
  await assert.rejects(read(response('{not json}'),signal,make(),()=>{}));
  const cancelled=new AbortController();cancelled.abort();
  await assert.rejects(read(response(JSON.stringify(events[0])),cancelled.signal,make(),()=>{}),e=>e.name==='AbortError');
});

test('local dictation PCM worklet preserves exact frame boundaries and rejects missing frames',()=>{
  const source=readFileSync('public/dictation-pcm.js','utf8');
  let Processor;const context={currentFrame:0,Uint8Array,DataView,Number,Math,
    AudioWorkletProcessor:class{constructor(){this.messages=[];this.port={postMessage:data=>this.messages.push(data)}}},
    registerProcessor:(name,ctor)=>{assert.equal(name,'kaz-dictation-pcm');Processor=ctor}
  };
  const vm=runInNewContext(source+'\n({setFrame:frame=>{globalThis.currentFrame=frame}})',context);
  const p=new Processor();
  p.port.onmessage({data:{type:'start',frame:2}});
  vm.setFrame(0);assert.equal(p.process([[new Float32Array([0,0,.5,-.5])]]),true);
  vm.setFrame(4);p.process([[new Float32Array([1,-1,.25,0])]]);
  p.port.onmessage({data:{type:'stop',frame:6}});
  const wav=p.messages[0];assert.equal(wav.type,'wav');assert.equal(wav.raw.byteLength,52);
  const view=new DataView(wav.raw);assert.equal(view.getUint32(24,true),16000);assert.equal(view.getUint32(40,true),8);
  assert.deepEqual([44,46,48,50].map(offset=>view.getInt16(offset,true)),[16383,-16384,32767,-32768]);
  const missing=new Processor();missing.port.onmessage({data:{type:'start',frame:0}});
  vm.setFrame(4);assert.equal(missing.process([[new Float32Array([1])]]),false);assert.equal(missing.messages[0].type,'fallback');
  const tail=new Processor();tail.port.onmessage({data:{type:'start',frame:10}});
  vm.setFrame(10);tail.process([[new Float32Array([.25,.5])]]);tail.port.onmessage({data:{type:'stop',frame:13}});
  assert.equal(tail.messages.length,0);vm.setFrame(12);assert.equal(tail.process([[new Float32Array([-.25,1])]]),false);
  assert.equal(tail.messages[0].raw.byteLength,50);assert.equal(new DataView(tail.messages[0].raw).getInt16(48,true),-8192);
});


test('PCM quantum writes preserve full-limit samples and reject invalid or excessive ranges',()=>{
  const source=readFileSync('public/dictation-pcm.js','utf8');
  let Processor;const context={currentFrame:0,Uint8Array,DataView,Float32Array,Number,Math,
    AudioWorkletProcessor:class{constructor(){this.messages=[];this.port={postMessage:data=>this.messages.push(data)}}},
    registerProcessor:(_name,ctor)=>{Processor=ctor}
  };
  const vm=runInNewContext(source+'\n({setFrame:frame=>{globalThis.currentFrame=frame}})',context);
  const p=new Processor();p.port.onmessage({data:{type:'start',frame:0}});
  const samples=new Float32Array(128);for(let i=0;i<samples.length;i++)samples[i]=(i-64)/32;
  for(let frame=0;frame<960000;frame+=128){vm.setFrame(frame);assert.equal(p.process([[samples]]),true)}
  p.port.onmessage({data:{type:'stop',frame:960000}});
  assert.equal(p.messages.length,1);assert.equal(p.messages[0].type,'wav');
  const v=new DataView(p.messages[0].raw);assert.equal(v.byteLength,1920044);assert.equal(v.getUint32(40,true),1920000);
  for(let i=0;i<960000;i++){const sample=Math.max(-1,Math.min(1,samples[i%128]));assert.equal(v.getInt16(44+i*2,true),Math.trunc(sample<0?sample*32768:sample*32767))}
  const broken=new Processor();broken.port.onmessage({data:{type:'start',frame:0}});vm.setFrame(0);assert.equal(broken.process([[new Float32Array([.5,NaN,.5])]]),false);assert.equal(broken.messages[0].type,'fallback');
  const excess=new Processor();excess.port.onmessage({data:{type:'start',frame:0}});vm.setFrame(0);assert.equal(excess.process([[new Float32Array(960001)]]),false);assert.equal(excess.messages[0].type,'fallback');
});

test('approved dictation uses the first complete source once, never before Stop or after cancellation',()=>{
  const session=readFileSync('public/session.js','utf8');
  const start=session.indexOf('  function startApprovedDictationTranscription(job){');
  const end=session.indexOf('  async function transcribeComposerDictation(job){',start);
  let requests=0;const begin=runInNewContext(session.slice(start,end)+'\nstartApprovedDictationTranscription',{ownsDictation:j=>!j.cancelled,transcribeComposerDictation:()=>{requests++}});
  const job=()=>({phase:'processing',approved:true,stopIssued:true,pcmCapture:{wav:new Uint8Array([1]),invalid:false}});
  const early=job();early.phase='recording';assert.equal(begin(early),false);early.phase='processing';early.stopIssued=false;assert.equal(begin(early),false);
  early.stopIssued=true;assert.equal(begin(early),true);early.recorderFlushed=true;assert.equal(begin(early),false);assert.equal(requests,1);
  const fallback=job();fallback.pcmCapture.invalid=true;assert.equal(begin(fallback),false);fallback.recorderFlushed=true;assert.equal(begin(fallback),true);assert.equal(requests,2);
  const missing=job();missing.pcmCapture=null;assert.equal(begin(missing),false);missing.recorderFlushed=true;assert.equal(begin(missing),true);assert.equal(requests,3);
  const cancelled=job();cancelled.cancelled=true;assert.equal(begin(cancelled),false);cancelled.recorderFlushed=true;assert.equal(begin(cancelled),false);
  const unapproved=job();unapproved.approved=false;unapproved.recorderFlushed=true;assert.equal(begin(unapproved),false);assert.equal(requests,3);
});


test('PCM late start recovers only exact contiguous permitted frames and rejects expired or invalid coverage',()=>{
  const source=readFileSync('public/dictation-pcm.js','utf8');
  let Processor;const context={currentFrame:0,Uint8Array,DataView,Float32Array,Number,Math,
    AudioWorkletProcessor:class{constructor(){this.messages=[];this.port={postMessage:data=>this.messages.push(data)}}},
    registerProcessor:(name,ctor)=>{assert.equal(name,'kaz-dictation-pcm');Processor=ctor}
  };
  const vm=runInNewContext(source+'\n({setFrame:frame=>{globalThis.currentFrame=frame}})',context);
  const feed=(p,frame,values)=>{vm.setFrame(frame);return p.process([[new Float32Array(values)]])};
  const start=(p,frame)=>p.port.onmessage({data:{type:'start',frame}}),stop=(p,frame)=>p.port.onmessage({data:{type:'stop',frame}});
  const samples=p=>{const v=new DataView(p.messages[0].raw);return Array.from({length:v.getUint32(40,true)/2},(_,i)=>v.getInt16(44+i*2,true))};
  const late=new Processor();feed(late,100,[1,.5,-.5,0]);feed(late,104,[.25,-.25]);start(late,102);assert.equal(late.pending,null);feed(late,106,[1,-1]);stop(late,107);assert.deepEqual(samples(late),[-16384,0,8191,-8192,32767]);
  const wrap=new Processor();feed(wrap,0,new Float32Array(2100).fill(.5));start(wrap,2098);stop(wrap,2100);assert.deepEqual(samples(wrap),[16383,16383]);
  const expired=new Processor();feed(expired,0,new Float32Array(2100));start(expired,51);assert.equal(expired.messages[0].type,'fallback');assert.equal(expired.pending,null);
  const gap=new Processor();feed(gap,0,[1,1]);feed(gap,4,[.5,.5]);start(gap,1);assert.equal(gap.messages[0].type,'fallback');
  const afterGap=new Processor();feed(afterGap,0,[1,1]);feed(afterGap,4,[.5,.5]);start(afterGap,4);stop(afterGap,6);assert.deepEqual(samples(afterGap),[16383,16383]);
  const invalid=new Processor();feed(invalid,0,[1,NaN]);feed(invalid,2,[.5,.5]);start(invalid,1);assert.equal(invalid.messages[0].type,'fallback');
  const future=new Processor();feed(future,0,[1,1]);start(future,3);feed(future,2,[1,-1]);stop(future,4);assert.deepEqual(samples(future),[-32768]);
  const onlyOld=new Processor();feed(onlyOld,0,[1,1]);start(onlyOld,2);assert.equal(onlyOld.count,0);feed(onlyOld,2,[.25]);stop(onlyOld,3);assert.deepEqual(samples(onlyOld),[8191]);
});


test('dictation flow gates live previews and authoritative results by recording, Stop and cancellation',()=>{
  const session=readFileSync('public/session.js','utf8');
  const start=session.indexOf('  function createDictationTranscript(){'),end=session.indexOf('  // Read an optional NDJSON response',start);
  const {createDictationFlow:make,parseDictationServerTiming:timing}=runInNewContext(session.slice(start,end)+'\n({createDictationFlow,parseDictationServerTiming})');
  const partial=(seq,text)=>({seq,type:'partial',text}),final=(seq,text)=>({seq,type:'final',text});
  for(const [a,b,c] of [['Сә','Сәлем','Сәлем, әлем!'],['При','Привет','Привет, мир!'],['Hel','Hello','Hello, world!']]){
    const shown=[],flow=make(s=>shown.push(s.text));
    assert.throws(()=>flow.acceptLive(partial(1,a)),/Invalid live/);
    flow.begin();assert.throws(()=>flow.accept(final(1,c)),/not approved/);
    assert.throws(()=>flow.acceptLive(final(1,c)),/Invalid live/);
    flow.acceptLive(partial(1,a));flow.acceptLive(partial(2,b));
    assert.equal(shown.join('|'),a+'|'+b);assert.equal(flow.snapshot().text,'');
    assert.throws(()=>flow.acceptLive(partial(2,'late')),/Invalid transcript/);
    flow.approve();assert.throws(()=>flow.acceptLive(partial(3,'late')),/Invalid live/);
    flow.accept(partial(1,b));assert.equal(flow.accept(final(2,c)).text,c);
    assert.throws(()=>flow.accept(final(3,c)),/closed/);
    flow.cancel();assert.equal(flow.snapshot().text,'');assert.throws(()=>flow.accept(final(1,c)),/not approved/);
  }
  const stopped=make(()=>{});stopped.begin();stopped.cancel();assert.throws(()=>stopped.approve(),/Invalid dictation phase/);
  assert.throws(()=>stopped.acceptLive(partial(1,'late')),/Invalid live/);
  const metrics=timing('whisper;dur=25, wavread;dur=3, validate;dur=1, quota;dur=5, encode;dur=2, worker;dur=37');
  assert.deepEqual(Object.values(metrics),[25,3,1,5,2,37]);
  assert.equal(timing('whisper;dur=25').providerMs,25);assert.equal(timing('whisper;dur=25').workerTotalMs,null);
  assert.equal(timing('whisper;dur=25, whisper;dur=26').providerMs,null);
  assert.equal(timing('whisper;dur=-1, quota;dur=999999, secret;dur=4').workerQuotaMs,null);
  assert.equal(timing('x'.repeat(1025)).providerMs,null);
});


test('PCM preview candidate is opt-in, bounded to three exact prefixes and preserves the independent final',()=>{
  const source=readFileSync('public/dictation-pcm.js','utf8');
  let Processor;const context={currentFrame:0,Uint8Array,DataView,Float32Array,Number,Math,
    AudioWorkletProcessor:class{constructor(){this.messages=[];this.port={postMessage:data=>this.messages.push(data)}}},
    registerProcessor:(name,ctor)=>{assert.equal(name,'kaz-dictation-pcm');Processor=ctor}
  };
  const vm=runInNewContext(source+'\n({setFrame:frame=>{globalThis.currentFrame=frame}})',context);
  const feed=(p,frame,n,value)=>{vm.setFrame(frame);p.process([[new Float32Array(n).fill(value)]])};
  const begin=(p,preview)=>p.port.onmessage({data:{type:'start',frame:0,...(preview?{preview:true}:{})}});
  const stop=(p,frame)=>p.port.onmessage({data:{type:'stop',frame}});
  const disabled=new Processor();begin(disabled,false);feed(disabled,0,64000,.5);assert.equal(disabled.messages.length,0);stop(disabled,64000);assert.equal(disabled.messages[0].type,'wav');
  const p=new Processor();begin(p,true);feed(p,0,63999,.5);assert.equal(p.messages.length,0);feed(p,63999,1,-.5);
  feed(p,64000,128000,.25);feed(p,192000,192000,-.25);feed(p,384000,16000,1);
  assert.deepEqual(Array.from(p.messages,m=>m.frames),[64000,192000,384000]);
  for(const m of p.messages){assert.equal(m.type,'preview');const v=new DataView(m.raw);assert.equal(v.getUint32(40,true),m.frames*2);assert.equal(v.getInt16(44,true),16383);assert.equal(v.getInt16(44+63999*2,true),-16384)}
  stop(p,400000);const final=p.messages.at(-1);assert.equal(final.type,'wav');assert.equal(final.raw.byteLength,800044);assert.equal(new DataView(final.raw).getInt16(44+399999*2,true),32767);
  const short=new Processor();begin(short,true);feed(short,0,63999,.25);stop(short,63999);assert.equal(short.messages.length,1);assert.equal(short.messages[0].type,'wav');
  const silence=new Processor();begin(silence,true);feed(silence,0,384000,0);assert.equal(silence.messages.length,0);stop(silence,384000);assert.equal(silence.messages.length,1);assert.equal(silence.messages[0].type,'wav');assert.equal(silence.messages[0].raw.byteLength,768044);
  const quiet=new Processor();begin(quiet,true);feed(quiet,0,64000,0);assert.equal(quiet.messages.length,0);feed(quiet,64000,127999,0);feed(quiet,191999,1,1/16384);assert.deepEqual(Array.from(quiet.messages,m=>m.frames),[192000]);feed(quiet,192000,192000,0);assert.deepEqual(Array.from(quiet.messages,m=>m.frames),[192000,384000]);stop(quiet,384000);assert.equal(new DataView(quiet.messages.at(-1).raw).getInt16(44+191999*2,true),1);
  const portable=new Processor();portable.pcm=null;begin(portable,true);feed(portable,0,64000,0);assert.equal(portable.messages.length,0);feed(portable,64000,128000,-1/32768);assert.equal(portable.messages[0].frames,192000);stop(portable,192000);assert.equal(new DataView(portable.messages.at(-1).raw).getInt16(44+64000*2,true),-1);
});

test('candidate preview pump enforces one in-flight request, exact WAV, language freshness, and cancellation',async()=>{
  const session=readFileSync('public/session.js','utf8');
  assert.match(session,/const DICTATION_LIVE_PREVIEW_APPROVED=false;/);
  const a=session.indexOf('  function directDictationWav(raw){'),b=session.indexOf('  async function mediaAudio(',a);
  const start=session.indexOf('  function createDictationPreviewPump('),end=session.indexOf('  async function requestDictationPreview(',start);
  const make=runInNewContext(session.slice(a,b)+'\n'+session.slice(start,end)+'\ncreateDictationPreviewPump',{Uint8Array,DataView,ArrayBuffer,AbortController});
  function data(frames){
    const bytes=new Uint8Array(44+frames*2),v=new DataView(bytes.buffer);
    const label=(o,t)=>{for(let i=0;i<t.length;i++)bytes[o+i]=t.charCodeAt(i)};
    label(0,"RIFF");v.setUint32(4,bytes.length-8,true);label(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,"data");v.setUint32(40,frames*2,true);return {type:'preview',frames,raw:bytes.buffer};
  }
  let active=true,lang='kk',calls=[],shown=[];
  const send=(wav,language,signal)=>new Promise(resolve=>calls.push({wav,language,signal,resolve}));
  const p=make({active:()=>active,language:()=>lang,send,onPartial:x=>shown.push(x)});
  const invalid=data(64000);new DataView(invalid.raw).setUint32(24,8000,true);
  assert.equal(await p.offer(invalid),false);assert.equal(await p.offer(data(1)),false);
  const first=p.offer(data(64000));assert.equal(calls.length,1);assert.equal(calls[0].language,'kk');
  assert.equal(await p.offer(data(192000)),false);assert.equal(calls.length,1);
  calls[0].resolve('Сәлем');assert.equal(await first,true);assert.equal(shown[0].text,'Сәлем');assert.equal(shown[0].seq,1);
  assert.equal(await p.offer(data(192000)),false);
  const last=p.offer(data(384000));assert.equal(calls.length,2);lang='ru';calls[1].resolve('stale');assert.equal(await last,false);assert.equal(shown.length,1);
  assert.equal(await p.offer(data(384000)),false);p.cancel();
  lang='en';const q=make({active:()=>active,language:()=>lang,send,onPartial:x=>shown.push(x)});
  const pending=q.offer(data(64000));assert.equal(calls.length,3);q.cancel();assert.equal(calls[2].signal.aborted,true);calls[2].resolve('late');assert.equal(await pending,false);assert.equal(await q.offer(data(192000)),false);
  const failed=make({active:()=>active,language:()=>lang,send:async()=>{throw Error('rate limit')},onPartial:x=>shown.push(x)});
  assert.equal(await failed.offer(data(64000)),false);assert.equal(await failed.offer(data(192000)),false);
  active=false;const stopped=make({active:()=>active,language:()=>lang,send,onPartial:x=>shown.push(x)});assert.equal(await stopped.offer(data(64000)),false);assert.equal(calls.length,3);
});


test('dictation PCM normalizes safe WAV metadata without decoding or dropping a sample',()=>{
  const session=readFileSync('public/session.js','utf8');
  const a=session.indexOf('  function directDictationWav(raw){'),b=session.indexOf('  async function mediaAudio(',a);
  const normalize=runInNewContext(session.slice(a,b)+'\ndirectDictationWav',{Uint8Array,DataView});
  const chunk=(id,payload)=>{
    const x=new Uint8Array(8+payload.length+payload.length%2),v=new DataView(x.buffer);
    for(let i=0;i<4;i++)x[i]=id.charCodeAt(i);v.setUint32(4,payload.length,true);x.set(payload,8);return x;
  };
  const format=(channels=1,extended=false)=>{
    const x=new Uint8Array(extended?18:16),v=new DataView(x.buffer);v.setUint16(0,1,true);v.setUint16(2,channels,true);v.setUint32(4,16000,true);v.setUint32(8,32000*channels,true);v.setUint16(12,2*channels,true);v.setUint16(14,16,true);return chunk('fmt ',x);
  };
  const audio=(samples)=>{const x=new Uint8Array(samples.length*2),v=new DataView(x.buffer);samples.forEach((s,i)=>v.setInt16(i*2,s,true));return chunk('data',x)};
  const riff=(...parts)=>{const x=new Uint8Array(12+parts.reduce((n,p)=>n+p.length,0)),v=new DataView(x.buffer);x.set([82,73,70,70],0);v.setUint32(4,x.length-8,true);x.set([87,65,86,69],8);let at=12;for(const p of parts){x.set(p,at);at+=p.length}return x.buffer};
  const samples=[-32768,-123,0,123,32767],canonical=riff(format(),audio(samples));
  assert.equal(normalize(canonical).buffer,canonical);
  const meta=chunk('JUNK',Uint8Array.of(1,2,3)),info=chunk('LIST',Uint8Array.of(73,78,70,79));
  for(const input of [riff(meta,format(),audio(samples),info),riff(format(1,true),info,audio(samples)),riff(format(),audio(samples),meta)]){
    const output=normalize(input);assert.deepEqual(Array.from(output),Array.from(new Uint8Array(canonical)));
  }
  const stereo=normalize(riff(meta,format(2),audio([8192,0,-32768,-32768]),info));
  const v=new DataView(stereo.buffer);assert.equal(stereo.length,48);assert.equal(v.getInt16(44,true),4095);assert.equal(v.getInt16(46,true),-32768);
  for(const invalid of [riff(format(),audio(samples),audio(samples)),riff(format(),format(),audio(samples)),riff(audio(samples),format()),riff(format(),chunk('LIST',Uint8Array.of(119,97,118,108)),audio(samples)),riff(format(),chunk('xxxx',Uint8Array.of(0)),audio(samples)),riff(format(),chunk('data',Uint8Array.of(1,2,3))),riff(format(),chunk('data',new Uint8Array(1920002))),riff(format(),...Array.from({length:127},()=>meta),audio(samples))])assert.equal(normalize(invalid),null);
  const malformed=riff(format(),meta,audio(samples));new DataView(malformed).setUint32(40,0xffffffff,true);assert.equal(normalize(malformed),null);
});


test('dictation native failure after approved Stop may use only exact independent PCM',()=>{
  const session=readFileSync('public/session.js','utf8');
  const a=session.indexOf('  function canCompleteDictationPcm('),b=session.indexOf('  function stopDictationPcm(',a);
  const c=session.indexOf('  function startApprovedDictationTranscription('),d=session.indexOf('  async function transcribeComposerDictation(',c);
  const finished=[],sent=[];
  const {canCompleteDictationPcm:valid,handleDictationRecorderFailure:fail,invalidateDictationPcm:invalidate,startApprovedDictationTranscription:start}=runInNewContext(session.slice(a,b)+session.slice(c,d)+'\n({canCompleteDictationPcm,handleDictationRecorderFailure,invalidateDictationPcm,startApprovedDictationTranscription})',{
    ownsDictation:j=>!j.closed,finishComposerDictation:j=>{j.closed=true;finished.push(j)},transcribeComposerDictation:j=>sent.push(j)
  });
  const make=()=>({phase:'processing',approved:true,stopIssued:true,recorder:{onstop:()=>{},onerror:()=>{},ondataavailable:()=>{}},chunks:[1],bytes:10,pcmCapture:{startFrame:100,stopFrame:200,invalid:false,wav:null}});
  const j=make();assert.equal(valid(j),true);assert.equal(fail(j),true);assert.equal(j.recorderFailed,true);assert.equal(j.bytes,0);assert.equal(j.recorder.onstop,null);assert.equal(sent.length,0);
  j.recorderFlushed=true;assert.equal(start(j),false);j.pcmCapture.wav=new Uint8Array(244);assert.equal(start(j),true);assert.equal(start(j),false);assert.equal(sent.length,1);
  const early=make();early.phase='recording';assert.equal(fail(early),false);assert.equal(early.closed,true);
  const missing=make();missing.pcmCapture.stopFrame=null;assert.equal(fail(missing),false);assert.equal(missing.closed,true);
  const invalid=make();invalid.pcmCapture.invalid=true;assert.equal(fail(invalid),false);
  const tooLong=make();tooLong.pcmCapture.stopFrame=960101;assert.equal(valid(tooLong),false);
  const later=make();assert.equal(fail(later),true);invalidate(later,later.pcmCapture);assert.equal(later.closed,true);assert.equal(sent.length,1);
  const native=make();invalidate(native,native.pcmCapture);assert.equal(native.closed,undefined);native.recorderFlushed=true;assert.equal(start(native),true);assert.equal(sent.length,2);
});

test('PCM direct stores and final transfer preserve exact bytes, wrapped start and independent previews',()=>{
  const source=readFileSync('public/dictation-pcm.js','utf8');
  let Processor;const context={currentFrame:0,Uint8Array,Uint16Array,Int16Array,DataView,Float32Array,Number,Math,
    AudioWorkletProcessor:class{constructor(){this.messages=[];this.port={postMessage:data=>this.messages.push(data)}}},
    registerProcessor:(_name,ctor)=>{Processor=ctor}
  };
  const vm=runInNewContext(source+'\n({setFrame:frame=>{globalThis.currentFrame=frame}})',context);
  const feed=(p,frame,values)=>{vm.setFrame(frame);return p.process([[values]])};
  const run=fallback=>{
    const p=new Processor();if(fallback)p.pcm=null;
    const pending=Float32Array.from({length:2100},(_,i)=>Math.sin(i));
    feed(p,0,pending);p.port.onmessage({data:{type:'start',frame:2046,preview:true}});
    const samples=Float32Array.from({length:64000},(_,i)=>Math.sin(i*.17)*1.2);
    for(let i=0;i<samples.length;i+=128)feed(p,2100+i,samples.subarray(i,i+128));
    const preview=p.messages[0];assert.equal(preview.type,'preview');
    const snapshot=new Uint8Array(preview.raw).slice();
    const original=p.bytes.buffer;
    p.port.onmessage({data:{type:'stop',frame:66100}});
    assert.equal(p.messages.length,2);assert.equal(p.messages[1].type,'wav');
    assert.equal(p.messages[1].raw.byteLength,44+64054*2);
    assert.deepEqual(new Uint8Array(preview.raw),snapshot);
    assert.deepEqual(new Uint8Array(p.messages[1].raw).subarray(44,44+64000*2),snapshot.subarray(44));
    const view=new DataView(p.messages[1].raw);
    for(let i=0;i<54;i++){const s=pending[2046+i];assert.equal(view.getInt16(44+i*2,true),Math.trunc(s<0?s*32768:s*32767))}
    if(typeof original.transferToFixedLength==='function')assert.equal(original.byteLength,0);
    assert.equal(p.pcm,null);assert.equal(p.bytes,null);
    return new Uint8Array(p.messages[1].raw);
  };
  assert.deepEqual(run(false),run(true));
});

test('dictation meter failure retains a usable decoder or independent PCM context',()=>{
  const session=readFileSync('public/session.js','utf8');
  const part=(a,b)=>session.slice(session.indexOf('  function '+a+'('),session.indexOf('  '+b,session.indexOf('  function '+a+'(')));
  const {retainDictationContext:retain,stopDictationMeter:stop}=runInNewContext(part('retainDictationContext','function closeDictationPcm(')+part('stopDictationMeter','function releaseDictationTracks(')+'\n({retainDictationContext,stopDictationMeter})',{cancelAnimationFrame:()=>{},$:()=>({children:[],hidden:false})});
  const make=(decoder=true)=>({state:'running',sampleRate:16000,...(decoder?{decodeAudioData(){}}:{}),closed:0,close(){this.closed++;this.state='closed';return Promise.resolve()}});
  for(const decoder of [true,false])for(const capture of [true,false])for(const keep of [true,false]){
    const c=make(decoder),job={meter:{context:c,frame:1,source:{disconnect(){}},analyser:{disconnect(){}}},...(capture?{pcmCapture:{context:c}}:{})};
    stop(job,keep);assert.equal(job.meter,null);assert.equal(c.closed,keep&&(decoder||capture)?0:1);
    if(keep&&decoder)assert.equal(job.decodeContext,c);
    if(keep&&!decoder&&capture)assert.equal(job.preparedAudio,c);
  }
  const closed=make();closed.state='closed';assert.equal(retain({},closed),false);
});
test('dictation fallback reuses a single native Blob and packs exact PCM without affecting other media',()=>{
  const session=readFileSync('public/session.js','utf8');
  const part=(a,b)=>session.slice(session.indexOf('  function '+a+'('),session.indexOf('  '+b,session.indexOf('  function '+a+'(')));
  const {packMediaPcm:pack,completeDictationBlob:blob}=runInNewContext(part('packMediaPcm','async function mediaAudio(')+part('completeDictationBlob','async function transcribeComposerDictation(')+'\n({packMediaPcm,completeDictationBlob})',{Blob,Uint8Array,Uint16Array,Int16Array,DataView,Number,Math});
  const a=new Blob([new Uint8Array(46)]);assert.equal(blob({bytes:46,chunks:[a]},null),a);
  assert.equal(blob({bytes:92,chunks:[a,a]},null).size,92);assert.equal(blob({bytes:46,chunks:[a]},true),null);
  assert.equal(blob({bytes:0,chunks:[]},null),null);assert.equal(blob({bytes:9*1024*1024,chunks:[a]},null),null);
  for(const stereo of [false,true]){
    const n=960000,left=Float32Array.from({length:n},(_,i)=>Math.sin(i*.137)*1.3),right=stereo?Float32Array.from({length:n},(_,i)=>Math.cos(i*.231)*1.2):null;
    const a=new Uint8Array(44+n*2),b=a.slice();pack(left,right,new DataView(a.buffer),n,false);pack(left,right,new DataView(b.buffer),n,true);assert.deepEqual(a,b);
  }
  for(const fast of [false,true])assert.throws(()=>pack(new Float32Array([NaN]),null,new DataView(new ArrayBuffer(46)),1,fast));
});

test('independent dictation PCM survives native failure during recording and empty native final without early upload',()=>{
  const source=readFileSync('public/session.js','utf8');
  const a=source.indexOf('  function canCompleteDictationPcm('),b=source.indexOf('  function stopDictationPcm(',a);
  const c=source.indexOf('  function startApprovedDictationTranscription('),d=source.indexOf('  function completeDictationBlob(',c);
  let sent=0,stops=0;
  const {canContinueDictationPcm:valid,handleDictationRecorderFailure:fail,invalidateDictationPcm:invalidate,startApprovedDictationTranscription:start}=runInNewContext(source.slice(a,b)+source.slice(c,d)+'\n({canContinueDictationPcm,handleDictationRecorderFailure,invalidateDictationPcm,startApprovedDictationTranscription})',{ownsDictation:j=>!j.closed,finishComposerDictation:j=>{j.closed=true},transcribeComposerDictation:()=>{sent++}});
  const make=()=>({phase:'recording',approved:false,stopIssued:false,tracks:[{readyState:'live'}],recorder:{state:'recording',stop(){stops++;this.state='inactive'}},chunks:[1],bytes:10,pcmCapture:{startFrame:100,startAt:1,stopFrame:null,invalid:false,wav:null,context:{state:'running'}}});
  const approve=j=>{j.phase='processing';j.approved=true;j.stopIssued=true;j.pcmCapture.stopFrame=200};
  const j=make();assert.equal(valid(j),true);assert.equal(fail(j),true);assert.equal(stops,1);assert.equal(j.bytes,0);assert.equal(j.closed,undefined);assert.equal(sent,0);assert.equal(start(j),false);
  approve(j);assert.equal(start(j),false);j.pcmCapture.wav=new Uint8Array(244);assert.equal(start(j),true);assert.equal(start(j),false);assert.equal(sent,1);
  const empty=make();approve(empty);empty.bytes=0;assert.equal(fail(empty),true);assert.equal(start(empty),false);empty.pcmCapture.wav=new Uint8Array(244);assert.equal(start(empty),true);assert.equal(sent,2);
  const broken=make();assert.equal(fail(broken),true);invalidate(broken,broken.pcmCapture);assert.equal(broken.closed,true);assert.equal(sent,2);
  const cancelled=make();assert.equal(fail(cancelled),true);cancelled.closed=true;approve(cancelled);cancelled.pcmCapture.wav=new Uint8Array(244);assert.equal(start(cancelled),false);
  for(const change of [j=>j.pcmCapture.invalid=true,j=>j.pcmCapture.context.state='suspended',j=>j.tracks[0].readyState='ended',j=>j.pcmCapture.startFrame=-1]){
    const j=make();change(j);assert.equal(valid(j),false);assert.equal(fail(j),false);assert.equal(j.closed,true);
  }
  assert.equal(sent,2);
});

test('dictation selects the first usable local audio, not the first container, with bounded fallback and cancellation',async()=>{
  const source=readFileSync('public/session.js','utf8');
  const a=source.indexOf('  async function selectDictationAudio('),b=source.indexOf('  async function transcribeComposerDictation(',a);
  const make=()=>{
    let resolveNative,rejectNative,deadline,closed=0,released=0,nativeSignal;
    const native=new Promise((r,j)=>{resolveNative=r;rejectNative=j});
    const mediaAwait=(promise,signal)=>new Promise((resolve,reject)=>{
      const abort=()=>reject(Error('Aborted'));signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort();
      Promise.resolve(promise).then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort));
    });
    const select=runInNewContext(source.slice(a,b)+'\nselectDictationAudio',{AbortController,mediaAwait,mediaAudio:(_blob,signal)=>{nativeSignal=signal;return mediaAwait(native,signal)},canCompleteDictationPcm:j=>j.valid,ownsDictation:j=>!j.controller.signal.aborted,closeDictationPcm:()=>{closed++},releaseDictationTracks:()=>{released++},performance:{now:()=>0},setTimeout:fn=>{deadline=fn;return 1},clearTimeout:()=>{}});
    const job={valid:true,controller:new AbortController(),stoppedAt:0};
    return {job,select,resolveNative,rejectNative,deadline:()=>deadline(),stats:()=>({closed,released,aborted:nativeSignal?.aborted})};
  };
  let h=make(),p=h.select(h.job,{});h.resolveNative('native');let r=await p;assert.equal(r.audio,'native');assert.equal(r.localPcm,false);assert.equal(h.job.pcmFinalResolve,null);
  h=make();p=h.select(h.job,{});h.rejectNative(Error('corrupt'));h.job.pcmFinalResolve('pcm');r=await p;assert.equal(r.audio,'pcm');assert.equal(r.localPcm,true);assert.equal(h.stats().aborted,true);
  h=make();p=h.select(h.job,{});h.job.pcmFinalResolve('pcm');r=await p;assert.equal(r.audio,'pcm');assert.equal(h.stats().aborted,true);
  h=make();p=h.select(h.job,{});h.deadline();await Promise.resolve();await Promise.resolve();h.resolveNative('native');r=await p;assert.equal(r.localPcm,false);assert.equal(h.stats().closed,1);assert.equal(h.stats().released,1);
  h=make();p=h.select(h.job,{});h.rejectNative(Error('bad'));h.job.pcmFinalResolve(null);await assert.rejects(p);assert.equal(h.stats().released,1);
  h=make();p=h.select(h.job,{});h.job.controller.abort();await assert.rejects(p);assert.equal(h.stats().aborted,true);assert.equal(h.job.pcmFinalResolve,null);
  h=make();h.job.valid=false;p=h.select(h.job,{});h.resolveNative('native');r=await p;assert.equal(r.localPcm,false);
});

test('dictation diagnostics attribute preparation time to the winning audio source',()=>{
  const session=readFileSync('public/session.js','utf8');
  const a=session.indexOf('  function dictationPreparationTiming('),b=session.indexOf('  async function transcribeComposerDictation(',a);
  const timing=runInNewContext(session.slice(a,b)+'\n dictationPreparationTiming',{Math});
  const result=(job,winner,first,sent)=>Object.values(timing(job,{localPcm:winner},first,sent));
  assert.deepEqual(result({stoppedAt:100,recorderFlushed:true,pcmFinalAt:180},true,110,185),[10,80,5,85]);
  assert.deepEqual(result({stoppedAt:100,recorderFlushed:true,pcmFinalAt:180},false,110,185),[10,10,75,85]);
  assert.deepEqual(result({stoppedAt:100,recorderFlushed:false,pcmFinalAt:112},true,113,115),[null,12,3,15]);
  assert.deepEqual(result({stoppedAt:100,recorderFlushed:true},false,107,111),[7,7,4,11]);
  assert.deepEqual(result({stoppedAt:100,recorderFlushed:false},true,109,110),[null,9,1,10]);
  assert.deepEqual(result({stoppedAt:100,recorderFlushed:false,pcmFinalAt:999},true,110,120),[null,20,0,20]);
});

test('approved Stop freezes provisional display but never promotes it into the final transcript',()=>{
  const source=readFileSync('public/session.js','utf8');
  const a=source.indexOf('  function stopComposerDictation('),b=source.indexOf('  // Use native lossless PCM',a);
  let stopped=0,cancelled=0,approved=0,rendered=0;
  const stop=runInNewContext(source.slice(a,b)+'\nstopComposerDictation',{
    ownsDictation:()=>true,performance:{now:()=>100},clearTimeout:()=>{},setTimeout:()=>1,
    stopDictationPcm:()=>{},canCompleteDictationPcm:()=>true,finishComposerDictation:()=>{throw Error('Unexpected failure')},
    stopDictationMeter:()=>{},reportComposerDictation:()=>{rendered++},startApprovedDictationTranscription:()=>{}
  });
  const job={phase:'recording',previewText:'Сәлем',previewPump:{cancel(){cancelled++}},transcript:{approve(){approved++}},recorder:{state:'recording',stop(){stopped++}}};
  stop(job);assert.equal(job.previewText,'Сәлем');assert.equal(job.phase,'processing');assert.equal(job.approved,true);
  assert.equal(cancelled,1);assert.equal(approved,1);assert.equal(stopped,1);assert.equal(rendered,1);
});
