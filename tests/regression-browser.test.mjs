import { test as nodeTest } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const test=(name,fn)=>nodeTest(name,{timeout:35000},fn);
const appUrl=pathToFileURL(resolve('public/preview.html')).href;
async function withPage(run,sharedContext=false){
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({
    ...(executablePath?{executablePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
  });
  try{
    const options={locale:"ru-RU",viewport:{width:1280,height:820}};
    const page=sharedContext?await (await browser.newContext(options)).newPage():await browser.newPage(options);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(appUrl);
    await run(page);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}

// setViewportSize can resolve before Chromium has applied dynamic viewport
// units to the document. Wait for the requested viewport AND actual layout,
// never for the collapse result or a fixed time delay.
async function resizeAndWaitForLayout(page,size){
  await page.setViewportSize(size);
  const ready=await page.waitForFunction(({width,height})=>{
    const shell=document.querySelector('.app-shell');
    const sidebar=document.querySelector('#sidebar');
    if(!shell||!sidebar||innerWidth!==width||innerHeight!==height)return false;
    const frame=shell.getBoundingClientRect(),side=sidebar.getBoundingClientRect();
    return Math.abs(frame.height-height)<=1&&Math.abs(frame.width-width)<=1
      &&Math.abs(side.bottom-(width>760?frame.bottom-1:height))<=2;
  },size,{timeout:5000,polling:'raf'});
  await ready.dispose();
}

async function makeConversation(page,contents){
  await page.locator('#messageInput').fill('Тема для поиска');
  await page.locator('#sendButton').click();
  await page.locator('#messageInput').fill(contents);
  await page.locator('#sendButton').click();
  await page.locator('.sidebar [data-screen="history"]').click();
}

test('long drafts stay scrollable and leave chat space on short laptop screens',async()=>{
  await withPage(async page=>{
    const draft=Array.from({length:30},(_,i)=>'Исходная строка '+i).join('\n');
    for(const [width,height] of [[1024,500],[844,390]]){
      await page.setViewportSize({width,height});
      await page.locator('#messageInput').fill(draft);
      const result=await page.locator('#messageInput').evaluate(el=>({
        height:el.getBoundingClientRect().height,scroll:el.scrollHeight,
        text:el.value,visible:el.getBoundingClientRect().bottom<=innerHeight+2
      }));
      assert.ok(result.height<=122,'Draft should not take over short viewport');
      assert.ok(result.scroll>result.height,'Draft must stay scrollable');
      assert.equal(result.text,draft);
      assert.ok(result.visible,'Composer must remain in the visible viewport');
    }
  });
});

test('tool category counts follow selected language without changing the active tools',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    const count=await page.locator('#toolGroups [data-feature^="tool-"]').count();
    for(const [language,word] of [['de','Funktionen'],['es','funciones'],['fr','fonctions']]){
      await page.locator('.sidebar [data-screen="settings"]').click();
      await page.locator('#settingsNavigation [data-is-tab="general"]').click();
    await page.locator('#innerLanguage').selectOption(language);
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
      await page.locator('.sidebar [data-screen="tools"]').click();
      assert.ok((await page.locator('#toolGroups .tool-group-title small').allInnerTexts()).some(x=>x.includes(word)));
      assert.equal(await page.locator('#toolGroups [data-feature^="tool-"]').count(),count);
    }
  });
});

test('history counters translate into 17-language settings and preserve Arabic chat names',async()=>{
  await withPage(async page=>{
    const title='مرحبا Kaz AI Қазақша';
    await page.locator('#messageInput').fill(title);
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.equal(await page.locator('#historyList .session-chat-label').first().getAttribute('dir'),'auto');
    assert.equal(await page.locator('#historyList .session-chat-label').first().textContent(),title);
    assert.equal(await page.locator('#recentChats .session-recent').first().getAttribute('dir'),'auto');
    await page.locator('#historySearch').fill('Kaz');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('es');
    await page.locator('#sidebarPrimary[data-action="leave-settings"]').click();
    assert.equal(await page.locator('#view-history').isVisible(),true,'Returning from settings restores history');
    assert.equal(await page.locator('#historySearch').inputValue(),'Kaz','Language changes must preserve the search query');
    assert.equal(await page.locator('#historySearchSummary').innerText(),'Conversaciones encontradas: 1 / 1');
    assert.equal(await page.locator('#historyList .session-chat-label').first().textContent(),title);
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('ar');
    await page.locator('#sidebarPrimary[data-action="leave-settings"]').click();
    assert.equal(await page.locator('#view-history').isVisible(),true,'Returning from settings restores history');
    assert.equal(await page.locator('#historySearch').inputValue(),'Kaz','Language changes must preserve the search query');
    assert.equal(await page.locator('#historySearchSummary').innerText(),'المحادثات التي تم العثور عليها: 1 / 1');
    assert.equal(await page.locator('#historyList .session-chat-label').first().getAttribute('dir'),'auto');
    assert.equal(await page.locator('#historyList .session-chat-label').first().textContent(),title);
  });
});

test('AI response keeps natural writing direction under Arabic interface',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'English answer with 123 and API references.'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('ar');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Explain this in English');
    await page.locator('#sendButton').click();
    await page.locator('#chatMessages .message-assistant .rich-answer').waitFor();
    const result=page.locator('#chatMessages .message-assistant .rich-answer').last();
    assert.equal(await result.getAttribute('dir'),'auto');
    assert.match(await result.innerText(),/English answer with 123/);
  });
});

test('responsive sidebar keeps Google, About, and recent chats reachable on short laptops and rotated phones',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Разговор для проверки размеров экрана');
    await page.locator('#sendButton').click();
    const cases=[
      {width:1366,height:768,mobile:false},
      {width:1024,height:600,mobile:false},
      {width:800,height:500,mobile:false},
      {width:390,height:844,mobile:true},
      {width:844,height:390,mobile:false},
      {width:960,height:540,mobile:false},
      {width:768,height:480,mobile:false}
    ];
    for(const {width,height,mobile} of cases){
      await resizeAndWaitForLayout(page,{width,height});
      if(mobile)await page.locator('.menu-button').first().click();
      const metrics=await page.evaluate(()=>{
        const sidebar=document.querySelector('#sidebar');
        const scroll=document.querySelector('#sidebarScroll');
        const footer=document.querySelector('.sidebar-footer');
        const google=footer.querySelector('.google-button');
        const recent=document.querySelector('#recentChats');
        const about=document.querySelector('.sidebar [data-screen="about"]');
        const rect=el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height}};
        return {sidebar:rect(sidebar),scroll:rect(scroll),footer:rect(footer),google:rect(google),recent:rect(recent),about:rect(about),
          scrollHeight:scroll.scrollHeight,clientHeight:scroll.clientHeight,hasRecent:recent.textContent.includes('Разговор для проверки размеров экрана'),
          pageWidth:document.documentElement.scrollWidth,viewportWidth:document.documentElement.clientWidth};
      });
      assert.ok(metrics.google.height>20,'Google control should remain visible');
      assert.ok(metrics.footer.top>=metrics.scroll.bottom-2,'Footer must not overlap the scrolling navigation: '+JSON.stringify({width,height,metrics}));
      assert.ok(metrics.google.bottom<=height+2,'Google must fit within the viewport');
      assert.ok(metrics.pageWidth<=metrics.viewportWidth+2,'Page must not overflow horizontally');
      assert.ok(metrics.hasRecent,'Recent conversation must remain in sidebar');
      assert.ok(metrics.scrollHeight>=metrics.clientHeight,'Navigation must remain scrollable');
      await page.locator('.sidebar [data-screen="about"]').scrollIntoViewIfNeeded();
      await page.locator('#recentChats .session-recent').first().scrollIntoViewIfNeeded();
      if(mobile)await page.locator('[data-action="close-sidebar"]').click();
    }
  });
});

test('screen adaptation remains stable across pixel densities and viewport changes',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const density of [1,1.5,2,3]){
      const context=await browser.newContext({locale:'ru-RU',deviceScaleFactor:density,viewport:{width:1024,height:600}});
      const page=await context.newPage();
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(appUrl);
      const measure=async()=>page.evaluate(()=>{
        const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right}};
        return {scroll:rect('#sidebarScroll'),footer:rect('.sidebar-footer'),google:rect('.google-button'),about:rect('.sidebar [data-screen="about"]'),documentWidth:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth};
      });
      const m=await measure();
      assert.ok(m.footer.top>=m.scroll.bottom-2,'Footer must not overlap navigation at density '+density);
      assert.ok(m.google.bottom<=600,'Google must stay reachable at density '+density);
      assert.ok(m.documentWidth<=m.viewport+2,'No horizontal overflow at density '+density);
      await page.locator('.sidebar [data-screen="about"]').scrollIntoViewIfNeeded();
      await context.close();
      assert.deepEqual(errors,[]);
    }
  }finally{await browser.close()}
});

test('normalization expansion and contraction do not shift search highlighting',async()=>{
  await withPage(async page=>{
    const original='\u0344Бe\u0301 ИСКОМОЕ';
    await makeConversation(page,original);
    await page.locator('#historySearch').fill('б');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'Б');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').textContent(),'Б');
    assert.ok((await page.locator('#chatMessages').innerText()).includes(original));
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('É');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'e\u0301');
  });
});

test('matching a person in a family emoji highlights the full visible symbol',async()=>{
  await withPage(async page=>{
    const family='👨‍👩‍👧‍👦';
    await makeConversation(page,'Семья '+family+' вместе');
    await page.locator('#historySearch').fill('👨');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),family);
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').textContent(),family);
  });
});

test('search preview never cuts the beginning of a joined family emoji',async()=>{
  await withPage(async page=>{
    const family='👨‍👩‍👧‍👦';
    const content='а'.repeat(30)+family+'б'.repeat(35)+'найди здесь';
    await makeConversation(page,content);
    await page.locator('#historySearch').fill('найди');
    const snippet=await page.locator('#historyList .session-search-snippet').innerText();
    assert.ok(snippet.includes(family),JSON.stringify(snippet));
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'найди');
  });
});

test('translation, coding and document draft helpers preserve whitespace-only drafts',async()=>{
  await withPage(async page=>{
    const draft='  \n   ';
    await page.locator('#messageInput').fill(draft);
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const feature of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+feature+'"]').click();
      await page.locator('#sessionBody textarea').fill('Подготовь текст запроса');
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
      assert.equal(await page.locator('#messageInput').inputValue(),draft);
      assert.match(await page.locator('#toast').innerText(),/есть черновик/);
      await page.locator('#sessionClose').click();
    }
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});


test('newly enabled interface languages can prepare translation, code and document drafts',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('es');
    assert.equal(await page.locator('html').getAttribute('lang'),'es');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-22"]').click();
    const languages=page.locator('#sessionBody select');
    assert.equal(await languages.locator('option').count(),17);
    await languages.selectOption('ja');
    await page.locator('#sessionBody textarea').fill('Buenos días');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    const draft=await page.locator('#messageInput').inputValue();
    assert.match(draft,/Translate the following text into Japanese/);
    assert.match(draft,/Buenos días$/);
    await page.locator('#messageInput').fill('');
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-23"]').click();
    await page.locator('#sessionBody textarea').fill('  print("hola")\n');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.match(await page.locator('#messageInput').inputValue(),/Help with programming/);
    await page.locator('#messageInput').fill('');
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-24"]').click();
    await page.locator('#sessionBody textarea').fill('Brief meeting agenda');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.match(await page.locator('#messageInput').inputValue(),/Draft the document text/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});

test('history and project controls translate dynamically on English and Kazakh without changing user titles',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Личный проект Ω');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Моя папка Ω');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    for(const [lang,rename,folder] of [
      ['en','Rename','Add chat'],
      ['kk','Атау','Чат қосу']
    ]){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      await page.locator('.sidebar [data-screen="history"]').click();
      const renameAction=page.locator('#historyList [data-session="rename-chat"]');
      assert.equal((await renameAction.innerText()).trim(),rename);
      assert.match(await page.locator('#historyList').innerText(),/Личный проект Ω/);
      await page.locator('.sidebar [data-screen="projects"]').click();
      assert.match(await page.locator('#projectsWorkspace').innerText(),/Моя папка Ω/);
      const add=page.locator('#projectsWorkspace [data-session="add-chat-to-project"]');
      assert.equal((await add.innerText()).trim(),'＋ '+folder);
    }
  });
});

test('split-CRLF streaming answer completes and counts only real API attempts',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU"});
    const html=readFileSync('public/preview.html','utf8');
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>{
      const nativeFetch=window.fetch.bind(window);
      window.fetch=(url,options)=>{
        if(new URL(url,location.href).pathname!=="/api/chat")return nativeFetch(url,options);
        // Every SSE byte is a separate read, including CR/LF and UTF-8 pieces.
        const payload=': connected\r\n\r\nevent: final\r\ndata: {"text":"Полный ответ без ошибок"}\r\n\r\nevent: done\r\ndata: {}\r\n\r\n';
        const bytes=new TextEncoder().encode(payload);
        return Promise.resolve(new Response(new ReadableStream({
          start(controller){for(const byte of bytes)controller.enqueue(Uint8Array.of(byte));controller.close()}
        }),{status:200,headers:{"content-type":"text/event-stream"}}));
      };
    });
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Объясни мне потоки');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages .message-assistant')?.textContent.includes('Полный ответ без ошибок'));
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads[0].messages,2);
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="usage"]').click();
    assert.equal(await page.locator('#innerRequestsAttempted').innerText(),'1');
    assert.equal(await page.locator('#innerRequestsSucceeded').innerText(),'1');
    assert.equal(await page.locator('#innerRequestsFailed').innerText(),'0');
    assert.equal(await page.locator('#innerRequestsStopped').innerText(),'0');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('translator prepares natural Russian and Kazakh names for additional target languages',async()=>{
  await withPage(async page=>{
    for(const [ui,target,text,expected] of [
      ['ru','ja','Доброе утро','на японский язык'],
      ['kk','pt','Қайырлы таң','португал тіліне']
    ]){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+ui+'"]').click();
      await page.locator('.sidebar [data-screen="tools"]').click();
      await page.locator('#toolGroups [data-feature="tool-22"]').click();
      await page.locator('#sessionBody select').selectOption(target);
      await page.locator('#sessionBody textarea').fill(text);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      const prompt=await page.locator('#messageInput').inputValue();
      assert.ok(prompt.includes(expected),prompt);
      assert.ok(prompt.endsWith(text));
      await page.locator('#messageInput').fill('');
    }
  });
});

test('assigning an existing chat to a folder updates both screens and keeps keyboard focus',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Сохранённый разговор');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Дела');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const action=page.locator('#historyList [data-session="assign-chat"]');
    await action.click();
    await page.locator('#sessionBody select').selectOption({label:'Дела'});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'assign-chat');
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    await page.locator('.sidebar [data-screen="projects"]').click();
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Сохранённый разговор'));
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads[0].projectId,snapshot.projects[0].id);
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Сохранённый разговор'));
  });
});

test('code indentation survives send, history navigation and TXT export',async()=>{
  await withPage(async page=>{
    const source='  function demo() {\n    return 42;\n  }\n';
    await page.locator('#messageInput').fill(source);
    await page.locator('#sendButton').click();
    assert.equal(await page.locator('#chatMessages .message-user > span').textContent(),source);
    const before=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(before.threads[0].title,'function demo() {\n    return 42;\n  }\n');
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .message-user > span').textContent(),source);
    await page.locator('.sidebar [data-screen="history"]').click();
    const pending=page.waitForEvent('download');
    await page.locator('#historyList [data-session="export-chat"]').click();
    const file=await pending;
    const {readFileSync}=await import('node:fs');
    assert.ok(readFileSync(await file.path(),'utf8').includes('Вы: '+source));
  });
});

test('full history TXT export works in all newly selectable languages',async()=>{
  await withPage(async page=>{
    const source='  Kaz AI: қазақша, русский, Español 😀';
    await page.locator('#messageInput').fill(source);
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    for(const locale of ['fr','ar','ja']){
      await page.locator('#settingsNavigation [data-is-tab="general"]').click();
      await page.locator('#innerLanguage').selectOption(locale);
      await page.locator('#settingsNavigation [data-is-tab="export"]').click();
      const pending=page.waitForEvent('download');
      await page.locator('#view-settings [data-feature="export"]').click();
      const file=await pending;
      assert.equal(file.suggestedFilename(),'Kaz-AI-history.txt');
      const text=readFileSync(await file.path(),'utf8');
      assert.ok(text.startsWith('\uFEFF'));
      assert.match(text,/Kaz AI: қазақша, русский, Español/);
      const localized={
        fr:['Export de la conversation actuelle','Vous : '],
        ar:['تصدير المحادثة الحالية','أنت: '],
        ja:['現在の会話をエクスポート','あなた: ']
      }[locale];
      assert.ok(text.includes(localized[0]),'Localized export heading: '+locale);
      assert.ok(text.includes(localized[1]),'Localized speaker: '+locale);
    }
  });
});

test('completed local ratings and interface languages show working status without claiming server feedback',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const [locale,working,partial] of [['ru','Работает','Частично'],['en','Working','Partly working']]){
      await page.evaluate(locale=>selectLanguage(locale,true),locale);
      for(const id of [13,40,43])assert.equal(await page.locator('#toolGroups [data-feature="tool-'+id+'"] small').innerText(),working);
      assert.equal(await page.locator('#toolGroups [data-feature="tool-22"] small').innerText(),partial);
      assert.match(await page.locator('#toolGroups [data-feature="tool-13"] p').innerText(),locale==='ru'?/только в этой вкладке/:/this tab only/);
      assert.match(await page.locator('#toolGroups [data-feature="tool-43"] p').innerText(),/17/);
    }
    await page.evaluate(()=>selectLanguage('kk',true));
    const rating=await page.locator('#toolGroups [data-feature="tool-13"] small').innerText();
    assert.equal(rating,await page.evaluate(()=>window.KazI18n.translate('Работает')));
    assert.equal(await page.locator('#toolGroups [data-feature="tool-40"] small').innerText(),await page.evaluate(()=>window.KazI18n.translate('Работает')));
    assert.equal(await page.locator('#toolGroups [data-feature="tool-22"] small').innerText(),await page.evaluate(()=>window.KazI18n.translate('Частично')));
  });
});

test('whitespace-only input cannot create a new message',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill(' \n\t  ');
    assert.equal(await page.locator('#sendButton').isDisabled(),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});


test('old browser fallback preserves family emoji in title and search highlighting',async()=>{
  await withPage(async page=>{
    await page.addInitScript(()=>{Object.defineProperty(Intl,'Segmenter',{value:undefined,configurable:true})});
    await page.reload();
    const family='👨‍👩‍👧‍👦';
    await page.locator('#messageInput').fill('З'.repeat(54)+family+'конец');
    await page.locator('#sendButton').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads[0].title,'З'.repeat(54)+family);
    await page.locator('#messageInput').fill('Семья '+family+' вместе');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('👨');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),family);
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').textContent(),family);
  });
});

test('IME confirmation keyCode 229 does not send unfinished Kazakh input',async()=>{
  await withPage(async page=>{
    const input=page.locator('#messageInput');
    await input.fill('Қазақша мәтін');
    await page.evaluate(()=>{
      const field=document.querySelector('#messageInput');
      const event=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:'Enter',isComposing:false});
      Object.defineProperty(event,'keyCode',{get:()=>229});
      field.dispatchEvent(event);
    });
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    assert.equal(await input.inputValue(),'Қазақша мәтін');
    await input.press('Enter');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    assert.equal(await page.locator('.message-user').count(),1);
  });
});


test('text helpers preserve leading whitespace and trailing newlines without automatic send',async()=>{
  await withPage(async page=>{
    const sample='  if (ready) {\n    return value;\n  }\n\n';
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const feature of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+feature+'"]').click();
      if(feature===22)await page.locator('#sessionBody select').selectOption('en');
      await page.locator('#sessionBody textarea').fill(sample);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
      const result=await page.locator('#messageInput').inputValue();
      assert.ok(result.endsWith('\n\n'+sample),'whitespace changed for tool-'+feature+': '+JSON.stringify(result.slice(-70)));
      assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
      await page.locator('#messageInput').fill('');
      await page.locator('.sidebar [data-screen="tools"]').click();
    }
  });
});

test('mixed Arabic and Latin drafts keep automatic text direction without altering content',async()=>{
  await withPage(async page=>{
    const sample='مرحبا Kazakhstan 123 /api/chat';
    const input=page.locator('#messageInput');
    assert.equal(await input.getAttribute('dir'),'auto');
    await input.fill(sample);
    assert.equal(await input.inputValue(),sample);
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const feature of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+feature+'"]').click();
      const field=page.locator('#sessionBody textarea');
      assert.equal(await field.getAttribute('dir'),'auto');
      await page.locator('#sessionClose').click();
    }
    assert.equal(await input.inputValue(),sample);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await input.inputValue(),sample);
    assert.equal(await input.getAttribute('dir'),'auto');
    // Submitted message text must keep its own direction even when the UI
    // has switched to an RTL language.
    await page.locator('#sendButton').click();
    assert.equal(await page.locator('#chatMessages .session-user-text').first().getAttribute('dir'),'auto');
    assert.equal(await page.locator('#chatMessages .session-user-text').first().textContent(),sample);
  });
});

test('IME confirmation does not prematurely rename a chat or create a project',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Исходный чат');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="rename-chat"]').click();
    const name=page.locator('#sessionBody input');
    await name.fill('Жаңа атау');
    await page.evaluate(()=>{
      const input=document.querySelector('#sessionBody input');
      const key=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:'Enter',isComposing:false});
      Object.defineProperty(key,'keyCode',{get:()=>229});
      input.dispatchEvent(key);
    });
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads[0].title,'Исходный чат');
    await name.press('Enter');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads[0].title,'Жаңа атау');
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Қазақша жоба');
    await page.evaluate(()=>{
      const input=document.querySelector('#sessionBody input');
      input.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key:'Enter',isComposing:true}));
    });
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,0);
    await page.locator('#sessionBody input').press('Enter');
    const projects=(await page.evaluate(()=>window.KazSession.snapshot())).projects;
    assert.equal(projects.length,1);
    assert.equal(projects[0].name,'Қазақша жоба');
  });
});

test('chat and project action accessibility labels identify their item on RU EN and KK',async()=>{
  await withPage(async page=>{
    for(const title of ['Первый уникальный чат','Второй уникальный чат']){
      if(title.startsWith('Второй'))await page.locator('.sidebar [data-action="new-chat"]').click();
      await page.locator('#messageInput').fill(title);
      await page.locator('#sendButton').click();
    }
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Рабочая папка');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    for(const [lang,rename,remove,download] of [
      ['ru','Название','Удалить','Скачать'],['en','Rename','Delete','Download'],['kk','Атау','Жою','Жүктеп алу']
    ]){
      if(lang!=='ru'){
        await page.locator('#languageToggle').click();
        await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      }
      await page.locator('.sidebar [data-screen="history"]').click();
      const rows=page.locator('#historyList .session-chat-row');
      assert.equal(await rows.count(),2);
      for(const i of [0,1]){
        const row=rows.nth(i);
        const name=(await row.locator('.session-chat-label').textContent()).trim();
        assert.equal(await row.locator('[data-session="rename-chat"]').getAttribute('aria-label'),rename+': '+name);
        assert.equal(await row.locator('[data-session="delete-chat"]').getAttribute('aria-label'),remove+': '+name);
        assert.equal(await row.locator('[data-session="export-chat"]').getAttribute('aria-label'),download+': '+name);
      }
      await page.locator('.sidebar [data-screen="projects"]').click();
      const control=page.locator('#projectsWorkspace [data-session="rename-project"]');
      const verb=lang==='en'?'Rename':lang==='kk'?'Қайта атау':'Переименовать';
      assert.equal(await control.getAttribute('aria-label'),verb+': Рабочая папка');
    }
  });
});


test('temporary-mode toggle preserves unsent welcome and temporary-chat drafts',async()=>{
  await withPage(async page=>{
    const composer=page.locator('#messageInput');
    const toggle=page.locator('#sessionTemporary');
    await composer.fill('Незавершённый черновик до первого чата');
    await page.locator('.sidebar [data-screen="settings"]').click();
    // Click, not Playwright.check(): the app intentionally reverses this change.
    await toggle.click();
    assert.equal(await toggle.isChecked(),false,'must reject a destructive switch');
    assert.equal(await composer.inputValue(),'Незавершённый черновик до первого чата');
    assert.match(await page.locator('#toast').innerText(),/есть черновик/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    await composer.fill('');
    // The rejected switch deliberately returned to the visible composer.
    await page.locator('.sidebar [data-screen="settings"]').click();
    await toggle.check();
    assert.equal(await toggle.isChecked(),true);
    await composer.fill('Приватный разговор');
    await page.locator('#sendButton').click();
    const state=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(state.threads.length,1);
    assert.equal(state.threads[0].temporary,true);
    await composer.fill('Неотправленный приватный черновик');
    await page.locator('.sidebar [data-screen="settings"]').click();
    // App restores the checkbox because a temporary draft is still present.
    await toggle.click();
    assert.equal(await toggle.isChecked(),true,'active temporary draft must remain');
    assert.equal(await composer.inputValue(),'Неотправленный приватный черновик');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    await composer.fill('');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await toggle.uncheck();
    assert.equal(await toggle.isChecked(),false);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    assert.equal(await composer.inputValue(),'');
  });
});

test('IME Escape does not erase chat search or close a naming dialog prematurely',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Тестовая переписка для поиска');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const search=page.locator('#historySearch');
    await search.fill('Тестовая');
    await search.evaluate(input=>{
      const event=new KeyboardEvent('keydown',{key:'Escape',isComposing:true,bubbles:true,cancelable:true});
      input.dispatchEvent(event);
    });
    assert.equal(await search.inputValue(),'Тестовая');
    await search.press('Escape');
    assert.equal(await search.inputValue(),'');
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    const projectName=page.locator('#sessionBody input');
    await projectName.fill('Название, ещё вводится');
    await projectName.evaluate(input=>{
      const event=new KeyboardEvent('keydown',{key:'Escape',isComposing:true,bubbles:true,cancelable:true});
      input.dispatchEvent(event);
    });
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal(await projectName.inputValue(),'Название, ещё вводится');
    await projectName.press('Escape');
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,0);
  });
});

test('new chat does not discard an unsent welcome or temporary conversation draft',async()=>{
  await withPage(async page=>{
    const composer=page.locator('#messageInput');
    const newChat=page.locator('.sidebar [data-action="new-chat"]');
    await composer.fill('Черновик приветственного сообщения');
    await newChat.click();
    assert.equal(await composer.inputValue(),'Черновик приветственного сообщения');
    assert.match(await page.locator('#toast').innerText(),/есть черновик/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    await composer.fill('');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await composer.fill('Приватное сообщение');
    await page.locator('#sendButton').click();
    await composer.fill('Секретный неотправленный черновик');
    await newChat.click();
    assert.equal(await composer.inputValue(),'Секретный неотправленный черновик');
    const blocked=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(blocked.threads.length,1);
    assert.equal(blocked.threads[0].temporary,true);
    await composer.fill('');
    await newChat.click();
    assert.equal(await composer.inputValue(),'');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});

test('IME Escape never closes Google or feature dialogs before composition finishes',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar .google-button').click();
    const google=page.locator('#googleOverlay');
    assert.equal(await google.isVisible(),true);
    await page.evaluate(()=>{
      document.dispatchEvent(new KeyboardEvent('keydown',{
        key:'Escape',isComposing:true,bubbles:true,cancelable:true
      }));
    });
    assert.equal(await google.isVisible(),true);
    await page.keyboard.press('Escape');
    assert.equal(await google.isVisible(),false);
    await page.locator('#attachToggle').click();
    await page.locator('#attachMenu [data-feature="file"]').click();
    const modal=page.locator('#modalOverlay');
    assert.equal(await modal.isVisible(),true);
    await page.evaluate(()=>{
      const event=new KeyboardEvent('keydown',{
        key:'Escape',bubbles:true,cancelable:true
      });
      Object.defineProperty(event,'keyCode',{get:()=>229});
      document.dispatchEvent(event);
    });
    assert.equal(await modal.isVisible(),true);
    await page.keyboard.press('Escape');
    assert.equal(await modal.isVisible(),false);
  });
});

test('opening a saved conversation never loses an unsent temporary draft',async()=>{
  await withPage(async page=>{
    const composer=page.locator('#messageInput');
    await composer.fill('Сохранённая тема');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await composer.fill('Секретное отправленное сообщение');
    await page.locator('#sendButton').click();
    await composer.fill('Приватный черновик, нельзя потерять');
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    assert.equal(await composer.inputValue(),'Приватный черновик, нельзя потерять');
    let snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,2);
    assert.equal(snapshot.threads.find(x=>x.id===snapshot.active).temporary,true);
    assert.equal(await page.locator('#sessionTemporary').isChecked(),true);
    assert.match(await page.locator('#toast').innerText(),/есть черновик/);
    await composer.fill('');
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,1);
    assert.equal(snapshot.threads[0].temporary,false);
    assert.equal(snapshot.active,snapshot.threads[0].id);
    assert.equal(await page.locator('#sessionTemporary').isChecked(),false);
  });
});

test('blocked new-chat navigation reveals the draft behind Settings or Tools',async()=>{
  await withPage(async page=>{
    const composer=page.locator('#messageInput');
    await composer.fill('Черновик на стартовом экране');
    await page.locator('.sidebar [data-screen="settings"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    assert.equal(await page.locator('#view-welcome').isVisible(),true);
    assert.equal(await composer.inputValue(),'Черновик на стартовом экране');
    assert.equal(await composer.evaluate(e=>document.activeElement===e),true);
    await composer.fill('');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await composer.fill('Тема временного разговора');
    await page.locator('#sendButton').click();
    await composer.fill('Временный черновик');
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    assert.equal(await composer.inputValue(),'Временный черновик');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
  });
});

test('brand Home handles unsent temporary and welcome drafts without double navigation',async()=>{
  await withPage(async page=>{
    const composer=page.locator('#messageInput');
    const home=page.locator('[data-action="home"]');
    await composer.fill('Черновик перед первым чатом');
    await home.click();
    assert.equal(await page.locator('#view-welcome').isVisible(),true);
    assert.equal(await composer.inputValue(),'Черновик перед первым чатом');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    await composer.fill('');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await composer.fill('Сообщение временного чата');
    await page.locator('#sendButton').click();
    await composer.fill('Неотправленное личное сообщение');
    await home.click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    assert.equal(await composer.inputValue(),'Неотправленное личное сообщение');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    assert.equal(await page.locator('#sessionTemporary').isChecked(),true);
    await composer.fill('');
    await home.click();
    assert.equal(await page.locator('#view-welcome').isVisible(),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});

test('rejected temporary toggle reveals the unsent draft rather than hiding it behind settings',async()=>{
  await withPage(async page=>{
    const composer=page.locator('#messageInput');
    const toggle=page.locator('#sessionTemporary');
    await composer.fill('Важный черновик перед переключением');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await toggle.click();
    assert.equal(await toggle.isChecked(),false);
    assert.equal(await page.locator('#view-welcome').isVisible(),true);
    assert.equal(await composer.inputValue(),'Важный черновик перед переключением');
    assert.equal(await composer.evaluate(input=>document.activeElement===input),true);
    await composer.fill('');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await toggle.check();
    await composer.fill('Вопрос временного чата');
    await page.locator('#sendButton').click();
    await composer.fill('Приватный черновик');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await toggle.click();
    assert.equal(await toggle.isChecked(),true);
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    assert.equal(await composer.inputValue(),'Приватный черновик');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
  });
});

test('English and Kazakh accessible region names follow the interface language without altering user text',async()=>{
  await withPage(async page=>{
    const sidebar=page.locator('#sidebar'),welcome=page.locator('#view-welcome'),chat=page.locator('#view-chat');
    assert.equal(await sidebar.getAttribute('aria-label'),'Боковое меню');
    assert.equal(await welcome.getAttribute('aria-label'),'Главная Kaz AI');
    assert.equal(await chat.getAttribute('aria-label'),'Переписка');
    const composer=page.locator('#messageInput');
    await composer.fill('Переписка');
    await page.locator('#sendButton').click();
    for(const [lang,sidebarLabel,welcomeLabel,chatLabel] of [
      ['en','Sidebar','Kaz AI home','Conversation'],
      ['kk','Бүйірлік мәзір','Kaz AI басты беті','Әңгіме'],
      ['ru','Боковое меню','Главная Kaz AI','Переписка']
    ]){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      assert.equal(await sidebar.getAttribute('aria-label'),sidebarLabel);
      assert.equal(await welcome.getAttribute('aria-label'),welcomeLabel);
      assert.equal(await chat.getAttribute('aria-label'),chatLabel);
      assert.equal(await page.locator('#chatMessages .message-user > span').textContent(),'Переписка');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
    }
  });
});

test('project names differing only by repeated Unicode spaces do not create duplicate folders',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Планы  2027');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,1);
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Планы\u00a02027');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,1);
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.match(await page.locator('#toast').innerText(),/уже существует/);
    await page.locator('#sessionBody input').fill('Другие планы');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,2);
    await page.locator('#projectsWorkspace [data-session="rename-project"]').last().click();
    await page.locator('#sessionBody input').fill('Планы    2027');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.projects.length,2);
    assert.equal(snapshot.projects.at(-1).name,'Другие планы');
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    await page.locator('#sessionClose').click();
  });
});

test('pinning from Tools shows the reordered history and focuses the changed control',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Сохранённый разговор');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Неотправленный текст');
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('No match');
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-6"]').click();
    assert.equal(await page.locator('#historySearch').inputValue(),'');
    assert.equal(await page.locator('#sessionClearSearch').isHidden(),true);
    assert.equal(await page.locator('#view-history').isVisible(),true);
    const pin=page.locator('#historyList [data-session="pin-chat"]');
    assert.equal(await pin.getAttribute('aria-pressed'),'true');
    assert.equal(await pin.evaluate(el=>document.activeElement===el),true);
    assert.equal(await page.locator('#messageInput').inputValue(),'Неотправленный текст');
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-6"]').click();
    assert.equal(await page.locator('#view-history').isVisible(),true);
    assert.equal(await pin.getAttribute('aria-pressed'),'false');
    assert.equal(await pin.evaluate(el=>document.activeElement===el),true);
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'Неотправленный текст');
  });
});

test('tools search recognizes names in all three languages without changing the selected interface',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    const search=page.locator('#toolsSearch');
    const results=page.locator('#toolGroups [data-feature="tool-22"]');
    for(const [query,expectedLang] of [
      ['Translator','ru'],
      ['АУДАРМАШЫ','ru'],
      ['Переводчик','ru']
    ]){
      await search.fill(query);
      assert.equal(await results.count(),1,query);
      assert.equal(await page.locator('html').getAttribute('lang'),expectedLang);
    }
    await search.fill('Translator');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await search.inputValue(),'Translator');
    assert.equal(await results.count(),1);
    assert.equal(await page.locator('html').getAttribute('lang'),'kk');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await search.inputValue(),'Translator');
    assert.equal(await results.count(),1);
    await search.fill('Аудармашы');
    assert.equal(await results.count(),1);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="ru"]').click();
    assert.equal(await search.inputValue(),'Аудармашы');
    assert.equal(await results.count(),1);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});

test('all active light and medium tool names and descriptions have English and Kazakh translations',async()=>{
  await withPage(async page=>{
    const active=[1,2,3,4,5,6,7,9,10,13,15,16,22,23,24,40,41,42,43,44,45];
    const original=await page.evaluate(ids=>ids.map(id=>{
      const item=FEATURE_GROUPS.flatMap(g=>g.items).find(x=>x[0]===id);
      return {id,title:item[1],description:item[2]};
    }),active);
    const composer=page.locator('#messageInput');
    await composer.fill('Не менять: Қазақша, русский, English');
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const lang of ['en','kk']){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      const values=await page.evaluate(ids=>ids.map(id=>{
        const item=FEATURE_GROUPS.flatMap(g=>g.items).find(x=>x[0]===id);
        const card=document.querySelector('#toolGroups [data-feature="tool-'+id+'"]');
        return {id,title:card.querySelector('strong').textContent,
          description:card.querySelector('p').textContent,
          targetTitle:window.KazI18n.translateFor(window.KazI18n.language,item[1]),
          targetDescription:window.KazI18n.translateFor(window.KazI18n.language,item[2])};
      }),active);
      assert.equal(values.length,21);
      for(const item of values){
        const baseline=original.find(x=>x.id===item.id);
        assert.equal(item.title,item.targetTitle,'Title for '+lang+' feature '+item.id);
        assert.equal(item.description,item.targetDescription,'Description for '+lang+' feature '+item.id);
        assert.notEqual(item.description,baseline.description,'Untranslated '+lang+' description for '+item.id);
      }
      for(const id of [5,6,7,10,13,15,16,23,24,42])
        assert.notEqual(values.find(x=>x.id===id).title,original.find(x=>x.id===id).title,
          'Untranslated '+lang+' title for '+id);
      assert.equal(await composer.inputValue(),'Не менять: Қазақша, русский, English');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
    }
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="ru"]').click();
    for(const item of original){
      const card=page.locator('#toolGroups [data-feature="tool-'+item.id+'"]');
      assert.equal(await card.locator('strong').textContent(),item.title);
      assert.equal(await card.locator('p').textContent(),item.description);
    }
  });
});

test('changing interface language refreshes stop, retry and temporary-chat labels in place',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    for(const [lang,stop,retry,temporary] of [
      ['en','Stop','Retry request','Temporary chat'],
      ['kk','Тоқтату','Сұрауды қайталау','Уақытша чат'],
      ['ru','Остановить','Повторить запрос','Временный чат']
    ]){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      assert.equal(await page.locator('#sessionStop').textContent(),stop);
      assert.equal(await page.locator('#sessionRetry').textContent(),retry);
      assert.equal(await page.locator('#sessionTemporary').locator('xpath=ancestor::div[contains(@class,"setting-item")]//h2').textContent(),temporary);
    }
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});

test('language and font tools move keyboard focus from hidden cards onto visible controls',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-43"]').click();
    assert.equal(await page.locator('#languageMenu').isVisible(),true);
    assert.equal(await page.locator('#languageToggle').getAttribute('aria-expanded'),'true');
    assert.equal(await page.locator('#languageToggle').evaluate(el=>document.activeElement===el),true);
    await page.keyboard.press('Escape');
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-44"]').click();
    assert.equal(await page.locator('#view-settings').isVisible(),true);
    assert.equal(await page.locator('#fontMenu').isVisible(),true);
    assert.equal(await page.locator('#fontToggle').getAttribute('aria-expanded'),'true');
    assert.equal(await page.locator('#fontToggle').evaluate(el=>document.activeElement===el),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});

test('public chat has no access key in settings',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    assert.equal(await page.locator('[data-session="ai-access"]').count(),0);
    assert.equal(await page.locator('input[type=password]').count(),0);
  });
});

test('project assignment dialog heading follows English and Kazakh interface choices',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Project assignment locale');
    await page.locator('#sendButton').click();
    for(const [lang,expected] of [['en','Add chat to project'],['kk','Чатты жобаға қосу']]){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      await page.locator('.sidebar [data-screen="history"]').click();
      await page.locator('#historyList [data-session="assign-chat"]').click();
      assert.equal(await page.locator('#sessionTitle').innerText(),expected);
      await page.locator('#sessionClose').click();
    }
    assert.ok((await page.locator('#historyList').innerText()).includes('Project assignment locale'),
      'The user-authored title must remain unchanged');
  });
});

test('project dialog localizes commands without translating the project title',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Saved discussion');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Жоба & Study');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    for(const [lang,title] of [
      ['en','Add chat to “Жоба & Study”'],['kk','«Жоба & Study» жобасына чат қосу']
    ]){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      await page.locator('#projectsWorkspace [data-session="add-chat-to-project"]').click();
      assert.equal(await page.locator('#sessionTitle').innerText(),title);
      await page.locator('#sessionClose').click();
    }
  });
});

test('public chat key stays hidden in EN and KK',async()=>{
  await withPage(async page=>{
    for(const lang of ['en','kk']){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
      assert.equal(await page.locator('[data-session="ai-access"]').count(),0);
    }
  });
});

test('sending a message in a long conversation keeps the chat scrollbar at the newest message',async()=>{
  await withPage(async page=>{
    for(let i=0;i<15;i++){
      await page.locator('#messageInput').fill('Сообщение номер '+i+' '.repeat(10)+'Длинная переписка. '.repeat(9));
      await page.locator('#sendButton').click();
    }
    await page.waitForFunction(()=>document.querySelector('#mainContent').scrollHeight>document.querySelector('#mainContent').clientHeight+300);
    await page.locator('#mainContent').evaluate(el=>{el.scrollTop=0});
    await page.locator('#messageInput').fill('Новое сообщение, которое должно остаться внизу');
    await page.locator('#sendButton').click();
    await page.waitForTimeout(100);
    const info=await page.locator('#mainContent').evaluate(el=>({
      top:el.scrollTop,bottom:el.scrollHeight-el.scrollTop-el.clientHeight
    }));
    assert.ok(info.top>100,'Long conversation must have an actual scrollable area');
    assert.ok(info.bottom<=4,'Sending must scroll to the latest message, not to the top: '+JSON.stringify(info));
    assert.equal(await page.locator('#chatMessages .message-user').last().locator('.session-user-text').textContent(),
      'Новое сообщение, которое должно остаться внизу');
  });
});
test('receiving a late AI response keeps the position when reading older chat messages',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:'ru-RU',viewport:{width:1280,height:720}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    let requests=0;
    let finishSecond;
    const gate=new Promise(resolve=>{finishSecond=resolve});
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')
        return route.fulfill({status:200,contentType:'text/html',body:html});
      requests++;
      if(requests===2)await gate;
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({
        text:requests===1?Array.from({length:100},(_,i)=>'Старая строка ответа '+i).join('\n'):'НОВЫЙ_ОТВЕТ'
      })});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Первый вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Старая строка ответа 99'));
    await page.locator('#messageInput').fill('Второй вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.locator('#mainContent').evaluate(el=>{el.scrollTop=0});
    const before=await page.locator('#mainContent').evaluate(el=>el.scrollTop);
    finishSecond();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('НОВЫЙ_ОТВЕТ'));
    const after=await page.locator('#mainContent').evaluate(el=>el.scrollTop);
    assert.ok(after<=before+4,'Reader must not jump down on response completion: '+JSON.stringify({before,after}));
    assert.equal(requests,2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('long user bubbles collapse to ten rendered lines and expand/collapse without losing text',async()=>{
  await withPage(async page=>{
    const prompt=Array.from({length:22},(_,i)=>'Строка '+(i+1)+': полное содержание сообщения').join('\n');
    await page.locator('#messageInput').fill(prompt);
    await page.locator('#sendButton').click();
    const bubble=page.locator('#chatMessages .message-user').last();
    const content=bubble.locator('.session-user-text');
    const toggle=bubble.locator('.session-message-expand');
    await toggle.waitFor({state:'visible'});
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    const before=await content.evaluate(el=>({
      shown:el.clientHeight,full:el.scrollHeight,line:parseFloat(getComputedStyle(el).lineHeight)
    }));
    assert.ok(before.full>before.shown+10);
    assert.ok(before.shown<=before.line*10+3,
      'Collapsed prompt must show at most about ten lines: '+JSON.stringify(before));
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    assert.equal(await content.textContent(),prompt,'Expanding must preserve the entire exact prompt');
    const expanded=await content.evaluate(el=>el.clientHeight);
    assert.ok(expanded>before.shown);
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    const collapsed=await content.evaluate(el=>el.clientHeight);
    assert.ok(collapsed<expanded);
    assert.equal(await content.textContent(),prompt,'Collapsing must not cut or modify the saved user text');
    await page.locator('#messageInput').fill('Короткий текст');
    await page.locator('#sendButton').click();
    assert.equal(await page.locator('#chatMessages .message-user').last().locator('.session-message-expand').isVisible(),false);
    await page.setViewportSize({width:390,height:800});
    await page.waitForTimeout(100);
    assert.equal(await page.locator('#chatMessages .message-user').first().locator('.session-message-expand').isVisible(),true);
  });
});

test('long prompt expand labels switch languages without collapsing or changing the message',async()=>{
  await withPage(async page=>{
    const prompt=Array.from({length:22},(_,i)=>'Длинная строка '+(i+1)+' с текстом').join('\n');
    await page.locator('#messageInput').fill(prompt);
    await page.locator('#sendButton').click();
    const bubble=page.locator('#chatMessages .message-user').last();
    const toggle=bubble.locator('.session-message-expand');
    await toggle.waitFor({state:'visible'});
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await toggle.getAttribute('aria-label'),'Show less');
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    assert.equal(await bubble.locator('.session-user-text').textContent(),prompt);
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-label'),'Show more');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await toggle.getAttribute('aria-label'),'Толық көрсету');
    // A fourth language must not fall back to English in long chat messages.
    // The quick language popover is intentionally RU/KK/EN only. The other
    // 14 supported locales are selected through the internal Settings page.
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('de');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('#recentChats .session-recent').first().click();
    assert.equal(await toggle.getAttribute('aria-label'),'Mehr anzeigen');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-label'),'Weniger anzeigen');
    assert.equal(await bubble.locator('.session-user-text').textContent(),prompt);
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('es');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('#recentChats .session-recent').first().click();
    assert.equal(await toggle.getAttribute('aria-label'),'Mostrar menos');
  });
});
test('text size setting updates composer and history text without losing draft',async()=>{
  await withPage(async page=>{
    const draft='Проверка размера текста в поле ввода';
    await page.locator('#messageInput').fill(draft);
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.locator('#fontMenu [data-font="large"]').click();
    let size=await page.locator('#messageInput').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.ok(size>=17,'Large text applies to composer');
    assert.equal(await page.locator('#messageInput').inputValue(),draft);
    await page.locator('#fontToggle').click();
    await page.locator('#fontMenu [data-font="small"]').click();
    size=await page.locator('#messageInput').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.ok(size<=12,'Compact text applies to composer');
    assert.equal(await page.locator('#messageInput').inputValue(),draft);
  });
});

test('translation dialog remains within short laptop and rotated-phone viewports',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const [width,height] of [[1024,500],[800,390],[390,560]]){
      await page.setViewportSize({width,height});
      await page.locator('#toolGroups [data-feature="tool-22"]').click();
      const bounds=await page.locator('#sessionOverlay .session-dialog').evaluate(el=>{
        const r=el.getBoundingClientRect();
        return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height};
      });
      assert.ok(bounds.top>=-2&&bounds.bottom<=height+2,'Dialog fits height: '+JSON.stringify({width,height,bounds}));
      assert.ok(bounds.left>=-2&&bounds.right<=width+2,'Dialog fits width: '+JSON.stringify({width,height,bounds}));
      await page.locator('#sessionClose').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    }
  });
});

test('mobile navigation scrim closes when zoom or rotation switches to desktop width',async()=>{
  await withPage(async page=>{
    await page.setViewportSize({width:390,height:844});
    await page.locator('[data-action="toggle-sidebar"]').click();
    assert.equal(await page.locator('#sidebar').getAttribute('class').then(v=>v.includes('open')),true);
    assert.equal(await page.locator('#drawerScrim').isVisible(),true);
    await page.setViewportSize({width:1024,height:640});
    await page.waitForFunction(()=>!document.querySelector('#sidebar').classList.contains('open'));
    assert.equal(await page.locator('#drawerScrim').isVisible(),false);
    assert.equal(await page.locator('.sidebar [data-screen="history"]').isVisible(),true);
  });
});

test('expanded long prompt stays expanded across assistant response and history navigation',async()=>{
  await withPage(async page=>{
    const prompt=Array.from({length:24},(_,i)=>'Строка '+i+' с данными').join('\n');
    await page.locator('#messageInput').fill(prompt);
    await page.locator('#sendButton').click();
    let question=page.locator('#chatMessages .message-user').last();
    let toggle=question.locator('.session-message-expand');
    await toggle.waitFor({state:'visible'});
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    // Opening the conversation later must not discard this display preference.
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    question=page.locator('#chatMessages .message-user').last();
    toggle=question.locator('.session-message-expand');
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    assert.equal(await question.locator('.session-user-text').textContent(),prompt);
    assert.equal(await toggle.isVisible(),true);
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  });
});
test('preliminary AI reasoning preview is replaced by finished answer, without saving the draft',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const {readFileSync}=await import('node:fs');
    const html=readFileSync('public/preview.html','utf8');
    const frames=[
      ': connected',
      'event: progress\ndata: '+JSON.stringify({message:'Проверяю решение'}),
      'event: preview\ndata: '+JSON.stringify({text:'## Предварительный ответ\n\nНЕПРОВЕРЕННОЕ_РЕШЕНИЕ'}),
      'event: final\ndata: '+JSON.stringify({text:'## Исправленный ответ (повторно не проверен)\n\nИСПРАВЛЕННАЯ_ВЕРСИЯ'}),
      'event: done\ndata: {}'
    ].join('\n\n')+'\n\n';
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'
      ?route.fulfill({status:200,contentType:'text/event-stream',body:frames,headers:{'Cache-Control':'no-store'}})
      :route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Строго докажи корректность математической формулы');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages .message-assistant')?.textContent.includes('ИСПРАВЛЕННАЯ_ВЕРСИЯ'));
    const answer=await page.locator('#chatMessages .message-assistant').last().textContent();
    assert.match(answer,/Исправленный ответ/);
    assert.doesNotMatch(answer,/НЕПРОВЕРЕННОЕ_РЕШЕНИЕ/);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('incomplete JSON AI reply stays a temporary preview and retry saves only the finished response',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const {readFileSync}=await import('node:fs');
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'
      ?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(
        ++calls===1
          ?{text:'## Ответ модели не завершён\\n\\nНЕПОЛНОЕ_РЕШЕНИЕ',incomplete:true}
          :{text:'Проверенный_полный_ответ',incomplete:false}
      )})
      :route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Сложный вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Ответ прервался'));
    assert.match(await page.locator('#chatMessages').innerText(),/НЕПОЛНОЕ_РЕШЕНИЕ/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    // Navigating away must not discard the partial result or trigger another request.
    await page.locator('#sidebarPrimary').click();
    assert.equal(await page.locator('#view-welcome').isVisible(),true);
    await page.locator('#recentChats .session-recent').filter({hasText:'Сложный вопрос'}).click();
    assert.match(await page.locator('#chatMessages').innerText(),/НЕПОЛНОЕ_РЕШЕНИЕ/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.equal(calls,1);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Проверенный_полный_ответ'));
    const savedCount=await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages);
    assert.equal(savedCount,2);
    assert.match(await page.locator('#chatMessages .message-assistant').last().innerText(),/Проверенный_полный_ответ/);
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/НЕПОЛНОЕ_РЕШЕНИЕ/);
    assert.equal(calls,2);
    const usage=await page.evaluate(()=>window.KazSession.usageSnapshot());
    assert.deepEqual(usage,{requestsAttempted:2,requestsSucceeded:1,requestsFailed:1,requestsStopped:0});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('internal settings shell exposes languages, appearance, account and payment without fake data',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    const settings=page.locator('#internalSettingsRoot');
    assert.equal(await page.locator('#settingsNavigation [data-is-tab]').count(),9);
    assert.equal(await page.locator('#innerLanguage option').count(),18);
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    assert.equal(await page.locator('#innerTheme option').count(),10);
    await page.locator('input[name="innerMode"][value="light"]').check();
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains("light")),true);
    await page.locator('#innerAccent').evaluate(input=>{
      input.value='#ff8800';
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    assert.equal(await page.locator('body').evaluate(el=>el.style.getPropertyValue('--accent')),'#ff8800');
    await page.locator('#settingsNavigation [data-is-tab="billing"]').click();
    assert.match(await settings.innerText(),/•••• •••• •••• ••••/);
    await settings.locator('[data-is-dialog="transactions"]').click();
    assert.equal(await page.locator('#innerSettingsDialog').isVisible(),true);
    assert.match(await page.locator('#innerDialogBody').innerText(),/не подключена/i);
    await page.locator('[data-is-dialog-close]').last().click();
    await page.locator('#settingsNavigation [data-is-tab="general"]').click();
    await page.locator('#innerLanguage').selectOption('en');
    assert.equal(await page.locator('[data-is-panel="general"] h3').innerText(),'General');
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    await page.locator('#innerLanguage').selectOption('ar');
    assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
    assert.equal(await page.locator('#internalSettingsRoot').getAttribute('dir'),'ltr');
    await page.locator('#innerLanguage').selectOption('ru');
    assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
  });
});

test('internal settings translate account, security and billing details and dialogs without fake account data',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    const root=page.locator('#internalSettingsRoot');
    await page.locator('#innerLanguage').selectOption('en');
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    assert.equal(await page.locator('#innerTheme option[value="ocean"]').innerText(),'Ocean');
    await root.locator('[data-is-action="reset-appearance"]').click();
    assert.match(await page.locator('#toast').innerText(),/Appearance reset/);
    await page.locator('#settingsNavigation [data-is-tab="account"]').click();
    assert.match(await root.innerText(),/Google sign-in is not connected/);
    assert.match(await root.innerText(),/Email address/);
    assert.match(await root.innerText(),/Not connected/);
    await page.locator('#settingsNavigation [data-is-tab="security"]').click();
    await root.locator('[data-is-dialog="sessions"]').click();
    assert.equal(await page.locator('#innerDialogTitle').innerText(),'Active sessions');
    assert.match(await page.locator('#innerDialogBody').innerText(),/No real session history/);
    await page.locator('[data-is-dialog-close]').last().click();
    await page.locator('#settingsNavigation [data-is-tab="billing"]').click();
    assert.match(await root.innerText(),/Payments and subscriptions are disabled/);
    await root.locator('[data-is-dialog="transactions"]').click();
    assert.match(await page.locator('#innerDialogBody').innerText(),/no genuine transaction history/);
    await page.locator('[data-is-dialog-close]').last().click();
    await page.locator('#settingsNavigation [data-is-tab="general"]').click();
    await page.locator('#innerLanguage').selectOption('kk');
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    assert.equal(await page.locator('#innerTheme option[value="forest"]').innerText(),'Орман');
    await page.locator('#settingsNavigation [data-is-tab="account"]').click();
    assert.match(await root.innerText(),/Google арқылы кіру әлі қосылмаған/);
    await page.locator('#settingsNavigation [data-is-tab="security"]').click();
    await root.locator('[data-is-dialog="sessions"]').click();
    assert.match(await page.locator('#innerDialogBody').innerText(),/Әзірге нақты тарих жоқ/);
    await page.locator('[data-is-dialog-close]').last().click();
    await page.locator('#settingsNavigation [data-is-tab="general"]').click();
    await page.locator('#innerLanguage').selectOption('es');
    await page.locator('#settingsNavigation [data-is-tab="billing"]').click();
    assert.match(await root.innerText(),/Payments and subscriptions are disabled/);
    await page.locator('#settingsNavigation [data-is-tab="usage"]').click();
    await root.locator('[data-is-dialog="plans"]').click();
    assert.match(await page.locator('#innerDialogBody').innerText(),/Payments and subscriptions|payments are disabled/i);
    await page.locator('[data-is-dialog-close]').last().click();
  });
});

test('temporary chat cannot be pinned or shown in saved history',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('Временный чат для проверки закрепления');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-6"]').click();
    assert.match(await page.locator('#toast').innerText(),/Временные чаты нельзя закреплять/);
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads[0].temporary,true);
    assert.equal(snapshot.threads[0].pinned,false);
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.equal(await page.locator('#historyList [data-session="pin-chat"]').count(),0);
  });
});

test('local welcome greeting is not mistaken for a genuine rated AI answer',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Муханова Айслу');
    await page.locator('#sendButton').click();
    assert.match(await page.locator('#chatMessages').innerText(),/Здравствуйте, мама создателя/);
    assert.equal(await page.locator('#chatMessages [data-session="rate-up"]').count(),0);
    assert.equal(await page.locator('#chatMessages [data-session="rate-down"]').count(),0);
    assert.equal(await page.locator('#chatMessages [data-session="retry-answer"]').count(),0);
  });
});

test('font size and reasoning effort persist across reload without restoring chat history',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.locator('[data-font="large"]').click();
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('font-large')),true);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-16"]').click();
    await page.locator('[data-reason="high"]').click();
    await page.reload();
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('font-large')),true);
    assert.equal(await page.locator('#fontLabel').innerText(),'Крупный');
    assert.equal(await page.locator('#currentReason').innerText(),'Высокий');
    assert.equal(await page.locator('[data-reason="high"]').getAttribute('aria-pressed'),'true');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
  });
});

test('reset appearance restores original dark mode as well as custom colors',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    const root=page.locator('#internalSettingsRoot');
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await root.locator('input[name="innerMode"][value="light"]').check();
    await root.locator('#innerTheme').selectOption('ocean');
    await root.locator('[data-is-action="reset-appearance"]').click();
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('light')),false);
    assert.equal(await root.locator('#innerTheme').inputValue(),'kaz');
    assert.equal(await root.locator('input[name="innerMode"][value="dark"]').isChecked(),true);
  });
});

test('math formatter preserves prose after a same-line closed block formula',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const el=window.KazFormat.render('$$x=1$$ Это важное условие после формулы.');
      return el.textContent;
    });
    assert.match(result,/x=1/);
    assert.match(result,/Это важное условие после формулы/);
  });
});
test('preview survives progress updates and a failed review, without claiming verification',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const {readFileSync}=await import('node:fs');
    const html=readFileSync('public/preview.html','utf8');
    const frames=[
      ': connected',
      'event: preview\ndata: '+JSON.stringify({text:'## Предварительный ответ\n\nСОХРАНИТЬ_ЭТОТ_ТЕКСТ'}),
      'event: progress\ndata: '+JSON.stringify({message:'Идёт проверка решения'}),
      'event: error\ndata: '+JSON.stringify({code:'AI_PROVIDER_TIMEOUT',message:'Проверка не завершилась',incidentId:'abcdef123456'})
    ].join('\n\n')+'\n\n';
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'
      ?route.fulfill({status:200,contentType:'text/event-stream',body:frames})
      :route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Строго докажи результат');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('СОХРАНИТЬ_ЭТОТ_ТЕКСТ'));
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Ответ прервался'));
    const text=await page.locator('#chatMessages').innerText();
    assert.match(text,/СОХРАНИТЬ_ЭТОТ_ТЕКСТ/);
    assert.match(text,/неполный/i);
  }finally{await browser.close()}
});

test('mother surprise appears locally for both spellings without asking for credentials',async()=>{
  for(const name of ['Муханова Айслу','Муханова Айсулу']){
    await withPage(async page=>{
      await page.locator('#messageInput').fill(name);
      await page.locator('#sendButton').click();
      const reply=page.locator('#chatMessages .message-assistant');
      assert.equal(await reply.count(),1);
      assert.ok((await reply.innerText()).includes('Здравствуйте, мама создателя. ❤️'));
      assert.ok((await reply.innerText()).includes('Для вас все ограничения платных систем выключены.'));
      assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
      assert.equal(await page.locator('#chatMessages [data-session="retry-answer"]').count(),0);
    });
  }
});

test('history search highlights text inside formatted AI answers without removing formatting',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')
        return route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:'## Результат\n\n**Особенное** слово в ответе'})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверка поиска в ответе');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages .rich-answer')?.textContent.includes('Особенное'));
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Особенное');
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit .rich-answer strong mark.session-search-hit').count(),1);
    assert.equal(await page.locator('#chatMessages .session-jump-hit .rich-answer strong').innerText(),'Особенное');
  });
});
test('programming text helper keeps indents and prepares draft by Ctrl+Enter',async()=>{
  await withPage(async page=>{
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-23"]').click();
    const field=page.locator('#sessionBody textarea');
    assert.equal(await field.getAttribute('aria-label'),'Programming task');
    await field.fill('  const k = 42;\n');
    await field.press('Control+Enter');
    assert.ok((await page.locator('#messageInput').inputValue()).includes('  const k = 42;\n'));
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
  });
});

test('very long AI answer keeps its beginning and conclusion in the next request',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    const reply='НАЧАЛО_ОТВЕТА\n'+'Подробности '.repeat(3800)+'\nЗАКЛЮЧЕНИЕ_ОТВЕТА';
    let calls=0,followup=null;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        if(calls===2)followup=route.request().postDataJSON();
        return route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:calls===1?reply:'Следующий ответ'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Первый вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('ЗАКЛЮЧЕНИЕ_ОТВЕТА'));
    await page.locator('#messageInput').fill('Второй вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Следующий ответ'));
    assert.equal(calls,2);
    const earlier=followup?.messages.find(m=>m.role==='assistant');
    assert.ok(earlier,'Long assistant answer was omitted');
    assert.match(earlier.content,/НАЧАЛО_ОТВЕТА/);
    assert.match(earlier.content,/ЗАКЛЮЧЕНИЕ_ОТВЕТА/);
    assert.match(earlier.content,/середина предыдущего ответа сокращена/);
    assert.ok(earlier.content.length<=20000);
    assert.equal(followup.messages.at(-1).content,'Второй вопрос');
  });
});
test('search across formatted text nodes keeps Markdown formatting',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')
        return route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:'**Сильная** связь сохраняется'})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверка формата');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages .rich-answer strong')?.textContent==='Сильная');
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Сильная связь');
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    const mark=page.locator('#chatMessages .session-jump-hit mark.session-search-hit');
    assert.equal(await mark.count(),1);
    assert.equal(await mark.innerText(),'Сильная связь');
    assert.equal(await page.locator('#chatMessages .session-jump-hit strong').innerText(),'Сильная');
  });
});

test('chat sends long code between 4K and 8K without truncation',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    let sent=null;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        sent=route.request().postDataJSON();
        return route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:'Код принят полностью'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    const code='  const x = 1;\n'+' console.log(x);\n'.repeat(440);
    assert.ok(code.length>4000&&code.length<8000);
    await page.locator('#messageInput').fill(code);
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Код принят полностью'));
    assert.equal(sent.messages.at(-1).content,code);
  });
});
test('all three text helpers preserve longer source drafts',async()=>{
  for(const id of [22,23,24]){
    await withPage(async page=>{
      await page.locator('.sidebar [data-screen="tools"]').click();
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const max=Number(await field.getAttribute('maxlength'));
      assert.ok(max>7700&&max<8000);
      const value='  Исходный текст\n'.repeat(260);
      assert.ok(value.length>3500&&value.length<7800);
      await field.fill(value);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
      assert.ok((await page.locator('#messageInput').inputValue()).includes(value));
    });
  }
});

test('failed history export reports an error and never deletes chat content',async()=>{
  await withPage(async page=>{
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.locator('#messageInput').fill('Важные заметки для экспорта');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.evaluate(()=>{
      URL.createObjectURL=()=>{throw new Error('Simulated blocked download')};
    });
    await page.locator('#historyList [data-session="export-chat"]').first().click();
    const toast=await page.locator('#toast').innerText();
    assert.match(toast,/Не удалось подготовить файл/);
    assert.doesNotMatch(toast,/скачана/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),1);
    assert.deepEqual(errors,[]);
  });
});

test('history search matches bold inline code and italic text as one visible phrase',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')
        return route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:'**Важный** \x60код\x60 и *перевод* выполнены'})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Тест поиска по оформленному ответу');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages .rich-answer')?.textContent.includes('Важный'));
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Важный код и перевод');
    assert.equal(await page.locator('#historyList [data-session="open-chat"]').count(),1);
    await page.locator('#historyList [data-session="open-chat"]').click();
    const text=page.locator('#chatMessages .session-jump-hit .rich-answer');
    assert.ok((await text.innerText()).includes('Важный код и перевод'));
    assert.equal(await text.locator('mark.session-search-hit').count(),1);
    assert.equal(await text.locator('mark.session-search-hit').innerText(),'Важный код и перевод');
  });
});
test('updated history remains localized in English after adding and searching a chat',async()=>{
  await withPage(async page=>{
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    await page.locator('#messageInput').fill('Keep original title');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Keep');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList [data-session="rename-chat"]').first().innerText(),'Rename');
    assert.match(await page.locator('#historyList .session-chat-label').innerText(),/Keep/);
    await page.locator('#historySearch').fill('No matching text');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),0);
    assert.match(await page.locator('#historyList .empty-card').innerText(),/No matches/);
  });
});

test('all three text helpers restore unsent modal drafts and clear them after preparation',async()=>{
  await withPage(async page=>{
    for(const id of [22,23,24]){
      await page.locator('.sidebar [data-screen="tools"]').click();
      const tool=page.locator('#toolGroups [data-feature="tool-'+id+'"]');
      await tool.click();
      const field=page.locator('#sessionBody textarea');
      const source='  Исходный текст '+id+'\n';
      await field.fill(source);
      if(id===22)await page.locator('#sessionBody select').selectOption('ja');
      await field.press('Escape');
      await tool.click();
      assert.equal(await field.inputValue(),source);
      if(id===22)assert.equal(await page.locator('#sessionBody select').inputValue(),'ja');
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.ok((await page.locator('#messageInput').inputValue()).endsWith(source));
      await page.locator('#messageInput').fill('');
      await page.locator('.sidebar [data-screen="tools"]').click();
      await tool.click();
      assert.equal(await field.inputValue(),'');
      if(id===22)assert.equal(await page.locator('#sessionBody select').inputValue(),'ja','Keep target language without retaining the source');
      const size=page.locator('#sessionHelperBudget');
      const before=Number(await size.getAttribute('data-bytes'));
      await field.fill('😀'.repeat(20));
      const after=Number(await size.getAttribute('data-bytes'));
      assert.equal(after-before,80,'Budget uses UTF-8, not UTF-16 characters');
      assert.ok((await size.innerText()).includes(' / '));
      await field.fill('');
      await field.press('Escape');
    }
  });
});

test('internal settings font choice applies to readable settings text and modal',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.locator('#fontMenu [data-font="large"]').click();
    const root=page.locator('#internalSettingsRoot');
    await page.locator('#settingsNavigation [data-is-tab="security"]').click();
    assert.ok(await root.locator('[data-is-panel="security"] .is-row p').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=15);
    await root.locator('[data-is-dialog="sessions"]').click();
    assert.ok(await page.locator('#innerDialogBody').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=17);
    await page.locator('[data-is-dialog-close]').last().click();
  });
});
test('automatic interface language uses the first supported browser preference',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.evaluate(()=>{
      Object.defineProperty(navigator,'languages',{configurable:true,value:['nl-NL','de-DE','en-US']});
      document.querySelector('#innerLanguage').value='auto';
      document.querySelector('#innerLanguage').dispatchEvent(new Event('change',{bubbles:true}));
    });
    assert.equal(await page.locator('html').getAttribute('lang'),'de');
    await page.evaluate(()=>{
      Object.defineProperty(navigator,'languages',{configurable:true,value:['es-ES','en-US']});
      window.dispatchEvent(new Event('languagechange'));
    });
    assert.equal(await page.locator('html').getAttribute('lang'),'es');
    await page.locator('#innerLanguage').selectOption('ru');
    await page.evaluate(()=>window.dispatchEvent(new Event('languagechange')));
    assert.equal(await page.locator('html').getAttribute('lang'),'ru');
  });
});

test('reopening the same conversation retains the live stream until completion',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.evaluate(()=>{
      const enc=new TextEncoder();
      window.fetch=async()=>new Response(new ReadableStream({start(c){
        c.enqueue(enc.encode('data: {"response":"ЖИВОЙ_ТЕКСТ"}\n\n'));
        window.finishTestStream=()=>{c.enqueue(enc.encode('data: {"response":"_КОНЕЦ"}\n\nevent: done\ndata: {}\n\n'));c.close()};
      }}),{headers:{"content-type":"text/event-stream"}});
    });
    await page.locator('#messageInput').fill('Вопрос для потока');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('ЖИВОЙ_ТЕКСТ'));
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    assert.match(await page.locator('#chatMessages').innerText(),/ЖИВОЙ_ТЕКСТ/);
    await page.evaluate(()=>window.finishTestStream());
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await page.locator('#chatMessages .message-assistant').count(),1);
    assert.match(await page.locator('#chatMessages').innerText(),/ЖИВОЙ_ТЕКСТ_КОНЕЦ/);
  });
});
test('private welcome draft cannot leak when opening a saved chat',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Обычная переписка');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('Личный черновик');
    await page.locator('#recentChats .session-recent').first().click();
    assert.equal(await page.locator('#messageInput').inputValue(),'Личный черновик');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).active,null);
    await page.locator('#messageInput').fill('');
    await page.locator('#recentChats .session-recent').first().click();
    assert.equal(await page.locator('#messageInput').inputValue(),'');
    assert.equal(await page.locator('#sessionTemporary').isChecked(),false);
  });
});

 test('personal instruction edits survive closing without applying automatically',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    const tool=page.locator('#toolGroups [data-feature="tool-40"]');
    await tool.click();
    const area=page.locator('#sessionBody textarea');
    await area.fill('  Незавершённые инструкции\n');
    await area.press('Escape');
    await tool.click();
    assert.equal(await area.inputValue(),'  Незавершённые инструкции\n');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await tool.click();
    assert.equal(await area.inputValue(),'  Незавершённые инструкции\n');
    await area.press('Escape');
  });
});
test('unsent text-tool draft survives creation of its first conversation',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-23"]').click();
    await page.locator('#sessionBody textarea').fill('  const unfinished = 1;\n');
    await page.locator('#sessionClose').click();
    await page.locator('#toolGroups [data-feature="tool-24"]').click();
    await page.locator('#sessionBody textarea').fill('Описание письма');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-23"]').click();
    assert.equal(await page.locator('#sessionBody textarea').inputValue(),'  const unfinished = 1;\n');
  });
});

test('new chat from Tools focuses the visible empty composer',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-1"]').click();
    assert.equal(await page.locator('#messageInput').evaluate(el=>document.activeElement===el),true);
    assert.equal(await page.locator('#messageInput').inputValue(),'');
  });
});

test('formatted document retains original ordered list numbering',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const root=window.KazFormat.render('4. Первый пункт\n7. Другой пункт\n8. Следующий');
      const list=root.querySelector('ol');
      return {start:list.start,second:list.children[1].getAttribute('value'),third:list.children[2].getAttribute('value'),text:list.children[1].textContent};
    });
    assert.deepEqual(result,{start:4,second:'7',third:null,text:'Другой пункт'});
  });
});
test('invalid saved theme cannot break appearance initialization',async()=>{
  await withPage(async page=>{
    await page.evaluate(()=>localStorage.setItem('kaz-ai-internal-settings-v1',JSON.stringify({theme:'constructor',mode:'light'})));
    await page.reload();
    assert.equal(await page.locator('body').getAttribute('data-kaz-theme'),'kaz');
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('light')),true);
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    assert.equal(await page.locator('#innerTheme').inputValue(),'kaz');
  });
});
test('only the latest AI answer offers an enabled repeat action',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Ответ модели'})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    for(const question of ['Первый вопрос','Второй вопрос']){
      await page.locator('#messageInput').fill(question);
      await page.locator('#sendButton').click();
      await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    }
    const retry=page.locator('#chatMessages [data-session="retry-answer"]');
    assert.equal(await retry.count(),2);
    assert.equal(await retry.first().isDisabled(),true);
    assert.equal(await retry.last().isEnabled(),true);
  });
});

test('returning from settings restores the reading position of the active chat',async()=>{
  await withPage(async page=>{
    for(let i=0;i<12;i++){
      await page.locator('#messageInput').fill('Сообщение '+i+' '+('Длинный текст для проверки прокрутки. '.repeat(20)));
      await page.locator('#sendButton').click();
    }
    await page.locator('#mainContent').evaluate(el=>el.scrollTop=150);
    const before=await page.locator('#mainContent').evaluate(el=>el.scrollTop);
    assert.ok(before>0);
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sidebarPrimary[data-action="leave-settings"]').click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    assert.ok(Math.abs(await page.locator('#mainContent').evaluate(el=>el.scrollTop)-before)<5);
  });
});
test('text helpers and instructions show exact existing character limits',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const id of [22,23,24,40]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      await field.fill('  abc\n');
      const max=Number(await field.getAttribute('maxlength'));
      assert.ok(id===40?max===2000:max>7700&&max<8000);
      assert.equal(await page.locator('#sessionBody .session-length-count:not(#sessionHelperBudget)').textContent(),'6 / '+max);
      assert.equal(await page.locator('#sessionHelperBudget').count(),id===40?0:1);
      await field.press('Escape');
    }
  });
});

test('Google and profile remain accessible in expanded and compact settings sidebar',async()=>{
  await withPage(async page=>{
    const google=page.locator('.sidebar-footer .google-button');
    const profile=page.locator('#sidebarProfile');
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    assert.equal(await google.isVisible(),true);
    assert.equal(await profile.isVisible(),true);
    await page.locator('#sidebarCollapse').click();
    assert.equal(await google.locator('.google-g').isVisible(),true);
    assert.equal(await google.locator('span:not(.google-g)').isVisible(),false);
    assert.equal(await profile.locator('.profile-avatar').isVisible(),true);
    assert.equal(await profile.locator('.profile-label').isVisible(),false);
    await profile.click();
    assert.equal(await page.locator('[data-is-panel="account"]').isVisible(),true);
    await google.click();
    assert.equal(await page.locator('#googleOverlay').isVisible(),true);
    await page.locator('.google-close').click();
    await page.locator('#sidebarCollapse').click();
    assert.equal(await profile.locator('.profile-label').isVisible(),true);
  });
});
test('language selector chevron is vertically centered and does not intercept selection',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="general"]').click();
    const geometry=await page.locator('.language-select-shell').evaluate(el=>{
      const select=el.querySelector('select'),arrow=el.querySelector('.language-select-arrow .icon');
      const a=select.getBoundingClientRect(),b=arrow.getBoundingClientRect();
      return {difference:Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2),appearance:getComputedStyle(select).appearance,pointer:getComputedStyle(arrow).pointerEvents};
    });
    assert.ok(geometry.difference<=1);
    assert.equal(geometry.appearance,'none');
    assert.equal(geometry.pointer,'none');
    await page.locator('#innerLanguage').selectOption('en');
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
  });
});

test('flat sidebar and account buttons retain vertical positions when collapsed',async()=>{
  await withPage(async page=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const size of [{width:1280,height:820},{width:1024,height:450},{width:844,height:390},{width:1280,height:820}]){
      await resizeAndWaitForLayout(page,size);
      const google=page.locator('.sidebar-footer .google-button');
      const profile=page.locator('#sidebarProfile');
      const measure=()=>page.evaluate(()=>{
        const sidebar=document.querySelector('#sidebar'),footer=sidebar.querySelector('.sidebar-footer');
        const middle=el=>{const r=el.getBoundingClientRect();return (r.top+r.bottom)/2};
        return {google:middle(footer.querySelector('.google-g')),profile:middle(footer.querySelector('.profile-avatar')),
          background:getComputedStyle(sidebar).backgroundImage,footer:getComputedStyle(footer).backgroundColor,
          footerTop:footer.getBoundingClientRect().top,footerHeight:footer.getBoundingClientRect().height,
          sidebarBottom:sidebar.getBoundingClientRect().bottom,
          viewportWidth:innerWidth,viewportHeight:innerHeight,
          shellHeight:document.querySelector('.app-shell').getBoundingClientRect().height,
          ornaments:footer.querySelectorAll('.ornament-line').length};
      });
      assert.equal(await profile.locator('.profile-label').textContent(),'Мой профиль');
      const assertViewport=metrics=>{
        const context=JSON.stringify({size,metrics});
        assert.equal(metrics.viewportWidth,size.width,context);
        assert.equal(metrics.viewportHeight,size.height,context);
        assert.ok(Math.abs(metrics.shellHeight-size.height)<=1,'Shell must match current viewport: '+context);
        assert.ok(Math.abs(metrics.sidebarBottom-(size.height-1))<=2,'Sidebar must fit current viewport: '+context);
      };
      const before=await measure();
      assertViewport(before);
      assert.equal(before.background,'none');assert.equal(before.footer,'rgba(0, 0, 0, 0)');assert.equal(before.ornaments,0);
      await page.locator('#sidebarCollapse').click();
      const after=await measure();
      const assertStable=(previous,next,phase)=>{
        assertViewport(previous);assertViewport(next);
        const context=JSON.stringify({size,phase,previous,next});
        for(const key of ['google','profile','footerTop','footerHeight','sidebarBottom']){
          assert.ok(Math.abs(previous[key]-next[key])<=1,key+' shifted vertically: '+context);
        }
      };
      assertStable(before,after,'collapse');
      assert.equal(await google.locator('.google-g').isVisible(),true);
      assert.equal(await profile.locator('.profile-avatar').isVisible(),true);
      assert.equal(await profile.locator('.profile-label').isVisible(),false);
      await page.locator('#sidebarCollapse').click();
      assert.equal(await profile.locator('.profile-label').isVisible(),true);
      assertStable(before,await measure(),'expand');
    }
  });
});

test('active settings section is visibly selected and merged controls stay accessible',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    for(const tab of ['general','appearance','personal','export','account']){
      const button=page.locator('#settingsNavigation [data-is-tab="'+tab+'"]');
      await button.click();
      assert.equal(await button.getAttribute('aria-current'),'page');
      assert.ok(await button.evaluate(el=>el.classList.contains('active')));
      assert.equal(await page.locator('[data-is-panel="'+tab+'"]').isVisible(),true);
    }
    assert.equal(await page.locator('#settingsNavigation [aria-current="page"]').count(),1);
    await page.locator('#settingsNavigation [data-is-tab="general"]').click();
    await page.locator('#innerLanguage').selectOption('en');
    await page.locator('#settingsNavigation [data-is-tab="personal"]').click();
    assert.equal(await page.locator('[data-is-panel="personal"] .setting-item h2').first().textContent(),'Custom instructions');
  });
});
test('copy answer passes original Markdown to the clipboard',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),answer='**Original**\n\n1. Code: `x`\n';
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:answer})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__copied=value}}}));
    await page.locator('#messageInput').fill('Test copy');
    await page.locator('#sendButton').click();
    await page.locator('#chatMessages [data-session="copy-answer"]').click();
    assert.equal(await page.evaluate(()=>window.__copied),answer);
  });
});

test('text tool clear and restore preserves exact source without submitting',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea'),source='  source '+id+'\n';
      await field.fill(source);
      await page.locator('#sessionBody button').filter({hasText:'Очистить'}).click();
      assert.equal(await field.inputValue(),'');
      await page.locator('#sessionBody button').filter({hasText:'Восстановить текст'}).click();
      assert.equal(await field.inputValue(),source);
      assert.equal(await page.locator('#messageInput').inputValue(),'');
      await field.press('Escape');
    }
  });
});
test('export summary shows no messages in an empty session',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="export"]').click();
    assert.equal(await page.locator('#sessionExportSummary').textContent(),'Переписок для экспорта: 0 · Сообщений: 0');
  });
});

test('download answer saves the original text rather than formatted HTML',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),answer='**Original**\n\n1. Source text\n';
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:answer})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Test file');
    await page.locator('#sendButton').click();
    const pendingDownload=page.waitForEvent('download');
    await page.locator('#chatMessages [data-session="download-answer"]').click();
    const file=await pendingDownload;
    assert.match(file.suggestedFilename(),/-answer\.txt$/);
    assert.equal(readFileSync(await file.path(),'utf8').replace(/^\uFEFF/,''),answer);
  });
});

test('failed chat retains manual retry when another chat is opened',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    let attempts=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        attempts++;
        return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Test failure'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('First request');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    await page.locator('#sidebarPrimary').click();
    await page.locator('#messageInput').fill('Second request');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    await page.locator('#recentChats .session-recent').filter({hasText:'First request'}).click();
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.equal(attempts,2);
    await page.locator('#sessionRetry').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.equal(attempts,3);
    assert.equal(await page.locator('#chatMessages .message-user').count(),1);
  });
});
test('answer remembers submitted reasoning effort even when preference changes',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let actual;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        actual=route.request().postDataJSON().effort;
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Response'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.evaluate(()=>selectReason('high',true));
    await page.locator('#messageInput').fill('Test effort');
    await page.locator('#sendButton').click();
    await page.locator('.session-answer-effort').waitFor();
    await page.evaluate(()=>selectReason('low',true));
    assert.equal(actual,'high');
    assert.equal(await page.locator('.session-answer-effort').getAttribute('data-effort'),'high');
  });
});

test('text tools import a UTF-8 file locally without replacing existing text',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea'),picker=page.locator('#sessionBody input[type="file"]');
      const original='  Қазақша / code '+id+'\n';
      await picker.setInputFiles({name:'empty.txt',mimeType:'text/plain',buffer:Buffer.alloc(0)});
      await page.waitForFunction(()=>document.querySelector('#toast')?.textContent==='Текстовый файл пуст.');
      assert.equal(await field.inputValue(),'');
      await picker.setInputFiles({name:'file.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\nExample')});
      await page.waitForFunction(()=>document.querySelector('#toast')?.textContent==='Не удалось прочитать текстовый файл UTF-8 или UTF-16 с BOM.');
      assert.equal(await field.inputValue(),'');
      await picker.setInputFiles({name:'source.txt',mimeType:'text/plain',buffer:Buffer.from(original,'utf8')});
      await page.waitForFunction(value=>document.querySelector('#sessionBody textarea')?.value===value,original);
      assert.equal(await page.locator('#messageInput').inputValue(),'');
      await picker.setInputFiles({name:'another.txt',mimeType:'text/plain',buffer:Buffer.from('overwrite')});
      await page.waitForFunction(()=>!document.querySelector('#sessionBody button.session-button:last-of-type')?.disabled);
      assert.equal(await field.inputValue(),original);
      await field.press('Escape');
    }
  });
});


test('context never sends an answer detached from its own question under the byte cap',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    const requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        requests.push(route.request().postDataJSON());
        const text=requests.length===1?'FIRST_REPLY':requests.length===2?'SECOND_REPLY':'FINAL_REPLY';
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    const first='😀'.repeat(3900),second='🧪'.repeat(3900),third='🦊'.repeat(3900);
    for(const [question,reply] of [[first,'FIRST_REPLY'],[second,'SECOND_REPLY'],[third,'FINAL_REPLY']]){
      await page.locator('#messageInput').fill(question);
      await page.locator('#sendButton').click();
      await page.waitForFunction(reply=>[...document.querySelectorAll('.message-assistant .rich-answer')].some(el=>el.textContent===reply),reply);
    }
    assert.equal(requests.length,3);
    const last=requests[2];
    assert.equal(last.messages.at(-1).content,third);
    assert.ok(new TextEncoder().encode(JSON.stringify(last)).length<=50000);
    for(const [question,reply] of [[first,'FIRST_REPLY'],[second,'SECOND_REPLY']]){
      const index=last.messages.findIndex(m=>m.role==='assistant'&&m.content===reply);
      if(index>=0)assert.equal(last.messages[index-1]?.content,question);
    }
  });
});


test('near-complete chat functions ignore invisible title prefixes and clean deleted chat state',async()=>{
  await withPage(async page=>{
    const raw='\u200b'.repeat(70)+'Видимый заголовок';
    await page.locator('#messageInput').fill(raw);
    await page.locator('#sendButton').click();
    const first=(await page.evaluate(()=>window.KazSession.snapshot())).active;
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads[0].title,'Видимый заголовок');
    assert.equal(await page.locator('#chatMessages .message-user > span').textContent(),raw);
    await page.locator('#messageInput').fill('Черновик удаляемого чата');
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Другой чат');
    await page.locator('#sendButton').click();
    await page.locator('#mainNavigation [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Видимый заголовок');
    const row=page.locator('#historyList .session-chat-row');
    assert.equal(await row.count(),1);
    await row.locator('[data-session="delete-chat"]').click();
    await page.locator('#sessionBody [data-session="dialog-confirm"]').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,1);
    assert.notEqual(snapshot.active,first);
    assert.equal(snapshot.draftCount,0);
    assert.equal(await page.locator('#historyList .session-chat-row').count(),0);
    await page.locator('#historySearch').fill('');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
  });
});

test('projects reject invisible reserved characters in duplicate names while keeping original labels',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Работа');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Раб\u2065ота');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.deepEqual((await page.evaluate(()=>window.KazSession.snapshot())).projects.map(p=>p.name),['Работа']);
  });
});


test('search reveals a match inside the clipped part of a long user message',async()=>{
  await withPage(async page=>{
    const text='Начало сообщения\n'+('Длинная строка текста\n'.repeat(45))+'УНИКАЛЬНАЯ_КОНЕЧНАЯ_ФРАЗА';
    await page.locator('#messageInput').fill(text);
    await page.locator('#sendButton').click();
    const toggle=page.locator('#chatMessages .session-message-expand');
    await toggle.waitFor({state:'visible'});
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    await page.locator('#mainNavigation [data-screen="history"]').click();
    await page.locator('#historySearch').fill('УНИКАЛЬНАЯ_КОНЕЧНАЯ_ФРАЗА');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').innerText(),'УНИКАЛЬНАЯ_КОНЕЧНАЯ_ФРАЗА');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    const mark=page.locator('#chatMessages .session-jump-hit mark');
    assert.equal(await mark.innerText(),'УНИКАЛЬНАЯ_КОНЕЧНАЯ_ФРАЗА');
    assert.equal(await page.locator('#chatMessages .session-user-text').textContent(),text);
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  });
});

test('reopening an empty new chat preserves unsent tool draft in the same privacy mode',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    const tool=page.locator('#toolGroups [data-feature="tool-23"]');
    await tool.click();
    await page.locator('#sessionBody textarea').fill('Несохранённый исходный текст');
    await page.locator('#sessionClose').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    await tool.click();
    assert.equal(await page.locator('#sessionBody textarea').inputValue(),'Несохранённый исходный текст');
  });
});


test('changing the empty welcome privacy mode isolates unsent tool drafts',async()=>{
  await withPage(async page=>{
    const tool=page.locator('#toolGroups [data-feature="tool-23"]');
    for(const enabled of [true,false]){
      await page.locator('#mainNavigation [data-screen="tools"]').click();
      await tool.click();
      await page.locator('#sessionBody textarea').fill('Исходный текст предыдущего режима');
      await page.locator('#sessionClose').click();
      await page.locator('#sessionTemporary').evaluate((el,enabled)=>{el.checked=enabled;el.dispatchEvent(new Event('change',{bubbles:true}))},enabled);
      assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
      await page.locator('#mainNavigation [data-screen="tools"]').click();
      await tool.click();
      assert.equal(await page.locator('#sessionBody textarea').inputValue(),'');
      await page.locator('#sessionClose').click();
    }
  });
});


test('informational chat status returns after visiting Tools without offering an invalid retry',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Вопрос в автономном предпросмотре');
    await page.locator('#sendButton').click();
    const status=page.locator('#statusBanner');
    assert.equal(await status.isVisible(),true);
    const before=await status.textContent();
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    assert.equal(await status.isVisible(),false);
    await page.locator('#recentChats .session-recent').filter({hasText:'Вопрос в автономном предпросмотре'}).click();
    assert.equal(await status.isVisible(),true);
    assert.equal(await status.textContent(),before);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
  });
});


test('manual Stop preserves received partial text without saving it or repeating the request',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);
      let calls=0;
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        calls++;window.__testAttempts=calls;
        if(calls>1)return Promise.resolve(new Response(JSON.stringify({text:'Завершённая замена'}),{headers:{'content-type':'application/json'}}));
        const body=new ReadableStream({
          start(controller){
            controller.enqueue(new TextEncoder().encode('data: {"response":"Полученный фрагмент"}\n\n'));
            // Simulate a transport that ignores the fetch AbortSignal.
          },
          cancel(){window.__testStreamCancelled=true}
        });
        return Promise.resolve(new Response(body,{headers:{'content-type':'text/event-stream'}}));
      };
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Остановить после получения текста');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.session-stream-answer')?.textContent.includes('Полученный фрагмент'));
    await page.locator('#sessionStop').click();
    await page.waitForFunction(()=>window.__testStreamCancelled===true);
    assert.match(await page.locator('#chatMessages').innerText(),/Полученный фрагмент/);
    assert.match(await page.locator('.session-stream-interrupted').innerText(),/неполный и не сохранён/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    assert.equal(await page.evaluate(()=>window.__testAttempts),1);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Завершённая замена'));
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),2);
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/Полученный фрагмент/);
    assert.deepEqual(await page.evaluate(()=>window.KazSession.usageSnapshot()),{requestsAttempted:2,requestsSucceeded:1,requestsFailed:0,requestsStopped:1});
  });
});


test('all text helpers reserve the exact composer capacity including their generated header',async()=>{
  for(const id of [22,23,24]){
    await withPage(async page=>{
      await page.locator('#mainNavigation [data-screen="tools"]').click();
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const max=Number(await field.getAttribute('maxlength'));
      const source='x'.repeat(max);
      await field.fill(source);
      assert.equal(await field.inputValue(),source);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      const draft=await page.locator('#messageInput').inputValue();
      assert.equal(draft.length,8000);
      assert.ok(draft.endsWith(source));
    });
  }
});

test('local greeting remains visible but is not part of a subsequent AI request',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        requests.push(route.request().postDataJSON());
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Remote reply'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Муханова Айслу');
    await page.locator('#sendButton').click();
    assert.equal(requests.length,0);
    await page.locator('#messageInput').fill('Say hello');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>[...document.querySelectorAll('.message-assistant .rich-answer')].some(el=>el.textContent==='Remote reply'));
    assert.equal(requests.length,1);
    assert.deepEqual(requests[0].messages,[{role:'user',content:'Say hello'}]);
    assert.equal(await page.locator('#chatMessages .message-user').count(),2);
    assert.equal(await page.locator('#chatMessages .message-assistant').count(),2);
  });
});


test('switching saved chats preserves only the received partial response and permits manual retry',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);
      let calls=0;
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        calls++;window.__testAttempts=calls;
        if(calls!==2)return Promise.resolve(new Response(JSON.stringify({text:calls===1?'First complete answer':'Retried complete answer'}),{headers:{'content-type':'application/json'}}));
        const body=new ReadableStream({start(controller){
          controller.enqueue(new TextEncoder().encode('data: {"response":"Navigation partial"}\n\n'));
          options.signal.addEventListener('abort',()=>controller.error(new DOMException('Aborted','AbortError')),{once:true});
        }});
        return Promise.resolve(new Response(body,{headers:{'content-type':'text/event-stream'}}));
      };
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('First saved chat');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('First complete answer'));
    await page.locator('#sidebarPrimary').click();
    await page.locator('#messageInput').fill('Second saved chat');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.session-stream-answer')?.textContent.includes('Navigation partial'));
    await page.locator('#recentChats .session-recent').filter({hasText:'First saved chat'}).click();
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/Navigation partial/);
    await page.locator('#recentChats .session-recent').filter({hasText:'Second saved chat'}).click();
    assert.match(await page.locator('#chatMessages').innerText(),/Navigation partial/);
    assert.match(await page.locator('.session-stream-interrupted').innerText(),/неполный и не сохранён/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.find(t=>t.id===window.KazSession.snapshot().active).messages),1);
    await page.evaluate(()=>{window.KazI18n.set('en');window.KazSession.refreshLocale()});
    assert.match(await page.locator('.session-stream-interrupted').innerText(),/incomplete and was not saved/);
    assert.equal(await page.evaluate(()=>window.__testAttempts),2);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Retried complete answer'));
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/Navigation partial/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.find(t=>t.id===window.KazSession.snapshot().active).messages),2);
    assert.deepEqual(await page.evaluate(()=>window.KazSession.usageSnapshot()),{requestsAttempted:3,requestsSucceeded:2,requestsFailed:0,requestsStopped:1});
  });
});

test('interrupted response and incident identifier follow language switches without changing received text',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      const body='data: {"response":"Exact partial text"}\n\nevent: error\ndata: {"code":"AI_RESPONSE_INTERRUPTED","message":"Interrupted","incidentId":"a1b2c3d4e5f6"}\n\n';
      return route.fulfill({status:200,contentType:'text/event-stream',body});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Request');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    for(const [lang,warning,label] of [['en','incomplete and was not saved','Error ID:'],['kk','толық емес және сақталмады','Қате коды:'],['ru','неполный и не сохранён','Код ошибки:']]){
      await page.evaluate(l=>{window.KazI18n.set(l);window.KazSession.refreshLocale()},lang);
      assert.ok((await page.locator('.session-stream-interrupted').innerText()).includes(warning));
      assert.ok((await page.locator('#statusBanner').innerText()).includes(label+' a1b2c3d4e5f6'));
      assert.equal(await page.locator('.session-stream-answer').innerText(),'Exact partial text');
    }
  });
});


test('keyboard focus returns to the visible trigger after choosing or escaping a popover',async()=>{
  await withPage(async page=>{
    await page.locator('#reasonToggle').click();
    await page.locator('#reasonMenu [data-reason="high"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#reasonToggle').evaluate(el=>document.activeElement===el),true);
    await page.locator('#reasonToggle').click();
    await page.locator('#reasonMenu [data-reason="low"]').focus();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#reasonMenu').isVisible(),false);
    assert.equal(await page.locator('#reasonToggle').evaluate(el=>document.activeElement===el),true);
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.locator('#fontMenu [data-font="large"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#fontToggle').evaluate(el=>document.activeElement===el),true);
  });
});

test('personal instructions can restore the last applied value without transmitting an unsaved draft',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests.push(route.request().postDataJSON());
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Done'})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-40"]').click();
    const area=page.locator('#sessionBody textarea');
    await area.fill('Applied instructions');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#toolGroups [data-feature="tool-40"]').click();
    await area.fill('Unsaved draft');
    await page.locator('#sessionBody button').filter({hasText:'Восстановить применённые инструкции'}).click();
    assert.equal(await area.inputValue(),'Applied instructions');
    await page.keyboard.press('Escape');
    await page.locator('#sidebarPrimary').click();
    await page.locator('#messageInput').fill('Question');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Done'));
    assert.equal(requests[0].instructions,'Applied instructions');
  });
});

test('long text tool conversation reserves its task header instead of earlier unrelated history',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests.push(route.request().postDataJSON());
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Answer '+requests.length})});
    });
    await page.goto('https://kaz-ai.test/');
    const send=async text=>{
      await page.locator('#messageInput').fill(text);
      await page.locator('#sendButton').click();
      await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    };
    await send('Unrelated earlier question');
    const task='Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.\n\nCurrent translation source';
    await send(task);
    for(let i=0;i<9;i++)await send('Follow-up '+i);
    const last=requests.at(-1);
    assert.equal(last.messages[0].content,task);
    assert.equal(last.messages.at(-1).content,'Follow-up 8');
    assert.ok(last.messages.length<=16);
    assert.ok(new TextEncoder().encode(JSON.stringify(last)).length<=50000);
    assert.doesNotMatch(JSON.stringify(last),/Unrelated earlier question/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),22);
  });
});


test('a retry without new answer text preserves the previously received incomplete fragment',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;
      if(calls===1)return route.fulfill({status:200,contentType:'text/event-stream',body:'data: {"response":"First partial fragment"}\n\n'});
      if(calls===2)return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Unavailable'})});
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Final replacement'})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Test retry');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.match(await page.locator('#chatMessages').innerText(),/First partial fragment/);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#sessionRetry')?.hidden===false&&document.querySelector('#sessionStop')?.hidden===true);
    assert.equal(calls,2);
    assert.match(await page.locator('#chatMessages').innerText(),/First partial fragment/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Final replacement'));
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/First partial fragment/);
    assert.equal(calls,3);
  });
});

test('all three text tools accept one dropped UTF-8 file without overwriting or sending',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const drop=values=>field.evaluate((el,values)=>{
        const transfer=new DataTransfer();
        for(const value of values)transfer.items.add(new File([value],'source.txt',{type:'text/plain'}));
        el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer}));
      },values);
      await drop(['one','two']);
      assert.equal(await field.inputValue(),'');
      await drop(['  Original text\n']);
      await page.waitForFunction(()=>document.querySelector('#sessionBody textarea')?.value==='  Original text\n');
      await drop(['Replacement']);
      assert.equal(await field.inputValue(),'  Original text\n');
      assert.equal(await page.locator('#messageInput').inputValue(),'');
      await field.press('Escape');
    }
  });
});

test('custom colors apply to default theme panels and reset restores default surfaces',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#innerBg').fill('#224466');
    assert.match(await page.evaluate(()=>document.body.style.getPropertyValue('--panel')),/#224466/);
    await page.locator('[data-is-action="reset-appearance"]').click();
    assert.equal(await page.evaluate(()=>document.body.style.getPropertyValue('--panel')),'');
  });
});


test('pinned chats have the same priority in history and ungrouped project list',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('First conversation');
    await page.locator('#sendButton').click();
    await page.locator('#sidebarPrimary').click();
    await page.locator('#messageInput').fill('Second conversation');
    await page.locator('#sendButton').click();
    await page.locator('#mainNavigation [data-screen="history"]').click();
    const first=page.locator('#historyList .session-chat-row').filter({hasText:'First conversation'});
    await first.locator('[data-session="pin-chat"]').click();
    assert.match(await page.locator('#historyList .session-chat-name').first().innerText(),/First conversation/);
    await page.locator('#mainNavigation [data-screen="projects"]').click();
    const projectChats=page.locator('#projectsWorkspace .session-project-chat');
    assert.match(await projectChats.first().innerText(),/📌 First conversation/);
    await page.locator('#mainNavigation [data-screen="history"]').click();
    await first.locator('[data-session="pin-chat"]').click();
    await page.locator('#mainNavigation [data-screen="projects"]').click();
    assert.match(await projectChats.first().innerText(),/Second conversation/);
  });
});

test('renaming rejects a title beyond the existing limit without modifying the chat',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Original name');
    await page.locator('#sendButton').click();
    await page.locator('#mainNavigation [data-screen="history"]').click();
    await page.locator('#historyList [data-session="rename-chat"]').click();
    const field=page.locator('#sessionBody input');
    await field.evaluate(el=>{el.value='x'.repeat(101);el.dispatchEvent(new Event('input',{bubbles:true}))});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await field.getAttribute('aria-invalid'),'true');
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].title),'Original name');
    await field.fill('New name');
    assert.equal(await field.getAttribute('aria-invalid'),null);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].title),'New name');
  });
});

test('generated tables align body cells and refresh accessible labels without rewriting answer text',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const root=window.KazFormat.render('| Left | Center | Right |\n| --- | :---: | ---: |\n| A | B | C |\n\n```\nexample\n```');
      document.body.append(root);
      const table=root.querySelector('.answer-table-scroll');
      window.KazI18n.set('en');window.KazFormat.refreshLabels(root);
      return {role:table.getAttribute('role'),label:table.getAttribute('aria-label'),align:[...table.querySelectorAll('td')].map(el=>el.style.textAlign),code:root.querySelector('pre code').textContent};
    });
    assert.equal(result.role,'region');
    assert.equal(result.label,'Scrollable table');
    assert.deepEqual(result.align,['','center','right']);
    assert.match(result.code,/example/);
  });
});


test('streaming and stopped previews retain the effort actually used by the request',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        const body=new ReadableStream({start(controller){
          controller.enqueue(new TextEncoder().encode('data: {"response":"Effort partial"}\n\n'));
          options.signal.addEventListener('abort',()=>controller.error(new DOMException('Aborted','AbortError')),{once:true});
        }});
        return Promise.resolve(new Response(body,{headers:{'content-type':'text/event-stream'}}));
      };
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#reasonToggle').click();
    await page.locator('#reasonMenu [data-reason="high"]').click();
    await page.locator('#messageInput').fill('Request');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.session-stream-answer')?.textContent.includes('Effort partial'));
    const effort=page.locator('#chatMessages .session-answer-effort');
    assert.equal(await effort.getAttribute('data-effort'),'high');
    await page.evaluate(()=>selectReason('low',true));
    assert.equal(await effort.getAttribute('data-effort'),'high');
    await page.locator('#sessionStop').click();
    assert.equal(await effort.getAttribute('data-effort'),'high');
    await page.evaluate(()=>{window.KazI18n.set('en');window.KazSession.refreshLocale()});
    assert.match(await effort.innerText(),/Selected reasoning level.*High/i);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
  });
});


test('formatted text keeps hard breaks, literal code delimiters and all model table cells',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const ticks=String.fromCharCode(96);
      const root=window.KazFormat.render('## C#\n\nName: A  \nAddress: B\\\nSignature: C\n\n'+ticks+ticks+' a'+ticks+'b '+ticks+ticks+'\n\n| A | B |\n|---|---|\n| one | two | extra |');
      return {title:root.querySelector('h2').textContent,breaks:root.querySelectorAll('p br').length,inline:root.querySelector('.answer-inline-code').textContent,cells:[...root.querySelectorAll('td')].map(el=>el.textContent)};
    });
    assert.equal(result.title,'C#');
    assert.equal(result.breaks,2);
    assert.equal(result.inline,'a'+String.fromCharCode(96)+'b');
    assert.deepEqual(result.cells,['one','two','extra']);
  });
});

test('retry controls are disabled during replacement and restored after cancellation',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);let calls=0;
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        if(++calls===1)return Promise.resolve(new Response(JSON.stringify({text:'Original answer'}),{headers:{'content-type':'application/json'}}));
        return Promise.resolve(new Response(new ReadableStream({start(controller){
          controller.enqueue(new TextEncoder().encode('data: {"response":"Replacement fragment"}\n\n'));
          options.signal.addEventListener('abort',()=>controller.error(new DOMException('Aborted','AbortError')),{once:true});
        }}),{headers:{'content-type':'text/event-stream'}}));
      };
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');
    await page.locator('#sendButton').click();
    const retry=page.locator('#chatMessages [data-session="retry-answer"]');
    await retry.waitFor();
    await retry.click();
    assert.equal(await retry.isDisabled(),true);
    await page.locator('#sessionStop').click();
    assert.equal(await retry.isEnabled(),true);
    assert.match(await page.locator('#chatMessages').innerText(),/Original answer/);
  });
});

test('a delta after the final reviewed result cannot be saved as a completed answer',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    const body='event: final\ndata: {"text":"Reviewed result"}\n\ndata: {"response":"INVALID_LATE_DELTA"}\n\nevent: done\ndata: {}\n\n';
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'
      ?route.fulfill({status:200,contentType:'text/event-stream',body})
      :route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    assert.match(await page.locator('#chatMessages').innerText(),/Reviewed result/);
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/INVALID_LATE_DELTA/);
  });
});


test('rich answer table preserves literal pipes and inline code rather than inventing columns',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const tick=String.fromCharCode(96),slash=String.fromCharCode(92);
      const root=window.KazFormat.render('| Example | Value |\n|---|---|\n| '+tick+'a | b'+tick+' | x'+slash+'|y |\n| trailing | end'+slash+'|');
      return [...root.querySelectorAll('tbody tr')].map(row=>[...row.cells].map(cell=>cell.textContent));
    });
    assert.deepEqual(result,[['a | b','x|y'],['trailing','end|']]);
  });
});

test('oversized personal instructions are rejected instead of silently truncated',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-40"]').click();
    const area=page.locator('#sessionBody textarea');
    await area.evaluate(el=>{el.value='x'.repeat(2001);el.dispatchEvent(new Event('input',{bubbles:true}))});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await area.getAttribute('aria-invalid'),'true');
    assert.equal((await area.inputValue()).length,2001);
    await area.fill('Valid instruction');
    assert.equal(await area.getAttribute('aria-invalid'),null);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#toolGroups [data-feature="tool-40"]').click();
    assert.equal(await area.inputValue(),'Valid instruction');
  });
});


test('project lists allow pin and rename without leaving the list or losing focus',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('First conversation');
    await page.locator('#sendButton').click();
    await page.locator('#sidebarPrimary').click();
    await page.locator('#messageInput').fill('Second conversation');
    await page.locator('#sendButton').click();
    await page.locator('#mainNavigation [data-screen="projects"]').click();
    const row=page.locator('#projectsWorkspace .session-project-chat-row').filter({hasText:'First conversation'});
    await row.locator('[data-session="pin-chat"]').click();
    assert.match(await page.locator('#projectsWorkspace .session-project-chat').first().innerText(),/First conversation/);
    assert.equal(await row.locator('[data-session="pin-chat"]').getAttribute('aria-pressed'),'true');
    assert.equal(await row.locator('[data-session="pin-chat"]').evaluate(el=>document.activeElement===el),true);
    await row.locator('[data-session="rename-chat"]').click();
    await page.locator('#sessionBody input').fill('Renamed conversation');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    const renamed=page.locator('#projectsWorkspace .session-project-chat-row').filter({hasText:'Renamed conversation'});
    assert.equal(await renamed.locator('[data-session="rename-chat"]').evaluate(el=>document.activeElement===el),true);
    await page.locator('#mainNavigation [data-screen="history"]').click();
    assert.match(await page.locator('#historyList .session-chat-name').first().innerText(),/Renamed conversation/);
  });
});

test('unfinished block formula does not consume the next heading or code block',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const root=window.KazFormat.render('$$ x+1\n\n## Next section\n\n~~~js\nconst a = 1;\n~~~');
      return {heading:root.querySelector('h2')?.textContent,code:root.querySelector('pre code')?.textContent,first:root.firstElementChild.textContent};
    });
    assert.equal(result.heading,'Next section');
    assert.equal(result.code,'const a = 1;');
    assert.equal(result.first,'$$ x+1');
  });
});


test('direct translation displays literal formatting and document retains source line breaks',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    const translation='  Price: $5 and $10\n\n**literal**\n  End\n';
    const document='Name: A\nAddress: B\n\n## Signature\nDate: C\nName: D';
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      const question=route.request().postDataJSON().messages.at(-1).content;
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:question.startsWith('Translate')||question==='Correct the translation'||question==='A new topic'?translation:document})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Translate the following text into English. Preserve meaning, names, and formatting. Return only the translation.\n\nSource');
    await page.locator('#sendButton').click();
    const result=page.locator('#chatMessages .rich-answer').last();
    await result.waitFor();
    assert.equal(await result.textContent(),translation);
    assert.equal(await result.evaluate(el=>getComputedStyle(el).whiteSpace),'pre-wrap');
    assert.equal(await result.locator('strong,.answer-math').count(),0);
    await page.locator('#messageInput').fill('Correct the translation');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelectorAll('#chatMessages .rich-answer').length===2);
    assert.equal(await result.textContent(),translation);
    assert.equal(await result.locator('strong,.answer-math').count(),0);
    await page.locator('#messageInput').fill('Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:\n\nSource');
    await page.locator('#sendButton').click();
    await page.locator('#chatMessages .rich-answer h2').waitFor();
    assert.equal(await result.locator('p br').count(),2);
    assert.equal(await result.locator('h2').textContent(),'Signature');
    await page.locator('#messageInput').fill('Make it more formal');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelectorAll('#chatMessages .rich-answer').length===4);
    assert.equal(await result.locator('p br').count(),2);
    await page.locator('#messageInput').fill('A new topic');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelectorAll('#chatMessages .rich-answer').length===5);
    assert.equal(await result.locator('strong').textContent(),'literal');
    assert.equal(await page.locator('#chatMessages .rich-answer').nth(1).textContent(),translation);
  });
});

test('completed code blocks download contents with safe names and no BOM',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),ticks=String.fromCharCode(96).repeat(3);
    const first='def greet():\n    return "hello"';
    const answer=ticks+'python\n'+first+'\n'+ticks+'\n\n'+ticks+'../../bad\nplain\n'+ticks+'\n\n'+ticks+'js\nunfinished';
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'
      ?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:answer})})
      :route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Show code');
    await page.locator('#sendButton').click();
    const controls=page.locator('#chatMessages .answer-code-download');
    await controls.first().waitFor();
    assert.equal(await controls.count(),2);
    assert.equal(await page.locator('#chatMessages .answer-code-block').count(),3);
    assert.equal(await page.locator('#chatMessages .answer-code-block').last().locator('code').textContent(),'unfinished');
    for(const [index,name,value] of [[0,'Kaz-AI-code-1.py',first],[1,'Kaz-AI-code-2.txt','plain']]){
      const pending=page.waitForEvent('download');
      await controls.nth(index).click();
      const file=await pending;
      assert.equal(file.suggestedFilename(),name);
      assert.equal(readFileSync(await file.path(),'utf8'),value);
    }
    await page.evaluate(()=>{window.KazI18n.set('en');window.KazSession.refreshLocale()});
    assert.equal(await controls.first().innerText(),'Download code');
  });
});

// Browser and Worker must agree on the deliberately narrow revision classifier.
test('client and Worker use the same text task revision classifier',()=>{
  const server=readFileSync('src/index.js','utf8');
  const client=readFileSync('public/session.js','utf8');
  const extract=(source,end)=>source.slice(source.indexOf('function helperKind(question)'),source.indexOf(end)).trim().split('\n').map(line=>line.trim()).join('\n');
  assert.equal(extract(client,'const isExplicitTextTask='),extract(server,'function missingHelperResult(messages)'));
  const guard=(source,end)=>source.slice(source.indexOf('function missingHelperResult(messages)'),source.indexOf(end)).trim().split('\n').map(line=>line.trim()).join('\n');
  assert.equal(guard(client,'function buildRequestHistory(messages'),guard(server,'function auditKind(input)'));
});

test('context compression never resurrects a retired text tool mode',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests.push(route.request().postDataJSON());
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'**Reply '+requests.length+'**'})});
    });
    await page.goto('https://kaz-ai.test/');
    let expected=0;
    const send=async text=>{
      expected++;
      await page.locator('#messageInput').fill(text);
      await page.locator('#sendButton').click();
      await page.waitForFunction(n=>document.querySelectorAll('#chatMessages .rich-answer').length===n,expected);
      await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    };
    const task='Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.\n\nOriginal source';
    await send(task);
    await send('New topic about a garden');
    for(let i=0;i<9;i++)await send('Make it shorter');
    const last=requests.at(-1);
    assert.equal(last.messages.at(-1).content,'Make it shorter');
    assert.ok(last.messages.length<=16);
    assert.ok(new TextEncoder().encode(JSON.stringify(last)).length<=50000);
    assert.ok(!last.messages.some(m=>m.content===task)||last.messages.some(m=>m.content==='New topic about a garden'));
    assert.equal(await page.locator('#chatMessages .rich-answer').last().locator('strong').textContent(),'Reply 11');
    assert.equal(await page.locator('#chatMessages .rich-answer').first().textContent(),'**Reply 1**');
  });
});
test('indented code fence is preserved and code scroll region is keyboard accessible',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const tick=String.fromCharCode(96).repeat(3),source='first\n    '+tick+'\nlast';
      const root=window.KazFormat.render(tick+'text\n'+source+'\n'+tick,{downloadCode:()=>{}});
      document.body.append(root);
      const pre=root.querySelector('pre');
      pre.focus();
      const focused=document.activeElement===pre;
      window.KazI18n.set('en');window.KazFormat.refreshLabels(root);
      const value={text:pre.textContent,downloads:root.querySelectorAll('.answer-code-download').length,focused,label:pre.getAttribute('aria-label'),role:pre.getAttribute('role')};
      root.remove();
      return value;
    });
    assert.equal(result.text,'first\n    '+String.fromCharCode(96).repeat(3)+'\nlast');
    assert.equal(result.downloads,1);
    assert.equal(result.focused,true);
    assert.equal(result.label,'Code');
    assert.equal(result.role,'region');
  });
});

test('rename tool reveals its saved chat even when a previous search hides the new name',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Original message');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="rename-chat"]').click();
    await page.locator('#sessionBody input').fill('Original title');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#historySearch').fill('Original title');
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-4"]').click();
    await page.locator('#sessionBody input').fill('Renamed title');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#view-history').isVisible(),true);
    assert.equal(await page.locator('#historySearch').inputValue(),'');
    assert.equal(await page.locator('#sessionClearSearch').isHidden(),true);
    const row=page.locator('#historyList .session-chat-row');
    assert.match(await row.innerText(),/Renamed title/);
    assert.equal(await row.locator('[data-session="rename-chat"]').evaluate(el=>el===document.activeElement),true);
  });
});
test('retry completion and error move focus away from hidden Stop',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);let calls=0;
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        calls++;
        if(calls===1)return Promise.resolve(new Response(JSON.stringify({text:'First answer'}),{headers:{'content-type':'application/json'}}));
        return new Promise(resolve=>{window.finishTestRequest=()=>resolve(new Response(JSON.stringify(calls===2?{text:'Second answer'}:{code:'AI_UNAVAILABLE'}),{status:calls===2?200:503,headers:{'content-type':'application/json'}}))});
      };
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');
    await page.locator('#sendButton').click();
    const retry=page.locator('#chatMessages [data-session="retry-answer"]');
    await retry.waitFor();await retry.click();
    await page.waitForFunction(()=>typeof window.finishTestRequest==='function');
    assert.equal(await page.locator('#sessionStop').evaluate(el=>el===document.activeElement),true);
    await page.evaluate(()=>window.finishTestRequest());
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await page.locator('#messageInput').evaluate(el=>el===document.activeElement),true);
    await retry.click();
    await page.evaluate(()=>window.finishTestRequest());
    await page.waitForFunction(()=>document.querySelector('#sessionRetry').hidden===false&&document.querySelector('#sessionStop').hidden);
    assert.equal(await page.locator('#sessionRetry').evaluate(el=>el===document.activeElement),true);
  });
});
test('focused rich answer control survives a later answer redraw',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),tick=String.fromCharCode(96).repeat(3);
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(first=>{
      const original=window.fetch.bind(window);let calls=0;
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        if(++calls===1)return Promise.resolve(new Response(JSON.stringify({text:first}),{headers:{'content-type':'application/json'}}));
        return new Promise(resolve=>{window.finishRichRequest=()=>resolve(new Response(JSON.stringify({text:'Next answer'}),{headers:{'content-type':'application/json'}}))});
      };
    },tick+'js\n'+'x'.repeat(300)+'\n'+tick);
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Code');await page.locator('#sendButton').click();
    await page.locator('#chatMessages .answer-code-block pre').waitFor();
    await page.locator('#messageInput').fill('Next');await page.locator('#sendButton').click();
    const pre=page.locator('#chatMessages .answer-code-block pre');
    const offset=await pre.evaluate(el=>{el.focus();el.scrollLeft=100;return el.scrollLeft});
    await page.waitForFunction(()=>typeof window.finishRichRequest==='function');
    await page.evaluate(()=>window.finishRichRequest());
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await pre.evaluate(el=>el===document.activeElement),true);
    assert.equal(await pre.evaluate(el=>el.scrollLeft),offset);
  });
});

test('open text helpers recalculate their capacity when the interface language changes',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const source='  Source '+id+'\n';
      await field.fill(source);
      if(id===22)await page.locator('#sessionBody select').selectOption('ja');
      const before=Number(await field.getAttribute('maxlength'));
      await page.evaluate(()=>selectLanguage('en',true));
      const after=Number(await field.getAttribute('maxlength'));
      assert.notEqual(before,after);
      assert.equal(await field.inputValue(),source);
      if(id===22)assert.equal(await page.locator('#sessionBody select').inputValue(),'ja');
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.ok((await page.locator('#messageInput').inputValue()).endsWith(source));
      await page.locator('#messageInput').fill('');
      await page.evaluate(()=>selectLanguage('ru',true));
      await page.locator('#mainNavigation [data-screen="tools"]').click();
    }
  });
});
test('personal instructions distinguish applied text from an unsaved draft in the modal and settings',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    const tool=page.locator('#toolGroups [data-feature="tool-40"]');
    await tool.click();
    const field=page.locator('#sessionBody textarea'),status=page.locator('#sessionInstructionsState');
    await field.fill('Applied');
    assert.match(await status.innerText(),/0 \/ 2000.*Есть неприменённые изменения/);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await tool.click();
    assert.match(await status.innerText(),/7 \/ 2000/);
    await field.fill('Draft');
    await page.evaluate(()=>selectLanguage('en',true));
    assert.match(await status.innerText(),/Applied instructions: 7 \/ 2000.*Unapplied changes/);
    assert.equal(await field.inputValue(),'Draft');
    await page.keyboard.press('Escape');
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="personal"]').click();
    assert.match(await page.locator('#sessionInstructionsSummary').innerText(),/7 \/ 2000.*Unapplied changes/);
  });
});

test('a reply reporting the wrong reasoning level is not saved and can be retried',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      const effort=route.request().postDataJSON().effort;
      const wrong=effort==='high'?'low':'high';
      calls++;
      if(calls===1)return route.fulfill({status:200,contentType:'text/event-stream',headers:{'x-kaz-ai-reasoning-effort':wrong},body:'data: {"response":"Wrong stream"}\n\nevent: done\ndata: {}\n\n'});
      if(calls===2)return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Wrong JSON',effort:wrong})});
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Correct answer',effort})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    const retry=page.locator('#sessionRetry');
    for(let n=1;n<=2;n++){
      await retry.waitFor({state:'visible'});
      await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
      assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
      assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/Wrong stream|Wrong JSON/);
      await retry.click();
    }
    await page.waitForFunction(()=>document.querySelector('#chatMessages').textContent.includes('Correct answer'));
    assert.equal(calls,3);
  });
});

test('oversized previous text-tool result cannot silently become a truncated revision',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    const huge='First '+('x'.repeat(21000))+' Last';
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests.push(route.request().postDataJSON());
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:requests.length===1?huge:'New translation'})});
    });
    await page.goto('https://kaz-ai.test/');
    const task='Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.\n\nOriginal source';
    const input=page.locator('#messageInput');
    await input.fill(task);await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#chatMessages .rich-answer'));
    await input.fill('Correct the translation');await page.locator('#sendButton').click();
    assert.equal(await input.inputValue(),'Correct the translation');
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),2);
    assert.equal(requests.length,1);
    await input.fill('Translate it into English instead');await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages').textContent.includes('New translation'));
    assert.equal(requests.length,2);
    assert.equal(requests[1].messages[0].content,task);
  });
});

test('direct history rename keeps an unchanged multiline title and reveals a changed title under a title-only filter',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('First line\nSecond line');
    await page.locator('#sendButton').click();
    const original=await page.evaluate(()=>window.KazSession.snapshot().threads[0].title);
    assert.equal(original,'First line\nSecond line');
    await page.locator('#mainNavigation [data-screen="history"]').click();
    const rename=page.locator('#historyList [data-session="rename-chat"]');
    await rename.click();
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].title),original);
    await rename.click();
    await page.locator('#sessionBody input').fill('Unique title');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#historySearch').fill('Unique title');
    await rename.click();
    await page.locator('#sessionBody input').fill('Changed title');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#historySearch').inputValue(),'');
    assert.match(await page.locator('#historyList .session-chat-name').innerText(),/Changed title/);
    assert.equal(await rename.evaluate(el=>document.activeElement===el),true);
    await page.locator('#historySearch').fill('First line');
    await rename.click();
    await page.locator('#sessionBody input').fill('Another title');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#historySearch').inputValue(),'First line');
  });
});
test('rating controls show localized labels and retain local selection after language change',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'AI response'})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');
    await page.locator('#sendButton').click();
    const up=page.locator('#chatMessages [data-session="rate-up"]'),down=page.locator('#chatMessages [data-session="rate-down"]');
    await up.click();
    assert.equal(await up.getAttribute('aria-pressed'),'true');
    await page.evaluate(()=>selectLanguage('de',true));
    assert.equal(await up.getAttribute('title'),'Positive Antwortbewertung');
    assert.equal(await up.getAttribute('aria-label'),'Positive Antwortbewertung');
    assert.equal(await up.getAttribute('aria-pressed'),'true');
    await down.click();
    assert.equal(await down.getAttribute('aria-pressed'),'true');
    assert.equal(await up.getAttribute('aria-pressed'),'false');
    await down.click();
    assert.equal(await down.getAttribute('aria-pressed'),'false');
  });
});

test('personal instructions use a spacious editor and keep other session dialogs compact',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    const tool=page.locator('#toolGroups [data-feature="tool-40"]');
    await tool.click();
    const overlay=page.locator('#sessionOverlay'),dialog=overlay.locator('.session-dialog'),field=dialog.locator('textarea');
    const desktop=await field.boundingBox(),desktopDialog=await dialog.boundingBox();
    assert.ok(desktopDialog.width>=800,'Wide personal instructions dialog');
    assert.ok(desktop.width>=730&&desktop.height>=280,'Spacious writing area: '+JSON.stringify(desktop));
    assert.equal(await field.getAttribute('maxlength'),'2000');
    const draft=Array.from({length:22},(_,n)=>'Instruction '+(n+1)+': preserve the original text.').join('\n');
    await field.fill(draft);
    for(const size of [{width:390,height:844},{width:800,height:390},{width:1024,height:500}]){
      await page.setViewportSize(size);
      await page.waitForFunction(({width,height})=>innerWidth===width&&innerHeight===height,size);
      const bounds=await dialog.boundingBox(),editor=await field.boundingBox();
      assert.ok(bounds.x>=-1&&bounds.y>=-1&&bounds.x+bounds.width<=size.width+1&&bounds.y+bounds.height<=size.height+1,JSON.stringify({size,bounds}));
      assert.ok(editor.width>240&&editor.height>=120,JSON.stringify({size,editor}));
      assert.equal(await field.inputValue(),draft);
    }
    await dialog.locator('[data-session="dialog-save"]').click();
    assert.equal(await overlay.isHidden(),true);
    await page.setViewportSize({width:1280,height:820});
    await tool.click();
    assert.equal(await field.inputValue(),draft);
    await page.locator('#sessionClose').click();
    await page.locator('#toolGroups [data-feature="tool-22"]').click();
    assert.ok((await dialog.boundingBox()).width<=461,'Translation dialog keeps its original width');
    assert.notEqual(await overlay.getAttribute('data-dialog'),'instructions');
  });
});

test('chat name errors remain visible, localize and can be cancelled without changing the name',async()=>{
  await withPage(async page=>{
    await page.locator('#messageInput').fill('Original chat');await page.locator('#sendButton').click();
    await page.locator('#mainNavigation [data-screen="history"]').click();
    const rename=page.locator('#historyList [data-session="rename-chat"]');
    await rename.click();
    const field=page.locator('#sessionBody input'),error=page.locator('#sessionNameError'),save=page.locator('#sessionBody [data-session="dialog-save"]');
    await field.fill('\u200b   ');await save.click();
    assert.equal(await error.innerText(),'Введите название.');
    assert.equal(await field.getAttribute('aria-invalid'),'true');
    await page.evaluate(()=>selectLanguage('de',true));
    assert.equal(await error.innerText(),'Gib einen Namen ein.');
    await field.fill('New title');
    assert.equal(await error.isHidden(),true);
    await page.locator('#sessionBody [data-session="dialog-close"]').click();
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].title),'Original chat');
    assert.equal(await rename.evaluate(el=>el===document.activeElement),true);
    await rename.click();
    await field.evaluate(el=>{el.value='x'.repeat(101);el.dispatchEvent(new Event('input',{bubbles:true}))});
    await save.click();
    assert.equal(await error.innerText(),'Der Name darf höchstens 100 Zeichen lang sein.');
    await field.fill('New title');await field.press('Enter');
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].title),'New title');
  });
});
test('background AI completion does not jump the history scroll or interrupt a rename draft',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);let calls=0;
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        if(++calls<9)return Promise.resolve(new Response(JSON.stringify({text:'Answer'}),{headers:{'content-type':'application/json'}}));
        return new Promise(resolve=>{window.finishHistoryRequest=()=>resolve(new Response(JSON.stringify({text:'Final answer'}),{headers:{'content-type':'application/json'}}))});
      };
    });
    await page.goto('https://kaz-ai.test/');
    for(let n=1;n<=9;n++){
      if(n>1)await page.locator('#sidebarPrimary').click();
      await page.locator('#messageInput').fill('Conversation '+n);
      await page.locator('#sendButton').click();
      if(n<9)await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#chatMessages .rich-answer'));
    }
    await page.waitForFunction(()=>typeof window.finishHistoryRequest==='function');
    await page.locator('#mainNavigation [data-screen="history"]').click();
    const rows=page.locator('#historyList .session-chat-row');
    await rows.nth(4).locator('[data-session="rename-chat"]').click();
    const field=page.locator('#sessionBody input');
    await field.fill('Unsent name');
    const before=await page.locator('#mainContent').evaluate(el=>{el.scrollTop=180;return el.scrollTop});
    assert.ok(before>0);
    await page.evaluate(()=>window.finishHistoryRequest());
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await field.inputValue(),'Unsent name');
    assert.equal(await field.evaluate(el=>document.activeElement===el),true);
    assert.ok(Math.abs(await page.locator('#mainContent').evaluate(el=>el.scrollTop)-before)<=2);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok(await page.locator('#historyList .session-chat-name').filter({hasText:'Unsent name'}).isVisible());
  });
});

test('all three text helpers return safely to an existing composer draft and preserve the source',async()=>{
  await withPage(async page=>{
    const input=page.locator('#messageInput');
    for(const id of [22,23,24]){
      const original='Unsent message '+id,source='  Tool source '+id+'\n';
      await input.fill(original);
      await page.locator('.sidebar [data-screen="tools"]').click();
      const tool=page.locator('#toolGroups [data-feature="tool-'+id+'"]');
      await tool.click();
      const field=page.locator('#sessionBody textarea'),conflict=page.locator('#sessionHelperDraftConflict');
      await field.fill(source);
      if(id===22)await page.locator('#sessionBody select').selectOption('ja');
      assert.equal(await conflict.isVisible(),true);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      const back=conflict.locator('button');
      assert.equal(await back.evaluate(el=>el===document.activeElement),true);
      await page.evaluate(()=>selectLanguage('de',true));
      assert.equal(await back.innerText(),'Zum Entwurf zurückkehren');
      await back.click();
      assert.equal(await input.inputValue(),original);
      assert.equal(await input.evaluate(el=>el===document.activeElement),true);
      await input.fill('');
      await page.locator('.sidebar [data-screen="tools"]').click();
      await tool.click();
      assert.equal(await conflict.isHidden(),true);
      assert.equal(await field.inputValue(),source);
      if(id===22)assert.equal(await page.locator('#sessionBody select').inputValue(),'ja');
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.ok((await input.inputValue()).endsWith(source));
      await input.fill('');
      await page.evaluate(()=>selectLanguage('ru',true));
    }
  });
});
test('stream progress on a different screen does not move its scroll position',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.evaluate(()=>{
      const enc=new TextEncoder();
      window.fetch=async()=>new Response(new ReadableStream({start(c){
        c.enqueue(enc.encode('data: {"response":"Start"}\n\n'));
        window.advanceTestStream=()=>c.enqueue(enc.encode('event: progress\ndata: {"message":"Test progress"}\n\n'));
        window.finishTestStream=()=>{c.enqueue(enc.encode('data: {"response":" end"}\n\nevent: done\ndata: {}\n\n'));c.close()};
      }}),{headers:{"content-type":"text/event-stream"}});
    });
    await page.locator('#messageInput').fill('Streaming question');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Start'));
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    const before=await page.locator('#mainContent').evaluate(el=>{
      el.scrollTop=Math.max(0,el.scrollHeight-el.clientHeight-75);return el.scrollTop
    });
    assert.ok(before>0);
    await page.evaluate(()=>window.advanceTestStream());
    await page.waitForFunction(()=>document.querySelector('#statusBanner').textContent==='Test progress');
    assert.ok(Math.abs(await page.locator('#mainContent').evaluate(el=>el.scrollTop)-before)<=2);
    await page.evaluate(()=>window.finishTestStream());
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.ok(Math.abs(await page.locator('#mainContent').evaluate(el=>el.scrollTop)-before)<=2);
  });
});

test('text-tool revisions after a failed answer preserve the draft and require a completed result',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests.push(route.request().postDataJSON());
      return route.fulfill(requests.length===1?{status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE'})}
        :{status:200,contentType:'application/json',body:JSON.stringify({text:'Complete translation'})});
    });
    await page.goto('https://kaz-ai.test/');
    const task='Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.\n\nOriginal source';
    const input=page.locator('#messageInput');
    await input.fill(task);await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    await input.fill('Correct the translation');await page.locator('#sendButton').click();
    assert.equal(await input.inputValue(),'Correct the translation');
    assert.equal(requests.length,1);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#chatMessages .rich-answer'));
    assert.equal(await input.inputValue(),'Correct the translation');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===4);
    assert.equal(requests.length,3);
    assert.equal(requests[2].messages.at(-2).content,'Complete translation');
  });
});

test('automatic language is first and Arabic changes text without mirroring the interface',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('ru');
    const menuOrder=()=>page.locator('#languageMenu [data-language]').evaluateAll(nodes=>nodes.map(n=>n.dataset.language));
    const selectOrder=()=>page.locator('#innerLanguage option').evaluateAll(nodes=>nodes.map(n=>n.value));
    const expected=['auto','ru','kk','en','pt','es','fr','ar','zh','ko','ja','de','it','tr','pl','hi','vi','id'];
    assert.deepEqual(await menuOrder(),expected);
    assert.deepEqual(await selectOrder(),expected);
    await page.locator('#settingsNavigation [data-is-tab="account"]').click();
    const layout=()=>page.evaluate(()=>Object.fromEntries(['#sidebar','.main-area','.topbar-actions','.composer-region','#internalSettingsRoot'].map(selector=>{
      const el=document.querySelector(selector),r=el.getBoundingClientRect();
      return [selector,{left:Math.round(r.left),right:Math.round(r.right),direction:getComputedStyle(el).direction}];
    })));
    const before=await layout();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="ar"]').click();
    assert.equal(await page.locator('html').getAttribute('lang'),'ar');
    assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
    const after=await layout();
    // Translated language names can change the width of the topbar controls.
    // Their right edge and the major containers must stay in the same places.
    for(const selector of ['#sidebar','.main-area','.composer-region','#internalSettingsRoot']){
      assert.deepEqual(after[selector],before[selector],selector);
    }
    assert.equal(after['.topbar-actions'].right,before['.topbar-actions'].right);
    assert.equal(await page.locator('#pageTitle').innerText(),'الإعدادات');
    const name=page.locator('[data-is-panel="account"] .is-row strong').first();
    assert.equal(await name.innerText(),'الاسم');
    assert.equal(await name.evaluate(el=>getComputedStyle(el).unicodeBidi),'plaintext');
    assert.equal(await page.locator('#messageInput').getAttribute('dir'),'auto');
    assert.equal(await page.locator('#messageInput').getAttribute('placeholder'),'اكتب رسالة...');
    await page.locator('#messageInput').fill('مرحبا Kaz AI 123');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'مرحبا Kaz AI 123');
    assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
    assert.deepEqual(await menuOrder(),expected);
  });
});

test('Arabic settings text stays at the original physical alignment without moving controls',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#innerLanguage').selectOption('ru');
    const read=()=>page.evaluate(()=>{
      const anchors=['#settingsHeading','#view-settings .panel-heading p','[data-is-panel="general"] h3','[data-is-panel="general"] .is-row p','[data-is-panel="general"] .is-footnote'];
      const controls=['#sidebar','.main-area','#innerLanguage','#languageToggle','#sendButton','#internalSettingsRoot'];
      const rect=el=>el.getBoundingClientRect();
      return {
        texts:anchors.map(selector=>{
          const el=document.querySelector(selector),range=document.createRange();
          range.selectNodeContents(el);
          return {selector,offset:range.getBoundingClientRect().left-rect(el).left};
        }),
        controls:controls.map(selector=>{
          const el=document.querySelector(selector),r=rect(el);
          return {selector,right:r.right,direction:getComputedStyle(el).direction};
        }),
        noteAlign:getComputedStyle(document.querySelector('#composerNote')).textAlign
      };
    });
    const before=await read();
    await page.locator('#innerLanguage').selectOption('ar');
    const after=await read();
    assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
    for(let k=0;k<before.texts.length;k++){
      assert.ok(Math.abs(before.texts[k].offset)<2,before.texts[k].selector+' Russian baseline');
      assert.ok(Math.abs(after.texts[k].offset)<2,after.texts[k].selector+' Arabic text moved');
    }
    for(let k=0;k<before.controls.length;k++){
      assert.ok(Math.abs(before.controls[k].right-after.controls[k].right)<2,before.controls[k].selector+' moved');
      assert.equal(after.controls[k].direction,'ltr',after.controls[k].selector);
    }
    assert.equal(after.noteAlign,before.noteAlign);
    assert.equal(await page.locator('#settingsHeading').innerText(),'الإعدادات');
    assert.equal(await page.locator('#view-settings .eyebrow').innerText(),'مساحتك الشخصية');
    assert.match(await page.locator('[data-is-panel="general"]').innerText(),/محادثة مؤقتة/);
    assert.match(await page.locator('#composerNote').innerText(),/السجل مؤقت/);
    await page.locator('#settingsNavigation [data-is-tab="account"]').click();
    const name=page.locator('[data-is-panel="account"] .is-row p').first();
    assert.ok(await name.evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return Math.abs(r.getBoundingClientRect().left-el.getBoundingClientRect().left)<2}));
    await page.locator('#messageInput').fill('مرحبا Kaz AI 123');
    assert.equal(await page.locator('#messageInput').getAttribute('dir'),'auto');
    assert.equal(await page.locator('#messageInput').inputValue(),'مرحبا Kaz AI 123');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="ru"]').click();
    assert.equal(await page.locator('#settingsHeading').innerText(),'Настройки');
    assert.equal(await page.locator('#messageInput').inputValue(),'مرحبا Kaz AI 123');
  });
});

test('malformed API error messages cannot corrupt status and retry is disabled during composition',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;
      return route.fulfill(calls===1?{status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:{invalid:true}})}
        :{status:200,contentType:'application/json',body:JSON.stringify({text:'Recovered answer'})});
    });
    await page.goto('https://kaz-ai.test/');
    const input=page.locator('#messageInput'),retry=page.locator('#sessionRetry');
    await input.fill('Test request');await page.locator('#sendButton').click();
    await retry.waitFor({state:'visible'});
    assert.doesNotMatch(await page.locator('#statusBanner').innerText(),/\[object Object\]/);
    await input.fill('مرحبا Kaz AI');
    await input.dispatchEvent('compositionstart');
    assert.equal(await retry.isDisabled(),true);
    await retry.dispatchEvent('click');
    assert.equal(calls,1);
    assert.equal(await input.inputValue(),'مرحبا Kaz AI');
    await input.dispatchEvent('compositionend');
    assert.equal(await retry.isEnabled(),true);
    await retry.click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Recovered answer'));
    assert.equal(calls,2);
    assert.equal(await input.inputValue(),'مرحبا Kaz AI');
  });
});

test('failed regeneration preserves a rating, re-enables Retry before focus, and successful replacement clears it',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;
      return route.fulfill(calls===2?{status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Try again'})}
        :{status:200,contentType:'application/json',body:JSON.stringify({text:calls===1?'First answer':'Replacement answer'})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Rate this answer');
    await page.locator('#sendButton').click();
    const up=page.locator('#chatMessages [data-session="rate-up"]'),retryAnswer=page.locator('#chatMessages [data-session="retry-answer"]');
    await up.click();
    await retryAnswer.focus();
    await retryAnswer.press('Enter');
    const retry=page.locator('#sessionRetry');
    await retry.waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await retry.isEnabled(),true);
    assert.equal(await retry.evaluate(el=>el===document.activeElement),true);
    assert.equal(await up.getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('#chatMessages').innerText(),/First answer/);
    await retry.click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#chatMessages')?.textContent.includes('Replacement answer'));
    assert.equal(await up.getAttribute('aria-pressed'),'false');
    assert.equal(await page.locator('#chatMessages [data-session="rate-down"]').getAttribute('aria-pressed'),'false');
    assert.equal(calls,3);
  });
});

test('non-object stream packet cannot be followed by an apparently successful saved reply',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;
      const body=calls===1?'data: {"response":"Partial answer"}\n\ndata: null\n\nevent: done\ndata: {}\n\n':'data: {"response":"Complete answer"}\n\nevent: done\ndata: {}\n\n';
      return route.fulfill({status:200,contentType:'text/event-stream',body});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Test stream');await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    assert.equal(await page.locator('.session-stream-interrupted').isVisible(),true);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===2);
    assert.equal(calls,2);
    assert.equal(await page.locator('.session-stream-interrupted').count(),0);
  });
});


test('invalid progress after final does not replace a complete rated answer',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;
      if(calls===1)return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Original result'})});
      const body='event: final\ndata: {"text":"Unconfirmed replacement"}\n\nevent: progress\ndata: {"message":"Unexpected late status"}\n\nevent: done\ndata: {}\n\n';
      return route.fulfill({status:200,contentType:'text/event-stream',body});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    const down=page.locator('#chatMessages [data-session="rate-down"]');await down.click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-13"]').click();
    assert.equal(await down.evaluate(el=>el===document.activeElement),true);
    await page.locator('#chatMessages [data-session="retry-answer"]').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await down.getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('#chatMessages').innerText(),/Original result/);
    assert.equal(await page.locator('.session-stream-interrupted').isVisible(),true);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),2);
  });
});

test('leaving a temporary conversation drops its text and rating before a new normal request',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests.push(route.request().postDataJSON());
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Result '+requests.length})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('Private example');await page.locator('#sendButton').click();
    await page.locator('#chatMessages [data-session="rate-up"]').click();
    await page.evaluate(()=>{window.privateMessagesForTest=state.chat});
    await page.evaluate(()=>newChat());
    assert.equal(await page.evaluate(()=>window.privateMessagesForTest.length),0);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
    await page.locator('#messageInput').fill('Normal example');await page.locator('#sendButton').click();
    await page.locator('#chatMessages [data-session="rate-up"]').waitFor();
    assert.equal(await page.locator('#chatMessages [data-session="rate-up"]').getAttribute('aria-pressed'),'false');
    assert.deepEqual(requests[1].messages,[{role:'user',content:'Normal example'}]);
  });
});


test('malformed delta data cannot turn partial text into a completed AI answer',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;
      const body=calls===1?'data: {"response":"Partial"}\n\ndata: {"response":42}\n\nevent: done\ndata: {}\n\n':'data: {"response":"Recovered"}\n\nevent: done\ndata: {}\n\n';
      return route.fulfill({status:200,contentType:'text/event-stream',body});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===2);
    assert.equal(calls,2);
  });
});

test('native theme labels update without replacing the selected appearance',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#innerTheme').selectOption('ocean');
    await page.evaluate(()=>selectLanguage('ja',true));
    assert.equal(await page.locator('#innerTheme option:checked').innerText(),'海');
    assert.equal(await page.locator('#innerTheme').inputValue(),'ocean');
    await page.evaluate(()=>selectLanguage('ar',true));
    assert.equal(await page.locator('#innerTheme option:checked').innerText(),'المحيط');
    assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
    assert.equal(await page.locator('body').getAttribute('data-kaz-theme'),'ocean');
  });
});


test('native navigation titles follow selected locale while user text remains intact',async()=>{
  await withPage(async page=>{
    await page.locator('.sidebar [data-screen="tools"]').click();
    for(const [locale,title] of [['ja','ツール'],['de','Werkzeuge'],['ar','الأدوات'],['ru','Инструменты']]){
      await page.evaluate(l=>selectLanguage(l,true),locale);
      assert.equal(await page.locator('#pageTitle').innerText(),title);
      assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
    }
  });
});

test('model access and availability errors keep distinct retryable messages',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;
      const code=calls===1?'AI_MODEL_ACCESS_DENIED':'AI_MODEL_UNAVAILABLE';
      return route.fulfill({status:200,contentType:'text/event-stream',body:'event: error\ndata: '+JSON.stringify({code,message:'Provider unavailable'})+'\n\n'});
    });
    await page.goto('https://kaz-ai.test/');await page.evaluate(()=>selectLanguage('en',true));
    await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    const retry=page.locator('#sessionRetry');await retry.waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.match(await page.locator('#statusBanner').innerText(),/does not permit/);
    await retry.click();await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#statusBanner').textContent.includes('currently unavailable'));
    assert.equal(calls,2);
  });
});


test('all three text tools import BOM-marked UTF-16 without sending or losing source text',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    const value='  Қазақша / 日本語 / code\n';
    const little=Buffer.from(value,'utf16le');
    const big=Buffer.from(little).swap16();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea'),picker=page.locator('#sessionBody input[type="file"]');
      for(const bytes of [Buffer.concat([Buffer.from([255,254]),little]),Buffer.concat([Buffer.from([254,255]),big])]){
        await field.fill('');
        await picker.setInputFiles({name:'source.txt',mimeType:'text/plain',buffer:bytes});
        await page.waitForFunction(v=>document.querySelector('#sessionBody textarea')?.value===v,value);
        assert.equal(await page.locator('#messageInput').inputValue(),'');
      }
      await field.fill('');
      await picker.setInputFiles({name:'invalid.txt',mimeType:'text/plain',buffer:Buffer.from([255,254,0,0,65,0,0,0])});
      await page.waitForFunction(()=>!document.querySelector('#sessionHelperImportError').hidden);
      assert.equal(await field.inputValue(),'');
      await field.press('Escape');
    }
  });
});

test('keyboard rating navigation does not vote until explicit activation',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Response'})}):route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    const up=page.locator('#chatMessages [data-session="rate-up"]'),down=page.locator('#chatMessages [data-session="rate-down"]');
    await up.focus();await page.keyboard.press('ArrowRight');
    assert.equal(await down.evaluate(el=>document.activeElement===el),true);
    assert.equal(await down.getAttribute('aria-pressed'),'false');await page.keyboard.press('Space');
    assert.equal(await down.getAttribute('aria-pressed'),'true');await page.keyboard.press('Home');
    assert.equal(await up.evaluate(el=>document.activeElement===el),true);
    assert.equal(await down.getAttribute('aria-pressed'),'true');
    await page.evaluate(()=>selectLanguage('ja',true));
    assert.equal(await page.locator('#chatMessages .session-message-actions').getAttribute('aria-label'),'回答の操作');
  });
});

test('known JSON and SSE model errors use the same localized client status',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_MODEL_UNAVAILABLE',message:'Provider message',incidentId:'a1b2c3d4e5f6'})});
    });
    await page.goto('https://kaz-ai.test/');await page.evaluate(()=>selectLanguage('en',true));
    await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();await page.locator('#sessionRetry').waitFor();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.match(await page.locator('#statusBanner').innerText(),/currently unavailable/);
    assert.match(await page.locator('#statusBanner').innerText(),/a1b2c3d4e5f6/);
    assert.equal(await page.evaluate(()=>window.KazSession.usageSnapshot().requestsFailed),1);assert.equal(calls,1);
  });
});


test('generic HTTP AI_UNAVAILABLE preserves the bounded server message and incident',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:calls===1?'Временный отказ сервера':{},incidentId:'a1b2c3d4e5f6'})});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#statusBanner').textContent.includes('Временный отказ сервера'));
    assert.match(await page.locator('#statusBanner').innerText(),/a1b2c3d4e5f6/);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#statusBanner').textContent.includes('Ответ ИИ сейчас недоступен'));
    assert.equal(await page.evaluate(()=>window.KazSession.usageSnapshot().requestsFailed),2);
    assert.equal(await page.locator('.message-user').count(),1);
  });
});

test('AI progress stages and elapsed time translate without changing unknown text',async()=>{
  await withPage(async page=>{
    const actual=await page.evaluate(()=>{
      const t=window.KazI18n.translateFor;
      return [t('de','Проверяю решение… 15 с'),t('ja','Готовлю решение и проверяю все этапы…'),t('ru','Проверяю решение… 15 с'),t('de','Unknown… 15 с'),t('de','Высокий'),t('ja','Крупный')];
    });
    assert.match(actual[0],/^Lösung wird geprüft… 15/);assert.equal(actual[1],'解答を準備し、すべての手順を確認中…');
    assert.equal(actual[2],'Проверяю решение… 15 с');assert.equal(actual[3],'Unknown… 15 с');assert.equal(actual[4],'Hoch');assert.equal(actual[5],'大');
  });
});

test('new supported source extensions download exact code without model-controlled filenames',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),ticks=String.fromCharCode(96).repeat(3);
    const samples=[['tsx','const App = () => <div/>;'],['swift','print("Hello")'],['toml','name = "example"'],['../../bad','plain']];
    const answer=samples.map(([language,code])=>ticks+language+'\n'+code+'\n'+ticks).join('\n\n');
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:answer})}):route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Code examples');await page.locator('#sendButton').click();
    const controls=page.locator('#chatMessages .answer-code-download');await controls.first().waitFor();
    for(let i=0;i<samples.length;i++){
      const pending=page.waitForEvent('download');await controls.nth(i).click();const file=await pending;
      assert.equal(file.suggestedFilename(),'Kaz-AI-code-'+(i+1)+'.'+(i===3?'txt':samples[i][0]));assert.equal(readFileSync(await file.path(),'utf8'),samples[i][1]);
    }
  });
});


test('all three text tools accept a file-only clipboard paste without overwriting or sending',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const paste=values=>field.evaluate((el,values)=>{
        const clipboard=new DataTransfer();
        for(const value of values)clipboard.items.add(new File([value],'source.txt',{type:'text/plain'}));
        return el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clipboard}));
      },values);
      await paste(['one','two']);assert.equal(await field.inputValue(),'');
      await paste(['  Source text\n']);await page.waitForFunction(()=>document.querySelector('#sessionBody textarea')?.value==='  Source text\n');
      await paste(['Replacement']);assert.equal(await field.inputValue(),'  Source text\n');
      assert.equal(await page.locator('#messageInput').inputValue(),'');
      await field.press('Escape');
    }
  });
});

test('appearance controls use native labels without changing selected mode or colors',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('input[name="innerMode"][value="light"]').check();await page.locator('#innerBg').fill('#224466');
    for(const [locale,reset,background] of [['de','Erscheinungsbild zurücksetzen','Hintergrund'],['ja','外観をリセット','背景'],['ru','Сбросить оформление','Фон']]){
      await page.evaluate(l=>selectLanguage(l,true),locale);
      assert.equal(await page.locator('[data-is-action="reset-appearance"]').innerText(),reset);
      assert.equal(await page.locator('#innerBg').getAttribute('aria-label'),background);
      assert.equal(await page.locator('#innerBg').inputValue(),'#224466');
      assert.equal(await page.locator('input[name="innerMode"][value="light"]').isChecked(),true);
    }
  });
});

test('rating controls expose local-only scope and ignore hidden transcript clicks',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Answer'})});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    const up=page.locator('#chatMessages [data-session="rate-up"]');await up.waitFor();
    await page.evaluate(()=>selectLanguage('en',true));
    assert.equal(await page.locator('#chatMessages .session-message-actions').getAttribute('aria-description'),'Ratings apply only to this tab.');
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    await up.evaluate(el=>el.click());assert.equal(await up.getAttribute('aria-pressed'),'false');
    await page.locator('#toolGroups [data-feature="tool-13"]').click();await up.click();assert.equal(await up.getAttribute('aria-pressed'),'true');assert.equal(calls,1);
  });
});


test('oversized clipboard text is rejected intact in composer and all text editors',async()=>{
  await withPage(async page=>{
    const attempt=(field,text,selectAll=false)=>field.evaluate((el,{text,selectAll})=>{
      if(selectAll)el.select();else el.setSelectionRange(el.value.length,el.value.length);
      const clipboard=new DataTransfer();clipboard.setData('text/plain',text);
      return el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clipboard}));
    },{text,selectAll});
    const composer=page.locator('#messageInput');await composer.fill('Original');
    assert.equal(await attempt(composer,'x'.repeat(8000)),false);assert.equal(await composer.inputValue(),'Original');
    assert.equal(await attempt(composer,'x'.repeat(8000),true),true);await composer.fill('');
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24,40]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();const field=page.locator('#sessionBody textarea');await field.fill('Original');
      const max=Number(await field.getAttribute('maxlength'));
      assert.equal(await attempt(field,'x'.repeat(max)),false);assert.equal(await field.inputValue(),'Original');
      const error=page.locator(id===40?'#sessionInstructionsError':'#sessionHelperImportError');assert.equal(await error.isVisible(),true);
      assert.equal(await attempt(field,'x'.repeat(max),true),true);
      await field.fill('Corrected');assert.equal(await error.isVisible(),false);await field.press('Escape');
    }
  });
});

test('request validation labels are available in all supported interface languages',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>['en','kk','pt','es','fr','ar','zh','ko','ja','de','it','tr','pl','hi','vi','id'].map(lang=>window.KazI18n.translateFor(lang,'Сообщение длиннее 8000 символов. Сократите его перед отправкой.')));
    assert.equal(new Set(result).size,16);assert.ok(result.every(v=>v.includes('8000')||v.includes('8 000')||v.includes('8,000')));
  });
});


test('long text tool revisions retain every user constraint and the exact latest result under the turn limit',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),requests=[];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests.push(route.request().postDataJSON());
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Result '+requests.length})});
    });
    await page.goto('https://kaz-ai.test/');
    const task="Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.\n\nOriginal source",change="Translate it into English instead",edit="Preserve the original placeholders";
    const prompts=[task,change,...Array(7).fill(edit),'Correct the translation'];
    for(const [index,prompt] of prompts.entries()){
      await page.locator('#messageInput').fill(prompt);await page.locator('#sendButton').click();
      await page.waitForFunction(n=>document.querySelector('#sessionStop').hidden&&document.querySelectorAll('#chatMessages .rich-answer').length===n,index+1);
    }
    const last=requests.at(-1);assert.equal(requests.length,prompts.length);assert.ok(last.messages.length<=16);
    assert.deepEqual(last.messages.filter(m=>m.role==='user').map(m=>m.content),prompts);
    assert.equal(last.messages.at(-2).content,'Result '+(prompts.length-1));
  });
});


test('a newer invalid file drop cancels an earlier pending text tool import',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const outcome=await field.evaluate(async el=>{
        const original=File.prototype.arrayBuffer;let release;
        File.prototype.arrayBuffer=function(){return new Promise(resolve=>{release=()=>resolve(new TextEncoder().encode('Old import').buffer)})};
        const drop=(files)=>{const dataTransfer=new DataTransfer();for(const file of files)dataTransfer.items.add(file);el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}))};
        try{
          drop([new File(['Old import'],'old.txt',{type:'text/plain'})]);
          if(!release)throw new Error('Read did not start');
          drop([new File(['A'],'a.txt'),new File(['B'],'b.txt')]);
          release();await new Promise(resolve=>setTimeout(resolve,0));
          return {value:el.value,error:document.querySelector('#sessionHelperImportError').textContent,hidden:document.querySelector('#sessionHelperImportError').hidden};
        }finally{File.prototype.arrayBuffer=original}
      });
      assert.deepEqual(outcome,{value:'',error:'Выберите один текстовый файл.',hidden:false});
      await field.press('Escape');
    }
  });
});

test('high-priority chat and reasoning labels have explicit translations in every supported locale',async()=>{
  await withPage(async page=>{
    const keys=["Не удалось подготовить файл для скачивания. Попробуйте ещё раз.","Уровень рассуждения","Усилие рассуждения","Быстрые ответы","Баланс скорости и анализа","Подробные рассуждения","Cloudflare превысил время обработки ответа. Можно повторить запрос.","Получены повреждённые данные ответа. Часть текста могла не дойти.","Нейросеть не вернула текст решения.","Не найден вопрос для повторной отправки.","Сначала напишите сообщение.","Завершите предыдущий запрос.","Отправить сообщение","Переключить тему","Удобное чтение на любом экране","Выбор языка интерфейса","Уровни рассуждения","Подготовка текстов и документов"];
    const values=await page.evaluate(keys=>keys.map(key=>['en','kk','pt','es','fr','ar','zh','ko','ja','de','it','tr','pl','hi','vi','id'].map(lang=>window.KazI18n.translateFor(lang,key))),keys);
    for(const [index,translations] of values.entries()){
      assert.ok(translations.every(v=>typeof v==='string'&&v.length&&v!==keys[index]));
      assert.ok(new Set(translations).size>=10);
    }
  });
});

test('in-place interface text updates replace the old source without changing user text',async()=>{
  await withPage(async page=>{
    await page.evaluate(()=>window.KazI18n.set('de'));
    await page.evaluate(()=>{
      const banner=document.querySelector('#statusBanner');
      banner.textContent='Сохранить';
    });
    await page.waitForFunction(()=>document.querySelector('#statusBanner').textContent==='Speichern');
    await page.evaluate(()=>{document.querySelector('#statusBanner').firstChild.nodeValue='Отменить'});
    await page.waitForFunction(()=>document.querySelector('#statusBanner').textContent==='Abbrechen');
    await page.locator('#messageInput').fill('Сохранить');
    await page.evaluate(()=>window.KazI18n.set('ru'));
    assert.equal(await page.locator('#statusBanner').textContent(),'Отменить');
    assert.equal(await page.locator('#messageInput').inputValue(),'Сохранить');
  });
});

test('code copy ignores hidden and detached replies but preserves visible source',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),ticks=String.fromCharCode(96).repeat(3);
    const answer=ticks+'js\nconst value = 42;\n'+ticks;
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'
      ?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:answer})})
      :route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.evaluate(()=>{window.__codeCopies=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__codeCopies.push(value)}}})});
    await page.locator('#messageInput').fill('Show code');
    await page.locator('#sendButton').click();
    const copy=page.locator('#chatMessages .answer-code-copy:not(.answer-code-download)').first();
    await copy.waitFor();
    await page.evaluate(()=>{window.__oldCopy=document.querySelector('#chatMessages .answer-code-copy:not(.answer-code-download)')});
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    await page.evaluate(()=>window.__oldCopy.click());
    assert.deepEqual(await page.evaluate(()=>window.__codeCopies),[]);
    await page.evaluate(()=>showScreen('chat'));
    await copy.click();
    assert.deepEqual(await page.evaluate(()=>window.__codeCopies),['const value = 42;']);
    await page.evaluate(()=>{const control=window.__oldCopy;control.remove();control.click()});
    assert.deepEqual(await page.evaluate(()=>window.__codeCopies),['const value = 42;']);
  });
});

test('oversized clipboard paste cancels a pending file read for every text tool',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const result=await field.evaluate(async el=>{
        const original=File.prototype.arrayBuffer;let release;
        File.prototype.arrayBuffer=function(){return new Promise(resolve=>{release=()=>resolve(new TextEncoder().encode('Older source').buffer)})};
        try{
          const dataTransfer=new DataTransfer();dataTransfer.items.add(new File(['Older source'],'source.txt',{type:'text/plain'}));
          el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}));
          if(!release)throw new Error('Read did not start');
          const clipboardData=new DataTransfer();clipboardData.setData('text/plain','x'.repeat(el.maxLength+1));
          el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData}));
          release();await new Promise(resolve=>setTimeout(resolve,0));
          const error=document.querySelector('#sessionHelperImportError');
          return {value:el.value,error:error.textContent,hidden:error.hidden};
        }finally{File.prototype.arrayBuffer=original}
      });
      assert.deepEqual(result,{value:'',error:'Текст слишком длинный. Сократите описание.',hidden:false});
      await field.press('Escape');
    }
  });
});

test('all supported locales recognize referential edits identically in browser and Worker',()=>{
  const client=readFileSync('public/session.js','utf8'),server=readFileSync('src/index.js','utf8');
  const get=(src,end)=>new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\\nreturn isHelperRevision;'.replace('\\n','\n'))();
  const edits=["make it more concise","make it easier to understand","make it more detailed","сделай его лаконичнее","объясни его проще","сделай его подробнее","оны қысқаша жаз","оны түсініктірек жаз","оны толығырақ жаз","torne-o mais conciso","torne-o mais claro","torne-o mais detalhado","hazlo más breve","hazlo más claro","hazlo más detallado","rends-le plus court","rends-le plus clair","rends-le plus détaillé","اجعله أقصر","اجعله أوضح","اجعله أكثر تفصيلا","把它写得更简洁","把它写得更清楚","把它写得更详细","더 짧게 써 줘","더 명확하게 써 줘","더 자세히 써 줘","もっと短くして","もっとわかりやすくして","もっと詳しくして","mach es kürzer","mach es verständlicher","mach es ausführlicher","rendilo più breve","rendilo più chiaro","rendilo più dettagliato","onu daha kısa yap","onu daha anlaşılır yap","onu daha ayrıntılı yap","skróć to","napisz to jaśniej","opisz to dokładniej","इसे छोटा करो","इसे स्पष्ट करो","इसे विस्तार से लिखो","viết nó ngắn hơn","viết nó rõ hơn","viết nó chi tiết hơn","buat itu lebih singkat","buat itu lebih jelas","buat itu lebih terperinci"];
  for(const classify of [get(client,'function buildRequestHistory(messages'),get(server,'function auditKind(input)')])
    for(const kind of ['translation','programming','document'])for(const edit of edits){
      assert.equal(classify(edit,kind),true,edit);
      assert.equal(classify(edit+' unrelated task',kind),false,edit);
    }
});

test('native language aliases keep code and document language edits tied to a complete prior answer',()=>{
  const client=readFileSync('public/session.js','utf8'),server=readFileSync('src/index.js','utf8');
  const get=(src,end)=>new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult};')();
  const headers={"translation":"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.","document":"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:","programming":"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:"},cases=[["translation","traduce el texto al japonés"],["translation","traduis le texte en chinois"],["translation","übersetze den text auf vietnamesisch"],["translation","traduz o texto para o árabe"],["translation","traduci il testo in portoghese"],["translation","metni japonca diline çevir"],["translation","przetłumacz tekst na japoński"],["translation","把原文翻译成意大利语"],["translation","原文をポーランド語に翻訳して"],["translation","원문을 독일어로 번역해 줘"],["translation","मूल पाठ का जापानी में अनुवाद करो"],["translation","dịch văn bản sang tiếng đức"],["translation","terjemahkan teks ke bahasa jepang"],["document","reescribe el documento en coreano"],["document","réécris le document en turc"],["document","schreibe das dokument auf arabisch"],["document","napisz dokument po japońsku"],["document","用葡萄牙语重写文档"],["document","文書をベトナム語で書き直して"],["document","문서를 중국어로 다시 써 줘"],["programming","explica el código en portugués"],["programming","explique le code en italien"],["programming","erkläre den code auf polnisch"],["programming","wyjaśnij kod po niemiecku"],["programming","用日语解释代码"],["programming","コードをインドネシア語で説明して"],["programming","코드를 아랍어로 설명해 줘"],["programming","कोड को जर्मन में समझाओ"],["programming","giải thích mã bằng tiếng nhật"],["programming","jelaskan kode dalam bahasa turki"]];
  for(const lib of [get(client,'function buildRequestHistory(messages'),get(server,'function auditKind(input)')])
    for(const [kind,edit] of cases){
      const task={role:'user',content:headers[kind]+'\n\nOriginal source'},revision={role:'user',content:edit},answer={role:'assistant',content:'Exact previous result'};
      assert.equal(lib.isHelperRevision(edit,kind),true,edit);
      assert.equal(lib.isHelperRevision(edit+' unrelated task',kind),false,edit);
      assert.equal(lib.missingHelperResult([task,revision]),kind!=='translation',edit);
      assert.equal(lib.missingHelperResult([task,answer,revision]),false,edit);
    }
});

test('combined explicit edits keep the same classification on client and Worker',()=>{
  const client=readFileSync('public/session.js','utf8'),server=readFileSync('src/index.js','utf8');
  const get=(src,end)=>new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult};')();
  const headers={"translation":"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.","document":"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:","programming":"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:"},edits=["make it shorter and clearer","make it longer and more detailed","сделай короче и понятнее","сделай длиннее и подробнее","қысқа әрі түсінікті жаз","ұзақ әрі толық жаз","torne-o mais curto e claro","torne-o mais longo e detalhado","hazlo más breve y claro","hazlo más largo y detallado","rends-le plus court et plus clair","rends-le plus long et plus détaillé","اجعله أقصر وأوضح","اجعله أطول وأكثر تفصيلا","把它写得更简短清楚","把它写得更长更详细","더 짧고 명확하게 써 줘","더 길고 자세하게 써 줘","もっと短くわかりやすくして","もっと長く詳しくして","mach es kürzer und verständlicher","mach es länger und ausführlicher","rendilo più breve e chiaro","rendilo più lungo e dettagliato","onu daha kısa ve anlaşılır yap","onu daha uzun ve ayrıntılı yap","skróć to i napisz jaśniej","napisz to dłużej i dokładniej","इसे छोटा और स्पष्ट करो","इसे लंबा और विस्तृत करो","viết nó ngắn gọn và rõ ràng hơn","viết nó dài và chi tiết hơn","buat itu lebih singkat dan jelas","buat itu lebih panjang dan terperinci"];
  for(const lib of [get(client,'function buildRequestHistory(messages'),get(server,'function auditKind(input)')])
    for(const [kind,header] of Object.entries(headers))for(const edit of edits){
      const task={role:'user',content:header+'\n\nOriginal source'},revision={role:'user',content:edit};
      assert.equal(lib.isHelperRevision(edit,kind),true,edit);
      assert.equal(lib.isHelperRevision(edit+' unrelated subject',kind),false,edit);
      assert.equal(lib.missingHelperResult([task,revision]),true,edit);
      assert.equal(lib.missingHelperResult([task,{role:'assistant',content:'Prior result'},revision]),false,edit);
    }
});

test('oversized external text drops are rejected without truncating composer or tool drafts',async()=>{
  await withPage(async page=>{
    const drop=async field=>field.evaluate(el=>{
      el.value='Keep this draft';
      el.dispatchEvent(new Event('input',{bubbles:true}));
      const dataTransfer=new DataTransfer();
      dataTransfer.setData('text/plain','x'.repeat(el.maxLength));
      const event=new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer});
      el.dispatchEvent(event);
      return {prevented:event.defaultPrevented,value:el.value};
    });
    assert.deepEqual(await drop(page.locator('#messageInput')),{prevented:true,value:'Keep this draft'});
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24,40]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      assert.deepEqual(await drop(field),{prevented:true,value:'Keep this draft'});
      await field.press('Escape');
    }
  });
});
test('editing a text tool draft immediately releases obsolete import and preserves the new file',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const result=await field.evaluate(async el=>{
        const old=File.prototype.arrayBuffer,releases=[];
        File.prototype.arrayBuffer=function(){const name=this.name;return new Promise(resolve=>releases.push(()=>resolve(new TextEncoder().encode(name).buffer)))};
        const drop=name=>{const dataTransfer=new DataTransfer();dataTransfer.items.add(new File([name],name+'.txt',{type:'text/plain'}));el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}))};
        const picker=el.parentElement.querySelector('input[type="file"]');
        const button=picker?.nextElementSibling;
        try{
          drop('old');
          if(releases.length!==1||!button?.disabled)throw new Error('Read did not start');
          el.value='new draft';el.dispatchEvent(new Event('input',{bubbles:true}));
          const released=!button.disabled;
          el.value='';el.dispatchEvent(new Event('input',{bubbles:true}));
          drop('new');
          if(releases.length!==2)throw new Error('New read did not start');
          releases[0]();await new Promise(resolve=>setTimeout(resolve,0));
          const waiting=button.disabled,unchanged=el.value==='';
          releases[1]();await new Promise(resolve=>setTimeout(resolve,0));
          return {released,waiting,unchanged,value:el.value,disabled:button.disabled};
        }finally{File.prototype.arrayBuffer=old}
      });
      assert.deepEqual(result,{released:true,waiting:true,unchanged:true,value:'new.txt',disabled:false});
      await field.press('Escape');
    }
  });
});

test('active remaining interface labels and calculator messages are localized without changing arithmetic',async()=>{
  await withPage(async page=>{
    const keys=["Основные параметры вашего будущего Kaz AI.","Войдите, чтобы в будущем сохранять свои переписки и настройки.","Это только макет окна входа. Мы не запрашиваем данные Google и ничего не отправляем.","Создавайте простые папки и объединяйте переписки по темам.","Часть инструментов уже работает. Остальные подключаются поэтапно.","Переведены основные элементы сайта. Остальные тексты добавляются поэтапно.","Ответ:","На ноль делить нельзя.","Проверьте математическое выражение.","Число слишком большое для точного расчёта."];
    const langs=["en","kk","pt","es","fr","ar","zh","ko","ja","de","it","tr","pl","hi","vi","id"];
    const rows=await page.evaluate(({keys,langs})=>keys.map(k=>langs.map(lang=>window.KazI18n.translateFor(lang,k))),{keys,langs});
    for(const row of rows){assert.ok(row.every(v=>typeof v==='string'&&v.length));assert.ok(new Set(row).size>=10)}
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-25"]').click();
    const field=page.locator('#sessionBody input'),out=page.locator('.session-calc-output'),button=page.locator('#sessionBody [data-session="calc-run"]');
    await page.evaluate(()=>selectLanguage('ru',true));
    await field.fill('12*5');await button.click();
    assert.equal(await out.innerText(),'Ответ: 60');
    await page.evaluate(()=>selectLanguage('de',true));
    assert.equal(await out.innerText(),'Ergebnis: 60');
    await field.fill('1/0');await button.click();
    assert.equal(await out.innerText(),'Division durch null ist nicht möglich.');
    await page.evaluate(()=>selectLanguage('ja',true));
    assert.equal(await out.innerText(),'ゼロで割ることはできません。');
    assert.equal(await field.inputValue(),'1/0');
  });
});

test('hidden reply actions cannot change a rating or regenerate while tools are open',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let requests=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      requests++;
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'AI response'})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Question');
    await page.locator('#sendButton').click();
    const up=page.locator('#chatMessages [data-session="rate-up"]'),down=page.locator('#chatMessages [data-session="rate-down"]');
    await up.click();
    await page.evaluate(()=>{window.__hiddenRating=document.querySelector('#chatMessages [data-session="rate-down"]');window.__hiddenRetry=document.querySelector('#chatMessages [data-session="retry-answer"]')});
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    await page.evaluate(()=>{window.__hiddenRating.click();window.__hiddenRetry.click()});
    assert.equal(await up.getAttribute('aria-pressed'),'true');
    assert.equal(await down.getAttribute('aria-pressed'),'false');
    assert.equal(requests,1);
    await page.evaluate(()=>showScreen('chat'));
    await down.click();assert.equal(await down.getAttribute('aria-pressed'),'true');
    assert.equal(await up.getAttribute('aria-pressed'),'false');
    await down.click();assert.equal(await down.getAttribute('aria-pressed'),'false');
    assert.equal(requests,1);
  });
});

test('language change notification uses the selected interface language',async()=>{
  await withPage(async page=>{
    for(const [lang,expected] of [['de','Oberflächensprache'],['ja','インターフェース言語'],['kk','Интерфейс тілі']]){
      await page.evaluate(lang=>selectLanguage(lang,false),lang);
      assert.ok((await page.locator('#toast').innerText()).includes(expected));
    }
  });
});

test('tool-specific refinements preserve only their own mode on every supported language',()=>{
  const client=readFileSync('public/session.js','utf8'),server=readFileSync('src/index.js','utf8');
  const get=(src,end)=>new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult,resolveHelperMode};')();
  const headers={"translation":"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.","document":"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:","programming":"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:"},cases=[["translation","preserve the original code blocks"],["translation","сохрани блоки кода исходника"],["translation","бастапқы код блоктарын сақта"],["translation","preserve os blocos de código originais"],["translation","conserva los bloques de código originales"],["translation","conserve les blocs de code d’origine"],["translation","حافظ على كتل الكود الأصلية"],["translation","保留原文代码块"],["translation","원문의 코드 블록을 유지해"],["translation","原文のコードブロックを維持して"],["translation","behalte die ursprünglichen codeblöcke bei"],["translation","mantieni i blocchi di codice originali"],["translation","özgün kod bloklarını koru"],["translation","zachowaj oryginalne bloki kodu"],["translation","मूल कोड ब्लॉक बनाए रखो"],["translation","giữ nguyên các khối mã gốc"],["translation","pertahankan blok kode asli"],["document","format the document as a table"],["document","оформи документ в виде таблицы"],["document","құжатты кесте түрінде жаз"],["document","formate o documento como tabela"],["document","formatea el documento como tabla"],["document","présente le document sous forme de tableau"],["document","نسق المستند في جدول"],["document","将文档整理成表格"],["document","문서를 표 형식으로 정리해"],["document","文書を表形式にして"],["document","formatiere das dokument als tabelle"],["document","formatta il documento come tabella"],["document","belgeyi tablo biçiminde düzenle"],["document","sformatuj dokument jako tabelę"],["document","दस्तावेज़ को तालिका के रूप में लिखो"],["document","trình bày tài liệu dưới dạng bảng"],["document","format dokumen sebagai tabel"],["programming","add edge case tests to the code"],["programming","добавь тесты граничных случаев в код"],["programming","кодқа шеткі жағдайлардың тесттерін қос"],["programming","adicione testes de casos extremos ao código"],["programming","añade pruebas de casos límite al código"],["programming","ajoute des tests de cas limites au code"],["programming","أضف اختبارات الحالات الحدية للكود"],["programming","为代码添加边界情况测试"],["programming","코드에 경계 사례 테스트를 추가해"],["programming","コードに境界ケースのテストを追加して"],["programming","füge grenzfalltests zum code hinzu"],["programming","aggiungi test dei casi limite al codice"],["programming","koda sınır durum testlerini ekle"],["programming","dodaj testy przypadków brzegowych do kodu"],["programming","कोड में सीमांत मामलों के परीक्षण जोड़ो"],["programming","thêm kiểm thử trường hợp biên cho mã"],["programming","tambahkan pengujian kasus batas pada kode"]];
  for(const lib of [get(client,'function buildRequestHistory(messages'),get(server,'function auditKind(input)')])for(const [kind,edit] of cases){
    const task={role:'user',content:headers[kind]+'\n\nOriginal source'},revision={role:'user',content:edit},answer={role:'assistant',content:'Previous complete result'};
    assert.equal(lib.isHelperRevision(edit,kind),true,edit);
    assert.equal(lib.isHelperRevision(edit+'!',kind),true,edit);
    assert.equal(lib.isHelperRevision(edit+' unrelated task',kind),false,edit);
    for(const other of Object.keys(headers).filter(k=>k!==kind))assert.equal(lib.isHelperRevision(edit,other),false,edit);
    assert.equal(lib.missingHelperResult([task,revision]),true,edit);
    assert.equal(lib.missingHelperResult([task,answer,revision]),false,edit);
    assert.equal(lib.resolveHelperMode([task,answer,revision]),kind,edit);
  }
});

test('large document tables retain every row and do not absorb the next section',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const table=n=>['| Name | Value |','|---|---|',...Array.from({length:n},(_,i)=>'| Row '+(i+1)+' | Value '+(i+1)+' |')].join('\n');
      const rich=window.KazFormat.render(table(160)+'\n## Next | section',{preserveLines:true});
      const raw=table(301),fallback=window.KazFormat.render(raw+'\n## Next section',{preserveLines:true});
      return {rows:rich.querySelectorAll('tbody tr').length,last:rich.querySelector('tbody tr:last-child td:last-child').textContent,heading:rich.querySelector('h2').textContent,full:fallback.querySelector('pre').textContent===raw,next:fallback.querySelector('h2').textContent};
    });
    assert.deepEqual(result,{rows:160,last:'Value 160',heading:'Next | section',full:true,next:'Next section'});
  });
});

test('text file reading state follows locale and is cleared when typing supersedes import',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      await page.locator('#toolGroups [data-feature="tool-'+id+'"]').click();
      const field=page.locator('#sessionBody textarea');
      const result=await field.evaluate(async el=>{
        const old=File.prototype.arrayBuffer;let release;
        File.prototype.arrayBuffer=function(){return new Promise(resolve=>{release=()=>resolve(new TextEncoder().encode('Obsolete file').buffer)})};
        try{
          const importButton=document.querySelector('#sessionBody .session-helper-file').nextElementSibling;
          const transfer=new DataTransfer();transfer.items.add(new File(['text'],'source.txt',{type:'text/plain'}));
          el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer}));
          const busy=importButton.disabled&&importButton.getAttribute('aria-busy')==='true';
          selectLanguage('de',true);
          const translated=importButton.textContent==='Textdatei wird gelesen…';
          el.value='Current text';el.dispatchEvent(new Event('input',{bubbles:true}));
          const cleared=!importButton.disabled&&!importButton.hasAttribute('aria-busy');
          release();await new Promise(resolve=>setTimeout(resolve,0));
          return {busy,translated,cleared,value:el.value};
        }finally{File.prototype.arrayBuffer=old;selectLanguage('ru',true)}
      });
      assert.deepEqual(result,{busy:true,translated:true,cleared:true,value:'Current text'});
      await field.press('Escape');
    }
  });
});

test('appearance preferences synchronize between tabs without copying private drafts or writing back',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.context().route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    const other=await page.context().newPage();
    try{
      await other.goto('https://kaz-ai.test/');
      await other.locator('#messageInput').fill('Independent draft');
      await other.locator('#messageInput').focus();
      await other.evaluate(()=>{
        const set=Storage.prototype.setItem;window.__appearanceWrites=0;
        Storage.prototype.setItem=function(key,value){if(key==='kaz-ai-internal-settings-v1'||key==='kaz-ai-font-size-v1')window.__appearanceWrites++;return set.call(this,key,value)};
      });
      await page.locator('#mainNavigation [data-screen="settings"]').click();
      await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
      await page.locator('input[name="innerMode"][value="light"]').check();
      await page.locator('#innerTheme').selectOption('ocean');
      await page.evaluate(()=>selectFont('large',true));
      await other.waitForFunction(()=>document.body.classList.contains('light')&&document.body.classList.contains('font-large')&&document.body.dataset.kazTheme==='ocean');
      assert.equal(await other.locator('#messageInput').inputValue(),'Independent draft');
      assert.equal(await other.locator('#messageInput').evaluate(el=>document.activeElement===el),true);
      assert.equal(await other.evaluate(()=>window.__appearanceWrites),0);
      await page.locator('[data-is-action="reset-appearance"]').click();
      await other.waitForFunction(()=>!document.body.classList.contains('light')&&document.body.dataset.kazTheme==='kaz');
      assert.equal(await other.locator('#messageInput').inputValue(),'Independent draft');
      assert.equal(await other.evaluate(()=>window.__appearanceWrites),0);
    }finally{await other.close()}
  },true);
});

test('font changes preserve a reader position and bottom-following mode in a long conversation',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:Array.from({length:100},(_,i)=>'Paragraph '+(i+1)+': This is a long answer with enough words to wrap on a narrow display.').join('\n\n')})}):route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Long question');await page.locator('#sendButton').click();
    await page.locator('#chatMessages [data-session="retry-answer"]').waitFor();
    const result=await page.evaluate(()=>{
      const area=document.querySelector('#mainContent');area.scrollTop=area.scrollHeight/3;
      const before=window.KazSession.captureTextLayout();
      selectFont('large',true);
      const after=window.KazSession.captureTextLayout();
      const same=before.bubble===after.bubble&&Math.abs(before.fraction-after.fraction)<.03;
      area.scrollTop=area.scrollHeight;selectFont('small',true);
      return {same,bottom:area.scrollHeight-area.scrollTop-area.clientHeight<3};
    });
    assert.deepEqual(result,{same:true,bottom:true});
  });
});

test('rejected personal-instruction paste cannot silently apply the old draft; restore acknowledges it',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    const tool=page.locator('#toolGroups [data-feature="tool-40"]');await tool.click();
    const area=page.locator('#sessionBody textarea'),save=page.locator('#sessionBody [data-session="dialog-save"]');
    await area.fill('Applied');await save.click();await tool.click();
    await area.evaluate(el=>{
      const clipboard=new DataTransfer();clipboard.setData('text/plain','x'.repeat(2001));
      el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clipboard}));
    });
    await save.click();assert.equal(await area.isVisible(),true);assert.equal(await area.inputValue(),'Applied');
    await page.evaluate(()=>selectLanguage('en',true));
    assert.equal(await page.locator('#sessionInstructionsError').isVisible(),true);
    const label=await page.evaluate(()=>window.KazI18n.translate('Восстановить применённые инструкции'));
    await page.locator('#sessionBody button').filter({hasText:label}).click();
    assert.equal(await page.locator('#sessionInstructionsError').isVisible(),false);
    await save.click();assert.equal(await area.isVisible(),false);
  });
});

test('settings merge latest stored fields even before a storage event arrives',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    const result=await page.evaluate(()=>{
      const key='kaz-ai-internal-settings-v1';
      localStorage.setItem(key,JSON.stringify({language:'de',mode:'light',theme:'ocean',notifications:{completed:true}}));
      const field=document.querySelector('#innerAccent');field.value='#123456';field.dispatchEvent(new Event('input',{bubbles:true}));
      const v=JSON.parse(localStorage.getItem(key));
      return {language:v.language,mode:v.mode,theme:v.theme,accent:v.accent,completed:v.notifications.completed,uiLanguage:document.documentElement.lang,light:document.body.classList.contains('light')};
    });
    assert.deepEqual(result,{language:'de',mode:'light',theme:'ocean',accent:'#123456',completed:true,uiLanguage:'de',light:true});
  });
});
test('passive locale change does not close an open font menu',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.evaluate(()=>window.KazInternalSettings.chooseLanguage('de',true,false));
    assert.equal(await page.locator('#fontMenu').isVisible(),true);
    assert.equal(await page.locator('html').getAttribute('lang'),'de');
  });
});
test('markup summary and dependency refinements keep their own mode and require a complete result',()=>{
  const get=(src,end)=>new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult,resolveHelperMode};')();
  const headers={"translation":"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.","document":"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:","programming":"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:"},cases=[["translation","preserve the original html tags"],["translation","сохрани исходные html-теги"],["translation","бастапқы html тегтерін сақта"],["translation","preserve as tags html originais"],["translation","conserva las etiquetas html originales"],["translation","conserve les balises html d’origine"],["translation","حافظ على وسوم html الأصلية"],["translation","保留原文的 html 标签"],["translation","원문의 html 태그를 유지해"],["translation","原文の html タグを維持して"],["translation","behalte die ursprünglichen html-tags bei"],["translation","mantieni i tag html originali"],["translation","özgün html etiketlerini koru"],["translation","zachowaj oryginalne znaczniki html"],["translation","मूल html टैग बनाए रखो"],["translation","giữ nguyên các thẻ html gốc"],["translation","pertahankan tag html asli"],["document","add an executive summary to the document"],["document","добавь краткое резюме в документ"],["document","құжатқа қысқаша түйін қос"],["document","adicione um resumo executivo ao documento"],["document","añade un resumen ejecutivo al documento"],["document","ajoute une synthèse au document"],["document","أضف ملخصًا تنفيذيًا إلى المستند"],["document","给文档添加执行摘要"],["document","문서에 요약을 추가해"],["document","文書に要約を追加して"],["document","füge dem dokument eine kurzfassung hinzu"],["document","aggiungi una sintesi al documento"],["document","belgeye yönetici özeti ekle"],["document","dodaj streszczenie do dokumentu"],["document","दस्तावेज़ में संक्षिप्त सारांश जोड़ो"],["document","thêm bản tóm tắt vào tài liệu"],["document","tambahkan ringkasan eksekutif pada dokumen"],["programming","specify the dependency versions for the code"],["programming","укажи версии зависимостей для кода"],["programming","кодтың тәуелділік нұсқаларын көрсет"],["programming","indique as versões das dependências do código"],["programming","indica las versiones de las dependencias del código"],["programming","indique les versions des dépendances du code"],["programming","حدد إصدارات تبعيات الكود"],["programming","注明代码依赖的版本"],["programming","코드의 의존성 버전을 명시해"],["programming","コードの依存関係のバージョンを明記して"],["programming","gib die versionsnummern der codeabhängigkeiten an"],["programming","specifica le versioni delle dipendenze del codice"],["programming","kodun bağımlılık sürümlerini belirt"],["programming","podaj wersje zależności kodu"],["programming","कोड की निर्भरताओं के संस्करण बताओ"],["programming","chỉ rõ phiên bản phụ thuộc của mã"],["programming","sebutkan versi dependensi kode"]];
  for(const lib of [get(readFileSync('public/session.js','utf8'),'function buildRequestHistory(messages'),get(readFileSync('src/index.js','utf8'),'function auditKind(input)')])for(const [kind,edit] of cases){
    const t={role:'user',content:headers[kind]+'\n\nOriginal source'},u={role:'user',content:edit},a={role:'assistant',content:'Previous complete result'};
    assert.equal(lib.isHelperRevision(edit,kind),true,edit);assert.equal(lib.isHelperRevision(edit+'!',kind),true,edit);
    assert.equal(lib.isHelperRevision(edit+' unrelated',kind),false,edit);
    for(const other of Object.keys(headers).filter(k=>k!==kind))assert.equal(lib.isHelperRevision(edit,other),false,edit);
    assert.equal(lib.missingHelperResult([t,u]),true,edit);assert.equal(lib.missingHelperResult([t,a,u]),false,edit);
    assert.equal(lib.resolveHelperMode([t,a,u]),kind,edit);
  }
});


test('failed preference writes retain edits and retry only changed fields',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    const result=await page.evaluate(()=>{
      const key='kaz-ai-internal-settings-v1',set=Storage.prototype.setItem;
      set.call(localStorage,key,JSON.stringify({language:'ru',mode:'dark',theme:'kaz'}));
      Storage.prototype.setItem=function(k,v){if(k===key)throw new Error('denied');return set.call(this,k,v)};
      try{
        const radio=document.querySelector('input[name="innerMode"][value="light"]');radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));
        const color=document.querySelector('#innerAccent');color.value='#123456';color.dispatchEvent(new Event('input',{bubbles:true}));
        set.call(localStorage,key,JSON.stringify({language:'de',mode:'dark',theme:'kaz'}));
      }finally{Storage.prototype.setItem=set}
      const bg=document.querySelector('#innerBg');bg.value='#112233';bg.dispatchEvent(new Event('input',{bubbles:true}));
      const v=JSON.parse(localStorage.getItem(key));return [v.language,v.mode,v.accent,v.bg,document.body.classList.contains('light')];
    });
    assert.deepEqual(result,['de','light','#123456','#112233',true]);
  });
});
test('open settings dialog changes locale without moving close-button focus',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="billing"]').click();
    const trigger=page.locator('[data-is-dialog="transactions"]');await trigger.click();
    const before=await page.locator('#innerDialogTitle').innerText();
    await page.evaluate(()=>window.KazInternalSettings.chooseLanguage('en',true,false));
    assert.notEqual(await page.locator('#innerDialogTitle').innerText(),before);
    assert.equal(await page.locator('#innerSettingsDialog').isVisible(),true);
    assert.equal(await page.locator('#innerSettingsDialog [data-is-dialog-close]').first().evaluate(el=>el===document.activeElement),true);
    await page.locator('#innerSettingsDialog [data-is-dialog-close]').last().click();
    assert.equal(await trigger.evaluate(el=>el===document.activeElement),true);
  });
});
test('reopening instructions retains the rejected-paste guard until explicitly restored',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    const tool=page.locator('#toolGroups [data-feature="tool-40"]');await tool.click();
    const area=page.locator('#sessionBody textarea'),save=page.locator('#sessionBody [data-session="dialog-save"]');
    await area.fill('Applied');await save.click();await tool.click();
    await area.evaluate(el=>{const clipboard=new DataTransfer();clipboard.setData('text/plain','x'.repeat(2001));el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clipboard}));});
    await page.keyboard.press('Escape');await tool.click();
    assert.equal(await page.locator('#sessionInstructionsError').isVisible(),true);
    assert.equal(await area.getAttribute('aria-invalid'),'true');
    await save.click();assert.equal(await area.isVisible(),true);
    const label=await page.evaluate(()=>window.KazI18n.translate('Восстановить применённые инструкции'));
    await page.locator('#sessionBody button').filter({hasText:label}).click();await save.click();assert.equal(await area.isVisible(),false);
  });
});
test('link preservation, action items and invalid-input tests keep exact helper context',()=>{
  const groups={"translation":["preserve the original markdown links","сохрани исходные markdown-ссылки","бастапқы markdown сілтемелерін сақта","preserve os links markdown originais","conserva los enlaces markdown originales","conserve les liens markdown d’origine","حافظ على روابط markdown الأصلية","保留原文的 markdown 链接","원문의 markdown 링크를 유지해","原文の markdown リンクを維持して","behalte die ursprünglichen markdown-links bei","mantieni i link markdown originali","özgün markdown bağlantılarını koru","zachowaj oryginalne linki markdown","मूल markdown लिंक बनाए रखो","giữ nguyên các liên kết markdown gốc","pertahankan tautan markdown asli"],"document":["add an action items section to the document","добавь раздел действий в документ","құжатқа әрекеттер бөлімін қос","adicione uma seção de ações ao documento","añade una sección de acciones al documento","ajoute une section d’actions au document","أضف قسم الإجراءات إلى المستند","给文档添加行动事项章节","문서에 실행 항목 섹션을 추가해","文書に対応事項の節を追加して","füge dem dokument einen abschnitt mit maßnahmen hinzu","aggiungi una sezione di azioni al documento","belgeye eylemler bölümü ekle","dodaj sekcję działań do dokumentu","दस्तावेज़ में कार्रवाई अनुभाग जोड़ो","thêm phần hành động vào tài liệu","tambahkan bagian tindakan pada dokumen"],"programming":["add tests for invalid input to the code","добавь тесты некорректного ввода в код","кодқа жарамсыз енгізу тесттерін қос","adicione testes de entrada inválida ao código","añade pruebas de entrada no válida al código","ajoute des tests de saisie invalide au code","أضف اختبارات الإدخال غير الصالح للكود","为代码添加无效输入测试","코드에 잘못된 입력 테스트를 추가해","コードに不正な入力のテストを追加して","füge tests für ungültige eingaben zum code hinzu","aggiungi test per input non validi al codice","koda geçersiz girdi testleri ekle","dodaj testy nieprawidłowych danych wejściowych do kodu","कोड में अमान्य इनपुट के परीक्षण जोड़ो","thêm kiểm thử đầu vào không hợp lệ cho mã","tambahkan pengujian input tidak valid pada kode"]},headers={"translation":"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.","document":"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:","programming":"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:"};
  for(const [file,end] of [['public/session.js','function buildRequestHistory(messages'],['src/index.js','function auditKind(input)']]){
    const src=readFileSync(file,'utf8'),lib=new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult,resolveHelperMode};')();
    for(const [kind,edits] of Object.entries(groups))for(const edit of edits){
      const t={role:'user',content:headers[kind]+'\n\nOriginal source'},u={role:'user',content:edit},a={role:'assistant',content:'Previous complete result'};
      assert.equal(lib.isHelperRevision(edit,kind),true,edit);assert.equal(lib.isHelperRevision(edit+'!',kind),true,edit);assert.equal(lib.isHelperRevision(edit+' unrelated',kind),false,edit);
      for(const other of Object.keys(headers).filter(k=>k!==kind))assert.equal(lib.isHelperRevision(edit,other),false,edit);
      assert.equal(lib.missingHelperResult([t,u]),true,edit);assert.equal(lib.missingHelperResult([t,a,u]),false,edit);assert.equal(lib.resolveHelperMode([t,a,u]),kind,edit);
    }
  }
});


test('system appearance follows native color scheme without rewriting explicit preferences',async()=>{
  await withPage(async page=>{
    await page.emulateMedia({colorScheme:'dark'});
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('input[name="innerMode"][value="system"]').check();
    await page.evaluate(()=>{const set=Storage.prototype.setItem;window.__systemWrites=0;Storage.prototype.setItem=function(k,v){if(k==='kaz-ai-internal-settings-v1')window.__systemWrites++;return set.call(this,k,v)}});
    await page.emulateMedia({colorScheme:'light'});
    await page.waitForFunction(()=>document.body.classList.contains('light')&&getComputedStyle(document.documentElement).colorScheme==='light');
    assert.equal(await page.locator('input[name="innerMode"][value="system"]').isChecked(),true);
    await page.emulateMedia({colorScheme:'dark'});
    await page.waitForFunction(()=>!document.body.classList.contains('light')&&getComputedStyle(document.documentElement).colorScheme==='dark');
    assert.equal(await page.evaluate(()=>window.__systemWrites),0);
    await page.locator('input[name="innerMode"][value="light"]').check();
    await page.emulateMedia({colorScheme:'light'});await page.emulateMedia({colorScheme:'dark'});
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('light')),true);
    assert.equal(await page.locator('input[name="innerMode"][value="light"]').isChecked(),true);
    assert.equal(await page.evaluate(()=>window.__systemWrites),1);
  });
});
test('reasoning and compact navigation synchronize without losing a draft or writing back',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.context().route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');const other=await page.context().newPage();
    try{
      await other.goto('https://kaz-ai.test/');await other.locator('#messageInput').fill('Independent draft');
      await other.evaluate(()=>{const set=Storage.prototype.setItem;window.__layoutWrites=0;Storage.prototype.setItem=function(k,v){if(k==='kaz-ai-reason-v1'||k==='kaz-ai-sidebar-compact-v1')window.__layoutWrites++;return set.call(this,k,v)}});
      await other.locator('#reasonToggle').click();
      await page.evaluate(()=>{selectReason('high',true);setSidebarCompact(true)});
      await other.waitForFunction(()=>state.reason==='high'&&document.body.classList.contains('sidebar-compact'));
      assert.equal(await other.locator('#reasonMenu').isVisible(),true);
      assert.equal(await other.locator('#messageInput').inputValue(),'Independent draft');
      assert.equal(await other.evaluate(()=>window.__layoutWrites),0);
      await page.evaluate(()=>localStorage.clear());
      await other.waitForFunction(()=>state.reason==='medium'&&!document.body.classList.contains('sidebar-compact'));
      assert.equal(await other.locator('#reasonMenu').isVisible(),true);
      assert.equal(await other.locator('#messageInput').inputValue(),'Independent draft');
      assert.equal(await other.evaluate(()=>window.__layoutWrites),0);
    }finally{await other.close()}
  },true);
});


test('font preference retains long draft text, caret and internal scrolling',async()=>{
  await withPage(async page=>{
    const draft=Array.from({length:50},(_,i)=>'Line '+i+' with enough text to wrap').join('\n');
    const area=page.locator('#messageInput');await area.fill(draft);
    const result=await page.evaluate(()=>{
      const field=document.querySelector('#messageInput');field.setSelectionRange(20,25);field.scrollTop=100;
      const top=field.scrollTop;selectFont('large',true,true);
      const first=[field.value,field.selectionStart,field.selectionEnd,field.scrollTop,top];
      field.scrollTop=field.scrollHeight;selectFont('small',true,true);
      return {first,bottom:field.scrollHeight-field.clientHeight-field.scrollTop<=2};
    });
    assert.deepEqual(result.first,[draft,20,25,result.first[4],result.first[4]]);
    assert.ok(result.first[4]>0);assert.equal(result.bottom,true);
  });
});


test('rejected paste in text tools cannot prepare stale draft after reopening',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      const tool=page.locator('#toolGroups [data-feature="tool-'+id+'"]');await tool.click();
      const field=page.locator('#sessionBody textarea'),prepare=page.locator('#sessionBody [data-session="dialog-save"]');
      await field.fill('Old draft');
      await field.evaluate(el=>{const clipboard=new DataTransfer();clipboard.setData('text/plain','x'.repeat(el.maxLength+1));el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clipboard}));});
      assert.equal(await prepare.isDisabled(),true);assert.equal(await field.inputValue(),'Old draft');
      await page.keyboard.press('Escape');await tool.click();
      assert.equal(await prepare.isDisabled(),true);assert.equal(await field.getAttribute('aria-invalid'),'true');
      await field.fill('Corrected draft');assert.equal(await prepare.isDisabled(),false);
      await page.keyboard.press('Escape');
    }
    assert.equal(await page.locator('#messageInput').inputValue(),'');
  });
});
test('native settings dialog closure releases state and restores the visible opener',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="security"]').click();
    const trigger=page.locator('[data-is-dialog="password"]');await trigger.click();
    await page.locator('#innerSettingsDialog').evaluate(el=>el.close());
    await page.waitForFunction(()=>document.activeElement?.dataset.isDialog==='password');
    await trigger.click();assert.equal(await page.locator('#innerSettingsDialog').evaluate(el=>el.open),true);
    await page.keyboard.press('Escape');assert.equal(await page.locator('#innerSettingsDialog').evaluate(el=>el.open),false);
  });
});
test('inline code, checklists and launch instructions retain exact text tool context',()=>{
  const groups={"translation":["preserve inline code in the translation","сохрани встроенный код в переводе","аудармадағы кірістірілген кодты сақта","preserve o código inline na tradução","conserva el código en línea de la traducción","conserve le code en ligne dans la traduction","حافظ على الشفرة المضمنة في الترجمة","保留译文中的行内代码","번역의 인라인 코드를 유지해","翻訳のインラインコードを維持して","behalte inline-code in der übersetzung bei","mantieni il codice inline nella traduzione","çeviride satır içi kodu koru","zachowaj kod śródtekstowy w tłumaczeniu","अनुवाद में इनलाइन कोड बनाए रखो","giữ nguyên mã nội tuyến trong bản dịch","pertahankan kode sebaris dalam terjemahan"],"document":["turn the document into a checklist","преобразуй документ в контрольный список","құжатты бақылау тізіміне айналдыр","transforme o documento em uma lista de verificação","convierte el documento en una lista de verificación","transforme le document en liste de contrôle","حوّل المستند إلى قائمة تحقق","将文档转换为检查清单","문서를 체크리스트로 바꿔","文書をチェックリストに変換して","wandle das dokument in eine checkliste um","trasforma il documento in una lista di controllo","belgeyi kontrol listesine dönüştür","przekształć dokument w listę kontrolną","दस्तावेज़ को चेकलिस्ट में बदलो","chuyển tài liệu thành danh sách kiểm tra","ubah dokumen menjadi daftar periksa"],"programming":["add instructions to run the code","добавь инструкции запуска кода","кодты іске қосу нұсқауларын қос","adicione instruções para executar o código","añade instrucciones para ejecutar el código","ajoute des instructions pour exécuter le code","أضف تعليمات تشغيل الكود","添加代码运行说明","코드 실행 방법을 추가해","コードの実行手順を追加して","füge anweisungen zum ausführen des codes hinzu","aggiungi istruzioni per eseguire il codice","kodu çalıştırma talimatlarını ekle","dodaj instrukcje uruchomienia kodu","कोड चलाने के निर्देश जोड़ो","thêm hướng dẫn chạy mã","tambahkan petunjuk menjalankan kode"]},headers={translation:"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.",document:"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:",programming:"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:"};
  for(const [file,end] of [['public/session.js','function buildRequestHistory(messages'],['src/index.js','function auditKind(input)']]){
    const src=readFileSync(file,'utf8'),lib=new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult,resolveHelperMode};')();
    for(const [kind,edits] of Object.entries(groups))for(const edit of edits){
      const t={role:'user',content:headers[kind]+'\n\nOriginal source'},u={role:'user',content:edit},a={role:'assistant',content:'Previous complete result'};
      assert.equal(lib.isHelperRevision(edit,kind),true,edit);assert.equal(lib.isHelperRevision(edit+'!',kind),true,edit);assert.equal(lib.isHelperRevision(edit+' unrelated',kind),false,edit);
      for(const other of Object.keys(headers).filter(k=>k!==kind))assert.equal(lib.isHelperRevision(edit,other),false,edit);
      assert.equal(lib.missingHelperResult([t,u]),true,edit);assert.equal(lib.missingHelperResult([t,a,u]),false,edit);assert.equal(lib.resolveHelperMode([t,a,u]),kind,edit);
    }
  }
});


test('a rejected composer paste blocks accidental submission until the draft is edited',async()=>{
  await withPage(async page=>{
    const area=page.locator('#messageInput'),send=page.locator('#sendButton');await area.fill('Old draft');
    await area.evaluate(el=>{const clipboard=new DataTransfer();clipboard.setData('text/plain','x'.repeat(8001));el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clipboard}));});
    assert.equal(await send.isDisabled(),true);assert.equal(await area.getAttribute('aria-invalid'),'true');
    await area.press('Enter');assert.equal(await area.inputValue(),'Old draft');assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
    await area.fill('Corrected draft');assert.equal(await send.isDisabled(),false);assert.equal(await area.getAttribute('aria-invalid'),null);
    await send.click();assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
  });
});
test('open text helper updates request budget when reasoning preference changes',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();await page.locator('#toolGroups [data-feature="tool-23"]').click();
    const area=page.locator('#sessionBody textarea');await area.fill('Example');
    await page.evaluate(()=>selectReason('medium',true,true));const medium=Number(await page.locator('#sessionHelperBudget').getAttribute('data-bytes'));
    await page.evaluate(()=>selectReason('low',true,true));assert.equal(Number(await page.locator('#sessionHelperBudget').getAttribute('data-bytes')),medium-3);assert.equal(await area.inputValue(),'Example');
  });
});
test('line breaks, contents and change explanations retain exact text tool context',()=>{
  const groups={"translation":["preserve the original line breaks","сохрани исходные переносы строк","бастапқы жол үзілімдерін сақта","preserve as quebras de linha originais","conserva los saltos de línea originales","conserve les sauts de ligne d’origine","حافظ على فواصل الأسطر الأصلية","保留原文的换行","원문의 줄바꿈을 유지해","原文の改行を維持して","behalte die ursprünglichen zeilenumbrüche bei","mantieni le interruzioni di riga originali","özgün satır sonlarını koru","zachowaj oryginalne podziały wierszy","मूल पंक्ति विराम बनाए रखो","giữ nguyên các ngắt dòng gốc","pertahankan jeda baris asli"],"document":["add a table of contents to the document","добавь оглавление в документ","құжатқа мазмұн қос","adicione um sumário ao documento","añade un índice al documento","ajoute une table des matières au document","أضف جدول محتويات إلى المستند","给文档添加目录","문서에 목차를 추가해","文書に目次を追加して","füge dem dokument ein inhaltsverzeichnis hinzu","aggiungi un indice al documento","belgeye içindekiler tablosu ekle","dodaj spis treści do dokumentu","दस्तावेज़ में विषयसूची जोड़ो","thêm mục lục vào tài liệu","tambahkan daftar isi pada dokumen"],"programming":["explain the changes to the code","объясни изменения в коде","кодтағы өзгерістерді түсіндір","explique as alterações no código","explica los cambios en el código","explique les modifications du code","اشرح التغييرات في الكود","解释代码中的改动","코드 변경 사항을 설명해","コードの変更点を説明して","erkläre die änderungen am code","spiega le modifiche al codice","koddaki değişiklikleri açıkla","wyjaśnij zmiany w kodzie","कोड में बदलाव समझाओ","giải thích các thay đổi trong mã","jelaskan perubahan pada kode"]},headers={translation:"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.",document:"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:",programming:"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:"};
  for(const [file,end] of [['public/session.js','function buildRequestHistory(messages'],['src/index.js','function auditKind(input)']]){
    const src=readFileSync(file,'utf8'),lib=new Function(src.slice(src.indexOf('function isProgrammingHelper(question)'),src.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult,resolveHelperMode};')();
    for(const [kind,edits] of Object.entries(groups))for(const edit of edits){
      const t={role:'user',content:headers[kind]+'\n\nOriginal source'},u={role:'user',content:edit},a={role:'assistant',content:'Previous complete result'};
      assert.equal(lib.isHelperRevision(edit,kind),true,edit);assert.equal(lib.isHelperRevision(edit+'!',kind),true,edit);assert.equal(lib.isHelperRevision(edit+' unrelated',kind),false,edit);
      for(const other of Object.keys(headers).filter(k=>k!==kind))assert.equal(lib.isHelperRevision(edit,other),false,edit);
      assert.equal(lib.missingHelperResult([t,u]),true,edit);assert.equal(lib.missingHelperResult([t,a,u]),false,edit);assert.equal(lib.resolveHelperMode([t,a,u]),kind,edit);
    }
  }
});


test('Stop cancels a pending JSON fallback body without saving a partial answer',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{const original=window.fetch.bind(window);window.fetch=(url,options)=>{
      if(!String(url).endsWith('/api/chat'))return original(url,options);
      const stream=new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('{"text":"Partial'));window.__jsonStarted=true},cancel(){window.__jsonCancelled=true}});
      return Promise.resolve(new Response(stream,{headers:{'content-type':'application/json'}}));
    }});
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    await page.waitForFunction(()=>window.__jsonStarted);await page.locator('#sessionStop').click();await page.waitForFunction(()=>window.__jsonCancelled);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.deepEqual(await page.evaluate(()=>window.KazSession.usageSnapshot()),{requestsAttempted:1,requestsSucceeded:0,requestsFailed:0,requestsStopped:1});
  });
});
test('text tools restore draft selection on initial editor focus',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      const tool=page.locator('#toolGroups [data-feature="tool-'+id+'"]');await tool.click();
      const field=page.locator('#sessionBody textarea');await field.fill('Original draft content');
      await field.evaluate(el=>{el.focus();el.setSelectionRange(2,8,'backward');el.dispatchEvent(new Event('select'))});
      await field.press('Escape');await tool.click();await field.focus();
      assert.deepEqual(await field.evaluate(el=>[el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]),['Original draft content',2,8,'backward']);
      await field.press('Escape');
    }
  });
});
test('desktop compact sidebar retains the current chat reading anchor',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:Array.from({length:100},(_,i)=>'Paragraph '+i+' with enough words to wrap in a chat answer.').join('\n\n')})}):route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();await page.locator('#chatMessages [data-session="retry-answer"]').waitFor();
    const before=await page.evaluate(()=>{const area=document.querySelector('#mainContent');area.scrollTop=area.scrollHeight/3;const p=window.KazSession.captureTextLayout();setSidebarCompact(true);return p.fraction});
    await page.waitForFunction(value=>Math.abs(window.KazSession.captureTextLayout().fraction-value)<.04&&document.body.classList.contains('sidebar-compact'),before);
    await page.waitForTimeout(350);
    assert.ok(Math.abs(await page.evaluate(()=>window.KazSession.captureTextLayout().fraction)-before)<.04);
  });
});


test('undoing a text tool clear restores selection and the rejected paste guard',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      const tool=page.locator('#toolGroups [data-feature="tool-'+id+'"]');await tool.click();
      const field=page.locator('#sessionBody textarea'),prepare=page.locator('#sessionBody [data-session="dialog-save"]');
      await field.fill('Previous source text');await field.evaluate(el=>{el.setSelectionRange(2,5);const clipboard=new DataTransfer();clipboard.setData('text/plain','x'.repeat(el.maxLength+1));el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:clipboard}));});
      const clear=page.locator('#sessionBody button').filter({hasText:/^Очистить$/});await clear.click();
      assert.equal(await field.inputValue(),'');await page.locator('#sessionBody button').filter({hasText:/^Восстановить текст$/}).click();
      assert.equal(await field.inputValue(),'Previous source text');assert.equal(await prepare.isDisabled(),true);
      assert.deepEqual(await field.evaluate(el=>[el.selectionStart,el.selectionEnd]),[2,5]);
      await field.fill('New valid text');assert.equal(await prepare.isDisabled(),false);await page.keyboard.press('Escape');
    }
  });
});
test('settings panel reading position survives reopening and direct opening of the same panel',async()=>{
  await withPage(async page=>{
    await page.evaluate(()=>{window.KazInternalSettings.open('appearance');const panel=document.querySelector('[data-is-panel="appearance"]');panel.style.minHeight='2000px';document.querySelector('#mainContent').scrollTop=400});
    assert.equal(await page.evaluate(()=>document.querySelector('#mainContent').scrollTop),400);
    await page.evaluate(()=>window.KazInternalSettings.open('appearance'));
    assert.equal(await page.evaluate(()=>document.querySelector('#mainContent').scrollTop),400);
    await page.evaluate(()=>{showScreen('tools');window.KazInternalSettings.open('appearance')});
    assert.equal(await page.evaluate(()=>document.querySelector('#mainContent').scrollTop),400);
  });
});


test('unknown event and invalid choices never acknowledge a partial answer',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    const invalid=['event: unexpected\ndata: {"response":"Bad"}','data: {"choices":[null]}','data: {"choices":[{"delta":42}]}','event: progress','data: {"choices":[{"delta":{"content":"Visible"}},{"delta":{"content":42}}]}'];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      const bad=invalid[calls++];const body=bad?'data: {"response":"Partial answer"}\n\n'+bad+'\n\nevent: done\ndata: {}\n\n':'data: {"response":"Complete answer"}\n\nevent: done\ndata: {}\n\n';
      return route.fulfill({status:200,contentType:'text/event-stream',body});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Test stream');await page.locator('#sendButton').click();
    for(let i=0;i<invalid.length;i++){
      await page.locator('#sessionRetry').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
      assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);await page.locator('#sessionRetry').click();
    }
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===2);assert.equal(calls,invalid.length+1);
  });
});
test('personal instructions save the final editor selection before closing',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();const tool=page.locator('#toolGroups [data-feature="tool-40"]');await tool.click();
    const field=page.locator('#sessionBody textarea');await field.fill('My instruction text');
    await field.evaluate(el=>{el.setSelectionRange(3,10,'backward');document.querySelector('#sessionClose').click()});await tool.click();
    assert.deepEqual(await field.evaluate(el=>[el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]),['My instruction text',3,10,'backward']);
  });
});


test('text tool closes with the latest selection and clears a prepared source',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    for(const id of [22,23,24]){
      const tool=page.locator('#toolGroups [data-feature="tool-'+id+'"]');await tool.click();
      const field=page.locator('#sessionBody textarea');await field.fill('Source text for a task');
      await field.evaluate(el=>{el.setSelectionRange(2,8,'backward');document.querySelector('#sessionClose').click()});
      await tool.click();await field.focus();assert.deepEqual(await field.evaluate(el=>[el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]),['Source text for a task',2,8,'backward']);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.match(await page.locator('#messageInput').inputValue(),/Source text for a task/);
      await page.locator('#messageInput').fill('');await page.locator('#mainNavigation [data-screen="tools"]').click();await tool.click();
      assert.equal(await field.inputValue(),'');await page.keyboard.press('Escape');
    }
  });
});


test('opening the translator without focusing its textarea retains the previous selection',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();const tool=page.locator('#toolGroups [data-feature="tool-22"]');
    await tool.click();const field=page.locator('#sessionBody textarea');await field.fill('Translation source');
    await field.evaluate(el=>{el.setSelectionRange(2,8,'backward');document.querySelector('#sessionClose').click()});
    await tool.click();await page.locator('#sessionClose').click();await tool.click();await field.focus();
    assert.deepEqual(await field.evaluate(el=>[el.value,el.selectionStart,el.selectionEnd,el.selectionDirection]),['Translation source',2,8,'backward']);
  });
});


test('detached instruction editor cannot overwrite the current draft',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();const tool=page.locator('#toolGroups [data-feature="tool-40"]');await tool.click();
    const area=page.locator('#sessionBody textarea');await area.fill('First draft');
    await area.evaluate(el=>{window.detachedInstructionEditor=el});await page.keyboard.press('Escape');await tool.click();await area.fill('Current draft');
    await page.evaluate(()=>{const old=window.detachedInstructionEditor;old.value='Stale draft';old.dispatchEvent(new Event('input',{bubbles:true}));old.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));delete window.detachedInstructionEditor});
    await page.keyboard.press('Escape');await tool.click();assert.equal(await area.inputValue(),'Current draft');
  });
});


test('mixed error and final stream packet cannot save a completed answer',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:200,contentType:'text/event-stream',body:calls===1?'event: final\ndata: {"text":"Incorrect success","error":{"message":"Provider failed"}}\n\nevent: done\ndata: {}\n\n':'data: {"response":"Complete answer"}\n\nevent: done\ndata: {}\n\n'});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===2);assert.equal(calls,2);
  });
});


test('nested mixed answer lists preserve hierarchy and explicit numbering',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const root=window.KazFormat.render('4. Main\n  - Child\n    2. Nested\n    5. Another\n  - Second child\n8. Next\n- Separate');
      const list=root.querySelector(':scope > ol'),child=list.children[0].querySelector(':scope > ul'),nested=child.children[0].querySelector(':scope > ol');
      return {outer:list.start,second:list.children[1].value,children:child.children.length,nested:nested.start,another:nested.children[1].value,separate:root.querySelector(':scope > ul > li').textContent};
    });assert.deepEqual(result,{outer:4,second:8,children:2,nested:2,another:5,separate:'Separate'});
  });
});


test('Markdown checklist displays authored completion without interactive controls',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{const root=window.KazFormat.render('- [x] Finished\n- [ ] Pending\n  - [X] Nested\n- Normal');return {states:Array.from(root.querySelectorAll('input')).map(el=>[el.checked,el.disabled,el.type]),labels:Array.from(root.querySelectorAll('label')).map(el=>el.textContent),nested:root.querySelector('ul ul input')?.checked,normal:root.querySelector(':scope > ul > li:last-child').textContent}});
    assert.deepEqual(result,{states:[[true,true,'checkbox'],[false,true,'checkbox'],[true,true,'checkbox']],labels:['Finished','Pending','Nested'],nested:true,normal:'Normal'});
  });
});


test('indented list continuation stays inside the corresponding item',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{const root=window.KazFormat.render('1. First\n   Continuation **important**\n   - Child\n     Nested continuation\n2. Second\n\nOutside');return {first:root.querySelector('ol > li > p')?.textContent,bold:root.querySelector('ol > li > p strong')?.textContent,nested:root.querySelector('ul li p')?.textContent,outside:root.querySelector(':scope > p')?.textContent}});
    assert.deepEqual(result,{first:'Continuation important',bold:'important',nested:'Nested continuation',outside:'Outside'});
  });
});


test('document headings and currency retain intended meaning',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{const root=window.KazFormat.render('##### Details\n###### Terms\nCost $10 and $20. Formula $x+1$.');return {h5:root.querySelector('h5')?.textContent,h6:root.querySelector('h6')?.textContent,math:Array.from(root.querySelectorAll('.answer-math')).map(x=>x.textContent),text:root.querySelector('p')?.textContent}});
    assert.deepEqual(result,{h5:'Details',h6:'Terms',math:['x+1'],text:'Cost $10 and $20. Formula x+1.'});
  });
});
test('completed Stop tool reports working status in the catalog',async()=>{
  await withPage(async page=>{
    await page.locator('#mainNavigation [data-screen="tools"]').click();
    assert.equal(await page.locator('#toolGroups [data-feature="tool-10"] small').innerText(),await page.evaluate(()=>window.KazI18n.translate('Работает')));
  });
});


test('stream failure and mismatched reasoning metadata cannot replace a valid reply',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    const frames=[{response:'Original answer'},{response:'Invalid replacement',success:false},{response:'Wrong model',model:'other'},{response:'Wrong effort',effort:'wrong'},{response:'Correct replacement'}];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      const packet=frames[calls++];return route.fulfill({status:200,contentType:'text/event-stream',body:'data: '+JSON.stringify(packet)+'\n\nevent: done\ndata: {}\n\n'});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===2);
    const retry=page.locator('#chatMessages [data-session="retry-answer"]').last();await retry.click();
    for(let i=0;i<3;i++){
      await page.locator('#sessionRetry').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
      assert.match(await page.locator('#chatMessages').innerText(),/Original answer/);
      assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),2);
      await page.locator('#sessionRetry').click();
    }
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&document.querySelector('#chatMessages').innerText.includes('Correct replacement'));
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/Original answer/);assert.equal(calls,5);
  });
});
test('very long formatted text preserves newlines and uses readable fallback',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{const input=Array.from({length:4501},(_,i)=>'Line '+i).join('\n');const root=window.KazFormat.render(input,{preserveLines:true});document.body.append(root);return {same:root.textContent===input,fallback:root.classList.contains('answer-plain-fallback'),whiteSpace:getComputedStyle(root).whiteSpace}});
    assert.deepEqual(result,{same:true,fallback:true,whiteSpace:'pre-wrap'});
  });
});


test('incomplete native metadata cannot be acknowledged as a completed browser reply',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    const invalid=[{response:'Bad',incomplete:true},{response:'Bad',finish_reason:'length'},{choices:[{delta:{content:'Bad'},finish_reason:'stop'},{finish_reason:'length'}]}];
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      const packet=invalid[calls++]||{response:'Complete answer'};return route.fulfill({status:200,contentType:'text/event-stream',body:'data: '+JSON.stringify(packet)+'\n\nevent: done\ndata: {}\n\n'});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    for(let i=0;i<3;i++){
      await page.locator('#sessionRetry').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
      assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
      await page.locator('#sessionRetry').click();
    }
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===2);assert.equal(calls,4);
  });
});
test('document links retain balanced parentheses and list continuation returns to the parent',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{
      const root=window.KazFormat.render('[Source](https://example.com/A_(B)) after\n\n1. Parent\n   - Child\n   Parent continuation\n2. Next');
      const bad=window.KazFormat.render('[bad](javascript:alert(1))');
      return {link:root.querySelector('a')?.getAttribute('href'),text:root.querySelector('p')?.textContent,parent:root.querySelector('ol > li > p')?.textContent,child:root.querySelector('ul > li')?.textContent,safe:bad.querySelector('a')===null};
    });assert.deepEqual(result,{link:'https://example.com/A_(B)',text:'Source after',parent:'Parent continuation',child:'Child',safe:true});
  });
});


test('real chat blocks invisible-only prompts without losing the editable draft',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Complete answer'})});
    });
    await page.goto('https://kaz-ai.test/');const field=page.locator('#messageInput');
    await field.fill('\u200d\u2061\u200c');assert.equal(await page.locator('#sendButton').isDisabled(),true);
    await field.press('Enter');assert.equal(await field.inputValue(),'\u200d\u2061\u200c');assert.equal(calls,0);
    await field.fill('Visible question');await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0]?.messages===2);assert.equal(calls,1);
  });
});
test('a review without an actual answer cannot become a completed reply',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:200,contentType:'text/event-stream',body:calls===1?'event: review\ndata: {"text":"Review only"}\n\nevent: done\ndata: {}\n\n':'data: {"response":"Complete answer"}\n\nevent: done\ndata: {}\n\n'});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),1);
    await page.locator('#sessionRetry').click();await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0].messages===2);assert.equal(calls,2);
  });
});
test('document underlined headings remain headings without changing normal chat dividers',async()=>{
  await withPage(async page=>{
    const result=await page.evaluate(()=>{const source='Intro\n\nMain title\n===\nText\n\nSubheading\n---\nBody';const doc=window.KazFormat.render(source,{preserveLines:true}),normal=window.KazFormat.render(source);return {h1:doc.querySelector('h1')?.textContent,h2:doc.querySelector('h2')?.textContent,paragraphs:Array.from(doc.querySelectorAll('p')).map(p=>p.textContent),normalDivider:!!normal.querySelector('hr')}});
    assert.deepEqual(result,{h1:'Main title',h2:'Subheading',paragraphs:['Intro','Text','Body'],normalDivider:true});
  });
});


test('removing the source from a prepared tool prompt keeps the draft and makes no request',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Reply'})});
    });
    await page.goto('https://kaz-ai.test/');
    const field=page.locator('#messageInput');
    for(const header of ['Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.','Help with programming. Ask for missing details. Explain simply and format code clearly. Task:','Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:']){
      const source=header+'\n\n\u200b';await field.fill(source);await page.locator('#sendButton').click();assert.equal(await field.inputValue(),source);assert.equal(calls,0);
    }
    await field.fill('Normal question');await page.locator('#sendButton').click();await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0]?.messages===2);assert.equal(calls,1);
  });
});
test('focused stream table retains its focus through completion after a code block gains download action',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),tick=String.fromCharCode(96).repeat(3);
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(first=>{
      const original=window.fetch.bind(window);
      window.fetch=(url,options)=>{
        if(!String(url).endsWith('/api/chat'))return original(url,options);
        const encoder=new TextEncoder();
        return Promise.resolve(new Response(new ReadableStream({start(c){
          c.enqueue(encoder.encode('data: '+JSON.stringify({response:first})+'\n\n'));
          window.finishStreamTable=()=>{c.enqueue(encoder.encode('data: '+JSON.stringify({response:'\n\nFinal paragraph'})+'\n\nevent: done\ndata: {}\n\n'));c.close()};
        }}),{headers:{'content-type':'text/event-stream'}}));
      };
    },tick+'js\nconst x=1;\n'+tick+'\n\n| A | B |\n| --- | --- |\n| First | Second |');
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    const table=page.locator('#chatMessages .answer-table-scroll');await table.waitFor();await table.focus();
    await page.evaluate(()=>window.finishStreamTable());await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0]?.messages===2);
    assert.equal(await table.evaluate(el=>el===document.activeElement),true);
  });
});


test('untyped HTTP 429 keeps manual retry available without duplicating the question',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8');let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill(calls===1?{status:429,contentType:'text/plain',body:'Too Many Requests'}:{status:200,contentType:'application/json',body:JSON.stringify({text:'Reply'})});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Question');await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    assert.match(await page.locator('#statusBanner').innerText(),/Слишком много запросов/);
    await page.locator('#sessionRetry').click();await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0]?.messages===2);assert.equal(calls,2);
  });
});
test('unfocused horizontal code scrolling survives a later answer redraw',async()=>{
  await withPage(async page=>{
    const html=readFileSync('public/preview.html','utf8'),tick=String.fromCharCode(96).repeat(3);let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname!='/api/chat')return route.fulfill({status:200,contentType:'text/html',body:html});
      calls++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:calls===1?tick+'js\n'+'x'.repeat(500)+'\n'+tick:'Next reply'})});
    });
    await page.goto('https://kaz-ai.test/');await page.locator('#messageInput').fill('Code');await page.locator('#sendButton').click();
    const pre=page.locator('#chatMessages .answer-code-block pre');await pre.waitFor();await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden);
    const offset=await pre.evaluate(el=>{el.scrollLeft=120;return el.scrollLeft});assert.ok(offset>0);
    await page.locator('#messageInput').fill('Next');await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop').hidden&&window.KazSession.snapshot().threads[0]?.messages===4);
    assert.equal(await pre.evaluate(el=>el.scrollLeft),offset);
  });
});
