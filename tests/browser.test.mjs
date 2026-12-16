import {test as nodeTest} from 'node:test';
// Browser hangs must surface as a failed test, not block CI indefinitely.
const test=(name,fn)=>nodeTest(name,{timeout:35000},fn);
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';

const appUrl = pathToFileURL(resolve('public/preview.html')).href;

async function withDesignPreview(run){
  const chromePath = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
  const browser = await chromium.launch({
    ...(chromePath ? { executablePath: chromePath } : { channel: 'chrome' }),
    headless: true, timeout: 20000,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    const page = await browser.newPage({ locale:'ru-RU', viewport: { width: 1400, height: 900 } });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(appUrl,{timeout:12000});
    await run(page);
    assert.deepEqual(errors, []);
    await page.close();
  } finally {
    await browser.close();
  }
}

test('real browser: design preview reasoning, locale and feature dialogs', async () => {
  await withDesignPreview(async page=>{
    assert.equal(await page.locator('#view-welcome').isVisible(), true);
    assert.equal(await page.locator('#view-settings').isVisible(), false);

    await page.locator('#reasonToggle').click();
    assert.equal(await page.locator('#reasonMenu').isVisible(), true);
    assert.equal(await page.locator('#reasonMenu [data-reason]').count(), 3);
    assert.equal(await page.locator('#reasonMenu [data-feature="deep-reason"]').count(), 1);
    await page.locator('#reasonMenu [data-reason="high"]').click();
    assert.equal(await page.locator('#currentReason').textContent(), 'Высокий');

    await page.locator('#languageToggle').click();
    assert.equal(await page.locator('#languageMenu').isVisible(), true);
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await page.locator('#languageToggle .language-current').textContent(), 'Қазақша');

    await page.locator('#attachToggle').click();
    assert.equal(await page.locator('#attachMenu').isVisible(), true);
    await page.locator('#attachMenu [data-feature="file"]').click();
    assert.equal(await page.locator('#modalOverlay').isVisible(), true);
    await page.locator('#modalOverlay [data-action="close-modal"]').first().click();
    assert.equal(await page.locator('#modalOverlay').isVisible(), false);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'attachToggle');

    await page.locator('.sidebar .google-button').click();
    assert.equal(await page.locator('#googleOverlay').isVisible(), true);
    await page.locator('[data-action="google-demo"]').click();
    assert.equal(await page.locator('#googleOverlay').isVisible(), true);
    await page.locator('[data-action="close-google"]').first().click();
    assert.equal(await page.locator('#googleOverlay').isVisible(), false);
  });
});

test('real browser: design preview settings, navigation and composer', async () => {
  await withDesignPreview(async page=>{
    // Recreate the original smoke scenario's locale in an isolated page.
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await page.locator('#languageToggle .language-current').textContent(), 'Қазақша');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    assert.equal(await page.locator('#view-settings').isVisible(), true);
    if(!await page.locator('#fontToggle').isVisible()&&await page.locator('#settingsNavigation').isVisible())await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    assert.equal(await page.locator('#fontMenu').isVisible(), true);
    await page.locator('[data-font="large"]').click();
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('font-large')),true);
    assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('is-settings-screen')),true);
    await page.locator('#languageToggle').click();
    assert.equal(await page.locator('#languageMenu').isVisible(), true);
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await page.locator('#languageToggle .language-current').textContent(), 'English');

    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    for (const screen of ['history', 'projects', 'tools', 'settings']) {
      await page.locator('.sidebar [data-screen="' + screen + '"]').click();
      assert.equal(await page.locator('#view-' + screen).isVisible(), true, 'navigation to ' + screen);
    }
    await page.locator('#messageInput').fill('Пример сообщения');
    await page.locator('#sendButton').click();
    assert.equal(await page.locator('#view-chat').isVisible(), true);
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Пример сообщения'));
  });
});

test('shell dialogs return focus to visible menu triggers and recover escaped keyboard focus',async()=>{
  await withDesignPreview(async page=>{
    await page.locator('#reasonToggle').click();
    await page.locator('#reasonMenu [data-feature="deep-reason"]').click();
    const modal=page.locator('#modalOverlay');
    assert.ok(await modal.isVisible());
    await page.locator('#messageInput').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('modal-close')),true);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('modal-ok')),true);
    await page.keyboard.press('Escape');
    assert.equal(await modal.isVisible(),false);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'reasonToggle');
    await page.locator('.sidebar .google-button').click();
    await page.locator('#messageInput').focus();
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('google-cancel')),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#googleOverlay').isVisible(),false);
    assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('google-button')),true);
  });
});

test('real browser: interactive Kaz AI mobile design preview', async () => {
  const chromePath = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
  const browser = await chromium.launch({
    ...(chromePath ? { executablePath: chromePath } : { channel: 'chrome' }),
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    const mobile = await browser.newPage({ locale:'ru-RU', viewport: { width: 390, height: 844 }, isMobile: true });
    mobile.setDefaultTimeout(10000);
    const mobileErrors = [];
    mobile.on('pageerror', e => mobileErrors.push(e.message));
    await mobile.goto(appUrl);
    await mobile.locator('[data-action="toggle-sidebar"]').click();
    assert.equal(await mobile.locator('#sidebar').evaluate(el => el.classList.contains('open')), true);
    await mobile.locator('.sidebar [data-screen="settings"]').click();
    assert.equal(await mobile.locator('#view-settings').isVisible(), true);
    await mobile.locator('#reasonToggle').click();
    assert.equal(await mobile.locator('#reasonMenu').isVisible(), true);
    assert.deepEqual(mobileErrors, []);
    await mobile.close();
  } finally {
    await browser.close();
  }
});

test('real browser: session chats, search, project folders, export and calculator', async () => {
  const chromePath = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({
    ...(chromePath ? {executablePath:chromePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
  });
  try {
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1400,height:900},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    assert.equal(await page.evaluate(()=>Boolean(window.KazSession)),true);
    await page.locator('#messageInput').fill('Моя первая тема');
    await page.locator('#sendButton').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads)).length,1);
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Моя первая тема'));
    await page.locator('#messageInput').fill('Второе сообщение проекта');
    await page.locator('#sendButton').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),2);
    const chatId=await page.evaluate(()=>window.KazSession.snapshot().threads[0].id);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Второе сообщение проекта');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    await page.locator('#historySearch').fill('не существует');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),0);
    await page.locator('#historySearch').fill('');
    await page.locator('#historyList [data-session="rename-chat"]').click();
    await page.locator('#sessionBody input').fill('Тема для проекта');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].title)),'Тема для проекта');
    await page.locator('#historyList [data-session="pin-chat"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].pinned)),true);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Мои разработки');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects.length)),1);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="assign-chat"]').click();
    await page.locator('#sessionBody select').selectOption({index:1});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok((await page.evaluate(()=>window.KazSession.snapshot().threads[0].projectId)));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Тема для проекта'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .message-user').count(),2);
    assert.equal(await page.locator('#chatMessages .message-user .session-message-actions').count(),0);
    for(const action of ['copy-message','edit-message','branch-message'])assert.equal(await page.locator('[data-session="'+action+'"]').count(),0);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads)).length,1);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="personal"]').click();
    await page.locator('[data-feature="instructions"]').click();
    await page.locator('#sessionBody textarea').fill('Отвечай просто');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-25"]').click();
    await page.locator('#sessionBody input').fill('(10+5)*2');
    await page.locator('#sessionBody [data-session="calc-run"]').click();
    assert.ok((await page.locator('.session-calc-output').innerText()).includes('30'));
    await page.locator('#sessionClose').click();
    assert.equal(await page.evaluate(()=>window.KazSession.compute('3+4*2')),11);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="general"]').click();
    await page.locator('#sessionTemporary').check();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().active)),null);
    await page.locator('#messageInput').fill('Временный текст');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.ok(!(await page.locator('#historyList').innerText()).includes('Временный текст'));
    assert.deepEqual(errors,[]);
    await page.close();
  }finally{await browser.close()}
});

test('real browser: Russian English Kazakh navigation and safe temporary chats', async () => {
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({
    ...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
  });
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await page.locator('.primary-nav [data-screen="history"] span').first().innerText(),'Chats');
    assert.equal(await page.locator('#messageInput').getAttribute('placeholder'),'Type a message...');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    assert.equal(await page.locator('#settingsHeading').innerText(),'Settings');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await page.locator('.primary-nav [data-screen="history"] span').first().innerText(),'Чаттар');
    assert.equal(await page.locator('#settingsHeading').innerText(),'Баптаулар');
    assert.equal(await page.locator('#messageInput').getAttribute('placeholder'),'Хабарлама жазыңыз...');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="ru"]').click();
    assert.equal(await page.locator('#settingsHeading').innerText(),'Настройки');

    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('Секретный временный вопрос');
    await page.locator('#sendButton').click();
    let current=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(current.threads.filter(c=>c.temporary).length,1);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.ok(!(await page.locator('#historyList').innerText()).includes('Секретный временный вопрос'));
    await page.locator('.sidebar [data-action="new-chat"]').click();
    current=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(current.threads.filter(c=>c.temporary).length,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('real browser: failed GPT answer retry preserves original reply until new response succeeds', async () => {
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({
    ...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
  });
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1200,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      const url=new URL(route.request().url());
      if(url.pathname==='/api/chat'){
        calls++;
        const payload=route.request().postDataJSON();
        assert.ok(['low','medium','high'].includes(payload.effort));
        assert.equal(route.request().headers().authorization,undefined);
        if(calls===2)return route.fulfill({
          status:503,contentType:'application/json',
          body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Тестовая ошибка ответа'})
        });
        return route.fulfill({
          status:200,contentType:'application/json',
          body:JSON.stringify({text:calls===1?'Первый успешный ответ':'Повторный успешный ответ'})
        });
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Первая задача');
    await page.locator('#sendButton').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Первый успешный ответ'));
    await page.locator('[data-session="retry-answer"]').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Тестовая ошибка ответа'));
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Первый успешный ответ'),'failed retry must not delete previous answer');
    await page.locator('[data-session="retry-answer"]').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Повторный успешный ответ'));
    assert.ok(!(await page.locator('#chatMessages').innerText()).includes('Первый успешный ответ'));
    for(const action of ['copy-message','edit-message','branch-message'])assert.equal(await page.locator('[data-session="'+action+'"]').count(),0);
    assert.equal(await page.locator('.message-user .session-message-actions').count(),0);
    assert.equal(calls,3);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('all three reasoning levels keep generating after the connection deadline has been cleared',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1250,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const originalFetch=window.fetch.bind(window);
      const originalTimer=window.setTimeout.bind(window);
      const originalClear=window.clearTimeout.bind(window);
      const activeHeaderTimers=new Set();
      let headerTimers=0;
      window.setTimeout=(cb,ms,...args)=>{
        if(ms===45000){
          headerTimers++;
          const id=originalTimer(()=>{activeHeaderTimers.delete(id);cb(...args)},600);
          activeHeaderTimers.add(id);return id;
        }
        return originalTimer(cb,ms,...args);
      };
      window.clearTimeout=id=>{activeHeaderTimers.delete(id);return originalClear(id)};
      window.__chatHeaderTimers=()=>({created:headerTimers,pending:activeHeaderTimers.size});
      window.__efforts=[];
      window.fetch=(url,options)=>{
        if(url!=="/api/chat")return originalFetch(url,options);
        const json=JSON.parse(options.body);
        window.__efforts.push(json.effort);
        const encoder=new TextEncoder();
        const body=new ReadableStream({
          start(controller){
            controller.enqueue(encoder.encode(": connected\n\n"));
            originalTimer(()=>{
              try{
                controller.enqueue(encoder.encode('data: {"response":"Развёрнутый ответ: '+json.effort+'"}\n\n'));
                controller.enqueue(encoder.encode("event: done\ndata: {}\n\n"));
                controller.close();
              }catch{}
            },850);
          }
        });
        return Promise.resolve(new Response(body,{status:200,headers:{"content-type":"text/event-stream"}}));
      };
    });
    await page.goto('https://kaz-ai.test/');
    for(const effort of ['low','medium','high']){
      await page.evaluate(level=>{
        state.reason=level;
      },effort);
      await page.locator('#messageInput').fill('Реши сложную задачу на уровне '+effort);
      await page.locator('#sendButton').click();
      await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
      await page.waitForTimeout(650);
      assert.equal(await page.evaluate(()=>window.__chatHeaderTimers().pending),0,'Header timer must be cleared during active generation at '+effort);
      assert.equal(await page.locator('#sessionRetry').isVisible(),false,'No timeout-based Retry at '+effort);
      assert.equal(await page.locator('#sessionStop').isVisible(),true,'Still generating at '+effort);
      await page.waitForFunction(level=>
        [...document.querySelectorAll('.message-assistant')].some(x=>x.textContent.includes('Развёрнутый ответ: '+level)),effort,{timeout:6000});
      await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    }
    assert.deepEqual(await page.evaluate(()=>window.__efforts),['low','medium','high']);
    assert.deepEqual(await page.evaluate(()=>window.__chatHeaderTimers()),{created:3,pending:0});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('formatted Kaz AI answers safely render headings, lists, tables, code, formulas and links',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1150,height:850}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    const result=await page.evaluate(()=>{
      const samples=[
        '## Решение задачи',
        '',
        '**Ответ: 7 забегов**',
        '',
        '1. Разделить лошадей',
        '2. Проверить победителей',
        '',
        '| Группа | Победитель |',
        '|---|---|',
        '| A | A₁ |',
        '| B | B₁ |',
        '',
        'Формула $x^2 + y_1$ и \\(a \\leq b\\).',
        '',
        '~~~js',
        'const number = 7;',
        '~~~',
        '',
        '[Проверенная ссылка](https://example.org/)',
        '',
        '[Опасная ссылка](javascript:alert(1))',
        '<img src=x onerror="window.__xss=true">'
      ].join('\n');
      const root=window.KazFormat.render(samples);
      document.querySelector('#chatMessages').append(root);
      return {
        title:root.querySelector('h2')?.textContent,
        strong:root.querySelector('strong')?.textContent,
        list:root.querySelectorAll('ol li').length,
        rows:root.querySelectorAll('table tr').length,
        code:root.querySelector('pre code')?.textContent,
        math:[...root.querySelectorAll('.answer-math')].map(el=>el.textContent),
        links:[...root.querySelectorAll('a')].map(a=>a.href),
        images:root.querySelectorAll('img').length,
        markup:root.textContent.includes('<img src=x onerror='),
        copy:root.querySelector('.answer-code-copy')?.textContent,
        xss:window.__xss===true
      };
    });
    assert.equal(result.title,'Решение задачи');
    assert.equal(result.strong,'Ответ: 7 забегов');
    assert.equal(result.list,2);
    assert.equal(result.rows,3);
    assert.equal(result.code,'const number = 7;');
    assert.ok(result.math.some(x=>x.includes('²')));
    assert.ok(result.math.some(x=>x.includes('≤')));
    assert.deepEqual(result.links,['https://example.org/']);
    assert.equal(result.images,0);
    assert.equal(result.markup,true);
    assert.equal(result.copy,'Копировать код');
    assert.equal(result.xss,false);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('all three levels render ONLY the corrected final rigorous answer',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1200,height:840}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);
      window.__proofEfforts=[];
      window.fetch=(url,options)=>{
        if(url!=='/api/chat')return original(url,options);
        const payload=JSON.parse(options.body);
        window.__proofEfforts.push(payload.effort);
        const enc=new TextEncoder();
        const body=new ReadableStream({start(c){
          c.enqueue(enc.encode('event: progress\ndata: {"message":"Проверка доказательства…"}\n\n'));
          c.enqueue(enc.encode('event: final\ndata: '+JSON.stringify({text:'## Исправленное решение\n\n**7 забегов.** После первых пяти можно исключить 10 лошадей.'})+'\n\n'));
          c.enqueue(enc.encode('event: done\ndata: {}\n\n'));
          c.close();
        }});
        return Promise.resolve(new Response(body,{status:200,headers:{'content-type':'text/event-stream'}}));
      };
    });
    await page.goto('https://kaz-ai.test/');
    for(const effort of ['low','medium','high']){
      await page.evaluate(level=>{state.reason=level},effort);
      await page.locator('#messageInput').fill('Строго докажи почему 6 забегов недостаточно');
      await page.locator('#sendButton').click();
      await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
      const result=await page.locator('#chatMessages .message-assistant').last().innerText();
      assert.match(result,/Исправленное решение/);
      assert.match(result,/исключить 10 лошадей/);
      assert.equal(result.includes('Замечания:'),false);
    }
    assert.deepEqual(await page.evaluate(()=>window.__proofEfforts),['low','medium','high']);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('GPT-OSS streaming renders partial complex answers before completion and stores final response',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1260,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.addInitScript(()=>{
      const original=window.fetch.bind(window);
      window.fetch=(url,options)=>{
        if(url!=="/api/chat")return original(url,options);
        const encoder=new TextEncoder();
        const body=new ReadableStream({
          start(controller){
            controller.enqueue(encoder.encode(": connected\n\n"));
            controller.enqueue(encoder.encode('data: {"response":"Начало сложного"}\n\n'));
            window.setTimeout(()=>{
              try{
                controller.enqueue(encoder.encode('data: {"response":" ответа после рассуждений"}\n\n'));
                controller.enqueue(encoder.encode("event: done\ndata: {}\n\n"));
                controller.close();
              }catch{}
            },700);
          }
        });
        return Promise.resolve(new Response(body,{status:200,headers:{"content-type":"text/event-stream"}}));
      };
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Объясни сложный математический вывод');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Начало сложного'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),1,'Partial reply must not be saved as complete');
    assert.equal(await page.locator('#sessionStop').isVisible(),true);
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('ответа после рассуждений'));
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),2);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('real browser: retry a failed request without duplicating question; cancel stale reply on new chat',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({
    ...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
  });
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1200,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let count=0;
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',async(route)=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        count++;
        if(count===1)return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Временный сбой'})});
        if(count===2)return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Повтор удался'})});
        await new Promise(resolve=>setTimeout(resolve,700));
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Запоздавший ответ'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Задача после сбоя');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),1);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Повтор удался'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),2);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    await page.locator('#messageInput').fill('Отменённый вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.locator('[data-action="new-chat"]').first().click();
    assert.equal(await page.locator('#sessionStop').isVisible(),false);
    await page.waitForTimeout(850);
    assert.equal(await page.locator('.message-assistant').count(),0);
    assert.deepEqual(errors,[]);
    assert.equal(count,3);
  }finally{await browser.close()}
});

test('keyboard modal: focus stays inside dialog and returns to opening control',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({
    ...(executablePath?{executablePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']
  });
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1200,height:780}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="personal"]').click();
    const trigger=page.locator('[data-feature="instructions"]');
    await trigger.click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal(await page.locator('#sessionBody textarea').evaluate(el=>document.activeElement===el),true);
    await page.locator('#sessionBody [data-session="dialog-save"]').focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('#sessionClose').evaluate(el=>document.activeElement===el),true);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.locator('#sessionBody [data-session="dialog-save"]').evaluate(el=>document.activeElement===el),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    assert.equal(await trigger.evaluate(el=>document.activeElement===el),true);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('SEO pages remain readable with JavaScript disabled and responsive layout',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const [pagePath,heading] of [
      ['about','Что такое Kaz AI'],['capabilities','Что умеет Kaz AI'],['questions','Частые вопросы'],
      ['privacy','Конфиденциальность'],['kk','Kaz AI дегеніміз не'],['en','What is Kaz AI'],
      ['ai-chat','ИИ-чат Kaz AI'],['ai-images','Создание и редактирование картинок'],['help','Помощь']
    ]){
      const page=await browser.newPage({locale:"ru-RU",viewport:{width:390,height:844},javaScriptEnabled:false});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(pathToFileURL(resolve('public',pagePath,'index.html')).href);
      assert.ok((await page.locator('main').innerText()).includes(heading));
      assert.ok((await page.locator('main').innerText()).length>(pagePath==='help'?150:400),'Content must be informative, except deliberate Help placeholder: '+pagePath);
      assert.ok(await page.locator('main h1').isVisible());
      assert.equal(await page.locator('main script').count(),0);
      const widthInfo=await page.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:window.innerWidth,offenders:Array.from(document.querySelectorAll('*')).map(el=>({tag:el.tagName,cl:el.className,txt:el.textContent?.slice(0,24),right:Math.round(el.getBoundingClientRect().right)})).filter(x=>x.right>window.innerWidth+1).slice(0,8)}));
      assert.equal(widthInfo.page<=widthInfo.viewport,true,pagePath+': '+JSON.stringify(widthInfo));
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
});

test('Kaz AI starts with a clean chat and opens About outside the conversation',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const viewport of [{width:1366,height:850},{width:390,height:844}]){
      const page=await browser.newPage({locale:'ru-RU',viewport});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(appUrl);
      assert.equal(await page.title(),'Kaz AI — Казахстанский искусственный интеллект онлайн');
      assert.equal(await page.locator('#view-welcome').innerText(),'');
      assert.equal(await page.locator('#view-welcome').locator('*').count(),0);
      const logo=page.locator('.sidebar-header .brand-logo');
      assert.equal(await logo.count(),1);
      const size=await logo.evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,loaded:el.complete&&el.naturalWidth>0}));
      assert.deepEqual(size,{width:28,height:28,loaded:true});
      assert.ok(await page.locator('#messageInput').isVisible());
      assert.equal(await page.locator('.seo-home-intro').count(),0);
      assert.equal(await page.locator('.info-links').count(),0);
      const nav=page.locator('#mainNavigation .nav-item');
      assert.equal(await nav.last().innerText(),'О проекте');
      assert.equal(await nav.nth(3).innerText(),'Настройки');
      assert.equal(await nav.last().getAttribute('data-screen'),'about');
      assert.equal(await nav.last().getAttribute('target'),null);
      await page.locator('#messageInput').fill('Незаконченный черновик');
      if(viewport.width<760)await page.locator('[data-action="toggle-sidebar"]').click();
      await nav.last().click();
      assert.ok(await page.locator('#view-about').isVisible());
      assert.equal(await page.locator('#view-chat').isVisible(),false);
      assert.equal(await page.locator('.composer-region').isVisible(),false);
      assert.ok((await page.locator('#view-about').innerText()).includes('148,83 миллиарда параметров'));
      assert.ok((await page.locator('#view-about').innerText()).includes('Kaz AI Ultra'));
      assert.ok((await page.locator('#view-about').innerText()).includes('Kaz AI Vision'));
      await page.locator('#aboutHelp summary').click();
      assert.ok((await page.locator('.about-help-content').innerText()).includes('Инструкции'));
      await page.locator('[data-action="back-to-chat"]').click();
      assert.equal(await page.locator('#view-welcome').isVisible(),true);
      assert.ok(await page.locator('#messageInput').isVisible());
      assert.equal(await page.locator('#messageInput').inputValue(),'Незаконченный черновик');
      await page.locator('#messageInput').fill('Проверка интерфейса');
      await page.locator('#sendButton').click();
      assert.ok((await page.locator('#chatMessages').innerText()).includes('Проверка интерфейса'));
      assert.equal(await page.locator('.message-user .session-message-actions').count(),0);
      for(const label of ['Копировать','Изменить','Ответвить'])assert.equal(await page.locator('.message-user button',{hasText:label}).count(),0);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
});

test('same-tab About keeps existing chat and projects unchanged on desktop and mobile', async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const mobile of [false,true]){
      const context=await browser.newContext({locale:'ru-RU',viewport:mobile?{width:390,height:844}:{width:1280,height:800},isMobile:mobile});
      const page=await context.newPage();
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(appUrl);
      await page.locator('#messageInput').fill('Сохрани нашу переписку');
      await page.locator('#sendButton').click();
      const before=await page.evaluate(()=>JSON.stringify(window.KazSession.snapshot()));
      assert.ok(await page.locator('#view-chat').isVisible());
      if(mobile)await page.locator('[data-action="toggle-sidebar"]').click();
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="about"]').click();
      assert.ok(await page.locator('#view-about').isVisible());
      assert.equal(await page.locator('.composer-region').isVisible(),false);
      assert.equal(await page.locator('#pageTitle').innerText(),'О проекте');
      assert.equal(await page.locator('#aboutHelp .about-help-content').isVisible(),false);
      await page.locator('#aboutHelp summary').click();
      assert.ok(await page.locator('#aboutHelp .about-help-content').isVisible());
      assert.equal(await page.evaluate(()=>JSON.stringify(window.KazSession.snapshot())),before,'Entering About must not reset chats');
      await page.locator('[data-action="back-to-chat"]').click();
      assert.ok(await page.locator('#view-chat').isVisible());
      assert.ok((await page.locator('#chatMessages').innerText()).includes('Сохрани нашу переписку'));
      assert.ok(await page.locator('.composer-region').isVisible());
      assert.deepEqual(errors,[]);
      await context.close();
    }
  }finally{await browser.close()}
});

test('drafts stay with their conversation and About never clears the composer',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый чат');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Черновик первого чата');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="about"]').click();
    assert.equal(await page.locator('#view-about').isVisible(),true);
    await page.locator('#aboutHelp summary').click();
    await page.locator('[data-action="back-to-chat"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'Черновик первого чата');
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Второй чат');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Черновик второго чата');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').last().click();
    assert.equal(await page.locator('#messageInput').inputValue(),'Черновик первого чата');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    assert.equal(await page.locator('#messageInput').inputValue(),'Черновик второго чата');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('search highlights matching message safely while pinned and recent chats remain stable',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый разговор');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('секретный пароль <img src=x onerror=alert(1)> безопасный тест');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Второй разговор');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const recent=await page.locator('#recentChats').innerText();
    await page.locator('#historySearch').fill('пароль');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historySearchSummary').innerText(),'Найдено переписок: 1 из 2');
    assert.equal(await page.locator('#historyList mark.session-search-hit').count(),1);
    assert.ok((await page.locator('.session-search-snippet').innerText()).includes('пароль'));
    assert.equal(await page.locator('#historyList img').count(),0,'Search snippets must never interpret user HTML');
    assert.equal(await page.locator('#recentChats').innerText(),recent,'Search must not erase recent chats');
    await page.locator('#historySearch').fill('несуществующее слово');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),0);
    assert.equal(await page.locator('#historySearchSummary').innerText(),'Найдено переписок: 0 из 2');
    assert.equal(await page.locator('#recentChats').innerText(),recent);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await page.locator('#historySearchSummary').innerText(),'Chats found: 0 of 2');
    assert.equal(await page.locator('#sessionClearSearch').innerText(),'Clear');
    assert.ok(await page.locator('#sessionClearSearch').isVisible());
    await page.locator('#sessionClearSearch').click();
    assert.equal(await page.locator('#historySearch').inputValue(),'');
    assert.equal(await page.locator('#sessionClearSearch').isVisible(),false);
    assert.equal(await page.locator('#historyList .session-chat-row').count(),2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('project names cannot be duplicated by case and modal remains editable',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Мой проект');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects)).length,1);
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('мой ПРОЕКТ');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok(await page.locator('#sessionOverlay').isVisible());
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects)).length,1);
    await page.locator('#sessionBody input').fill('Другой проект');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects)).length,2);
    await page.locator('[data-session="rename-project"]').last().click();
    await page.locator('#sessionBody input').fill('МОЙ ПРОЕКТ');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok(await page.locator('#sessionOverlay').isVisible());
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects)).length,2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('history TXT export keeps Cyrillic readable and excludes temporary chats',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Қазақша и русский: проверка');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('PRIVATE TEMP NEVER EXPORT');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="export"]').click();
    const downloading=page.waitForEvent('download');
    await page.locator('[data-feature="export"]').click();
    const file=await downloading;
    assert.equal(file.suggestedFilename(),'Kaz-AI-history.txt');
    const body=readFileSync(await file.path(),'utf8');
    assert.ok(body.startsWith('\uFEFF'),'Text export must be UTF-8 BOM for Windows editors');
    assert.ok(body.includes('Қазақша и русский: проверка'));
    assert.ok(!body.includes('PRIVATE TEMP NEVER EXPORT'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('real browser: match navigation, in-place project organization and individual TXT export',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Начало проекта');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Важный фрагмент поиска');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Вторая переписка');
    await page.locator('#sendButton').click();
    await page.keyboard.press('Control+k');
    assert.equal(await page.locator('#historySearch').evaluate(el=>document.activeElement===el),true);
    await page.locator('#historySearch').fill('Важный фрагмент');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit').count(),1);
    assert.ok((await page.locator('.session-jump-hit').innerText()).includes('Важный фрагмент'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#sessionClearSearch').click();
    const downloading=page.waitForEvent('download');
    await page.locator('#historyList [data-session="export-chat"]').first().click();
    const file=await downloading;
    assert.ok(file.suggestedFilename().endsWith('.txt'));
    assert.ok(readFileSync(await file.path(),'utf8').startsWith('\uFEFF'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads)).length,2);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Мой рабочий проект');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody select').selectOption({index:0});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads.filter(c=>c.projectId).length)),1);
    assert.ok((await page.locator('.session-project-card').first().innerText()).includes('1 чат'));
    await page.locator('.session-project-card').first().locator('[data-session="remove-chat-from-project"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads.filter(c=>c.projectId).length)),0);
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Без проекта'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('text helpers prepare safe drafts but never send without user confirmation',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const instance=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await instance.newPage({locale:'ru-RU',viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-22"]').click();
    await page.locator('#sessionBody select').selectOption('en');
    await page.locator('#sessionBody textarea').fill('Сәлем, әлем!');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok((await page.locator('#messageInput').inputValue()).includes('Сәлем, әлем!'));
    assert.ok((await page.locator('#messageInput').inputValue()).includes('английский'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads)).length,0,'text helper must not send a request automatically');
    const firstDraft=await page.locator('#messageInput').inputValue();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-23"]').click();
    await page.locator('#sessionBody textarea').fill('Объясни функцию JavaScript');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),firstDraft,'preparing another prompt must not erase existing draft');
    assert.ok(await page.locator('#sessionOverlay').isVisible(),'unsent draft keeps helper dialog open');
    await page.locator('#sessionClose').click();
    await page.locator('#messageInput').fill('');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-24"]').click();
    await page.locator('#sessionBody textarea').fill('Письмо о встрече');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok((await page.locator('#messageInput').inputValue()).includes('Письмо о встрече'));
    assert.deepEqual(errors,[]);
  }finally{await instance.close()}
});

test('recent chats reorder by activity while pinned chats remain at the top',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый чат');await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Второй чат');await page.locator('#sendButton').click();
    assert.ok((await page.locator('#recentChats .session-recent').first().innerText()).includes('Второй чат'));
    await page.locator('#recentChats .session-recent').last().click();
    await page.locator('#messageInput').fill('Обновление первого чата');
    await page.locator('#sendButton').click();
    assert.ok((await page.locator('#recentChats .session-recent').first().innerText()).includes('Первый чат'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList .session-chat-row').filter({hasText:'Второй чат'}).locator('[data-session="pin-chat"]').click();
    assert.ok((await page.locator('#recentChats .session-recent').first().innerText()).includes('Второй чат'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('public chat has no key dialog; temporary draft is deleted only after clearing it',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    assert.equal(await page.locator('[data-session="ai-access"]').count(),0);
    assert.equal(await page.locator('#sessionBody input[type=password]').count(),0);
    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('Временное сообщение');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Секретный несохранённый черновик');
    await page.locator('.sidebar [data-action="new-chat"]').click();
    // The new safety rule prevents deleting unsent private text by accident.
    assert.equal(await page.locator('#messageInput').inputValue(),'Секретный несохранённый черновик');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    // Clearing the draft deliberately permits removing the temporary chat.
    await page.locator('#messageInput').fill('');
    await page.locator('.sidebar [data-action="new-chat"]').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,0);
    assert.equal(snapshot.draftCount,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('project TXT export downloads only saved project conversations',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('ПЕРВЫЙ ТЕКСТ ПРОЕКТА');await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('ВТОРОЙ ТЕКСТ ВНЕ ПРОЕКТА');await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Рабочие идеи');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody select').selectOption({label:'ПЕРВЫЙ ТЕКСТ ПРОЕКТА'});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    const started=page.waitForEvent('download');
    await page.locator('[data-session="export-project"]').click();
    const result=await started;
    assert.ok(result.suggestedFilename().includes('Рабочие идеи'));
    const body=readFileSync(await result.path(),'utf8');
    assert.ok(body.startsWith('\uFEFF'));
    assert.ok(body.includes('ПЕРВЫЙ ТЕКСТ ПРОЕКТА'));
    assert.ok(!body.includes('ВТОРОЙ ТЕКСТ ВНЕ ПРОЕКТА'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('send stays disabled while a GPT request is pending, including when typing',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const gate=new Promise(resolve=>{release=resolve});
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Запрос завершился'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Первый запрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.locator('#messageInput').fill('Второй запрос, не отправлять пока');
    assert.equal(await page.locator('#sendButton').isDisabled(),true);
    release();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Запрос завершился'));
    // Rendering can finish a microtask before the request's finally block unlocks Send.
    await page.waitForFunction(()=>!document.querySelector('#sendButton').disabled);
    assert.equal(await page.locator('#sendButton').isEnabled(),true);
    assert.equal(await page.locator('#messageInput').inputValue(),'Второй запрос, не отправлять пока');
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('manually cancelled AI request offers retry and rejects late responses',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const ordinal=++calls;
        if(ordinal===1)await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:ordinal===1?'Запоздавший ответ':'Новый ответ после повтора'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Не дублировать вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.locator('#sessionStop').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('остановлена'));
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    release();
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Новый ответ после повтора'));
    assert.equal(await page.locator('#chatMessages .message-user').count(),1);
    assert.equal(await page.locator('#chatMessages .message-assistant').count(),1);
    assert.ok(!(await page.locator('#chatMessages').innerText()).includes('Запоздавший ответ'));
    assert.equal(calls,2);
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('real browser: failed answer regeneration can be retried without duplicating messages',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const ordinal=++calls;
        if(ordinal===2)return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Временная ошибка'})});
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:ordinal===1?'Первый ответ':'Ответ после удачного повтора'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверь повтор ответа');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Первый ответ'));
    await page.locator('[data-session="retry-answer"]').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Временная ошибка'));
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Первый ответ'));
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Ответ после удачного повтора'));
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.equal(calls,3);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('real browser: a long assistant reply does not invalidate the next chat request',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const bodies=[];
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const body=route.request().postDataJSON();
        bodies.push(body);
        return route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:bodies.length===1?'Длинный ответ '+('А'.repeat(4900)):'Второй ответ'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Первый вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.length>4800);
    await page.locator('#messageInput').fill('Второй вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelectorAll('.message-assistant').length===2);
    assert.equal(bodies.length,2);
    assert.ok(bodies[1].messages.some(m=>m.role==='assistant'&&m.content.length>4800),'Complete assistant answer should be carried forward when within transport budget');
    assert.equal(bodies[1].messages.at(-1).content,'Второй вопрос');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('real browser: calculator keeps tiny results and language selection translates status',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    assert.equal(await page.evaluate(()=>window.KazSession.compute('1/10000000000')),1e-10);
    assert.equal(await page.evaluate(()=>window.KazSession.compute('0,1+0,2')),0.3);
    assert.equal(await page.evaluate(()=>window.KazSession.compute('9007199254740991')),9007199254740991);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    await page.locator('#messageInput').fill('Verify status translations');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Preview:'));
    assert.equal(await page.locator('#statusBanner').isVisible(),true);
    await page.locator('#messageInput').fill('Draft after preview warning');
    assert.equal(await page.locator('#statusBanner').isVisible(),false);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    await page.locator('#messageInput').fill('Сәлем');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Алдын ала қарау:'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('deleting the selected conversation clears its private draft and leaves other chats intact',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Чат, который нужно сохранить');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Чат для удаления');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('ЛИЧНЫЙ НЕСОХРАНЁННЫЙ ЧЕРНОВИК');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList .session-chat-row').filter({hasText:'Чат для удаления'}).locator('[data-session="delete-chat"]').click();
    await page.locator('#sessionBody [data-session="dialog-confirm"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    assert.equal((await page.locator('#view-welcome').isVisible()),true);
    await page.locator('#messageInput').fill('Новый вопрос без старого черновика');
    await page.locator('#sendButton').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,2);
    assert.ok(snapshot.threads.every(c=>c.title!=='Чат для удаления'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('home starts fresh chat without erasing the previous conversation or its draft',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый пользовательский вопрос');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Черновик старого чата');
    await page.locator('[data-action="home"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'');
    await page.locator('#messageInput').fill('Второй пользовательский вопрос');
    await page.locator('#sendButton').click();
    const before=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(before.threads.length,2);
    assert.equal(before.threads.find(x=>x.title==='Первый пользовательский вопрос').messages,1);
    assert.equal(before.threads.find(x=>x.title==='Второй пользовательский вопрос').messages,1);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList .session-chat-row').filter({hasText:'Первый пользовательский вопрос'}).locator('[data-session="open-chat"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'Черновик старого чата');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('search opens highlighted message text safely, including special characters',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первое сообщение');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Здесь есть <script>НЕ_ИСПОЛНЯТЬ</script> в середине');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('<script>');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').count(),1);
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').textContent(),'<script>');
    assert.equal(await page.locator('script:has-text("НЕ_ИСПОЛНЯТЬ")').count(),0);
    assert.ok((await page.locator('.session-jump-hit').innerText()).includes('</script>'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('ratings and pin controls expose their toggled state to assistive technology',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Для закрепления');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const pin=page.locator('#historyList [data-session="pin-chat"]').first();
    assert.equal(await pin.getAttribute('aria-pressed'),'false');
    await pin.click();
    assert.equal(await page.locator('#historyList [data-session="pin-chat"]').first().getAttribute('aria-pressed'),'true');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('temporary drafts require explicit clearing before opening saved chats',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Обычный чат сохранён в истории');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('Временная переписка');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('СЕКРЕТНЫЙ_ЧЕРНОВИК_ВРЕМЕННОГО_ЧАТА');
    await page.locator('#recentChats [data-session="open-chat"]').first().click();
    // A saved chat cannot be opened by accidentally losing the private draft.
    assert.equal(await page.locator('#messageInput').inputValue(),'СЕКРЕТНЫЙ_ЧЕРНОВИК_ВРЕМЕННОГО_ЧАТА');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,2);
    await page.locator('#messageInput').fill('');
    await page.locator('#recentChats [data-session="open-chat"]').first().click();
    assert.equal(await page.locator('#messageInput').inputValue(),'');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    await page.locator('.sidebar [data-action="new-chat"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).draftCount,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('rating a response changes only its buttons without destroying the displayed message',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Подробный ответ от модели '+('Пример текста. '.repeat(350))})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Оцени этот ответ');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Подробный ответ от модели'));
    const result=await page.evaluate(()=>{
      const message=document.querySelector('.message-assistant');
      const before=message;
      const content=message.textContent;
      document.querySelector('#mainContent').scrollTop=0;
      message.querySelector('[data-session="rate-up"]').click();
      const after=document.querySelector('.message-assistant');
      return {same:after===before,content:after.textContent===content,pressed:after.querySelector('[data-session="rate-up"]').getAttribute('aria-pressed'),scroll:document.querySelector('#mainContent').scrollTop};
    });
    assert.equal(result.same,true);
    assert.equal(result.content,true);
    assert.equal(result.pressed,'true');
    assert.equal(result.scroll,0);
    await page.locator('.message-assistant [data-session="rate-down"]').click();
    assert.equal(await page.locator('.message-assistant [data-session="rate-up"]').getAttribute('aria-pressed'),'false');
    assert.equal(await page.locator('.message-assistant [data-session="rate-down"]').getAttribute('aria-pressed'),'true');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('project selection opens with keyboard focus on the choice, not Save',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Переписка для проекта');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Рабочая папка');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="add-chat-to-project"]').click();
    assert.equal(await page.locator('#sessionBody select').evaluate(e=>document.activeElement===e),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#sessionBody select').count(),0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('real browser: rate-limited response can be retried without duplicate user question',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    let requests=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        requests++;
        if(requests===1)return route.fulfill({status:429,contentType:'application/json',body:JSON.stringify({code:'AI_RATE_LIMITED',message:'Too many requests'})});
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Ответ после временного ограничения'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Вопрос, который нельзя дублировать');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Слишком много запросов'));
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Ответ после временного ограничения'));
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,1);
    assert.equal(snapshot.threads[0].messages,2);
    assert.equal(requests,2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('projects reject equivalent Unicode names without changing an existing project',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Work');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Ｗｏｒｋ');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,1);
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    await page.locator('#sessionBody input').fill('Другая папка');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('all three existing font settings change composer and dialog text without altering typed drafts',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Сохраняемый черновик');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    if(!await page.locator('#fontToggle').isVisible()&&await page.locator('#settingsNavigation').isVisible())await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.locator('#fontMenu [data-font="large"]').click();
    const large=await page.locator('#messageInput').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    await page.locator('#settingsNavigation [data-is-tab="personal"]').click();
    await page.locator('[data-feature="instructions"]').click();
    const dlg=await page.locator('#sessionBody textarea').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.equal(large,17);
    assert.equal(dlg,17);
    await page.locator('#sessionClose').click();
    if(!await page.locator('#fontToggle').isVisible()&&await page.locator('#settingsNavigation').isVisible())await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.locator('#fontMenu [data-font="small"]').click();
    const small=await page.locator('#messageInput').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.equal(small,12);
    assert.equal(await page.locator('#messageInput').inputValue(),'Сохраняемый черновик');
    if(!await page.locator('#fontToggle').isVisible()&&await page.locator('#settingsNavigation').isVisible())await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    await page.locator('#fontMenu [data-font="normal"]').click();
    const normal=await page.locator('#messageInput').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.ok(normal>small&&normal<large,'regular size should be between small and large');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('project counters use correct Russian forms and live Kazakh/English labels while preserving chat titles',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Мой проект');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('.session-project-title small').first().innerText(),'0 чатов');
    for(let i=0;i<5;i++){
      await page.locator('.sidebar [data-action="new-chat"]').click();
      await page.locator('#messageInput').fill(i===0?'Настройки':'Сообщение №'+(i+1));
      await page.locator('#sendButton').click();
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
      await page.locator('[data-session="add-chat-to-project"]').click();
      await page.locator('#sessionBody select').selectOption({label:i===0?'Настройки':'Сообщение №'+(i+1)});
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      const expected=['1 чат','2 чата','3 чата','4 чата','5 чатов'][i];
      assert.equal(await page.locator('.session-project-title small').first().innerText(),expected);
    }
    await page.locator('#languageToggle').count(); // same global session, switch from settings
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    assert.equal(await page.locator('.session-project-title small').first().innerText(),'5 chats');
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Folders organize chats.'));
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('＋ Add chat'));
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Настройки'),'User chat title must remain in its original language');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    assert.equal(await page.locator('.session-project-title small').first().innerText(),'5 чат');
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Қалталар чаттарды топтастырады.'));
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Настройки'));
    // Additional languages use the existing full selector in Settings.
    for(const [locale,expected] of [['es','5 chats'],['fr','5 discussions'],['de','5 Chats'],['ar','5 محادثات']]){
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
      await page.locator('#innerLanguage').selectOption(locale);
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
      assert.equal(await page.locator('.session-project-title small').first().innerText(),expected);
      assert.equal(await page.locator('.session-project-title h2').first().textContent(),'Мой проект');
      assert.equal(await page.locator('.session-project-title h2').first().getAttribute('dir'),'auto');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('changing language does not translate user-written history search snippets or titles',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Пример темы');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Настройки');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Настройки');
    assert.ok((await page.locator('#historyList .session-search-snippet').innerText()).includes('Настройки'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.ok((await page.locator('#historyList .session-search-snippet').innerText()).includes('Настройки'));
    assert.equal(await page.locator('#historyList .session-search-snippet mark').innerText(),'Настройки');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('public chat sends directly to GPT endpoint without visitor password',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        assert.equal(route.request().headers().authorization,undefined);
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Публичный ответ'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Вопрос без ключа');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Публичный ответ'));
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    assert.equal(calls,1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('failed AI request does not leak Retry into settings and restores it on returning to chat',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const index=++calls;
        if(index===1){
          await new Promise(resolve=>setTimeout(resolve,250));
          return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Временный отказ сервера'})});
        }
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Ответ после возвращения'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Вопрос для повтора');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Временный отказ сервера'));
    assert.equal(await page.locator('#statusBanner').isVisible(),false);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    assert.equal(await page.locator('#statusBanner').isVisible(),true);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Ответ после возвращения'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),2);
    assert.equal(calls,2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('text helpers use EN and KK prompts while preserving user drafts and never sending',async()=>{
  const exec=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(exec?{executablePath:exec}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('[data-feature="tool-22"]').click();
    await page.locator('#sessionBody select').selectOption('kk');
    await page.locator('#sessionBody textarea').fill('Hello world');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok((await page.locator('#messageInput').inputValue()).startsWith('Translate the following text into Kazakh.'));
    await page.locator('#messageInput').fill('');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('[data-feature="tool-23"]').click();
    await page.locator('#sessionBody textarea').fill('JavaScript problem');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok((await page.locator('#messageInput').inputValue()).startsWith('Help with programming.'));
    await page.locator('#messageInput').fill('');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('[data-feature="tool-24"]').click();
    await page.locator('#sessionBody textarea').fill('Кездесу туралы хат');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.ok((await page.locator('#messageInput').inputValue()).startsWith('Сипаттамаға сай құжат мәтінін дайында.'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('calculator result and errors use selected RU EN and KK',async()=>{
  const exec=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(exec?{executablePath:exec}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    async function calculate(input){
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
      await page.locator('[data-feature="tool-25"]').click();
      await page.locator('#sessionBody input').fill(input);
      await page.locator('#sessionBody [data-session="calc-run"]').click();
      const output=await page.locator('.session-calc-output').innerText();
      await page.locator('#sessionClose').click();return output;
    }
    async function language(lang){
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
    }
    assert.equal(await calculate('12*5'),'Ответ: 60');
    await language('en');
    assert.equal(await calculate('12*5'),'Result: 60');
    assert.equal(await calculate('5/0'),'Cannot divide by zero.');
    await language('kk');
    assert.equal(await calculate('12*5'),'Нәтиже: 60');
    assert.equal(await calculate('5/0'),'Нөлге бөлуге болмайды.');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('tools search supports translated names and correct group counts',async()=>{
  const exec=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(exec?{executablePath:exec}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolsSearch').fill('Переводчик');
    assert.equal(await page.locator('#toolGroups .tool-card').count(),1);
    assert.equal(await page.locator('#toolGroups .tool-group-title small').innerText(),'1 функция');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolsSearch').fill('Translator');
    assert.equal(await page.locator('#toolGroups .tool-card').count(),1);
    assert.equal(await page.locator('#toolGroups .tool-group-title small').innerText(),'1 function');
    await page.locator('#toolsSearch').fill('chat');
    assert.ok((await page.locator('#toolGroups .tool-card').count())>=2);
    assert.ok((await page.locator('#toolGroups').innerText()).includes('functions'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolsSearch').fill('Аудармашы');
    assert.equal(await page.locator('#toolGroups .tool-card').count(),1);
    assert.equal(await page.locator('#toolGroups .tool-group-title small').innerText(),'1 функция');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('calculator rejects inputs and intermediate results beyond safe numeric precision',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    assert.equal(await page.evaluate(()=>window.KazSession.compute('9007199254740991')),9007199254740991);
    assert.equal(await page.evaluate(()=>window.KazSession.compute('0,1+0,2')),0.3);
    assert.equal(await page.evaluate(()=>window.KazSession.compute('1/10000000000')),1e-10);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-25"]').click();
    for(const expr of ['9007199254740992','9007199254740991+1','9007199254740991*2']){
      await page.locator('#sessionBody input').fill(expr);
      await page.locator('#sessionBody [data-session="calc-run"]').click();
      assert.equal(await page.locator('.session-calc-output').innerText(),'Число слишком большое для точного расчёта.');
    }
    await page.locator('#sessionBody input').fill('9007199254740991');
    await page.locator('#sessionBody [data-session="calc-run"]').click();
    assert.equal(await page.locator('.session-calc-output').innerText(),'Ответ: 9007199254740991');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('existing Retry answer tool recovers the latest unanswered question without duplication',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let calls=0;
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        if(calls===1)return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Временный отказ'})});
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Ответ после повторной попытки'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Вопрос без ответа');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Временный отказ'));
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-9"]').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Ответ после повторной попытки'));
    assert.equal(calls,2);
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads[0].messages,2);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('new About story remains readable, inside the same tab and without horizontal scrolling',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const viewport of [{width:390,height:844},{width:1366,height:850}]){
      const page=await browser.newPage({locale:'ru-RU',viewport});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(appUrl);
      const before=page.url();
      if(viewport.width<760)await page.locator('[data-action="toggle-sidebar"]').click();
      await page.locator('.primary-nav [data-screen="about"]').click();
      assert.equal(page.url(),before,'About should stay in same tab and page');
      assert.equal(await page.locator('#view-about').isVisible(),true);
      assert.equal(await page.locator('.about-story h2').count(),2);
      assert.ok((await page.locator('.about-story').innerText()).includes('148,83 миллиарда параметров'));
      assert.ok((await page.locator('.about-story').innerText()).includes('Black Forest Labs'));
      assert.ok((await page.locator('.about-story').innerText()).includes('Полноценное подключение находится на этапе разработки.'));
      const widths=await page.evaluate(()=>({document:document.documentElement.scrollWidth,viewport:innerWidth}));
      assert.ok(widths.document<=widths.viewport,'No horizontal overflow: '+JSON.stringify(widths));
      await page.locator('#aboutHelp summary').click();
      assert.equal(await page.locator('.about-help-content').isVisible(),true);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
});

test('returning from About restores the previous reading position in the same chat',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1200,height:700}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Длинная переписка '+('Содержание для проверки позиции. '.repeat(90)));
    await page.locator('#sendButton').click();
    // Long user prompts now intentionally begin collapsed. Expand one first:
    // this test checks reading-position restoration, not the compact view.
    await page.locator('#chatMessages .message-user .session-message-expand').click();
    const before=await page.evaluate(()=>{
      const main=document.querySelector('#mainContent');
      const maximum=main.scrollHeight-main.clientHeight;
      main.scrollTop=Math.max(1,Math.floor(maximum/3));
      return {position:main.scrollTop,maximum,chat:window.KazSession.snapshot().active};
    });
    assert.ok(before.maximum>100,'Long conversation must create a scrollable reading area');
    assert.ok(before.position>0);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="about"]').click();
    assert.equal(await page.locator('#view-about').isVisible(),true);
    await page.locator('[data-action="back-to-chat"]').click();
    const after=await page.evaluate(()=>({position:document.querySelector('#mainContent').scrollTop,chat:window.KazSession.snapshot().active}));
    assert.ok(Math.abs(after.position-before.position)<=2,'Reading position must be preserved');
    assert.equal(after.chat,before.chat);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('TXT export retains original messages while localizing headers and user labels',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1250,height:800},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Қазақша и русский: ORIGINAL');
    await page.locator('#sendButton').click();
    for(const [lang,header,label] of [
      ['en','Current conversation export (not saved to the cloud)','You: '],
      ['kk','Ағымдағы әңгіме экспорты (бұлтта сақталмайды)','Сіз: ']
    ]){
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+lang+'"]').click();
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
      const started=page.waitForEvent('download');
      await page.locator('#historyList [data-session="export-chat"]').first().click();
      const download=await started;
      const data=readFileSync(await download.path(),'utf8');
      assert.ok(data.startsWith('\uFEFF'));
      assert.ok(data.includes(header));
      assert.ok(data.includes(label+'Қазақша и русский: ORIGINAL'));
      assert.ok(data.includes('Kaz AI — Қазақша и русский: ORIGINAL'));
      assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads)).length,1);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('reasoning effort selection is silent and retains selected state and preferences',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1250,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    assert.equal(await page.locator('[data-reason="medium"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-reason="low"]').getAttribute('aria-pressed'),'false');
    assert.equal(await page.locator('#toast').isVisible(),false);
    await page.locator('#reasonToggle').click();
    await page.locator('[data-reason="high"]').click();
    assert.equal(await page.locator('[data-reason="high"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-reason="medium"]').getAttribute('aria-pressed'),'false');
    assert.equal(await page.locator('[data-feature="deep-reason"]').getAttribute('aria-pressed'),null);
    assert.equal(await page.locator('#toast').isVisible(),false);
    assert.equal(await page.locator('#reasonMenu').isVisible(),false);
    assert.equal(await page.evaluate(()=>localStorage.getItem('kaz-ai-reason-v1')),'high');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    const languageNotice=await page.locator('#toast').textContent();
    assert.equal(languageNotice,'Interface language: English');
    await page.locator('#reasonToggle').click();
    await page.locator('[data-reason="low"]').click();
    assert.equal(await page.locator('#toast').textContent(),languageNotice);
    assert.equal(await page.locator('[data-reason="low"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(()=>localStorage.getItem('kaz-ai-reason-v1')),'low');
    await page.locator('#reasonToggle').click();
    await page.locator('[data-reason="medium"]').click();
    assert.equal(await page.locator('#toast').textContent(),languageNotice);
    assert.equal(await page.locator('[data-reason="medium"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(()=>localStorage.getItem('kaz-ai-reason-v1')),'medium');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    assert.equal(await page.locator('.primary-nav [data-screen="settings"]').getAttribute('aria-current'),'page');
    assert.equal(await page.locator('.primary-nav [data-screen="tools"]').getAttribute('aria-current'),null);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('isolated calculator completes exact decimal and repeating arithmetic on desktop and mobile without touching chats',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
      const page=await browser.newPage({locale:'ru-RU',viewport});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(appUrl);
      const before=await page.evaluate(()=>JSON.stringify(window.KazSession.snapshot()));
      if(viewport.width<760)await page.locator('[data-action="toggle-sidebar"]').click();
      if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
      await page.locator('#toolGroups [data-feature="tool-25"]').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
      async function check(expr,result){
        await page.locator('#sessionBody input').fill(expr);
        await page.locator('#sessionBody [data-session="calc-run"]').click();
        assert.equal(await page.locator('.session-calc-output').innerText(),result,expr);
      }
      await check('0,1+0,2','Ответ: 0.3');
      await check('(15+7)×2','Ответ: 44');
      await check('1/3','Ответ: ≈ 0.333333333333333');
      await check('3/0','На ноль делить нельзя.');
      await check('Math.random()','Проверьте математическое выражение.');
      await page.locator('#sessionClose').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
      assert.equal(await page.evaluate(()=>JSON.stringify(window.KazSession.snapshot())),before);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
});


test('Tools reasoning entry opens the visible composer control without losing chat or draft',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Несохранённый черновик');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-16"]').click();
    assert.equal(await page.locator('#view-welcome').isVisible(),true);
    assert.equal(await page.locator('#reasonMenu').isVisible(),true);
    assert.equal(await page.locator('#reasonToggle').getAttribute('aria-expanded'),'true');
    assert.equal(await page.locator('#messageInput').inputValue(),'Несохранённый черновик');
    await page.locator('#reasonMenu [data-reason="high"]').click();
    assert.equal(await page.locator('#currentReason').innerText(),'Высокий');
    assert.equal(await page.locator('#reasonMenu').isVisible(),false);
    await page.locator('#messageInput').fill('Начальный вопрос');
    await page.locator('#sendButton').click();
    const snapshot=await page.evaluate(()=>JSON.stringify(window.KazSession.snapshot()));
    await page.locator('#messageInput').fill('Черновик текущего чата');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-16"]').click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    assert.equal(await page.locator('#reasonMenu').isVisible(),true);
    assert.equal(await page.locator('#messageInput').inputValue(),'Черновик текущего чата');
    assert.equal(await page.evaluate(()=>JSON.stringify(window.KazSession.snapshot())),snapshot);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('Rating entry from Tools focuses the latest AI rating rather than rating the reply automatically',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat')
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Проверяемый ответ модели'})});
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Вопрос для оценки');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Проверяемый ответ модели'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-13"]').click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    const up=page.locator('#chatMessages [data-session="rate-up"]');
    assert.equal(await up.evaluate(el=>document.activeElement===el),true);
    assert.equal(await up.getAttribute('aria-pressed'),'false');
    await up.click();
    assert.equal(await up.getAttribute('aria-pressed'),'true');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('Rating entry is truthful when the latest chat has no generated assistant reply',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Вопрос без подключения модели');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-13"]').click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    assert.equal(await page.locator('#chatMessages [data-session="rate-up"]').count(),0);
    assert.equal(await page.locator('#toast').innerText(),'Пока нет ответа ИИ для оценки.');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('existing tools show localized warnings without altering drafts or automatically sending',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    async function language(value){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+value+'"]').click();
    }
    await language('en');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-22"]').click();
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.waitForFunction(()=>document.querySelector('#toast')?.textContent==='Enter a text or task description first.');
    await page.locator('#sessionClose').click();
    await page.locator('#messageInput').fill('PREEXISTING PRIVATE DRAFT');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-23"]').click();
    await page.locator('#sessionBody textarea').fill('test');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.waitForFunction(()=>document.querySelector('#toast')?.textContent==='You already have a draft. Send or clear it first.');
    assert.equal(await page.locator('#messageInput').inputValue(),'PREEXISTING PRIVATE DRAFT');
    await page.locator('#sessionClose').click();
    await language('kk');
    await page.locator('#toolGroups [data-feature="tool-24"]').click();
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.waitForFunction(()=>document.querySelector('#toast')?.textContent==='Алдымен мәтінді немесе тапсырма сипаттамасын енгізіңіз.');
    assert.equal(await page.locator('#messageInput').inputValue(),'PREEXISTING PRIVATE DRAFT');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('history search highlights case-expanding Unicode letters at correct original indices',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Начальная тема');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('До İSTANBUL и далее');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('istan');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'İSTAN');
    await page.locator('#historySearch').fill('stan');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'STAN');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').textContent(),'STAN');
    assert.ok((await page.locator('#chatMessages .session-jump-hit').innerText()).includes('İSTANBUL'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('Stop response from Tools returns to visible chat and offers retry without a duplicate question',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let requests=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const call=++requests;
        if(call===1)await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:call===1?'Запоздавший ответ':'Новый ответ после остановки'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Отменить через инструменты');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-10"]').click();
    assert.equal(await page.locator('#view-chat').isVisible(),true);
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('остановлена'));
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===true);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    release();
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Новый ответ после остановки'));
    assert.equal(requests,2);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.ok(!(await page.locator('#chatMessages').innerText()).includes('Запоздавший ответ'));
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});
test('theme and font settings announce their current state across navigation and keep drafts',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:800}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Текст оставляем без изменений');
    const theme=page.locator('.topbar [data-action="toggle-theme"]');
    const settingsLight=page.locator('input[name="innerMode"][value="light"]');
    const settingsDark=page.locator('input[name="innerMode"][value="dark"]');
    assert.equal(await theme.getAttribute('aria-pressed'),'false');
    await theme.click();
    assert.equal(await theme.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('light')),true);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    assert.equal(await settingsLight.isChecked(),true);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaz-ai-internal-settings-v1')).mode),'light');
    await settingsDark.check();
    assert.equal(await settingsDark.isChecked(),true);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaz-ai-internal-settings-v1')).mode),'dark');
    assert.equal(await theme.getAttribute('aria-pressed'),'false');
    assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('light')),false);
    if(!await page.locator('#fontToggle').isVisible()&&await page.locator('#settingsNavigation').isVisible())await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    assert.equal(await page.locator('[data-font="normal"]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-font="large"]').click();
    assert.equal(await page.locator('[data-font="large"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-font="normal"]').getAttribute('aria-pressed'),'false');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    if(!await page.locator('#fontToggle').isVisible()&&await page.locator('#settingsNavigation').isVisible())await page.locator('#settingsNavigation [data-is-tab="appearance"]').click();
    await page.locator('#fontToggle').click();
    assert.equal(await page.locator('[data-font="large"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#messageInput').inputValue(),'Текст оставляем без изменений');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('history search Escape clears the filter without losing chat or draft',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Павлодар и университет');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Этот черновик не потерять');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('нет такого совпадения');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),0);
    await page.locator('#historySearch').press('Escape');
    assert.equal(await page.locator('#historySearch').inputValue(),'');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#messageInput').inputValue(),'Этот черновик не потерять');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('tools show accurate localized readiness and accessible labels after language changes',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await page.locator('#toast').textContent(),'Interface language: English');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    assert.match(await page.locator('#toolGroups [data-feature="tool-1"]').getAttribute('aria-label'),/Working$/);
    assert.match(await page.locator('#toolGroups [data-feature="tool-15"]').getAttribute('aria-label'),/, Working$/);
    for(const id of [22,23,24])assert.match(await page.locator('#toolGroups [data-feature="tool-'+id+'"]').getAttribute('aria-label'),/, Working$/);
    assert.match(await page.locator('#toolGroups [data-feature="tool-17"]').getAttribute('aria-label'),/Planned$/);
    assert.equal(await page.locator('#toolGroups [data-feature="tool-15"] small').textContent(),'Working');
    for(const id of [22,23,24,27,28,29,31,32,33,35,36,37,38])assert.equal(await page.locator('#toolGroups [data-feature="tool-'+id+'"] small').textContent(),'Working');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await page.locator('#toast').textContent(),'Интерфейс тілі: Қазақша');
    assert.match(await page.locator('#toolGroups [data-feature="tool-1"]').getAttribute('aria-label'),/Жұмыс істейді$/);
    assert.match(await page.locator('#toolGroups [data-feature="tool-15"]').getAttribute('aria-label'),/Жұмыс істейді$/);
    for(const id of [22,23,24]){
      const tool=page.locator('#toolGroups [data-feature="tool-'+id+'"]');
      assert.match(await tool.getAttribute('aria-label'),/Жұмыс істейді$/);
      assert.equal(await tool.locator('small').textContent(),'Жұмыс істейді');
    }
    assert.match(await page.locator('#toolGroups [data-feature="tool-17"]').getAttribute('aria-label'),/Жоспарда$/);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('chat pins and reply ratings have localized accessible names without changing user text',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',route=>new URL(route.request().url()).pathname==='/api/chat'
      ?route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Надёжный ответ'})})
      :route.fulfill({status:200,contentType:'text/html',body:html}));
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Настройки проекта');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Надёжный ответ'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.equal(await page.locator('#historyList .session-chat-name').getAttribute('aria-label'),'Открыть чат: Настройки проекта');
    await page.locator('#historyList [data-session="pin-chat"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    assert.equal(await page.locator('#historyList .session-chat-name').getAttribute('aria-label'),'Pinned chat: Настройки проекта');
    assert.equal(await page.locator('#historyList [data-session="pin-chat"]').getAttribute('aria-label'),'Unpin: Настройки проекта');
    await page.locator('#historyList .session-chat-name').click();
    assert.equal(await page.locator('#chatMessages [data-session="rate-up"]').getAttribute('aria-label'),'Positive response rating');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.equal(await page.locator('#chatMessages [data-session="rate-up"]').getAttribute('aria-label'),'Жауапқа оң баға');
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Настройки проекта'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('locked fourth reasoning level is never labelled as selected',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#reasonToggle').click();
    await page.locator('[data-reason="high"]').click();
    assert.equal(await page.locator('[data-reason="high"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-feature="deep-reason"]').getAttribute('aria-pressed'),null);
    assert.equal(await page.locator('#currentReason').textContent(),'Высокий');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('pinning preserves keyboard focus after history cards reorder',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый чат');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Второй чат');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const pin=page.locator('#historyList [data-session="pin-chat"]').last();
    await pin.click();
    assert.equal(await page.locator('#historyList [data-session="pin-chat"][aria-pressed="true"]').count(),1);
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'pin-chat');
    assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('aria-pressed')),'true');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#historyList [data-session="pin-chat"][aria-pressed="true"]').count(),0);
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'pin-chat');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('project changes and removing chats restore visible keyboard focus',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Задачи команды');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Работа');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'new-project');
    await page.locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="remove-chat-from-project"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'open-chat');
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Задачи команды'));
    await page.locator('[data-session="delete-project"]').click();
    await page.locator('#sessionBody [data-session="dialog-confirm"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'new-project');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('deleting active chat returns keyboard focus to the clean composer',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Удалить только этот чат');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="delete-chat"]').click();
    await page.locator('#sessionBody [data-session="dialog-confirm"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'messageInput');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,0);
    assert.equal(await page.locator('#messageInput').inputValue(),'');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('pending AI status reappears on returning to the same chat without duplicate requests',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let requests=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        requests++;
        await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Готовый ответ'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверяем возврат к ответу');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.equal(await page.locator('#statusBanner').isVisible(),false);
    await page.evaluate(()=>showScreen('chat'));
    assert.equal(await page.locator('#statusBanner').isVisible(),true);
    assert.ok((await page.locator('#statusBanner').innerText()).includes('Анализирую'));
    assert.equal(requests,1);
    release();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Готовый ответ'));
    assert.equal(await page.locator('#statusBanner').isVisible(),false);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('Unicode search matches precomposed and decomposed letters while showing original text',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Тема изучения');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Cafe\u0301 рядом с ёлкой');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('CAFÉ');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'Cafe\u0301');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').textContent(),'Cafe\u0301');
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Cafe\u0301 рядом'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('Е\u0308ЛКОЙ');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'ёлкой');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('retrying an AI request moves keyboard focus from the hidden Retry button to Stop',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        if(calls===1)return route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Ответ ИИ сейчас недоступен. Попробуйте позже.'})});
        await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Успешный повтор'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверка безопасного повтора');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionRetry')?.hidden===false);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'sessionStop');
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    assert.equal(calls,2);
    release();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Успешный повтор'));
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('AI pending and error messages remain localized when switching language mid-request',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        await gate;
        try{return await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({code:'AI_UNAVAILABLE',message:'Ответ ИИ сейчас недоступен. Попробуйте позже.'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Ошибка должна быть переведена');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Processing your request'));
    assert.equal(await page.locator('#sessionStop').innerText(),'Stop');
    release();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('AI response is unavailable'));
    assert.equal(await page.locator('#sessionRetry').innerText(),'Retry request');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('ЖИ жауабы'));
    assert.equal(await page.locator('#sessionRetry').innerText(),'Сұрауды қайталау');
    assert.equal(await page.locator('.message-user').count(),1);
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('Unicode search preserves accent highlights when Intl.Segmenter is unavailable',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{Intl.Segmenter=undefined});
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Латинский тест');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Cafe\u0301 and more');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('CAFÉ');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').textContent(),'Cafe\u0301');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('manual Stop immediately unlocks retry while the old request remains unresolved',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const order=++calls;
        if(order===1)await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:order===1?'Устаревший ответ':'Новый ответ'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Остановка без ожидания сети');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.locator('#sessionStop').click();
    assert.equal(await page.locator('#sessionStop').isVisible(),false);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'sessionRetry');
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Новый ответ'));
    assert.equal(calls,2);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    release();
    await page.waitForTimeout(150);
    assert.ok(!(await page.locator('#chatMessages').innerText()).includes('Устаревший ответ'));
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('stop and retry of regeneration keeps original reply until a real replacement succeeds',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const order=++calls;
        if(order===2)await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:order===1?'Исходный ответ':order===2?'Ненужный ответ':'Успешная замена'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверить замену ответа');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Исходный ответ'));
    await page.locator('[data-session="retry-answer"]').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.locator('#sessionStop').click();
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.ok((await page.locator('#chatMessages').innerText()).includes('Исходный ответ'));
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Успешная замена'));
    release();
    await page.waitForTimeout(120);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.ok(!(await page.locator('#chatMessages').innerText()).includes('Ненужный ответ'));
    assert.equal(calls,3);
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('opening a saved chat after a temporary chat switches off temporary mode safely',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Сохранённая тема');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#sessionTemporary').check();
    await page.locator('#messageInput').fill('Временная секретная тема');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').first().click();
    assert.equal(await page.locator('#sessionTemporary').isChecked(),false);
    assert.equal(await page.locator('#chatMessages .message-user').count(),1);
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Второй сохранённый чат');
    await page.locator('#sendButton').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,2);
    assert.ok(snapshot.threads.every(x=>x.temporary===false));
    assert.ok(snapshot.threads.every(x=>!x.title.includes('секретная')));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('chat title ends at a complete emoji without corrupt surrogate halves',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    const message='А'.repeat(54)+'😀'+'продолжение';
    await page.locator('#messageInput').fill(message);
    await page.locator('#sendButton').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads[0].title,'А'.repeat(54)+'😀');
    assert.equal(await page.locator('.message-user').first().innerText(),message);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('projects show ungrouped chats before any folder and after deleting the last folder',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Обычная переписка без папки');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Пока нет проектов'));
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Без проекта'));
    assert.equal(await page.locator('#projectsWorkspace [data-session="open-chat"]').count(),1);
    assert.equal(await page.locator('#projectsWorkspace [data-session="open-chat"]').getAttribute('aria-label'),'Открыть чат: Обычная переписка без папки');
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Рабочая папка');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="delete-project"]').click();
    await page.locator('#sessionBody [data-session="dialog-confirm"]').click();
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Обычная переписка без папки'));
    assert.equal(await page.locator('#projectsWorkspace [data-session="open-chat"]').count(),1);
    await page.locator('#projectsWorkspace [data-session="open-chat"]').click();
    assert.equal(await page.locator('.message-user').count(),1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('individual TXT export does not split an emoji in long filenames',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Проверка длинного имени файла');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="rename-chat"]').click();
    const longName='Я'.repeat(69)+'😀'+'конец';
    await page.locator('#sessionBody input').fill(longName);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    const started=page.waitForEvent('download');
    await page.locator('#historyList [data-session="export-chat"]').click();
    const download=await started;
    assert.equal(download.suggestedFilename(),'Kaz-AI-'+'Я'.repeat(69)+'😀'+'.txt');
    const body=readFileSync(await download.path(),'utf8');
    assert.ok(body.includes('Проверка длинного имени файла'));
    assert.ok(body.includes(longName));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('clear-history-search accessible label follows RU EN KK and preserves search text',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('қарапайым');
    assert.equal(await page.locator('#sessionClearSearch').getAttribute('aria-label'),'Очистить поиск переписок');
    for(const [language,expected] of [['en','Clear chat search'],['kk','Чат іздеуін тазалау'],['ru','Очистить поиск переписок']]){
      await page.locator('#languageToggle').click();
      await page.locator('#languageMenu [data-language="'+language+'"]').click();
      assert.equal(await page.locator('#sessionClearSearch').getAttribute('aria-label'),expected);
      assert.equal(await page.locator('#historySearch').inputValue(),'қарапайым');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('renaming a chat and a project restores focus to the same action after rebuilding cards',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый вопрос');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Черновик, который нельзя потерять');
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="rename-chat"]').click();
    await page.locator('#sessionBody input').fill('Новое имя чата');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'rename-chat');
    assert.ok((await page.locator('#historyList').innerText()).includes('Новое имя чата'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Проект номер один');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="rename-project"]').click();
    await page.locator('#sessionBody input').fill('Переименованная папка');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'rename-project');
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('Переименованная папка'));
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#messageInput').inputValue(),'Черновик, который нельзя потерять');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('adding a chat to a project preserves keyboard focus and its saved conversation',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('План на неделю');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Рабочий проект');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.session),'add-chat-to-project');
    assert.ok((await page.locator('#projectsWorkspace').innerText()).includes('План на неделю'));
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,1);
    assert.equal(snapshot.threads[0].projectId,snapshot.projects[0].id);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('compound emoji remain whole in first-message titles and exported TXT filenames',async()=>{
  const bin=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(bin?{executablePath:bin}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(appUrl);
    const family='👨‍👩‍👧‍👦';
    const title='З'.repeat(54)+family+'Хвост';
    await page.locator('#messageInput').fill(title);
    await page.locator('#sendButton').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads[0].title,'З'.repeat(54)+family);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="rename-chat"]').click();
    const joined='👩🏽‍💻';
    const downloadTitle='А'.repeat(69)+joined+'после';
    await page.locator('#sessionBody input').fill(downloadTitle);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    const pending=page.waitForEvent('download');
    await page.locator('#historyList [data-session="export-chat"]').click();
    const file=await pending;
    // Chromium replaces the zero-width joiner in a download filename with an
    // underscore. The source chat title and TXT body must keep it unchanged.
    const filename=file.suggestedFilename();
    assert.equal(filename,'Kaz-AI-'+'А'.repeat(69)+joined.replace(/\u200d/g,'_')+'.txt');
    const body=readFileSync(await file.path(),'utf8');
    assert.ok(body.includes(downloadTitle));
    assert.ok(body.includes(title));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('manual Stop unlocks Retry for a stalled long request and rejects late answer',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        const index=++calls;
        if(index===1)await gate;
        try{
          return await route.fulfill({
            status:200,contentType:'application/json',
            body:JSON.stringify({text:index===1?'Устаревший ответ после тайм-аута':'Свежий ответ'})
          });
        }catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Ответ должен завершиться по времени');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    await page.waitForTimeout(800);
    assert.equal(await page.locator('#sessionStop').isVisible(),true);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    await page.locator('#sessionStop').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.equal(await page.locator('#sessionStop').isVisible(),false);
    assert.equal(await page.locator('#sendButton').isDisabled(),true);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Свежий ответ'));
    assert.equal(calls,2);
    release();
    await page.waitForTimeout(150);
    assert.ok(!(await page.locator('#chatMessages').innerText()).includes('Устаревший ответ'));
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('long request remains pending across History navigation and is cancellable on return',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let release;
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const gate=new Promise(resolve=>{release=resolve});
    let calls=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        await gate;
        try{return await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Старый ответ'})})}catch{return}
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверяем фоновый тайм-аут');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#sessionStop')?.hidden===false);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.waitForTimeout(800);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#sessionStop').isVisible(),true);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    await page.locator('#sessionStop').click();
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.equal(calls,1);
    assert.deepEqual(errors,[]);
  }finally{release?.();await browser.close()}
});

test('static accessible control names switch RU EN KK and back without changing user chat text',async()=>{
  const path=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Текст пользователя должен сохраниться');
    await page.locator('#sendButton').click();
    const selectors={'#historySearch':['Поиск по перепискам','Search chats','Чаттардан іздеу'],
      '#reasonMenu':['Уровень рассуждения','Reasoning level','Ойлау деңгейі'],
      '#sendButton':['Отправить сообщение','Send message','Хабарлама жіберу']};
    for(const [i,language] of ['ru','en','kk','ru'].entries()){
      if(i>0){
        await page.locator('#languageToggle').click();
        await page.locator('#languageMenu [data-language="'+language+'"]').click();
      }
      const index=language==='ru'?0:language==='en'?1:2;
      for(const [selector,values] of Object.entries(selectors)){
        assert.equal(await page.locator(selector).getAttribute('aria-label'),values[index],selector+' at '+language);
      }
      assert.ok((await page.locator('#chatMessages').innerText()).includes('Текст пользователя должен сохраниться'));
      assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).threads.length,1);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('public chat has no secret-key setting',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    assert.equal(await page.locator('[data-session="ai-access"]').count(),0);
    assert.equal(await page.locator('input[type=password]').count(),0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('browser keeps formatted replies and sends emoji-safe context to GPT',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    const requests=[];
    const prefix='  const value = 42;\n';
    const original=prefix+'A'.repeat(3999-prefix.length)+'😀'+'\n';
    assert.equal(original.slice(0,4000).charCodeAt(3999)>=0xD800,true);
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        requests.push(route.request().postDataJSON());
        return route.fulfill({status:200,contentType:'application/json',
          body:JSON.stringify({text:requests.length===1?original:'Второй ответ'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверь код');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant .rich-answer')?.textContent.length>3950);
    assert.ok((await page.locator('.message-assistant .rich-answer').first().textContent()).includes('A'.repeat(256)),'Long answer stays visible and formatted');
    await page.locator('#messageInput').fill('Следующий вопрос');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelectorAll('.message-assistant').length===2);
    assert.equal(requests.length,2);
    const previous=requests[1].messages.find(m=>m.role==='assistant').content;
    assert.equal(previous,original,'Keep the full assistant code and Unicode characters when possible');
    assert.ok(!/[\uD800-\uDBFF]$/u.test(previous));
    assert.ok(!previous.includes('�'));
    assert.equal(requests[1].messages.at(-1).content,'Следующий вопрос');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('public reply does not duplicate the original question',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const html=readFileSync('public/preview.html','utf8');
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        assert.equal(route.request().headers().authorization,undefined);
        return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({text:'Публичный ответ'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Вопрос без ключа');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Публичный ответ'));
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    assert.equal(calls,1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('public server setup failure remains retryable',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    const html=readFileSync('public/preview.html','utf8');
    let requests=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        requests++;
        return route.fulfill({status:requests===1?503:200,contentType:'application/json',body:JSON.stringify(
          requests===1?{code:'ACCESS_REQUIRED',message:'AI binding missing'}:{text:'Сервер восстановился'}
        )});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверить сервер');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Серверный ИИ ещё не настроен'));
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    await page.locator('#sessionRetry').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false,'retry must not ask for the same valid key');
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Сервер восстановился'));
    assert.equal(requests,2);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('export sanitizes invisible direction overrides in chat filename, preserving original message',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    const original='Отчёт\u202Ecod.exe\u2067 завершён';
    await page.goto(appUrl);
    await page.locator('#messageInput').fill(original);
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const download=page.waitForEvent('download');
    await page.locator('#historyList [data-session="export-chat"]').click();
    const file=await download;
    assert.ok(file.suggestedFilename().endsWith('.txt'));
    assert.doesNotMatch(file.suggestedFilename(),/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u);
    const body=readFileSync(await file.path(),'utf8');
    assert.ok(body.includes(original),'filename normalization must not rewrite exported conversation');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('public server setup errors show correct English and Kazakh text',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    const html=readFileSync('public/preview.html','utf8');
    let requests=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        requests++;
        const serverNotReady=requests===1;
        return route.fulfill({status:503,contentType:'application/json',
          body:JSON.stringify({code:'ACCESS_REQUIRED',message:'Backend issue'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    await page.locator('#messageInput').fill('Verify locale');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('AI is not configured on the server yet'));
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    assert.ok((await page.locator('#statusBanner').textContent()).includes('Серверде ЖИ әлі бапталмаған'));
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Серверде ЖИ әлі бапталмаған'));
    assert.equal(requests,2);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('daily Cloudflare quota leaves original question retryable after reset without duplicates',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const html=readFileSync('public/preview.html','utf8');
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        return route.fulfill({status:calls===1?429:200,contentType:'application/json',
          body:JSON.stringify(calls===1?{code:'AI_QUOTA_EXHAUSTED',message:'Daily exhausted'}:{text:'Ответ после обновления лимита'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Важный вопрос без дублей');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Дневной лимит'));
    assert.equal(await page.locator('#statusBanner').isVisible(),true);
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(calls,1,'quota failure must not silently resend');
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Ответ после обновления лимита'));
    assert.equal(calls,2);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('daily quota during answer regeneration keeps original reply until manual Retry succeeds',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const html=readFileSync('public/preview.html','utf8');
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let calls=0;
    await page.route('https://kaz-ai.test/**',route=>{
      if(new URL(route.request().url()).pathname==='/api/chat'){
        calls++;
        return route.fulfill({status:calls===2?429:200,contentType:'application/json',
          body:JSON.stringify(calls===2?{code:'AI_QUOTA_EXHAUSTED',message:'Daily exhausted'}:
            {text:calls===1?'Первоначальный ответ':'Улучшенный ответ после лимита'})});
      }
      return route.fulfill({status:200,contentType:'text/html',body:html});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Мой вопрос для повторного ответа');
    await page.locator('#sendButton').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Первоначальный ответ'));
    await page.locator('[data-session="retry-answer"]').click();
    await page.waitForFunction(()=>document.querySelector('#statusBanner')?.textContent.includes('Дневной лимит'));
    assert.equal(await page.locator('#sessionRetry').isVisible(),true);
    assert.ok((await page.locator('.message-assistant').innerText()).includes('Первоначальный ответ'));
    assert.equal(calls,2,'quota failure must not silently regenerate');
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('.message-assistant')?.textContent.includes('Улучшенный ответ после лимита'));
    assert.equal(calls,3);
    assert.equal(await page.locator('.message-user').count(),1);
    assert.equal(await page.locator('.message-assistant').count(),1);
    assert.ok(!(await page.locator('.message-assistant').innerText()).includes('Первоначальный ответ'));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('duplicate project warning follows selected Kaz AI language',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Тест жобасы');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="kk"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Тест жобасы');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true,'duplicate must keep dialog open');
    assert.equal(await page.locator('#toast').innerText(),'Мұндай атауы бар жоба бұрыннан бар.');
    await page.locator('#sessionClose').click();
    await page.locator('#languageToggle').click();
    await page.locator('#languageMenu [data-language="en"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Тест жобасы');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#toast').innerText(),'A project with this name already exists.');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('history search treats Russian е and ё as the same while highlighting original spelling',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Всё готово, ёлка наряжена');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('все');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-chat-label mark').textContent(),'Всё');
    await page.locator('#historySearch').fill('елка');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-chat-label mark').textContent(),'ёлка');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').textContent(),'ёлка');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('chat export removes additional invisible filename controls but preserves original chat text',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(appUrl);
    const original='Отчёт\u200b\u2060\ufeff\u2028\u2029\u00ad\u034f\u007f и символы 👩‍💻';
    await page.locator('#messageInput').fill(original);
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const [download]=await Promise.all([
      page.waitForEvent('download'),
      page.locator('#historyList [data-session="export-chat"]').click()
    ]);
    const name=download.suggestedFilename();
    assert.ok(name.startsWith('Kaz-AI-')&&name.endsWith('.txt'));
    assert.doesNotMatch(name,/[\u007f-\u009f\u00ad\u034f\u200b\u2028\u2029\u2060\ufeff]/u);
    const body=readFileSync(await download.path(),'utf8');
    assert.ok(body.includes(original),'export must preserve message bytes and original Unicode');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('high readiness: Unicode compatibility search highlights the exact original grapheme',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Офис: ﬁnal');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('final');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-chat-label mark').innerText(),'ﬁnal');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').innerText(),'ﬁnal');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('high readiness: long emoji export title stays within 255 UTF-8 bytes and keeps full text',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    const userText='Важный текст для сохранения';
    await page.locator('#messageInput').fill(userText);
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const longTitle='👩🏽‍💻'.repeat(14);
    await page.locator('#historyList [data-session="rename-chat"]').click();
    await page.locator('#sessionBody input').fill(longTitle);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#historyList [data-session="export-chat"]').click()]);
    const filename=download.suggestedFilename();
    assert.ok(new TextEncoder().encode(filename).length<=255,'download filename must fit common filesystem limit');
    assert.ok(filename.endsWith('.txt'));
    assert.ok(filename.startsWith('Kaz-AI-'));
    assert.doesNotMatch(filename,/\uFFFD/u,'filename cannot contain a replacement character');
    const body=readFileSync(await download.path(),'utf8');
    assert.ok(body.includes(userText));
    assert.ok(body.includes(longTitle),'exported conversation must contain the original title');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('high readiness: deleting a chat removes it from its project and leaves other chats intact',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый чат');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Второй чат');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Рабочая папка');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#projectsWorkspace [data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody select').selectOption({index:1});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const row=page.locator('#historyList .session-chat-row').filter({hasText:'Первый чат'});
    await row.locator('[data-session="delete-chat"]').click();
    await page.locator('#sessionBody [data-session="dialog-confirm"]').click();
    const threads=await page.evaluate(()=>window.KazSession.snapshot().threads);
    assert.equal(threads.length,1);
    assert.equal(threads[0].title,'Второй чат');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    const project=page.locator('#projectsWorkspace .session-project-card').filter({hasText:'Рабочая папка'});
    assert.equal(await project.locator('.session-project-chat-row').count(),0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('high readiness: invisible formatting characters cannot create duplicate projects',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Мой проект');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Мой\u200b проект');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true,'same-looking name cannot create a second project');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects)).length,1);
    await page.locator('#sessionClose').click();
    assert.equal(await page.locator('#projectsWorkspace .session-project-card').count(),1);
    assert.deepEqual(errors,[]);
  } finally { await browser.close() }
});


test('97 percent directions: projects reject names made entirely of invisible Unicode',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('#projectsWorkspace [data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('\u200b\u2060\u00ad\ufeff');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true,'invalid name keeps dialog open');
    assert.equal(await page.locator('#toast').innerText(),'Введите название.');
    assert.equal(await page.locator('#sessionNameError').innerText(),'Введите название.');
    assert.equal(await page.locator('#sessionBody input').getAttribute('aria-invalid'),'true');
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,0);
    await page.locator('#sessionBody input').fill('Рабочие проекты');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,1);
    await page.locator('#projectsWorkspace [data-session="rename-project"]').click();
    await page.locator('#sessionBody input').fill('\u200b\u2060\ufeff');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects[0].name,'Рабочие проекты');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('97 percent directions: double confirmation cannot delete another chat',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый сохранённый чат');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Второй сохранённый чат');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const toDelete=page.locator('#historyList .session-chat-row').filter({hasText:'Первый сохранённый чат'});
    await toDelete.locator('[data-session="delete-chat"]').click();
    await page.evaluate(()=>{
      const confirmation=document.querySelector('#sessionBody [data-session="dialog-confirm"]');
      confirmation.click();
      confirmation.click();
    });
    const remaining=await page.evaluate(()=>window.KazSession.snapshot().threads);
    assert.deepEqual(remaining.map(t=>t.title),['Второй сохранённый чат']);
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('97 percent directions: cached history search preserves title and message matches',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Где найти ёлку');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Праздничная ёлка рядом');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historySearch').fill('елку');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-chat-label mark').innerText(),'ёлку');
    assert.equal(await page.locator('#historyList .session-search-snippet mark').innerText(),'ёлку');
    await page.locator('#historySearch').fill('рядом');
    assert.equal(await page.locator('#historyList .session-chat-row').count(),1);
    assert.equal(await page.locator('#historyList .session-search-snippet mark').innerText(),'рядом');
    await page.locator('#historyList [data-session="open-chat"]').click();
    assert.equal(await page.locator('#chatMessages .session-jump-hit mark').innerText(),'рядом');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('high readiness: multi-chat history export keeps separators, BOM, and Unicode in original order',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый 🧪 разговор');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-action="new-chat"]').click();
    await page.locator('#messageInput').fill('Екінші қазақша 🇰🇿 разговор');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="settings"]').click();
    await page.locator('#settingsNavigation [data-is-tab="export"]').click();
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('[data-feature="export"]').click()]);
    const body=readFileSync(await download.path(),'utf8');
    assert.ok(body.startsWith('\uFEFF'),'Windows UTF-8 BOM must remain intact');
    assert.equal(download.suggestedFilename(),'Kaz-AI-history.txt');
    assert.equal((body.match(/={45}/g)||[]).length,1,'two conversations have one separator');
    assert.ok(body.indexOf('Екінші қазақша 🇰🇿 разговор')<body.indexOf('Первый 🧪 разговор'),'newest conversation exported first');
    assert.equal((body.match(/Экспорт текущей переписки/g)||[]).length,2);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('high readiness: chunked individual TXT export preserves exact original separators and line breaks',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первый короткий');
    await page.locator('#sendButton').click();
    await page.locator('#messageInput').fill('Следующая\n  строка 🇰🇿');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#historyList [data-session="export-chat"]').click()]);
    const text=readFileSync(await download.path(),'utf8');
    const expected='\uFEFF'
      +'Kaz AI — Первый короткий\n'
      +'Экспорт текущей переписки (без сохранения в облаке)\n'
      +'\nВы: Первый короткий\n'
      +'\nВы: Следующая\n  строка 🇰🇿\n';
    assert.equal(text,expected,'chunked Blob export must be byte-for-byte equivalent to prior TXT structure');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('high readiness: multiple projects retain exact counts and chat isolation after reassignment and deletion',async()=>{
  const binary=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(binary?{executablePath:binary}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    for(const title of ['Первый архив','Второй архив','Третий архив']){
      await page.locator('.sidebar [data-action="new-chat"]').click();
      await page.locator('#messageInput').fill(title);
      await page.locator('#sendButton').click();
    }
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    for(const name of ['Проект Альфа','Проект Бета']){
      await page.locator('#projectsWorkspace [data-session="new-project"]').click();
      await page.locator('#sessionBody input').fill(name);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
    }
    const alpha=()=>page.locator('#projectsWorkspace .session-project-card').filter({has:page.locator('h2:text-is("Проект Альфа")')});
    const beta=()=>page.locator('#projectsWorkspace .session-project-card').filter({has:page.locator('h2:text-is("Проект Бета")')});
    await alpha().locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody select').selectOption({label:'Первый архив'});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await beta().locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody select').selectOption({label:'Второй архив'});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await alpha().locator('.session-project-title small').innerText(),'1 чат');
    assert.equal(await beta().locator('.session-project-title small').innerText(),'1 чат');
    await beta().locator('[data-session="add-chat-to-project"]').click();
    await page.locator('#sessionBody select').selectOption({label:'Первый архив'});
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await alpha().locator('.session-project-title small').innerText(),'0 чатов');
    assert.equal(await beta().locator('.session-project-title small').innerText(),'2 чата');
    await beta().locator('[data-session="delete-project"]').click();
    await page.locator('#sessionBody [data-session="dialog-confirm"]').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.projects.length,1);
    assert.equal(snapshot.threads.length,3);
    assert.ok(snapshot.threads.every(chat=>!chat.projectId));
    assert.equal(await alpha().locator('.session-project-title small').innerText(),'0 чатов');
    assert.equal(await page.locator('#projectsWorkspace .session-project-card').filter({has:page.locator('h2:text-is("Без проекта")')}).locator('[data-session="open-chat"]').count(),3);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('new invisible Unicode characters do not create hidden or duplicate projects',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    for(const hidden of ['\u034f','\u180e','\u2061\u2062\u2063\u2064']){
      await page.locator('#sessionBody input').fill(hidden);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
      assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,0);
    }
    await page.locator('#sessionBody input').fill('Рабочие дела');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('Рабочие\u034f\u2061 дела');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot())).projects.length,1);
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('TXT export preserves invisible characters in content but cleans file name',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820},acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    const original='Важное\u034f\u180e\u2061\u2062\u2063\u2064 содержание 🇰🇿';
    await page.locator('#messageInput').fill(original);
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const [started]=await Promise.all([page.waitForEvent('download'),page.locator('#historyList [data-session="export-chat"]').click()]);
    const filename=started.suggestedFilename();
    assert.ok(filename.startsWith('Kaz-AI-')&&filename.endsWith('.txt'));
    assert.doesNotMatch(filename,/[\u034f\u180e\u2061-\u2064]/u);
    const saved=readFileSync(await started.path(),'utf8');
    assert.ok(saved.includes(original),'TXT preserves original message exactly');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('new chat title stops after 55 complete graphemes even for a long input',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1240,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    const family='👨‍👩‍👧‍👦';
    const initial='А'.repeat(54)+family+'я'.repeat(3600);
    await page.locator('#messageInput').fill(initial);
    await page.locator('#sendButton').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,1);
    assert.equal(snapshot.threads[0].title,'А'.repeat(54)+family);
    assert.equal(snapshot.threads[0].messages,1,'session snapshot reports the message count without exposing private message text');
    assert.equal(await page.locator('#chatMessages .message-user > span').textContent(),initial);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    assert.equal(await page.locator('#historyList .session-chat-label').textContent(),'А'.repeat(54)+family);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});


test('invisible-only chat rename is rejected without changing saved messages',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Важный разговор');
    await page.locator('#sendButton').click();
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    await page.locator('#historyList [data-session="rename-chat"]').click();
    for(const invisible of ['\u200d','\u200c','\ufe0f']){
      await page.locator('#sessionBody input').fill(invisible);
      await page.locator('#sessionBody [data-session="dialog-save"]').click();
      assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
      assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].title)),'Важный разговор');
    }
    await page.locator('#sessionBody input').fill('Рабочий чат');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].title)),'Рабочий чат');
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('invisible-only first message gets a visible chat title, without modifying content',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    const original='\u200d\u2061\u200c';
    await page.locator('#messageInput').fill(original);
    await page.locator('#sendButton').click();
    const snapshot=await page.evaluate(()=>window.KazSession.snapshot());
    assert.equal(snapshot.threads.length,1);
    assert.equal(snapshot.threads[0].title,'Новый чат');
    assert.equal(snapshot.threads[0].messages,1);
    assert.equal(await page.locator('#chatMessages .message-user > span').textContent(),original);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('invisible-only project names are rejected while joined emoji names remain valid',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="projects"]').click();
    await page.locator('[data-session="new-project"]').click();
    await page.locator('#sessionBody input').fill('\u200d\u200c');
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects)).length,0);
    const emoji='👩🏽‍💻';
    await page.locator('#sessionBody input').fill(emoji);
    await page.locator('#sessionBody [data-session="dialog-save"]').click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().projects))[0].name,emoji);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('interrupted SSE keeps incomplete text visible and manual retry restores a single final answer',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...chromePath?{executablePath:chromePath}:{channel:'chrome'},
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1200,height:820}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    let count=0;
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',async(route)=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')
        return route.fulfill({status:200,contentType:'text/html',body:html});
      count++;
      const body=count===1
        ?'data: {"response":"Начало длинного ответа"}\n\n'
        :'data: {"response":"Полный ответ после повтора"}\n\nevent: done\ndata: {}\n\n';
      return route.fulfill({status:200,contentType:'text/event-stream',body});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Длинная сложная задача');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.match(await page.locator('#chatMessages').innerText(),/Начало длинного ответа/);
    assert.match(await page.locator('#chatMessages').innerText(),/Ответ прервался/);
    assert.match(await page.locator('#statusBanner').innerText(),/Ответ от сервера оборвался/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),1,
      'Incomplete answer must not enter conversation history');
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Полный ответ после повтора'));
    assert.equal(await page.locator('#chatMessages .message-assistant').count(),1);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),2);
    assert.equal(await page.locator('#sessionRetry').isVisible(),false);
    assert.equal(count,2,'Only user clicking Retry starts a second inference');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
test('provider SSE outage is not falsely blamed on user internet connectivity',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...chromePath?{executablePath:chromePath}:{channel:'chrome'},
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1100,height:780}});
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',async(route)=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')
        return route.fulfill({status:200,contentType:'text/html',body:html});
      return route.fulfill({status:200,contentType:'text/event-stream',
        body:'event: error\ndata: {"code":"AI_UNAVAILABLE","message":"Временная ошибка провайдера"}\n\n'});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Тест сбоя');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.match(await page.locator('#statusBanner').innerText(),/Сервис ИИ временно недоступен/);
    assert.doesNotMatch(await page.locator('#statusBanner').innerText(),/Проверьте подключение/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),1);
  }finally{await browser.close()}
});

test('server incident ID is visible on interrupted long request for Cloudflare diagnosis',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(chromePath?{executablePath:chromePath}:{channel:'chrome'}),
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1150,height:760}});
    const html=readFileSync('public/preview.html','utf8');
    await page.route('https://kaz-ai.test/**',async(route)=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')
        return route.fulfill({status:200,contentType:'text/html',body:html});
      const body='event: error\ndata: {"code":"AI_RESPONSE_INTERRUPTED","message":"Provider failed","incidentId":"a1b2c3d4e5f6"}\n\n';
      return route.fulfill({status:200,contentType:'text/event-stream',body});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверь длинное математическое доказательство');
    await page.locator('#sendButton').click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.match(await page.locator('#statusBanner').innerText(),/Код ошибки: a1b2c3d4e5f6/);
    assert.match(await page.locator('#statusBanner').innerText(),/Сервис ИИ прервал/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),1);
  }finally{await browser.close()}
});

test('rename selects the old title and blocks saving during input composition',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:"ru-RU",viewport:{width:1280,height:820}});
    await page.goto(appUrl);
    await page.locator('#messageInput').fill('Первое название');
    await page.locator('#sendButton').click();
    await page.locator('.sidebar [data-screen="history"]').click();
    const rename=page.locator('#historyList [data-session="rename-chat"]');
    await page.locator('#historySearch').focus();
    await rename.dispatchEvent('click');
    const field=page.locator('#sessionBody input'),save=page.locator('#sessionBody [data-session="dialog-save"]');
    assert.deepEqual(await field.evaluate(el=>[el.selectionStart,el.selectionEnd]),[0,'Первое название'.length]);
    await field.fill('Жаңа атау');
    await field.dispatchEvent('compositionstart');
    assert.equal(await save.isDisabled(),true);
    await field.dispatchEvent('keydown',{key:'Enter',isComposing:true});
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].title)),'Первое название');
    await field.dispatchEvent('compositionend');
    assert.equal(await save.isEnabled(),true);
    await save.click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].title)),'Жаңа атау');
    assert.equal(await rename.evaluate(el=>el===document.activeElement),true);
  }finally{await browser.close()}
});

test('instructions and text helpers keep invalid edits visible and block composition submission',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:'ru-RU',viewport:{width:1240,height:820}});
    await page.goto(appUrl);
    if(await page.locator('#sidebarPrimary[data-action="leave-settings"]').isVisible())await page.locator('#sidebarPrimary').click();
    await page.locator('.sidebar [data-screen="tools"]').click();
    await page.locator('#toolGroups [data-feature="tool-40"]').click();
    const field=page.locator('#sessionBody textarea'),save=page.locator('#sessionBody [data-session="dialog-save"]');
    await field.evaluate(el=>{el.value='a'.repeat(2001);el.dispatchEvent(new Event('input',{bubbles:true}))});
    assert.equal(await page.locator('#sessionInstructionsError').isVisible(),true);
    await save.click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),true);
    assert.equal(await field.getAttribute('aria-invalid'),'true');
    await field.fill('Қазақша жауап бер');
    assert.equal(await page.locator('#sessionInstructionsError').isVisible(),false);
    await field.dispatchEvent('compositionstart');
    assert.equal(await save.isDisabled(),true);
    await field.dispatchEvent('compositionend');
    await save.click();
    assert.equal(await page.locator('#sessionOverlay').isVisible(),false);
    await page.locator('#toolGroups [data-feature="tool-22"]').click();
    await save.click();
    assert.equal(await page.locator('#sessionHelperCapacity').isVisible(),true);
    await field.fill('Перевод');
    assert.equal(await page.locator('#sessionHelperCapacity').isVisible(),false);
    await field.dispatchEvent('compositionstart');
    assert.equal(await save.isDisabled(),true);
    await field.dispatchEvent('compositionend');
    await save.click();
    assert.ok((await page.locator('#messageInput').inputValue()).includes('Перевод'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads)).length,0);
  }finally{await browser.close()}
});

test('composer blocks sending during IME composition even through the session API',async()=>{
  const executablePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:'ru-RU',viewport:{width:1240,height:820}});
    await page.goto(appUrl);
    const input=page.locator('#messageInput'),send=page.locator('#sendButton');
    await input.fill('Қазақша сұрақ');
    await input.dispatchEvent('compositionstart');
    assert.equal(await send.isDisabled(),true);
    await page.evaluate(()=>window.KazSession.sendMessage());
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads)).length,0);
    assert.equal(await input.inputValue(),'Қазақша сұрақ');
    await input.dispatchEvent('compositionend');
    assert.equal(await send.isEnabled(),true);
    await send.click();
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),1);
  }finally{await browser.close()}
});

test('malformed JSON completion cannot replace a saved answer and retry remains manual',async()=>{
  const chromePath=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(existsSync);
  const browser=await chromium.launch({...chromePath?{executablePath:chromePath}:{channel:'chrome'},headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    const page=await browser.newPage({locale:'ru-RU',viewport:{width:1200,height:820}});
    const html=readFileSync('public/preview.html','utf8');
    let count=0;
    await page.route('https://kaz-ai.test/**',async route=>{
      if(new URL(route.request().url()).pathname!=='/api/chat')
        return route.fulfill({status:200,contentType:'text/html',body:html});
      count++;
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(
        count===1?{text:'Исходный ответ',effort:'medium',incomplete:false}:
        count===2?{text:'Не подтверждённый ответ',effort:'medium',incomplete:'false'}:
        {text:'Новый полный ответ',effort:'medium',incomplete:false})});
    });
    await page.goto('https://kaz-ai.test/');
    await page.locator('#messageInput').fill('Проверка завершения');
    await page.locator('#sendButton').click();
    const retryAnswer=page.locator('#chatMessages [data-session="retry-answer"]');
    await retryAnswer.waitFor({state:'visible'});
    await retryAnswer.click();
    await page.locator('#sessionRetry').waitFor({state:'visible'});
    assert.match(await page.locator('#chatMessages').innerText(),/Исходный ответ/);
    assert.doesNotMatch(await page.locator('#chatMessages').innerText(),/Не подтверждённый ответ/);
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),2);
    assert.equal(count,2);
    await page.locator('#sessionRetry').click();
    await page.waitForFunction(()=>document.querySelector('#chatMessages')?.textContent.includes('Новый полный ответ'));
    assert.equal((await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages)),2);
    assert.equal(count,3);
  }finally{await browser.close()}
});


test("local file is inserted into the existing draft only by explicit confirmation",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#messageInput").fill("Question");
    await page.locator("#attachToggle").click();
    await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"sample.txt",mimeType:"text/plain",buffer:Buffer.from("Hello file")});
    await page.locator("#mediaRun").click();
    await page.locator("#mediaInsert").waitFor({state:"visible"});
    assert.equal(await page.locator("#messageInput").inputValue(),"Question");
    await page.locator("#mediaInsert").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Question\n\nHello file");
    assert.equal(await page.locator("#modalOverlay").isVisible(),false);
  });
});


test("document text can be saved and reused in editor without automatic sending or overwriting drafts",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#attachToggle").click();
    await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"sample.txt",mimeType:"text/plain",buffer:Buffer.from("Original document")});
    await page.locator("#mediaRun").click();await page.locator("#mediaKeep").waitFor({state:"visible"});
    await page.locator("#mediaResult").fill("Reviewed document");
    await page.locator("#mediaKeep").click();
    const card=page.locator("#chatMediaResults .chat-media-card");
    assert.equal(await card.count(),1);assert.match(await card.innerText(),/sample.txt/);assert.match(await card.innerText(),/Reviewed document/);
    await card.locator("[data-media-editor]").click();
    assert.equal(await page.locator("#chatEditorText").inputValue(),"Reviewed document");
    await page.locator("#chatEditorText").fill("Existing draft");
    await card.locator("[data-media-editor]").click();
    assert.equal(await page.locator("#chatEditorText").inputValue(),"Existing draft\n\nReviewed document");
    await page.locator("#messageInput").fill("Question");
    await page.locator("#chatEditorApply").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Question\n\nExisting draft\n\nReviewed document");
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),0);
  });
});
test("file result can be opened in the editor while preserving a welcome composer draft",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#messageInput").fill("Existing question");
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"file.txt",mimeType:"text/plain",buffer:Buffer.from("Local text")});
    await page.locator("#mediaRun").click();await page.locator("#mediaEditor").waitFor({state:"visible"});
    await page.locator("#mediaEditor").click();
    assert.equal(await page.locator("#modalOverlay").isVisible(),false);
    assert.equal(await page.locator("#chatEditorText").inputValue(),"Local text");
    assert.equal(await page.locator("#messageInput").inputValue(),"Existing question");
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
  });
});

test("long local documents are retained in full and can be exported without replacing the composer",async()=>{
  await withDesignPreview(async page=>{
    const text="Қазақстан / English / Русский\n".repeat(400);
    assert.ok(text.length>8000&&text.length<24000);
    await page.locator("#messageInput").fill("Existing question");
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"long.txt",mimeType:"text/plain",buffer:Buffer.from(text)});
    await page.locator("#mediaRun").click();await page.locator("#mediaExport").waitFor({state:"visible"});
    assert.equal(await page.locator("#mediaResult").inputValue(),text);
    await page.locator("#mediaInsert").click();assert.equal(await page.locator("#messageInput").inputValue(),"Existing question");
    await page.locator("#mediaExport").click();assert.equal(await page.locator("#officeText").inputValue(),text);
    await page.locator("#officeFormat").selectOption("DOCX");
    const [doc]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    const bytes=readFileSync(await doc.path());
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"long.docx",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",buffer:bytes});
    await page.locator("#mediaRun").click();await page.locator("#mediaEditor").waitFor({state:"visible"});
    assert.equal(await page.locator("#mediaResult").inputValue(),text);
    await page.locator("#mediaEditor").click();assert.equal(await page.locator("#chatEditorText").inputValue(),text);
    assert.equal(await page.locator("#messageInput").inputValue(),"Existing question");
  });
});
test("saved media can be exported or opened in local speech without changing the source",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"file.txt",mimeType:"text/plain",buffer:Buffer.from("Original document")});
    await page.locator("#mediaRun").click();await page.locator("#mediaKeep").waitFor({state:"visible"});await page.locator("#mediaKeep").click();
    const card=page.locator("#chatMediaResults .chat-media-card");
    await card.locator("[data-media-export]").click();assert.equal(await page.locator("#officeText").inputValue(),"Original document");
    await page.locator("#officeText").fill("Changed for export");await page.locator("#modalOverlay .modal-ok").click();
    await card.locator("[data-media-speech]").click();assert.equal(await page.locator("#speechText").inputValue(),"Original document");
    await page.locator("#modalOverlay .modal-ok").click();
    assert.match(await card.innerText(),/Original document/);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),0);
  });
});

test("editor rejects oversized paste without truncating or losing the existing draft and localizes its controls",async()=>{
  await withDesignPreview(async page=>{
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-38"]').click();
    const field=page.locator("#chatEditorText");
    await field.fill("Original draft");
    await field.evaluate(el=>{el.focus();el.setSelectionRange(0,8);const data=new DataTransfer();data.setData("text/plain","X".repeat(100001));el.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}))});
    assert.equal(await field.inputValue(),"Original draft");
    assert.match(await page.locator("#chatEditorStatus").textContent(),/100000/);
    await page.evaluate(()=>selectLanguage("fr",true));
    assert.equal(await page.locator("#chatEditorApply").textContent(),"Insérer dans le message");
    assert.match(await page.locator("#chatEditorStatus").textContent(),/100 000/);
    await page.evaluate(()=>selectLanguage("ru",true));
    await page.locator("#chatEditorClose").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-38"]').click();
    assert.equal(await field.inputValue(),"Original draft");
    assert.equal(await page.locator("#messageInput").inputValue(),"");
  });
});

test("a selected excerpt of a long document can enter the draft without sending or truncating the source",async()=>{
  await withDesignPreview(async page=>{
    const original="start\n"+"Данные ".repeat(1500)+"\nchosen excerpt\nend";
    await page.locator("#messageInput").fill("Question");
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    const file=page.locator("#mediaTool input[type=file]");
    await file.setInputFiles({name:"removed.txt",mimeType:"text/plain",buffer:Buffer.from("removed")});
    await page.locator("#mediaClearFile").click();assert.equal(await file.evaluate(el=>el.files.length),0);
    await file.setInputFiles({name:"long.txt",mimeType:"text/plain",buffer:Buffer.from(original)});
    await page.locator("#mediaRun").click();await page.locator("#mediaInsert").waitFor({state:"visible"});
    const result=page.locator("#mediaResult");assert.equal(await result.inputValue(),original);
    await result.evaluate(el=>{const at=el.value.indexOf("chosen excerpt");el.focus();el.setSelectionRange(at,at+14);el.dispatchEvent(new Event("select"))});
    await page.locator("#mediaInsertSelection").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Question\n\nchosen excerpt");
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-38"]').click();
    const editor=page.locator("#chatEditorText");await editor.fill(original);
    await editor.evaluate(el=>{el.focus();el.setSelectionRange(0,5);el.dispatchEvent(new Event("select"))});
    await page.locator("#chatEditorSelection").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Question\n\nchosen excerpt\n\nstart");
    assert.equal(await editor.inputValue(),original);
  });
});

test("Word export creates a real DOCX that the local file tool can read back; Excel and CSV use real formats",async()=>{
  await withDesignPreview(async page=>{
    await page.locator('[data-screen="tools"]').first().click();
    await page.locator('[data-feature="tool-37"]').click();
    await page.locator("#officeText").fill("Казахстан & <test>\nSecond\tcolumn");
    await page.locator("#officeFormat").selectOption("DOCX");
    const [word]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    assert.equal(word.suggestedFilename(),"Kaz-AI.docx");
    const wordBytes=readFileSync(await word.path());
    assert.equal(wordBytes.readUInt32LE(0),0x04034b50);
    assert.ok(wordBytes.includes(Buffer.from("word/document.xml")));
    assert.ok(wordBytes.includes(Buffer.from("Казахстан &amp; &lt;test&gt;")));
    await page.locator("#officeText").fill("First\t=1+1\nSecond\t123");
    await page.locator("#officeFormat").selectOption("XLSX");
    const [excel]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    const excelBytes=readFileSync(await excel.path());
    assert.equal(excel.suggestedFilename(),"Kaz-AI.xlsx");
    assert.ok(excelBytes.includes(Buffer.from("xl/worksheets/sheet1.xml")));
    assert.ok(excelBytes.includes(Buffer.from('r="B1" t="inlineStr"')));
    await page.locator("#officeFormat").selectOption("CSV");
    const [csv]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    assert.equal(readFileSync(await csv.path(),"utf8"),"\"First\",\"'=1+1\"\r\n\"Second\",\"123\"");
    await page.locator("#officeTableMode").selectOption("csv");
    await page.locator("#officeText").fill('Name,Note\n"A,B","line 1\nline 2"');
    const [quoted]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    assert.equal(readFileSync(await quoted.path(),"utf8"),'"Name","Note"\r\n"A,B","line 1\nline 2"');
    await page.locator("#officeText").fill('"unfinished');
    await page.locator("#officeDownload").click();
    assert.match(await page.locator("#officeExport [role=status]").textContent(),/кавычки/);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('[data-feature="tool-27"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"test.xlsx",mimeType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",buffer:excelBytes});
    await page.locator("#mediaRun").click();await page.locator("#mediaInsert").waitFor({state:"visible"});
    assert.equal(await page.locator("#mediaResult").inputValue(),"First\t=1+1\nSecond\t123");
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"bad.xlsx",mimeType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",buffer:Buffer.from("invalid archive")});
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.match(await page.locator("#mediaTool [role=status]").textContent(),/XLSX/);
    assert.equal(await page.locator("#mediaResult").isVisible(),false);
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"test.docx",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",buffer:wordBytes});
    await page.locator("#mediaRun").click();
    await page.locator("#mediaInsert").waitFor({state:"visible"});
    assert.equal(await page.locator("#mediaResult").inputValue(),"Казахстан & <test>\nSecond\tcolumn");
    await page.locator("#mediaInsert").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Казахстан & <test>\nSecond\tcolumn");
  });
});
test("photo preview rejects corrupt images and speech refuses remote-only voices",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#attachToggle").click();
    await page.locator('#attachMenu [data-feature="photo"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"bad.png",mimeType:"image/png",buffer:Buffer.from("not png")});
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.locator("#mediaPhotoPreview").isVisible(),false);
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"valid.png",mimeType:"image/png",buffer:readFileSync(resolve("public/favicon.png"))});
    await page.locator("#mediaPhotoPreview").waitFor({state:"visible"});
    const png=readFileSync(resolve("public/favicon.png")).toString("base64");
    await page.locator("#mediaTool textarea").first().evaluate((el,base64)=>{
      const data=new DataTransfer();data.items.add(new File([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))],"pasted.png",{type:"image/png"}));
      el.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}));
    },png);
    await page.waitForFunction(()=>document.querySelector("#mediaTool input[type=file]").files[0]?.name==="pasted.png"&&!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.locator("#mediaPhotoPreview").isVisible(),true);
    await page.locator("#mediaTool").evaluate(el=>{const data=new DataTransfer();data.items.add(new File(["bad"],"one.png",{type:"image/png"}));data.items.add(new File(["bad"],"two.png",{type:"image/png"}));el.dispatchEvent(new DragEvent("drop",{dataTransfer:data,bubbles:true,cancelable:true}))});
    assert.equal(await page.locator("#mediaTool [role=status]").textContent(),"Выберите один файл.");
    assert.equal(await page.locator("#mediaPhotoPreview").isVisible(),true);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.evaluate(()=>{
      Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>[{name:"Remote",lang:"ru-RU",localService:false}],addEventListener(){},removeEventListener(){}}});
    });
    await page.locator('[data-screen="tools"]').first().click();
    await page.locator('[data-feature="tool-33"]').click();
    assert.equal(await page.locator("#speechVoice option").count(),0);
    assert.equal(await page.locator("#speechPlay").isDisabled(),true);
  });
});


test("invalid PDF stays local and cancellation of audio decoding releases the controls without a provider call",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let calls=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){calls++;return route.fulfill({json:{kind:"audio",text:"Unexpected"}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"invalid.pdf",mimeType:"application/pdf",buffer:Buffer.from("not a PDF")});
    await page.locator("#mediaRun").click();
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.match(await page.locator("#mediaTool [role=status]").textContent(),/Некорректный PDF/);
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"truncated.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-1.7\ntruncated")});
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.match(await page.locator("#mediaTool [role=status]").textContent(),/Некорректный PDF/);
    assert.equal(calls,0);await page.locator("#modalOverlay .modal-ok").click();
    await page.evaluate(()=>{
      window.audioClosed=0;window.decodeStarted=false;
      window.AudioContext=class{decodeAudioData(){window.decodeStarted=true;return new Promise(()=>{})}close(){window.audioClosed++;return Promise.resolve()}};
    });
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-35"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"test.wav",mimeType:"audio/wav",buffer:Buffer.from("audio")});
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>window.decodeStarted);
    await page.locator("#mediaTool").getByRole("button",{name:"Отменить запрос",exact:true}).click();
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.evaluate(()=>window.audioClosed),1);assert.equal(calls,0);
    assert.equal(await page.locator("#mediaResult").isVisible(),false);
  });
});

test("PDF requires explicit reading; extracted text is inserted only on confirmation",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let calls=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){
        calls++;assert.equal(route.request().postDataJSON().kind,"pdf");
        if(calls===2)return route.fulfill({status:503,json:{message:"Unavailable"}});
        return route.fulfill({json:{kind:"pdf",text:"PDF text"}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator("#messageInput").fill("Question");
    await page.locator("#attachToggle").click();
    await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"test.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-1.7\n%%EOF\n")});
    assert.equal(calls,0);
    await page.locator("#mediaRun").click();await page.locator("#mediaInsert").waitFor({state:"visible"});
    assert.equal(calls,1);assert.equal(await page.locator("#messageInput").inputValue(),"Question");
    await page.locator("#mediaResult").fill("Reviewed PDF text");
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(calls,2);assert.equal(await page.locator("#mediaResult").inputValue(),"Reviewed PDF text");
    await page.locator("#mediaInsert").click();assert.equal(await page.locator("#messageInput").inputValue(),"Question\n\nReviewed PDF text");
  });
});
test("media deadline releases controls and preserves the approved result without retry",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),png=readFileSync(resolve("public/favicon.png"));let calls=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){calls++;return route.fulfill({json:{kind:"image",mime:"image/png",image:png.toString("base64")}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="image-create"]').click();
    await page.locator("#mediaTool textarea").first().fill("Original image");await page.locator("#mediaRun").click();await page.locator("#mediaKeep").waitFor({state:"visible"});
    await page.evaluate(()=>{
      const originalFetch=window.fetch.bind(window),originalTimeout=window.setTimeout.bind(window);
      window.fetch=(url,...args)=>{if(url==="/api/media"){window.pendingMediaCalls=(window.pendingMediaCalls||0)+1;return new Promise(()=>{})}return originalFetch(url,...args)};
      window.setTimeout=(cb,ms,...args)=>originalTimeout(cb,ms===120000?20:ms,...args);
    });
    await page.locator("#mediaTool textarea").first().fill("Replacement");await page.locator("#mediaRun").click();
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.locator("#mediaTool [role=status]").textContent(),"Превышено время ожидания запроса.");
    assert.equal(await page.locator("#mediaDownload").isVisible(),true);
    assert.equal(await page.evaluate(()=>window.pendingMediaCalls),1);assert.equal(calls,1);
  });
});

test("generated image can be explicitly saved in a session chat and downloaded after the dialog closes",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),png=readFileSync(resolve("public/favicon.png"));let calls=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){if(++calls===2)return route.fulfill({status:503,json:{message:"Unavailable"}});return route.fulfill({json:{kind:"image",mime:calls===3?"image/jpeg":"image/png",image:png.toString("base64")}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator("#attachToggle").click();
    await page.locator('#attachMenu [data-feature="image-create"]').click();
    await page.locator("#mediaTool textarea").first().fill("My image");
    await page.locator("#mediaTool textarea").first().evaluate(el=>{el.setSelectionRange(el.value.length,el.value.length);const data=new DataTransfer();data.setData("text/plain","a".repeat(2049));el.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}))});
    await page.locator("#mediaRun").click();assert.equal(calls,0);
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"My image");
    await page.locator("#mediaTool textarea").first().fill("My revised image");
    await page.locator("#mediaRun").click();await page.locator("#mediaKeep").waitFor({state:"visible"});
    assert.match(await page.locator("#mediaImageInfo").textContent(),/PNG · \d+ × \d+ px · [\d.]+ KiB/);
    await page.locator("#mediaTool textarea").first().fill("Failed replacement");
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(calls,2);assert.equal(await page.locator("#mediaDownload").isVisible(),true);
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(calls,3);assert.match(await page.locator("#mediaTool [role=status]").textContent(),/Некорректное изображение/);
    assert.equal(await page.locator("#mediaDownload").isVisible(),true);
    await page.locator("#mediaPromptRestore").click();
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"My revised image");
    assert.equal(calls,3);
    assert.equal(await page.locator("#chatMediaResults .chat-media-card").count(),0);
    await page.locator("#mediaKeep").click();
    assert.equal(await page.locator("#chatMediaResults .chat-media-card").count(),1);
    assert.equal(await page.locator("#modalOverlay").isVisible(),false);
    const [saved]=await Promise.all([page.waitForEvent("download"),page.locator("#chatMediaResults button").first().click()]);
    assert.deepEqual(readFileSync(await saved.path()),png);
    await page.locator("#chatMediaResults [data-mediaRegenerate], #chatMediaResults [data-media-regenerate]").click();
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"My revised image");assert.equal(calls,3);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator("#chatMediaResults [data-media-prepare-edit]").click();
    await page.locator("#mediaPhotoPreview").waitFor({state:"visible"});
    const [original]=await Promise.all([page.waitForEvent("download"),page.locator("#mediaDownloadSource").click()]);
    assert.equal(original.suggestedFilename(),"Kaz-AI-source.png");
    assert.deepEqual(readFileSync(await original.path()),png);
    await page.locator("#mediaTool textarea").first().fill("Make the sky blue");
    await page.locator("#mediaRun").click();
    assert.equal(await page.locator("#mediaEditReady").isVisible(),true);assert.equal(calls,3);
    let editPosts=0,editChecks=0;
    await page.route("**/api/image/edit",async route=>{
      if(route.request().method()==="POST"){editPosts++;return route.fulfill({status:503,json:{code:"TOOL_UNAVAILABLE"}})}
      editChecks++;return route.fulfill({json:{enabled:false}});
    });
    await page.locator("#mediaEditSend").click();
    await page.waitForFunction(()=>!document.querySelector("#mediaEditSend").disabled);
    assert.equal(editChecks,1);assert.equal(editPosts,0);assert.equal(calls,3);
    const edited=readFileSync(resolve("public/favicon-32-v2.png")).toString("base64");
    await page.unroute("**/api/image/edit");
    await page.route("**/api/image/edit",async route=>{
      if(route.request().method()==="GET")return route.fulfill({json:{enabled:true}});
      editPosts++;const body=route.request().postDataJSON();
      assert.deepEqual(body,editPosts===1?{confirmed:true,prompt:"Make the sky blue",data:png.toString("base64")}:{confirmed:true,prompt:"Make the sky green",data:edited});
      return route.fulfill({json:{mime:"image/png",data:editPosts===1?edited:png.toString("base64")}});
    });
    await page.locator("#mediaEditSend").click();
    await page.locator("#mediaDownload").waitFor({state:"visible"});
    assert.equal(editPosts,1);assert.equal(calls,3);
    assert.equal(await page.locator("#mediaEditReady").isVisible(),false);
    await page.locator("#mediaTool textarea").first().fill("Different draft");
    await page.locator("#mediaPromptRestore").click();
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"Make the sky blue");
    assert.equal(await page.locator("#mediaEditReady").isVisible(),false);assert.equal(editPosts,1);
    await page.locator("#mediaNextEdit").click();
    await page.waitForFunction(data=>document.querySelector("#mediaPhotoPreview").src==="data:image/png;base64,"+data&&!document.querySelector("#mediaRun").disabled,edited);
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"");
    assert.equal(editPosts,1);assert.equal(await page.locator("#mediaEditReady").isVisible(),false);
    assert.equal(await page.locator("#mediaRestoreSource").isVisible(),true);
    await page.locator("#mediaRestoreSource").click();
    await page.waitForFunction(data=>document.querySelector("#mediaPhotoPreview").src==="data:image/png;base64,"+data&&!document.querySelector("#mediaRun").disabled,png.toString("base64"));
    assert.equal(editPosts,1);assert.equal(await page.locator("#mediaRestoreSource").isVisible(),false);
    assert.equal(await page.locator("#mediaEditReady").isVisible(),false);
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"edited.png",mimeType:"image/png",buffer:Buffer.from(edited,"base64")});
    await page.waitForFunction(data=>document.querySelector("#mediaPhotoPreview").src==="data:image/png;base64,"+data&&!document.querySelector("#mediaRun").disabled,edited);
    await page.locator("#mediaTool textarea").first().fill("Make the sky green");
    assert.equal(await page.locator("#mediaEditReady").isVisible(),false);
    await page.locator("#mediaRun").click();
    assert.equal(await page.locator("#mediaEditReady").isVisible(),true);
    await page.locator("#mediaEditSend").click();await page.locator("#mediaDownload").waitFor({state:"visible"});
    assert.equal(editPosts,2);assert.equal(calls,3);
    await page.locator("#mediaTool textarea").first().fill("More changes");await page.locator("#mediaRun").click();
    await page.locator("#mediaClearFile").click();assert.equal(await page.locator("#mediaEditReady").isVisible(),false);assert.equal(await page.locator("#mediaDownloadSource").isVisible(),false);
    await page.locator("#modalOverlay .modal-ok").click();
    assert.equal(await page.locator("#chatMediaResults .chat-media-card").count(),1);
    await page.locator("#chatMediaResults [data-media-analyze]").click();
    await page.locator("#mediaPhotoPreview").waitFor({state:"visible"});
    assert.match(await page.locator("#mediaSourceInfo").textContent(),/PNG/);assert.equal(calls,3);
    await page.locator("#modalOverlay .modal-ok").click();
    assert.equal(await page.locator("#chatMediaResults .chat-media-card").count(),1);
    await page.locator("#chatMediaResults button").last().click();
    assert.equal(await page.locator("#chatMediaResults .chat-media-card").count(),0);
  });
});


test("PDF export downloads a real multi-page PDF with correct cross-reference offsets",async()=>{
  await withDesignPreview(async page=>{
    await page.locator('[data-screen="tools"]').first().click();
    await page.locator('[data-feature="tool-37"]').click();
    await page.locator("#officeText").fill(Array.from({length:40},(_,i)=>"Қазақстан / Русский / English "+i).join("\n"));
    await page.locator("#officeFormat").selectOption("PDF");
    const [pdf]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    assert.equal(pdf.suggestedFilename(),"Kaz-AI.pdf");
    const bytes=readFileSync(await pdf.path()),raw=bytes.toString("latin1");
    assert.ok(raw.startsWith("%PDF-1.4"));assert.match(raw,/\/Type \/Pages \/Count 2 /);
    assert.equal((raw.match(/\/Filter \/DCTDecode/g)||[]).length,2);
    assert.match(raw,/\/ToUnicode \d+ 0 R/);assert.match(raw,/3 Tr/);
    const firstLine="Қазақстан / Русский / English 0";
    const hex=Array.from({length:firstLine.length},(_,i)=>firstLine.charCodeAt(i).toString(16).padStart(4,"0")).join("").toUpperCase();
    assert.ok(raw.includes("/ActualText <FEFF"+hex+">"));
    const xref=Number(raw.match(/startxref\n(\d+)\n%%EOF\n$/)[1]);
    assert.equal(raw.slice(xref,xref+4),"xref");
    const lines=raw.slice(xref).split("\n"),count=Number(lines[1].split(" ")[1]);
    for(let i=1;i<count;i++){const offset=Number(lines[i+2].slice(0,10));assert.ok(raw.startsWith(i+" 0 obj\n",offset))}
    assert.ok(bytes.length>10000);
  });
});
test("side editor preserves local drafts, requires explicit apply and does not send messages",async()=>{
  await withDesignPreview(async page=>{
    await page.locator('[data-screen="tools"]').first().click();
    await page.locator('[data-feature="tool-38"]').click();
    await page.locator("#chatEditorText").fill("Edited text");
    assert.equal(await page.locator("#messageInput").inputValue(),"");
    await page.locator("#chatEditorClose").click();
    await page.locator('[data-screen="tools"]').first().click();
    await page.locator('[data-feature="tool-38"]').click();
    assert.equal(await page.locator("#chatEditorText").inputValue(),"Edited text");
    await page.locator("#messageInput").fill("Question");
    await page.locator("#chatEditorApply").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Question\n\nEdited text");
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
    await page.locator("#chatEditorClose").click();
    assert.equal(await page.locator("#chatSideEditor").count(),0);
  });
});
test("saved media text is appended to draft only on user action",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),png=readFileSync(resolve("public/favicon.png"));
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media")return route.fulfill({json:{kind:"photo",text:"Photo result"}});
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator("#attachToggle").click();
    await page.locator('#attachMenu [data-feature="photo"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"photo.png",mimeType:"image/png",buffer:png});
    await page.locator("#mediaPhotoPreview").waitFor({state:"visible"});
    await page.locator("#mediaTool textarea").first().fill("Analyze");
    await page.locator("#mediaRun").click();await page.locator("#mediaKeep").waitFor({state:"visible"});
    const preview=await page.locator("#mediaPhotoPreview").getAttribute("src");
    await page.locator("#mediaResult").fill("Reviewed photo result");
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"bad.png",mimeType:"image/png",buffer:Buffer.from("invalid")});
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.locator("#mediaPhotoPreview").getAttribute("src"),preview);
    assert.match(await page.locator("#mediaSourceInfo").textContent(),/PNG · \d+ × \d+ px/);
    assert.equal(await page.locator("#mediaResult").inputValue(),"Reviewed photo result");
    await page.locator("#mediaTool textarea").first().fill("Another question");
    await page.locator("#mediaPromptRestore").click();
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"Analyze");
    assert.match(await page.locator("#mediaTool input[type=file]").inputValue(),/photo\.png$/);
    await page.locator("#mediaKeep").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"");
    await page.locator("#chatMediaResults [data-media-use]").click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Reviewed photo result");
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads[0].messages),0);
  });
});


// Controlled browser microphone: real PCM decoding/resampling, deterministic
// recorder/permission and provider fixtures. No physical device or AI quota.
async function installVoiceFixture(page){
  await page.evaluate(()=>{
    window.voiceFixture={stops:0,spoken:[],cancels:0,last:null};
    const fixture=window.voiceFixture;
    const bytes=new Uint8Array(44+3200),v=new DataView(bytes.buffer);
    const label=(o,t)=>{for(let i=0;i<t.length;i++)bytes[o+i]=t.charCodeAt(i)};
    label(0,"RIFF");v.setUint32(4,bytes.length-8,true);label(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);
    v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,"data");v.setUint32(40,3200,true);
    Object.defineProperty(navigator,"mediaDevices",{configurable:true,value:{getUserMedia:async()=>({getTracks:()=>[{stop:()=>fixture.stops++}]})}});
    window.MediaRecorder=class{
      static isTypeSupported(type){return type==="audio/wav"&&fixture.nativeWav===true}
      constructor(stream,options){if(options&&fixture.rejectWav)throw Error("Unsupported recorder");fixture.recorderOptions=options||null;this.state="inactive";this.mimeType="audio/wav"}
      start(){this.state="recording"}
      stop(){if(this.state!=="recording")return;this.state="inactive";queueMicrotask(()=>{if(!fixture.empty){const payload=bytes.slice();if(fixture.nonCanonical){const view=new DataView(payload.buffer);view.setUint32(24,32000,true);view.setUint32(28,64000,true)}if(fixture.stereo){const view=new DataView(payload.buffer);view.setUint16(22,2,true);view.setUint32(28,64000,true);view.setUint16(32,4,true);for(let i=44;i<payload.length;i+=4){view.setInt16(i,8192,true);view.setInt16(i+2,0,true)}}this.ondataavailable?.({data:new Blob([payload],{type:"audio/wav"})})}this.onstop?.()})}
    };
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{
      getVoices:()=>[{name:"Local",lang:"ru-RU",localService:true,voiceURI:"local"},{name:"Remote",lang:"ru-RU",localService:false,voiceURI:"remote"}],
      addEventListener(){},removeEventListener(){},speak(utterance){fixture.spoken.push(utterance.text);fixture.last=utterance},cancel(){fixture.cancels++}
    }});
  });
}
test("composer microphone starts directly, transcribes on stop, preserves the draft and never sends a chat",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let requests=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){
        requests++;assert.equal(route.request().headers()["content-type"],"audio/wav");assert.equal(route.request().postDataBuffer().subarray(0,4).toString(),"RIFF");
        return route.fulfill({headers:{"server-timing":"whisper;dur=25, wavread;dur=3, validate;dur=1, quota;dur=5, encode;dur=2, worker;dur=37"},json:{kind:"audio",text:"Dictated"}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput");
    await input.fill("Before after");await input.evaluate(el=>el.setSelectionRange(7,7));
    await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
    assert.equal(await page.locator("#modalOverlay").isVisible(),false);
    assert.equal(await page.locator("#dictationElapsed, #dictationLanguage").count(),0);
    assert.equal(await input.evaluate(el=>el.readOnly),true);
    assert.equal(await page.locator("#sendButton").isDisabled(),true);assert.equal(requests,0);
    await mic.click();
    await page.waitForFunction(()=>document.querySelector("#messageInput").value==="Before Dictated after");
    assert.equal(requests,1);assert.equal(await page.evaluate(()=>window.voiceFixture.stops),1);
    assert.equal(await input.evaluate(el=>el.readOnly),false);
    assert.equal(await page.locator("#dictationInline").isVisible(),false);
    const timing=await page.evaluate(()=>window.KazSession.dictationTiming());assert.equal(timing.providerMs,25);assert.equal(timing.workerTotalMs,37);assert.equal(timing.workerReadMs,3);assert.equal(timing.workerQuotaMs,5);assert.equal(timing.livePreviewMs,null);assert.ok(timing.preparationMs>=0&&timing.responseMs>=0&&timing.totalMs>=timing.preparationMs);
    for(const key of ["startupMs","recorderFlushMs","audioPreparationMs"])assert.ok(Number.isFinite(timing[key])&&timing[key]>=0,key);
    assert.ok(Math.abs(timing.preparationMs-timing.recorderFlushMs-timing.audioPreparationMs)<=1);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
    await page.evaluate(()=>{window.voiceFixture.empty=true;window.voiceFixture.nativeWav=true});
    await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");await mic.click();
    await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="idle");
    assert.equal(requests,1);assert.equal(await input.inputValue(),"Before Dictated after");assert.equal(await page.evaluate(()=>window.KazSession.dictationTiming()),null);
    assert.deepEqual(await page.evaluate(()=>window.voiceFixture.recorderOptions),{mimeType:"audio/wav"});
    await page.evaluate(()=>{window.voiceFixture.empty=false;window.voiceFixture.rejectWav=true});
    await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
    assert.equal(await page.evaluate(()=>window.voiceFixture.recorderOptions),null,"Unsupported native WAV must fall back");
    await page.locator("#dictationCancel").click();assert.equal(requests,1);
    assert.equal(await input.inputValue(),"Before Dictated after");assert.equal(await input.evaluate(el=>el.readOnly),false);
  });
});
test("inline microphone always auto-detects language with no selector or elapsed clock",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),requests=[],samples={kk:"Сәлем! Ә Ғ Қ Ң Ө Ұ Ү Һ І",ru:"Привет! Ёж",en:"Hello, world!",es:"Hola, mundo!"};
    await page.route("https://kaz-ai.test/**",async route=>{
      const path=new URL(route.request().url()).pathname;
      if(path==="/api/media"){
        const headers=route.request().headers(),language=headers["x-kaz-ai-dictation-language"];requests.push({language});
        assert.equal(headers["content-type"],"audio/wav");assert.equal(route.request().postDataBuffer().subarray(0,4).toString(),"RIFF");
        assert.equal(language,undefined,"Inline dictation must omit the language hint");
        return route.fulfill({json:{kind:"audio",text:Object.values(samples)[requests.length-1]}});
      }
      assert.notEqual(path,"/api/chat");
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput");
    await page.evaluate(()=>{const get=navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia=constraints=>{window.dictationConstraints=constraints;return get(constraints)}});
    for(const [choice,locale] of [["kk","en"],["ru","kk"],["en","ru"],["es","en"]]){
      await page.evaluate(l=>window.KazI18n.set(l),locale);
      await input.fill("Start");await input.evaluate(el=>el.setSelectionRange(5,5));
      assert.equal(await page.locator("#dictationLanguage, #dictationElapsed").count(),0);
      await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
      assert.equal(await page.locator("#modalOverlay").isVisible(),false);
      assert.equal(await page.locator("#dictationLanguage, #dictationElapsed").count(),0);
      assert.deepEqual(await page.evaluate(()=>window.dictationConstraints),{audio:{channelCount:{ideal:1},echoCancellation:{ideal:true},noiseSuppression:{ideal:true},autoGainControl:{ideal:true}}});
      assert.equal(requests.length,Object.keys(samples).indexOf(choice),"No upload before Stop");
      await mic.click();
      await page.waitForFunction(expected=>document.querySelector("#messageInput").value===expected,"Start "+(samples[choice]||samples.kk));
      assert.equal(requests.at(-1).language,undefined);
      assert.equal(await page.locator("#dictationLanguage, #dictationElapsed").count(),0);
      assert.equal(await input.evaluate(el=>el.readOnly),false);
    }
    assert.equal(requests.length,4);assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
  });
});
test("inline dictation avoids redundant WAV decoding and offline resampling",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),requests=[];
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){
        assert.equal(route.request().headers()["content-type"],"audio/wav");requests.push(route.request().postDataBuffer());
        return route.fulfill({json:{kind:"audio",text:"Сәлем"}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.evaluate(()=>{
      const Native=window.AudioContext;
      window.dictationDecodeCount=0;window.dictationOfflineCount=0;window.dictationContextCount=0;window.dictationCloseCount=0;
      window.AudioContext=class extends Native{
        constructor(options){super(options);window.dictationContextCount++}
        // The test microphone is a fixture; the actual native decoder is used.
        createMediaStreamSource(){return {connect(){},disconnect(){}}}
        decodeAudioData(raw){window.dictationDecodeCount++;return super.decodeAudioData(raw)}
        close(){window.dictationCloseCount++;return super.close()}
      };
      window.OfflineAudioContext=class{constructor(){window.dictationOfflineCount++;throw Error("Unexpected offline render")}};
    });
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput");
    for(const [nonCanonical,stereo] of [[false,false],[true,false],[false,true]]){
      await page.evaluate(([rate,channels])=>{window.voiceFixture.nonCanonical=rate;window.voiceFixture.stereo=channels},[nonCanonical,stereo]);
      await input.fill("");
      await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
      const created=await page.evaluate(()=>window.dictationContextCount);
      assert.equal(created,stereo?3:nonCanonical?2:1);
      await mic.click();await page.waitForFunction(()=>document.querySelector("#messageInput").value==="Сәлем");
      assert.equal(await page.evaluate(()=>window.dictationContextCount),created,"No new decoder after Stop");
      assert.equal(await page.evaluate(()=>window.dictationCloseCount),created);
      assert.equal(await page.evaluate(()=>window.dictationDecodeCount),stereo||nonCanonical?1:0);
      assert.equal(await page.evaluate(()=>window.dictationOfflineCount),0);
      const wav=requests.at(-1);assert.equal(wav.readUInt32LE(24),16000);assert.equal(wav.readUInt16LE(22),1);
      assert.equal(wav.length,nonCanonical||stereo?1644:3244);
      if(stereo){for(let offset=44;offset<wav.length;offset+=2)assert.equal(wav.readInt16LE(offset),4095,"Stereo speaker downmix");}
    }
    assert.equal(requests.length,3);
    await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
    await page.locator("#dictationCancel").click();
    assert.equal(await page.evaluate(()=>window.dictationContextCount),4);
    assert.equal(await page.evaluate(()=>window.dictationCloseCount),4);
    assert.equal(requests.length,3,"Cancel must never send audio");
  });
});
test("composer dictation cancels pending permission and late transcription without changing text",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let resolveResponse;let requests=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){
        requests++;await new Promise(resolve=>{resolveResponse=resolve});try{await route.fulfill({json:{kind:"audio",text:"Late"}})}catch{}return;
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput");
    await input.fill("Keep me");
    await page.evaluate(()=>{navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{window.pendingDictation=resolve})});
    await mic.click();await page.waitForFunction(()=>typeof window.pendingDictation==="function");
    await page.locator("#dictationCancel").click();
    await page.evaluate(()=>window.pendingDictation({getTracks:()=>[{stop:()=>window.voiceFixture.stops++}]}));
    await page.waitForFunction(()=>window.voiceFixture.stops===1);
    assert.equal(requests,0);assert.equal(await input.inputValue(),"Keep me");
    await installVoiceFixture(page);
    await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");await mic.click();
    for(let n=0;n<160&&!resolveResponse;n++)await new Promise(resolve=>setTimeout(resolve,25));
    assert.equal(requests,1);assert.ok(resolveResponse);
    await page.locator("#dictationCancel").click();resolveResponse();
    await input.fill("New draft");
    assert.equal(await input.inputValue(),"New draft");
    assert.equal(await page.locator("#modalOverlay").isVisible(),false);assert.equal(await input.evaluate(el=>el.readOnly),false);
  });
});
test("composer dictation automatically stops at its time limit and opens directly from Tools",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let requests=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){requests++;return route.fulfill({json:{kind:"audio",text:"Automatic"}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.evaluate(()=>{const original=window.setTimeout;window.setTimeout=(fn,ms,...args)=>ms===59000?(window.endDictation=fn,original(()=>{},60000)):original(fn,ms,...args)});
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-32"]').click();
    await page.waitForFunction(()=>typeof window.endDictation==="function"&&document.querySelector(".mic-button").dataset.dictationPhase==="recording");
    assert.equal(await page.locator("#view-welcome").isVisible(),true);assert.equal(await page.locator("#modalOverlay").isVisible(),false);
    await page.evaluate(()=>window.endDictation());
    await page.waitForFunction(()=>document.querySelector("#messageInput").value==="Automatic");
    assert.equal(requests,1);assert.equal(await page.evaluate(()=>window.voiceFixture.stops),1);
  });
});
test("inline dictation uses real sample levels, releases its meter and never sends a disconnected recording",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let requests=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){requests++;return route.fulfill({json:{kind:"audio",text:"Unexpected"}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.evaluate(()=>{
      window.meterFixture={level:128,closes:0,disconnects:0};
      const m=window.meterFixture;
      window.AudioContext=class{
        constructor(){this.state="running"}
        createMediaStreamSource(){return {connect(){},disconnect(){m.disconnects++}}}
        createAnalyser(){return {fftSize:256,getByteTimeDomainData(out){out.fill(m.level)},disconnect(){m.disconnects++}}}
        close(){m.closes++;return Promise.resolve()}
      };
      const track=new EventTarget();track.readyState="live";track.stop=()=>window.voiceFixture.stops++;
      window.dictationTrack=track;navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[track]});
    });
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput");
    await input.fill("Draft");await mic.click();
    await page.locator("#dictationWave").waitFor({state:"visible"});
    await page.waitForFunction(()=>document.querySelector("#dictationWave i").style.transform==="scaleY(0.12)");
    await page.evaluate(()=>window.meterFixture.level=220);
    await page.waitForFunction(()=>document.querySelector("#dictationWave i").style.transform==="scaleY(1)");
    await page.evaluate(()=>window.dictationTrack.dispatchEvent(new Event("ended")));
    await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="idle");
    assert.equal(await page.locator("#dictationWave").isVisible(),false);assert.equal(requests,0);
    assert.equal(await page.evaluate(()=>window.meterFixture.closes),1);
    assert.equal(await page.evaluate(()=>window.meterFixture.disconnects),2);
    assert.equal(await page.evaluate(()=>window.voiceFixture.stops),1);
    assert.equal(await input.inputValue(),"Draft");assert.equal(await input.evaluate(el=>el.readOnly),false);
  });
});
test("inline dictation permission deadline releases a late microphone and restores the composer",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let requests=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){requests++;return route.fulfill({json:{kind:"audio",text:"Unexpected"}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.evaluate(()=>{
      navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{window.lateDictationPermission=resolve});
      const original=window.setTimeout;
      window.setTimeout=(fn,ms,...args)=>ms===30000?(window.permissionDeadline=fn,original(()=>{},60000)):original(fn,ms,...args);
    });
    const input=page.locator("#messageInput");await input.fill("Keep");
    await page.locator(".mic-button").click();
    await page.waitForFunction(()=>typeof window.permissionDeadline==="function"&&typeof window.lateDictationPermission==="function");
    await page.evaluate(()=>window.permissionDeadline());
    await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="idle");
    await page.evaluate(()=>window.lateDictationPermission({getTracks:()=>[{stop:()=>window.voiceFixture.stops++}]}));
    await page.waitForFunction(()=>window.voiceFixture.stops===1);
    assert.equal(requests,0);assert.equal(await input.inputValue(),"Keep");
    assert.equal(await input.evaluate(el=>el.readOnly),false);
    assert.equal(await page.locator("#sendButton").isEnabled(),true);
    assert.equal(await page.locator("#modalOverlay").isVisible(),false);
  });
});

test("local speech splits long replies and stopping invalidates late utterance callbacks",async()=>{
  await withDesignPreview(async page=>{
    await installVoiceFixture(page);
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-33"]').click();
    await page.locator("#speechText").fill("Hello world. ".repeat(90));await page.locator("#speechPlay").click();
    assert.equal(await page.locator("#speechVoice option").count(),1);
    assert.equal(await page.evaluate(()=>window.voiceFixture.spoken.length),1);
    await page.evaluate(()=>window.voiceFixture.last.onend());await page.waitForFunction(()=>window.voiceFixture.spoken.length===2);
    await page.locator("#speechStop").click();
    await page.evaluate(()=>window.voiceFixture.last.onend());
    assert.equal(await page.evaluate(()=>window.voiceFixture.spoken.length),2);
    assert.equal(await page.locator("#speechPlay").isDisabled(),false);
  });
});
test("a local speech engine error releases controls and ignores late callbacks",async()=>{
  await withDesignPreview(async page=>{
    await installVoiceFixture(page);
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-33"]').click();
    await page.locator("#speechText").fill("Text to read. ".repeat(90));
    await page.locator("#speechPlay").click();
    await page.evaluate(()=>{window.voiceFixture.last.onerror();window.voiceFixture.last.onend()});
    assert.equal(await page.locator("#speechPlay").isDisabled(),false);
    assert.equal(await page.locator("#speechText").isDisabled(),false);
    assert.equal(await page.evaluate(()=>window.voiceFixture.spoken.length),1);
    assert.match(await page.locator("#speechTool [role=status]").textContent(),/Не удалось озвучить/);
  });
});

test("speech reads only the selected excerpt and localizes controls without modifying text",async()=>{
  await withDesignPreview(async page=>{
    await installVoiceFixture(page);
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-33"]').click();
    const field=page.locator("#speechText"),original="Beginning chosen ending";
    await field.fill(original);await page.evaluate(()=>selectLanguage("fr",true));
    assert.equal(await page.locator("#speechPlay").textContent(),"Lire");
    await field.evaluate(el=>{el.focus();el.setSelectionRange(10,16);el.dispatchEvent(new Event("select"))});
    await page.locator("#speechSelection").click();
    assert.deepEqual(await page.evaluate(()=>window.voiceFixture.spoken),["chosen"]);
    await page.evaluate(()=>window.voiceFixture.last.onend());
    await page.waitForFunction(()=>!document.querySelector("#speechPlay").disabled);
    assert.equal(await field.inputValue(),original);
    await page.evaluate(()=>selectLanguage("ru",true));
    assert.equal(await page.locator("#speechPlay").textContent(),"Воспроизвести");
  });
});

test("voice conversation uses explicit Whisper and GPT-OSS turns, local speech and clears on close",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let mediaCalls=0;const chats=[];
    await page.route("https://kaz-ai.test/**",async route=>{
      const path=new URL(route.request().url()).pathname;
      if(path==="/api/media"){mediaCalls++;return route.fulfill({json:{kind:"audio",text:"Voice question "+mediaCalls}})}
      if(path==="/api/chat"){const body=route.request().postDataJSON();chats.push(body);return route.fulfill({json:{text:"Voice answer "+chats.length,model:"gpt-oss-120b",effort:body.effort,incomplete:false}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-34"]').click();
    for(let i=1;i<=2;i++){
      await page.locator("#mediaRecord").click();await page.locator("#mediaElapsed").waitFor({state:"visible"});
      assert.equal(await page.locator("#voiceReplay").isDisabled(),true);
      if(i===1){
        await page.locator("#mediaTool").getByRole("button",{name:"Остановить запись",exact:true}).click();
        await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
        assert.equal(mediaCalls,i-1);await page.locator("#mediaRun").click();
      }else{
        await page.locator("#mediaStopRecognize").click();
      }
      await page.waitForFunction(()=>!document.querySelector("#voiceSend").disabled);
      assert.equal(chats.length,i-1);assert.equal(mediaCalls,i);
      await page.locator("#voiceSend").click();
      await page.waitForFunction(count=>document.querySelectorAll("#voiceHistory .voice-turn").length===count,2*i);
      await page.waitForFunction(count=>window.voiceFixture.spoken.length===count,i);
      assert.equal(chats[i-1].messages.length,2*i-1);
      assert.equal(chats[i-1].messages.at(-1).content,"Voice question "+i);
      assert.equal(await page.locator("#voiceHistory .voice-turn-content").last().textContent(),"Voice answer "+i);
    }
    assert.equal(await page.evaluate(()=>window.voiceFixture.cancels),1);
    assert.equal(await page.locator("#voiceHistory [data-voice-replay]").count(),2);
    assert.equal(await page.locator("#voiceHistory [data-voice-replay]").first().isDisabled(),true);
    await page.evaluate(()=>window.voiceFixture.last.onend());
    await page.waitForFunction(()=>!document.querySelector("#voiceHistory [data-voice-replay]").disabled);
    await page.locator("#voiceHistory [data-voice-replay]").first().click();
    assert.equal(await page.evaluate(()=>window.voiceFixture.spoken.at(-1)),"Voice answer 1");
    assert.equal(chats.length,2);assert.equal(mediaCalls,2);
    await page.locator("#voiceAutoSpeak").uncheck();
    await page.locator("#voiceHistory [data-voice-restore]").first().click();
    assert.equal(await page.locator("#mediaResult").inputValue(),"Voice question 1");
    assert.equal(await page.locator("#voiceHistory [data-voice-restore]").last().isDisabled(),true);
    assert.equal(chats.length,2);assert.equal(mediaCalls,2);
    await page.locator("#voiceManual").click();await page.locator("#mediaResult").fill("Typed question");
    assert.equal(chats.length,2);assert.equal(mediaCalls,2);
    await page.locator("#voiceSend").click();await page.waitForFunction(()=>document.querySelectorAll("#voiceHistory .voice-turn").length===6);
    assert.equal(chats[2].messages.at(-1).content,"Typed question");
    assert.equal(mediaCalls,2);assert.equal(await page.evaluate(()=>window.voiceFixture.spoken.length),3);
    await page.locator("#voiceManual").click();await page.locator("#mediaResult").fill("Keep typed words");
    await page.locator("#mediaRecord").click();await page.locator("#mediaElapsed").waitFor({state:"visible"});
    await page.locator("#mediaStopRecognize").click();
    await page.waitForFunction(()=>!document.querySelector("#voiceSend").disabled&&document.querySelector("#mediaResult").value.includes("Voice question 3"));
    assert.equal(await page.locator("#mediaResult").inputValue(),"Keep typed words\nVoice question 3");
    assert.equal(chats.length,3);assert.equal(mediaCalls,3);
    await page.locator("#mediaDiscard").click();
    assert.equal(await page.locator("#mediaResult").inputValue(),"Keep typed words\nVoice question 3");
    await page.evaluate(()=>{
      const originalFetch=window.fetch.bind(window),originalTimeout=window.setTimeout.bind(window);
      window.fetch=(url,...args)=>{if(url==="/api/chat"){window.pendingVoiceCalls=(window.pendingVoiceCalls||0)+1;return new Promise(()=>{})}return originalFetch(url,...args)};
      window.setTimeout=(cb,ms,...args)=>originalTimeout(cb,ms===120000?20:ms,...args);
    });
    await page.locator("#voiceManual").click();await page.locator("#mediaResult").fill("Keep this draft");
    await page.locator("#voiceSend").click();
    await page.waitForFunction(()=>window.pendingVoiceCalls===1&&!document.querySelector("#voiceSend").disabled);
    assert.equal(await page.locator("#mediaTool [role=status]").textContent(),"Превышено время ожидания запроса.");
    assert.equal(await page.locator("#mediaResult").inputValue(),"Keep this draft");
    assert.equal(await page.locator("#voiceHistory .voice-turn").count(),6);
    assert.equal(await page.evaluate(()=>window.pendingVoiceCalls),1);assert.equal(chats.length,3);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
    await page.locator("#modalOverlay .modal-ok").click();
    assert.equal(await page.locator("#voiceHistory").count(),0);
    assert.equal(await page.evaluate(()=>window.voiceFixture.cancels),2);
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-34"]').click();
    assert.equal(await page.locator("#voiceHistory .voice-turn").count(),0);
  });
});




test("account memory requires authenticated context and explicit confirmation before mutation",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),writes=[];let authenticated=false,revision=0,items=[],enabled=false;
    const context="a".repeat(43);
    await page.route("https://kaz-ai.test/**",async route=>{
      const req=route.request(),path=new URL(req.url()).pathname;
      if(path==="/api/account/session")return route.fulfill({headers:authenticated?{"x-kaz-account-context":context}:{},json:{authenticated}});
      if(path==="/api/account/memory"){
        assert.equal(req.headers()["x-kaz-account-context"],context);
        if(req.method()==="POST"){const body=req.postDataJSON();writes.push(body);revision++;if(body.action.type==="enable")enabled=true;if(body.action.type==="add")items=[{id:"m1",text:body.action.text}]}
        return route.fulfill({json:{revision,enabled,items}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-39"]').click();
    await page.locator("#accountRefresh").click();await page.locator("#accountLogin").waitFor();
    assert.equal(writes.length,0);
    authenticated=true;await page.locator("#accountRefresh").click();await page.locator("#memoryToggle").waitFor();
    await page.locator("#memoryToggle").click();assert.equal(writes.length,0);
    await page.locator("#accountConfirm").click();await page.locator("#memoryInput").waitFor();
    await page.locator("#memoryInput").fill("Preference");await page.locator("#memoryAdd").click();assert.equal(writes.length,1);
    await page.locator("#accountConfirm").click();await page.locator("#memoryEdit0").waitFor();
    assert.equal(writes.length,2);assert.equal(writes[1].action.temporary,false);assert.equal(writes[1].revision,1);
    await page.locator("#modalOverlay .modal-ok").click();assert.equal(await page.locator("#accountTool").count(),0);
  });
});

test("memory removes only selected records after explicit confirmation",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),context="a".repeat(43),writes=[];
    let revision=3,items=[{id:"m1",text:"Keep this"},{id:"m2",text:"Remove this"},{id:"m3",text:"Also remove"}];
    await page.route("https://kaz-ai.test/**",async route=>{
      const req=route.request(),path=new URL(req.url()).pathname;
      if(path==="/api/account/session")return route.fulfill({headers:{"x-kaz-account-context":context},json:{authenticated:true}});
      if(path==="/api/account/memory"){
        assert.equal(req.headers()["x-kaz-account-context"],context);
        if(req.method()==="POST"){
          const body=req.postDataJSON();writes.push(body);
          assert.deepEqual(body,{revision:3,confirmed:true,action:{type:"removeMany",ids:["m2","m3"]}});
          items=items.filter(item=>!body.action.ids.includes(item.id));revision++;
        }
        return route.fulfill({json:{revision,enabled:true,items}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-39"]').click();
    await page.locator("#accountRefresh").click();await page.locator("#memoryRemoveSelected").waitFor();
    await page.locator("#memoryRemoveSelected").click();
    assert.equal(await page.locator("#accountConfirm").isDisabled(),true);
    await page.locator('[data-memory-remove-id="m2"]').check();
    await page.locator("#accountCancelConfirm").click();assert.equal(writes.length,0);
    await page.locator("#memoryRemoveSelected").click();
    assert.equal(await page.locator('[data-memory-remove-id="m2"]').isChecked(),false);
    await page.locator('[data-memory-remove-id="m2"]').check();await page.locator('[data-memory-remove-id="m3"]').check();
    await page.locator("#accountConfirm").click();
    await page.waitForFunction(()=>document.querySelector("#memoryEdit0")&&!document.querySelector("#memoryEdit1"));
    assert.equal(writes.length,1);assert.equal(await page.locator("#accountContent textarea").last().inputValue(),"Keep this");
  });
});

test("chat memory needs explicit one-answer consent and never transfers automatically",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),context="a".repeat(43),chats=[];
    await page.route("https://kaz-ai.test/**",async route=>{
      const req=route.request(),path=new URL(req.url()).pathname;
      if(path==="/api/account/session")return route.fulfill({headers:{"x-kaz-account-context":context},json:{authenticated:true,memoryChatEnabled:true}});
      if(path==="/api/account/memory")return route.fulfill({json:{revision:1,enabled:true,items:[{id:"m1",text:"Preference"},{id:"m2",text:"Private unselected"}]}});
      if(path==="/api/chat"){chats.push(req.headers());return route.fulfill({json:{text:"Answer",model:"gpt-oss-120b",effort:req.postDataJSON().effort,incomplete:false}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    const send=async text=>{const count=await page.locator("#chatMessages .message-assistant").count();await page.locator("#messageInput").fill(text);await page.locator("#sendButton").click();await page.waitForFunction(n=>document.querySelectorAll("#chatMessages .message-assistant").length===n+1&&document.querySelector("#sessionStop").hidden,count)};
    await send("Hello");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-39"]').click();
    await page.locator("#accountRefresh").click();await page.locator("#memoryChatOnce").waitFor();
    await page.locator("#memoryChatOnce").click();assert.equal(chats.length,1);
    assert.equal(await page.locator("#accountConfirm").isDisabled(),true);
    await page.locator('[data-memory-consent-id="m1"]').check();
    assert.equal(await page.locator("#accountConfirm").isEnabled(),true);
    await page.locator("#accountConfirm").click();
    await page.waitForFunction(()=>document.querySelector("#memoryChatOnce").textContent.includes("Не использовать"));
    assert.equal(await page.locator("#memoryApprovedEntries").textContent(),"Preference");
    assert.equal(chats.length,1);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('#recentChats [data-session="open-chat"]').first().click();
    await send("Second question");
    await send("Third question");
    assert.equal(chats.length,3);assert.equal(chats[0]["x-kaz-memory-context"],undefined);
    assert.equal(chats[1]["x-kaz-memory-context"],context);assert.equal(chats[1]["x-kaz-chat-temporary"],"false");
    assert.equal(chats[1]["x-kaz-memory-revision"],"1");assert.equal(chats[1]["x-kaz-memory-ids"],"m1");
    assert.equal(chats[2]["x-kaz-memory-context"],undefined);assert.equal(chats[2]["x-kaz-memory-ids"],undefined);
  });
});

test("cloud history restores confirmed copies without a cloud write",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),context="a".repeat(43);
    const data={version:1,projects:[{id:"cloud-p",name:"Cloud folder"}],chats:[{id:"cloud-c",title:"Cloud chat",pinned:true,projectId:"cloud-p",temporary:false,messages:[{id:"cloud-m1",role:"user",content:"Cloud question"},{id:"cloud-m2",role:"assistant",content:"Cloud answer"}]}]};
    let reads=0,writes=0,revision=1;
    await page.route("https://kaz-ai.test/**",async route=>{
      const req=route.request(),path=new URL(req.url()).pathname;
      if(path==="/api/account/session")return route.fulfill({headers:{"x-kaz-account-context":context},json:{authenticated:true}});
      if(path==="/api/account/history"){
        assert.equal(req.headers()["x-kaz-account-context"],context);
        if(req.method()!=="GET"){
          writes++;const body=req.postDataJSON();assert.equal(body.merge,true);assert.equal(body.confirmed,true);
          assert.equal(body.revision,revision);assert.equal(body.data.chats.length,1);
          assert.equal(body.data.chats[0].title,"Cloud chat");
          return route.fulfill({json:{revision:++revision}});
        }
        reads++;return route.fulfill({json:{revision,data}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('.sidebar .google-button').click();
    await page.locator('[data-action="google-demo"]').click();
    await page.locator("#accountRefresh").click();await page.locator("#accountHistory").click();
    await page.locator("#accountRefresh").click();await page.locator("#historyRestore").waitFor();
    await page.locator("#historyRestore").click();
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
    const restoreChoice=page.locator("[data-history-restore-id]");
    await restoreChoice.uncheck();assert.equal(await page.locator("#accountConfirm").isDisabled(),true);
    await restoreChoice.check();assert.equal(await page.locator("#accountConfirm").isEnabled(),true);
    await page.locator("#accountConfirm").click();
    await page.waitForFunction(()=>window.KazSession.snapshot().threads.length===1);
    assert.equal(reads,2);assert.equal(writes,0);
    assert.equal(await page.locator("#historyRestore").isDisabled(),true);
    const restored=await page.evaluate(()=>window.KazSession.snapshot().threads[0]);
    assert.equal(restored.title,"Cloud chat");assert.notEqual(restored.id,"cloud-c");
    await page.locator("#historyMerge").click();assert.equal(writes,0);
    const choice=page.locator("[data-history-merge-id]");
    assert.equal(await choice.count(),1);await choice.uncheck();
    assert.equal(await page.locator("#accountConfirm").isDisabled(),true);
    await choice.check();assert.equal(await page.locator("#accountConfirm").isEnabled(),true);
    await page.locator("#accountCancelConfirm").click();assert.equal(writes,0);
    await page.locator("#historyMerge").click();await page.locator("#accountConfirm").click();
    await page.waitForFunction(()=>document.querySelector("#accountStatus").textContent.includes("сохранены"));
    assert.equal(writes,1);assert.equal(reads,3);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),1);
  });
});
test("partial cloud restoration reuses project and does not restore the same chat twice",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),context="a".repeat(43);
    const data={version:1,projects:[{id:"p1",name:"Shared folder"}],chats:["a","b"].map(id=>({id,title:"Chat "+id,pinned:false,projectId:"p1",temporary:false,messages:[{id:"m"+id,role:"user",content:"Question "+id}]}))};
    let writes=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      const req=route.request(),path=new URL(req.url()).pathname;
      if(path==="/api/account/session")return route.fulfill({headers:{"x-kaz-account-context":context},json:{authenticated:true}});
      if(path==="/api/account/history"){
        if(req.method()!=="GET")writes++;
        return route.fulfill({json:{revision:1,data}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('.sidebar .google-button').click();
    await page.locator('[data-action="google-demo"]').click();
    await page.locator("#accountRefresh").click();await page.locator("#accountHistory").click();
    await page.locator("#accountRefresh").click();await page.locator("#historyRestore").click();
    await page.locator('[data-history-restore-id="b"]').uncheck();await page.locator("#accountConfirm").click();
    await page.waitForFunction(()=>window.KazSession.snapshot().threads.length===1);
    await page.locator("#historyRestore").click();
    assert.equal(await page.locator('[data-history-restore-id="a"]').count(),0);
    assert.equal(await page.locator('[data-history-restore-id="b"]').isChecked(),true);
    await page.locator("#accountConfirm").click();
    await page.waitForFunction(()=>window.KazSession.snapshot().threads.length===2);
    const threads=await page.evaluate(()=>window.KazSession.snapshot().threads);
    assert.equal(threads[0].projectId,threads[1].projectId);assert.ok(threads[0].projectId);
    assert.equal(await page.locator("#historyRestore").isDisabled(),true);assert.equal(writes,0);
  });
});

test("cloud chat deletion is individually confirmed and leaves local chats untouched",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),context="a".repeat(43),writes=[];
    const data={version:1,projects:[{id:"p",name:"Folder"}],chats:["a","b"].map(id=>({id,title:"Cloud "+id,pinned:false,projectId:"p",temporary:false,messages:[{id:"m"+id,role:"user",content:"Question "+id}]}))};
    let revision=1;
    await page.route("https://kaz-ai.test/**",async route=>{
      const req=route.request(),path=new URL(req.url()).pathname;
      if(path==="/api/account/session")return route.fulfill({headers:{"x-kaz-account-context":context},json:{authenticated:true}});
      if(path==="/api/account/history"){
        if(req.method()==="DELETE"){
          const body=req.postDataJSON();writes.push(body);
          assert.deepEqual(body,{revision:1,confirmed:true,chatIds:["a"]});
          data.chats=data.chats.filter(chat=>!body.chatIds.includes(chat.id));
          return route.fulfill({json:{revision:++revision}});
        }
        return route.fulfill({json:{revision,data}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('.sidebar .google-button').click();
    await page.locator('[data-action="google-demo"]').click();
    await page.locator("#accountRefresh").click();await page.locator("#accountHistory").click();
    await page.locator("#accountRefresh").click();await page.locator("#historyRemove0").waitFor();
    await page.locator("#historyPreview0").click();await page.locator("#historyReadOnly").waitFor();
    assert.equal(await page.locator("#historyReadOnly pre").textContent(),"Question a");
    assert.ok((await page.locator("#historyReadOnly").textContent()).includes("Folder"));
    await page.locator("#historyPreview1").click();
    await page.waitForFunction(()=>document.querySelector("#historyReadOnly pre")?.textContent==="Question b");
    assert.equal(await page.locator("#historyReadOnly").count(),1);
    await page.locator("#historyClosePreview").click();assert.equal(await page.locator("#historyReadOnly").count(),0);
    assert.equal(writes.length,0);
    await page.locator("#historyRemove0").click();assert.equal(writes.length,0);
    await page.locator("#accountCancelConfirm").click();assert.equal(writes.length,0);
    await page.locator("#historyRemove0").click();await page.locator("#accountConfirm").click();
    await page.waitForFunction(()=>document.querySelector("#accountContent").textContent.includes("Cloud b")&&!document.querySelector("#accountContent").textContent.includes("Cloud a"));
    assert.equal(writes.length,1);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
  });
});

test("research plan requires confirmation, never sends to an unavailable service and renders only validated source links",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),posts=[];let enabled=false,invalid=false,failed=false,allFailed=false,recovered=false;
    await page.route("https://kaz-ai.test/**",async route=>{
      const req=route.request();
      if(new URL(req.url()).pathname==="/api/research"){
        if(req.method()==="GET")return route.fulfill({json:{enabled,modes:["search","research"]}});
        posts.push(req.postDataJSON());
        if(allFailed)return route.fulfill({status:503,json:{status:"unavailable",steps:posts.at(-1).queries.map(query=>({query,status:"unavailable",count:0,sourceIds:[]})),sources:[],claims:[]}});
        if(recovered)return route.fulfill({json:{status:"complete",steps:[{query:"other",status:"ok",count:1,sourceIds:["S1"]}],sources:[{id:"S1",title:"Recovered source",snippet:"New evidence",url:"https://example.test/recovered"}],claims:[{kind:"finding",text:"Recovered finding",sourceIds:["S1"]}]}});

        return route.fulfill({json:{status:"partial",steps:[{query:"topic",status:"ok",count:1,sourceIds:["S1"]},{query:"other",status:failed?"unavailable":"empty",count:0,sourceIds:[]}],sources:[{id:"S1",title:"<b>Source</b>",snippet:"<img src=x onerror=alert(1)>",url:invalid?"javascript:alert(1)":"https://example.test/source"}],claims:[{kind:"finding",text:"<b>Finding</b>",sourceIds:["S1"]}]}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-19"]').click();
    await page.locator("#researchQuestion").fill("Question");await page.locator("#researchQuery1").fill("topic");await page.locator("#researchQuery2").fill("TOPIC");
    assert.equal(await page.locator("#researchSend").isDisabled(),true);
    await page.locator("#researchPrepare").click();assert.equal(await page.locator("#researchSend").isEnabled(),true);
    await page.locator("#researchQuery3").fill("other");assert.equal(await page.locator("#researchSend").isDisabled(),true);
    await page.locator("#researchPrepare").click();await page.locator("#researchSend").click();
    await page.waitForFunction(()=>document.querySelector("#researchStatus").textContent.includes("недоступен")||document.querySelector("#researchStatus").textContent.includes("unavailable"));
    assert.equal(posts.length,0);
    enabled=true;await page.locator("#researchSend").click();
    await page.locator("#researchResults a").waitFor();
    assert.deepEqual(posts[0].queries,["topic","other"]);
    assert.equal(await page.locator("#researchResults [data-research-step]").count(),2);
    assert.ok((await page.locator('#researchResults [data-research-step="empty"]').textContent()).includes("other"));
    assert.equal(await page.locator("#researchResults a").getAttribute("href"),"https://example.test/source");
    assert.equal(await page.locator("#researchResults b,#researchResults img").count(),0);
    await page.locator('[data-research-query-source="S1"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.researchSource),"S1");
    await page.locator('[data-research-citation="S1"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.researchSource),"S1");assert.equal(posts.length,1);
    invalid=true;await page.locator("#researchSend").click();
    await page.waitForFunction(()=>document.querySelector("#researchStatus").textContent.includes("недоступен")||document.querySelector("#researchStatus").textContent.includes("unavailable"));
    assert.equal(await page.locator("#researchResults a").getAttribute("href"),"https://example.test/source");
    const [saved]=await Promise.all([page.waitForEvent("download"),page.locator("#researchDownload").click()]);
    assert.equal(saved.suggestedFilename(),"kaz-ai-research.txt");
    const report=readFileSync(await saved.path(),"utf8");
    assert.ok(report.includes("Question"));assert.ok(report.includes("[S1] <b>Source</b>"));assert.ok(report.includes("https://example.test/source"));assert.ok(report.includes("<b>Finding</b>"));
    assert.equal(posts.length,2);assert.equal(await page.locator("#researchRetryFailed").isVisible(),false);
    invalid=false;failed=true;await page.locator("#researchSend").click();
    await page.locator("#researchRetryFailed").waitFor({state:"visible"});
    await page.locator("#researchRetryFailed").click();assert.equal(posts.length,3);
    assert.equal(await page.locator("#researchQuestion").inputValue(),"Question");
    assert.equal(await page.locator("#researchQuery1").inputValue(),"other");assert.equal(await page.locator("#researchQuery2").inputValue(),"");assert.equal(await page.locator("#researchSend").isDisabled(),true);
    assert.equal(await page.locator("#researchResultQuestion").textContent(),"Question");
    allFailed=true;await page.locator("#researchPrepare").click();await page.locator("#researchSend").click();
    await page.waitForFunction(()=>document.querySelector("#researchStatus").textContent.includes("Предыдущий отчёт сохранён"));
    assert.equal(await page.locator("#researchResults a").getAttribute("href"),"https://example.test/source");
    assert.equal(await page.locator("#researchDownload").isVisible(),true);
    await page.locator("#researchRetryFailed").click();
    assert.equal(await page.locator("#researchQuery1").inputValue(),"other");
    assert.equal(await page.locator("#researchSend").isDisabled(),true);
    allFailed=false;recovered=true;
    await page.locator("#researchPrepare").click();await page.locator("#researchSend").click();
    await page.waitForFunction(()=>document.querySelector("#researchResults a")?.href==="https://example.test/recovered");
    assert.equal(posts.length,5);
    assert.equal(await page.locator("#researchRetryFailed").isVisible(),false);
    assert.equal(await page.locator("#researchSwitchReport").isVisible(),true);
    await page.locator("#researchSwitchReport").click();
    assert.equal(await page.locator("#researchResults a").getAttribute("href"),"https://example.test/source");
    assert.ok((await page.locator("#researchReportView").textContent()).includes("Предыдущий отчёт"));
    await page.locator('[data-research-citation="S1"]').click();
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.researchSource),"S1");
    const [older]=await Promise.all([page.waitForEvent("download"),page.locator("#researchDownload").click()]);
    assert.equal(older.suggestedFilename(),"kaz-ai-research-previous.txt");
    const oldText=readFileSync(await older.path(),"utf8");assert.ok(oldText.includes("https://example.test/source"));assert.ok(!oldText.includes("Recovered finding"));
    await page.locator("#researchSwitchReport").click();
    assert.equal(await page.locator("#researchResults a").getAttribute("href"),"https://example.test/recovered");
    const [latest]=await Promise.all([page.waitForEvent("download"),page.locator("#researchDownload").click()]);
    const newText=readFileSync(await latest.path(),"utf8");assert.ok(newText.includes("Recovered finding"));assert.ok(!newText.includes("https://example.test/source"));
    assert.equal(posts.length,5);
    await page.locator("#modalOverlay .modal-ok").click();assert.equal(await page.locator("#researchTool").count(),0);
  });
});

test("manual model and automatic task chooser open existing tools without sending or clearing the chat draft",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#messageInput").fill("Keep this draft");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-20"]').click();
    assert.equal(await page.locator("#modelChooser [data-model-task]").count(),4);
    assert.match(await page.locator("#activeTextModel").textContent(),/Авто · GPT-OSS 120B/);
    await page.locator('#modelChooser [data-model-task="chat"]').click();
    assert.equal(await page.locator("#messageInput").inputValue(),"Keep this draft");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-20"]').click();
    assert.equal(await page.locator("#resetTextModel").isEnabled(),true);
    await page.locator("#resetTextModel").click();assert.equal(await page.locator("#resetTextModel").isDisabled(),true);
    assert.match(await page.locator("#activeTextModel").textContent(),/Авто · GPT-OSS 120B/);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-21"]').click();
    await page.locator('#modelChooser [data-model-task="image"]').click();
    assert.equal(await page.locator("#mediaTool").isVisible(),true);
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"");
    await page.locator("#modalOverlay .modal-ok").click();
    assert.equal(await page.evaluate(()=>window.KazSession.usageSnapshot().requestsAttempted),0);
    assert.equal(await page.evaluate(()=>window.KazSession.snapshot().threads.length),0);
  });
});

test("manual task model transfers only a matching composer draft without submission",async()=>{
  await withDesignPreview(async page=>{
    const draft="Create an image of a forest";
    await page.locator("#messageInput").fill(draft);
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-20"]').click();
    await page.locator('#modelChooser [data-model-task="image"]').click();
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),draft);
    assert.equal(await page.locator("#messageInput").inputValue(),draft);
    assert.equal(await page.evaluate(()=>window.KazSession.usageSnapshot().requestsAttempted),0);
  });
});

test("automatic model recommendation classifies local multilingual intent without sending a request",async()=>{
  await withDesignPreview(async page=>{
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-21"]').click();
    const input=page.locator("#autoTaskInput"),hint=page.locator("#autoTaskRecommendation");
    for(const [text,model] of [["Нарисуй лес","FLUX.1 schnell"],["Analyze this photo","Gemma 4"],["Аудионы мәтінге айналдыр","Whisper"],["Hello","GPT-OSS 120B"]]){
      await input.fill(text);assert.ok((await hint.textContent()).includes(model));
    }
    await input.fill("Нарисуй лес и расшифруй аудио");assert.equal(await hint.textContent(),"Выберите тип задачи.");
    for(const text of ["Отредактируй фото","Edit this image","Суретті өңде"]){await input.fill(text);assert.equal(await hint.textContent(),"Подготовить редактирование")}
    await input.fill("Нарисуй лес и измени фото");assert.equal(await hint.textContent(),"Выберите тип задачи.");
    for(const phrase of ["Don't draw an image","Не рисуй картинку","Сурет салма"]){await input.fill(phrase);assert.equal(await hint.textContent(),"Выберите тип задачи.")}
    await input.fill('Explain "draw an image"');assert.ok((await hint.textContent()).includes("GPT-OSS 120B"));
    await input.fill("Create an image of a forest");assert.ok((await hint.textContent()).includes("FLUX.1 schnell"));
    for(const phrase of ["Найди в интернете цены","Search the web for evidence","Интернеттен ізде"]){await input.fill(phrase);assert.equal(await hint.textContent(),"Поиск в интернете")}
    for(const phrase of ["Do not search the web","Не ищи в интернете","Интернеттен іздеме"]){await input.fill(phrase);assert.equal(await hint.textContent(),"Выберите тип задачи.")}
    for(const phrase of ["Найди источники по теме","Find reliable sources","Дереккөздерді тап"]){await input.fill(phrase);assert.equal(await hint.textContent(),"Источники информации")}
    for(const phrase of ["Do not find sources","Не найди источники","Дереккөздерді таппа","Нарисуй лес и найди источники"]){await input.fill(phrase);assert.equal(await hint.textContent(),"Выберите тип задачи.")}
    await input.fill("Найди источники по теме");await page.locator('#modelChooser [data-model-task="sources"]').click();
    assert.equal(await page.locator("#researchQuestion").inputValue(),"Найди источники по теме");
    assert.equal(await page.locator("#researchSend").isDisabled(),true);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-21"]').click();
    await input.fill("Проведи глубокое исследование");assert.equal(await hint.textContent(),"Глубокое исследование");
    await page.locator('#modelChooser [data-model-task="research"]').click();
    assert.equal(await page.locator("#researchQuestion").inputValue(),"Проведи глубокое исследование");
    assert.equal(await page.locator("#researchQuery1").inputValue(),"");
    assert.equal(await page.locator("#researchSend").isDisabled(),true);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-21"]').click();
    await input.fill("Edit this image");await page.locator('#modelChooser [data-model-task="edit"]').click();
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"Edit this image");
    assert.equal(await page.evaluate(()=>window.KazSession.usageSnapshot().requestsAttempted),0);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-21"]').click();
    await input.fill("Нарисуй лес");await page.locator('#modelChooser [data-model-task="image"]').click();
    assert.equal(await page.locator("#mediaTool textarea").first().inputValue(),"Нарисуй лес");
    assert.equal(await page.evaluate(()=>window.KazSession.usageSnapshot().requestsAttempted),0);
  });
});

test("chosen image model is sent only on confirmed requests and automatic mode uses auto",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),png=readFileSync(resolve("public/favicon.png")),requests=[];
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){
        requests.push(route.request().postDataJSON());return route.fulfill({json:{kind:"image",mime:"image/png",image:png.toString("base64")}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    for(const [tool,model] of [["20","flux-1-schnell"],["21","auto"]]){
      await page.locator('[data-screen="tools"]').first().click();
      await page.locator('[data-feature="tool-'+tool+'"]').click();
      await page.locator('#modelChooser [data-model-task="image"]').click();
      const count=requests.length;
      await page.locator("#mediaTool textarea").first().fill("Blue forest");
      assert.equal(requests.length,count);
      await page.locator("#mediaRun").click();
      await page.waitForFunction(()=>document.querySelector("#mediaTool img:not([hidden])")!==null);
      assert.equal(requests.length,count+1);assert.equal(requests.at(-1).model,model);
      await page.locator("#modalOverlay .modal-ok").click();
    }
  });
});

test("download tool lists existing saved images and never generates a new one",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),png=readFileSync(resolve("public/favicon.png"));let calls=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){calls++;return route.fulfill({json:{kind:"image",mime:"image/png",image:png.toString("base64")}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-31"]').click();
    assert.equal(await page.locator("#imageDownloadList .image-download-card").count(),0);assert.equal(calls,0);
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('[data-feature="tool-29"]').click();
    await page.locator("#mediaTool textarea").first().fill("Blue forest");await page.locator("#mediaRun").click();
    await page.locator("#mediaKeep").waitFor({state:"visible"});await page.locator("#mediaKeep").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-31"]').click();
    assert.equal(await page.locator("#imageDownloadList .image-download-card").count(),1);
    await page.locator("#imageDownloadSearch").fill("missing");assert.equal(await page.locator("#imageDownloadList .image-download-card").count(),0);
    await page.locator("#imageDownloadSearch").fill("forest");
    const [saved]=await Promise.all([page.waitForEvent("download"),page.locator("#imageDownloadList button").click()]);
    assert.deepEqual(readFileSync(await saved.path()),png);assert.equal(calls,1);
  });
});
test("image gallery preserves user text during language changes and downloads original bytes",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),png=readFileSync(resolve("public/favicon.png"));let calls=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){calls++;return route.fulfill({json:{kind:"image",mime:"image/png",image:png.toString("base64")}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-29"]').click();
    await page.locator("#mediaTool textarea").first().fill("Скачать");await page.locator("#mediaRun").click();
    await page.locator("#mediaKeep").waitFor({state:"visible"});await page.locator("#mediaKeep").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-31"]').click();
    const card=page.locator("#imageDownloadList .image-download-card"),search=page.locator("#imageDownloadSearch");
    for(const lang of ["en","kk","fr","ar","ja","ru"]){
      await page.evaluate(l=>selectLanguage(l,true),lang);
      assert.equal(await card.locator(".chat-media-content").textContent(),"Скачать");
      assert.equal(await search.getAttribute("placeholder"),await page.evaluate(()=>window.KazI18n.translate("Поиск изображений")));
      assert.equal(await page.locator("html").getAttribute("dir"),"ltr");
    }
    await search.fill("Скачать");assert.equal(await card.count(),1);
    const [saved]=await Promise.all([page.waitForEvent("download"),card.locator("button").click()]);
    assert.deepEqual(readFileSync(await saved.path()),png);assert.equal(calls,1);
    assert.equal(await page.locator("#imageDownloadStatus").textContent(),"Файл подготовлен.");
  });
});

test("video analysis sends only explicitly approved sampled frames to photo adapter",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");const calls=[];
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){const body=route.request().postDataJSON();calls.push(body);return route.fulfill({json:body.kind==="audio"?{kind:"audio",text:"Video transcript"}:{kind:"photo",text:"Sampled frame result"}})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    // Deterministic video decoder fixture; canvas JPEG encoding is real.
    await page.evaluate(()=>{
      const create=document.createElement.bind(document),draw=CanvasRenderingContext2D.prototype.drawImage;
      document.createElement=function(tag,...args){
        const node=create(tag,...args);
        if(String(tag).toLowerCase()==="video"){
          let time=0,src="";
          Object.defineProperties(node,{duration:{get:()=>12},videoWidth:{get:()=>640},videoHeight:{get:()=>360},readyState:{get:()=>2},seeking:{get:()=>false},src:{get:()=>src,set:v=>src=v},currentTime:{get:()=>time,set:v=>{time=v;queueMicrotask(()=>node.dispatchEvent(new Event("seeked")))}}});
          node.load=()=>{};node.pause=()=>{};node.dataset.fixtureVideo="true";
        }
        return node;
      };
      CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
        if(source?.dataset?.fixtureVideo){const [x,y,w,h]=args;this.fillStyle="#426688";this.fillRect(x,y,w,h);return}
        return draw.call(this,source,...args);
      };
    });
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-36"]').click();
    await page.locator("#mediaTool").evaluate(el=>{const data=new DataTransfer();data.items.add(new File(["fixture"],"test.mp4",{type:"video/mp4"}));el.dispatchEvent(new DragEvent("drop",{dataTransfer:data,bubbles:true,cancelable:true}))});
    await page.locator("#mediaPhotoPreview").waitFor({state:"visible"});
    assert.equal(await page.locator("#videoLocalPreview").isVisible(),true);
    assert.equal(await page.locator("#videoLocalPreview").evaluate(el=>el.controls&&!el.autoplay&&el.src.startsWith("blob:")),true);
    assert.equal(calls.length,0);
    await page.locator("#mediaTool textarea").first().fill("What is visible?");
    await page.locator("#mediaRun").click();await page.locator("#mediaKeep").waitFor({state:"visible"});
    assert.equal(calls.length,1);assert.equal(calls[0].kind,"photo");assert.match(calls[0].prompt,/1\.00 s, 3\.00 s, 5\.00 s, 7\.00 s, 9\.00 s, 11\.00 s/);
    assert.equal(Buffer.from(calls[0].data,"base64").readUInt16BE(0),0xffd8);
    assert.equal(await page.locator("#mediaResult").inputValue(),"Sampled frame result");
    await page.evaluate(()=>{
      window.AudioContext=class{decodeAudioData(){return Promise.resolve({duration:12})}close(){return Promise.resolve()}};
      window.OfflineAudioContext=class{constructor(c,n){this.n=n;this.destination={}}createBufferSource(){return {connect(){},start(when,offset,duration){window.audioClip={when,offset,duration}}}}startRendering(){return Promise.resolve({getChannelData:()=>new Float32Array(this.n)})}};
    });
    await page.locator("#videoAudioRun").click();await page.waitForFunction(()=>document.querySelector("#mediaResult").value==="Video transcript");
    assert.equal(calls.length,2);assert.equal(calls[1].kind,"audio");assert.deepEqual(Object.keys(calls[1]).sort(),["data","kind"]);
    assert.equal(Buffer.from(calls[1].data,"base64").subarray(0,4).toString(),"RIFF");
    await page.locator("#mediaResult").fill("Reviewed transcript");
    await page.locator("#videoViewFrames").click();
    assert.equal(await page.locator("#mediaResult").inputValue(),"Sampled frame result");
    await page.locator("#mediaResult").fill("Reviewed frame result");
    await page.locator("#videoViewAudio").click();
    assert.equal(await page.locator("#mediaResult").inputValue(),"Reviewed transcript");
    await page.locator("#videoCombine").click();
    assert.equal(await page.locator("#mediaResult").inputValue(),"Анализ кадров:\nReviewed frame result\n\nРасшифровка звука видео:\nReviewed transcript");
    await page.locator("#mediaResult").fill("Edited combined result");
    await page.locator("#videoViewAudio").click();await page.locator("#videoViewCombined").click();
    assert.equal(await page.locator("#mediaResult").inputValue(),"Edited combined result");
    assert.equal(calls.length,2);assert.equal(await page.locator("#mediaKeep").isVisible(),true);
    await page.locator("#videoStart").fill("10");await page.locator("#videoEnd").fill("2");await page.locator("#videoResample").click();
    assert.match(await page.locator("#mediaTool [role=status]").textContent(),/интервал/);
    await page.locator("#videoLocalPreview").evaluate(el=>{el.currentTime=2});await page.locator("#videoMarkStart").click();
    await page.locator("#videoLocalPreview").evaluate(el=>{el.currentTime=8});await page.locator("#videoMarkEnd").click();
    assert.equal(await page.locator("#videoStart").inputValue(),"2");assert.equal(await page.locator("#videoEnd").inputValue(),"8");
    await page.locator("#videoResample").click();
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(calls.length,2);assert.equal(await page.locator("#videoCombine").isVisible(),false);
    for(const id of ["videoViewFrames","videoViewAudio","videoViewCombined"])assert.equal(await page.locator("#"+id).isVisible(),false);
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(calls.length,3);assert.match(calls[2].prompt,/2\.50 s, 3\.50 s, 4\.50 s, 5\.50 s, 6\.50 s, 7\.50 s/);
    assert.equal(await page.locator("#videoCombine").isVisible(),false);
    await page.locator("#videoAudioRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(calls.length,4);assert.equal(calls[3].kind,"audio");
    assert.deepEqual(await page.evaluate(()=>window.audioClip),{when:0,offset:2,duration:6});
    assert.equal(Buffer.from(calls[3].data,"base64").readUInt32LE(40),6*16000*2);
    assert.equal(await page.locator("#videoCombine").isVisible(),true);
    await page.locator("#videoEnd").fill("9");
    assert.equal(await page.locator("#videoAudioRun").isDisabled(),true);
    assert.equal(await page.locator("#mediaRun").isDisabled(),true);
    assert.equal(await page.locator("#mediaKeep").isDisabled(),true);
    assert.equal(await page.locator("#mediaResult").isDisabled(),true);
    await page.locator("#videoRestoreRange").click();
    assert.equal(await page.locator("#videoEnd").inputValue(),"8");
    assert.equal(await page.locator("#mediaKeep").isDisabled(),false);
    assert.equal(await page.locator("#mediaResult").inputValue(),"Video transcript");
    assert.equal(calls.length,4);
  });
});
test("side editor exports its edited content without overwriting its draft",async()=>{
  await withDesignPreview(async page=>{
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-38"]').click();
    await page.locator("#chatEditorText").fill("Edited document");
    await page.locator("#chatEditorExport").click();assert.equal(await page.locator("#officeText").inputValue(),"Edited document");
    await page.locator("#officeFormat").selectOption("DOCX");
    const [doc]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    assert.ok(readFileSync(await doc.path()).includes(Buffer.from("Edited document")));
    await page.locator("#modalOverlay .modal-ok").click();assert.equal(await page.locator("#chatEditorText").inputValue(),"Edited document");
    assert.equal(await page.locator("#messageInput").inputValue(),"");
  });
});


test("cancel local document reading and PDF export while underlying browser operations are pending",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.evaluate(()=>{
      const original=Blob.prototype.arrayBuffer;
      Blob.prototype.arrayBuffer=function(){if(this instanceof File&&this.name==="wait.txt"){window.documentReadStarted=true;return new Promise(()=>{})}return original.call(this)};
    });
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"wait.txt",mimeType:"text/plain",buffer:Buffer.from("waiting")});
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>window.documentReadStarted);
    await page.locator("#mediaTool").getByRole("button",{name:"Отменить запрос",exact:true}).click();
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.locator("#mediaResult").isVisible(),false);
    assert.equal(await page.locator("#mediaTool [role=status]").textContent(),"Запрос отменён.");
    await page.locator("#modalOverlay .modal-ok").click();
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-37"]').click();
    await page.locator("#officeText").fill("Document");await page.locator("#officeFormat").selectOption("PDF");
    await page.evaluate(()=>{HTMLCanvasElement.prototype.toBlob=function(){window.pdfStarted=true}});
    await page.locator("#officeDownload").click();await page.waitForFunction(()=>window.pdfStarted);
    await page.locator("#officeCancel").click();await page.waitForFunction(()=>!document.querySelector("#officeDownload").disabled);
    assert.equal(await page.locator("#officeText").inputValue(),"Document");
    assert.equal(await page.locator("#officeExport [role=status]").textContent(),"Запрос отменён.");
    await page.locator("#officeFormat").selectOption("TXT");
    await page.locator("#officeFilename").fill("CON");
    await page.locator("#officeDownload").click();
    assert.match(await page.locator("#officeExport [role=status]").textContent(),/имя файла/);
    await page.locator("#officeFilename").fill("Отчёт Қазақстан");
    const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#officeDownload").click()]);
    assert.equal(download.suggestedFilename(),"Отчёт Қазақстан.txt");
    assert.equal(readFileSync(await download.path(),"utf8"),"\uFEFFDocument");
  });
});


test("photo preparation cancellation releases controls before a pending decoder finishes",async()=>{
  await withDesignPreview(async page=>{
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="photo"]').click();
    await page.evaluate(()=>{HTMLImageElement.prototype.decode=function(){window.photoDecodePending=true;return new Promise(()=>{})}});
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"test.png",mimeType:"image/png",buffer:readFileSync(resolve("public/favicon.png"))});
    await page.waitForFunction(()=>window.photoDecodePending);
    await page.locator("#mediaTool").getByRole("button",{name:"Отменить запрос",exact:true}).click();
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.locator("#mediaPhotoPreview").isVisible(),false);
    assert.equal(await page.locator("#mediaTool [role=status]").textContent(),"Запрос отменён.");
    await page.locator("#mediaClearFile").click();
    assert.equal(await page.locator("#mediaTool input[type=file]").inputValue(),"");
    await page.evaluate(()=>{
      const originalTimeout=window.setTimeout.bind(window);
      window.photoDecodePending=false;
      // Trigger the actual deadline only after the asynchronous file read
      // has reached the deliberately hung decoder. No wall-clock race.
      window.setTimeout=(cb,ms,...args)=>{
        if(ms===120000){window.photoDeadline=()=>cb(...args)}
        return originalTimeout(cb,ms,...args);
      };
    });
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"test.png",mimeType:"image/png",buffer:readFileSync(resolve("public/favicon.png"))});
    await page.waitForFunction(()=>window.photoDecodePending&&typeof window.photoDeadline==="function"&&document.querySelector("#mediaRun").disabled);
    await page.evaluate(()=>window.photoDeadline());
    await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.equal(await page.locator("#mediaTool [role=status]").textContent(),"Превышено время ожидания запроса.");
    assert.equal(await page.locator("#mediaPhotoPreview").isVisible(),false);
  });
});
test("local audio preview is removed with selected file and is never autoplayed",async()=>{
  await withDesignPreview(async page=>{
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-35"]').click();
    const player=page.locator("#mediaAudioPreview");
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"sample.wav",mimeType:"audio/wav",buffer:Buffer.from("sample")});
    assert.equal(await player.isVisible(),true);
    assert.equal(await player.evaluate(el=>el.paused&&!el.autoplay),true);
    const url=await player.getAttribute("src");assert.match(url,/^blob:/);
    const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#mediaAudioSave").click()]);
    assert.equal(download.suggestedFilename(),"Kaz-AI-audio.wav");assert.deepEqual(readFileSync(await download.path()),Buffer.from("sample"));
    await page.locator("#mediaClearFile").click();assert.equal(await player.isVisible(),false);assert.equal(await player.getAttribute("src"),null);
  });
});


test("local XLSX reads multiple sheets and shared strings without evaluating cached formulas",async()=>{
  // Small genuine stored ZIP archive, with CRC and central directory.
  function archive(entries){
    const local=[],central=[];let offset=0;
    for(const [name,xml] of entries){
      const n=Buffer.from(name),b=Buffer.from(xml);let crc=0xffffffff;
      for(const byte of b){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(crc^0xffffffff)>>>0;
      const l=Buffer.alloc(30),c=Buffer.alloc(46);
      l.writeUInt32LE(0x04034b50);l.writeUInt16LE(20,4);l.writeUInt16LE(0x800,6);l.writeUInt32LE(crc,14);l.writeUInt32LE(b.length,18);l.writeUInt32LE(b.length,22);l.writeUInt16LE(n.length,26);
      c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt32LE(crc,16);c.writeUInt32LE(b.length,20);c.writeUInt32LE(b.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
      local.push(l,n,b);central.push(c,n);offset+=l.length+n.length+b.length;
    }
    const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(central.reduce((n,b)=>n+b.length,0),12);end.writeUInt32LE(offset,16);
    return Buffer.concat([...local,...central,end]);
  }
  const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main",r="http://schemas.openxmlformats.org/officeDocument/2006/relationships",p="http://schemas.openxmlformats.org/package/2006/relationships";
  const bytes=archive([
    ["xl/workbook.xml",'<workbook xmlns="'+ns+'" xmlns:r="'+r+'"><sheets><sheet name="First" sheetId="1" r:id="rId1"/><sheet name="Second" sheetId="2" r:id="rId2"/></sheets></workbook>'],
    ["xl/_rels/workbook.xml.rels",'<Relationships xmlns="'+p+'"><Relationship Id="rId1" Type="'+r+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+r+'/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="'+r+'/sharedStrings" Target="sharedStrings.xml"/></Relationships>'],
    ["xl/sharedStrings.xml",'<sst xmlns="'+ns+'"><si><t>Қазақстан</t></si></sst>'],
    ["xl/worksheets/sheet1.xml",'<worksheet xmlns="'+ns+'"><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1"><f>1+1</f><v>2</v></c></row></sheetData></worksheet>'],
    ["xl/worksheets/sheet2.xml",'<worksheet xmlns="'+ns+'"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Another</t></is></c></row></sheetData></worksheet>']
  ]);
  await withDesignPreview(async page=>{
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"book.xlsx",mimeType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",buffer:bytes});
    await page.locator("#mediaRun").click();await page.locator("#mediaInsert").waitFor({state:"visible"});
    assert.equal(await page.locator("#mediaResult").inputValue(),"[First]\nҚазақстан\t\t2\n\n[Second]\nAnother");
  });
});


test("cancel a pending microphone permission request and release late tracks without starting a recording",async()=>{
  await withDesignPreview(async page=>{
    await installVoiceFixture(page);
    await page.evaluate(()=>{
      window.pendingMicrophone=null;
      navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{window.pendingMicrophone=resolve});
    });
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-35"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"old.wav",mimeType:"audio/wav",buffer:Buffer.from("old audio")});
    const original=await page.locator("#mediaAudioPreview").getAttribute("src");
    await page.locator("#mediaRecord").click();await page.waitForFunction(()=>typeof window.pendingMicrophone==="function");
    await page.locator("#mediaTool").getByRole("button",{name:"Отменить запрос",exact:true}).click();
    assert.equal(await page.locator("#mediaRecord").isDisabled(),false);
    assert.equal(await page.locator("#mediaAudioPreview").getAttribute("src"),original);
    await page.evaluate(()=>window.pendingMicrophone({getTracks:()=>[{stop:()=>window.voiceFixture.stops++}]}));
    await page.waitForFunction(()=>window.voiceFixture.stops===1);
    assert.equal(await page.locator("#mediaElapsed").isVisible(),false);
    assert.equal(await page.locator("#mediaAudioSave").isVisible(),true);
  });
});
test("document dialog localizes core file instructions in French without altering file contents",async()=>{
  await withDesignPreview(async page=>{
    await page.evaluate(()=>selectLanguage("fr",true));
    await page.locator("#attachToggle").click();await page.locator('#attachMenu [data-feature="file"]').click();
    await page.waitForFunction(()=>document.querySelector("#mediaRun").textContent==="Lire le fichier");
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"text.txt",mimeType:"text/plain",buffer:Buffer.from("Қазақстан / Русский")});
    await page.locator("#mediaRun").click();await page.locator("#mediaResult").waitFor({state:"visible"});
    assert.equal(await page.locator("#mediaResult").inputValue(),"Қазақстан / Русский");
    await page.waitForFunction(()=>document.querySelector("#mediaTool [role=status]").textContent==="Fichier lu. Vérifiez le texte avant insertion.");
  });
});


test("unsupported audio decoding gives an explicit error and never sends a provider request",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");let calls=0;
    await page.route("https://kaz-ai.test/**",async route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){calls++;return route.fulfill({status:500})}
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");
    await page.evaluate(()=>{window.AudioContext=class{decodeAudioData(){return Promise.reject(Error("bad audio"))}close(){window.audioContextClosed=true;return Promise.resolve()}}});
    await page.locator('[data-screen="tools"]').first().click();await page.locator('[data-feature="tool-35"]').click();
    await page.locator("#mediaTool input[type=file]").setInputFiles({name:"bad.wav",mimeType:"audio/wav",buffer:Buffer.from("bad")});
    await page.locator("#mediaRun").click();await page.waitForFunction(()=>!document.querySelector("#mediaRun").disabled);
    assert.match(await page.locator("#mediaTool [role=status]").textContent(),/звуковую дорожку/);
    assert.equal(calls,0);assert.equal(await page.evaluate(()=>window.audioContextClosed),true);
    assert.equal(await page.locator("#mediaAudioSave").isVisible(),true);
  });
});

test("dictation shows real partial snapshots separately from the draft and commits only a clean final",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8");
    await page.route("https://kaz-ai.test/**",route=>route.fulfill({contentType:"text/html",body:html}));
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.evaluate(()=>{
      const nativeFetch=window.fetch.bind(window),encoder=new TextEncoder();
      window.dictationStreamCalls=0;window.dictationStreamCancels=0;
      window.fetch=(url,options)=>{
        if(url!=="/api/media")return nativeFetch(url,options);
        window.dictationStreamCalls++;
        return Promise.resolve(new Response(new ReadableStream({
          start(controller){window.dictationPush=(event)=>controller.enqueue(encoder.encode(JSON.stringify(event)+"\n"));window.dictationEnd=()=>controller.close()},
          cancel(){window.dictationStreamCancels++}
        }),{headers:{"content-type":"application/x-ndjson"}}));
      };
    });
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput"),label=page.locator("#dictationStatus");
    async function begin(){
      const calls=await page.evaluate(()=>window.dictationStreamCalls);
      await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
      assert.equal(await page.evaluate(()=>window.dictationStreamCalls),calls);
      await mic.click();await page.waitForFunction(n=>window.dictationStreamCalls===n+1,calls);
    }
    await input.fill("Before after");await input.evaluate(el=>el.setSelectionRange(7,7));
    await begin();
    await page.evaluate(()=>window.dictationPush({seq:1,type:"partial",text:"Сә"}));
    await page.waitForFunction(()=>document.querySelector("#dictationStatus").textContent==="Сә");
    assert.equal(await input.inputValue(),"Before after");
    await page.evaluate(()=>window.dictationPush({seq:2,type:"partial",text:"Сәлем <b>world</b>"}));
    await page.waitForFunction(()=>document.querySelector("#dictationStatus").textContent==="Сәлем <b>world</b>");
    assert.equal(await label.locator("b").count(),0);
    await page.evaluate(()=>{window.dictationPush({seq:3,type:"final",text:"Сәлем, мир!"});window.dictationEnd()});
    await page.waitForFunction(()=>document.querySelector("#messageInput").value==="Before Сәлем, мир! after");
    assert.equal(await page.locator("#dictationInline").isVisible(),false);
    const timing=await page.evaluate(()=>window.KazSession.dictationTiming());assert.ok(Number.isFinite(timing.firstPartialMs)&&timing.firstPartialMs>=0&&timing.firstPartialMs<=timing.totalMs);
    const saved=await input.inputValue();
    await begin();await page.evaluate(()=>window.dictationPush({seq:1,type:"partial",text:"Not final"}));
    await page.waitForFunction(()=>document.querySelector("#dictationStatus").textContent==="Not final");
    await page.locator("#dictationCancel").click();await page.waitForFunction(()=>window.dictationStreamCancels===1);
    assert.equal(await input.inputValue(),saved);
    assert.equal(await page.evaluate(()=>window.KazSession.dictationTiming()),null);
    await begin();await page.evaluate(()=>{window.dictationPush({seq:1,type:"partial",text:"Incomplete"});window.dictationEnd()});
    await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="idle");
    assert.equal(await input.inputValue(),saved);
    assert.equal(await page.evaluate(()=>window.KazSession.dictationTiming()),null);
  });
});

test("local PCM capture uses the original microphone and falls back without waiting or sending extra requests",async()=>{
  await withDesignPreview(async page=>{
    const html=readFileSync(resolve("public/preview.html"),"utf8"),requests=[];
    await page.route("https://kaz-ai.test/**",route=>{
      if(new URL(route.request().url()).pathname==="/api/media"){
        requests.push(route.request().postDataBuffer());return route.fulfill({json:{kind:"audio",text:"Сәлем"}});
      }
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.evaluate(()=>{
      const nativeGet=navigator.mediaDevices.getUserMedia;
      window.pcmFixture={contexts:0,closed:0,ports:0,portClosed:0,permissions:0,resumed:0,earlyResume:0,mode:"complete"};
      const f=window.pcmFixture;
      navigator.mediaDevices.getUserMedia=async(...args)=>{f.permissions++;f.permissionPending=true;await new Promise(r=>setTimeout(r,30));f.permissionPending=false;return nativeGet(...args)};
      window.AudioContext=class extends EventTarget{
        constructor(){super();this.sampleRate=16000;this.state="suspended";this.epoch=performance.now();f.contexts++}
        resume(){f.resumed++;if(f.permissionPending)f.earlyResume++;this.state="running";return Promise.resolve()}
        get currentTime(){return (performance.now()-this.epoch)/1000}
        get audioWorklet(){return {addModule:async path=>{if(path!=="./dictation-pcm.js")throw Error("unexpected module")}}}
        createMediaStreamSource(){return {connect(){},disconnect(){}}}
        createAnalyser(){if(f.mode==="meter-failure")throw Error("Optional visual meter failed");return {fftSize:256,getByteTimeDomainData(a){if(f.mode==="meter-runtime")throw Error("Optional meter read failed");a.fill(128)},disconnect(){}}}
        get decodeAudioData(){return f.mode==="meter-no-decoder"?undefined:()=>{throw Error("Unexpected compressed decode")}}
        close(){this.state="closed";f.closed++;return Promise.resolve()}
      };
      window.AudioWorkletNode=class{
        constructor(context,name,options){
          if(name!=="kaz-dictation-pcm"||options.numberOfOutputs!==0)throw Error("unexpected node");
          f.ports++;let start;
          this.port={onmessage:null,close(){f.portClosed++},postMessage:(data)=>{
            if(data.type==="start"){if(data.preview===true)throw Error("Unapproved preview activation");start=data.frame;return}
            if(data.type!=="stop"||f.mode==="missing")return;
            const n=data.frame-start;
            const bytes=new Uint8Array(44+n*2),v=new DataView(bytes.buffer),label=(o,s)=>{for(let i=0;i<s.length;i++)bytes[o+i]=s.charCodeAt(i)};
            label(0,"RIFF");v.setUint32(4,bytes.length-8,true);label(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,"data");v.setUint32(40,n*2,true);v.setInt16(44,12345,true);
            if(["invalid","both-fail"].includes(f.mode))v.setUint32(40,n*2+2,true);
            const deliver=()=>this.port.onmessage?.({data:{type:"wav",raw:bytes.buffer}});
            if(f.mode==="corrupt-native")setTimeout(deliver,80);else queueMicrotask(deliver);
          }};
        }
        disconnect(){}
      };
    });
    // Hold native stop; the complete PCM must not wait.
    await page.evaluate(()=>{
      const start=MediaRecorder.prototype.start,stop=MediaRecorder.prototype.stop;
      MediaRecorder.prototype.start=function(...args){window.pcmFixture.native=this;if(window.pcmFixture.mode==="start-error")throw Error("Native recorder start failed");return start.apply(this,args)};
      MediaRecorder.prototype.stop=function(){
        const mode=window.pcmFixture.mode;
        if(["recorder-error","both-fail"].includes(mode)){this.state="inactive";throw Error("Native recorder stop failed")}
        if(mode==="empty-native"){this.state="inactive";this.onstop?.();return}
        if(mode==="corrupt-native"){this.state="inactive";this.ondataavailable?.({data:new Blob(["corrupt audio"],{type:"audio/webm"})});this.onstop?.();return}
        if(!["complete","meter-failure","meter-runtime","meter-no-decoder"].includes(mode))return stop.call(this);
        const late=this.onstop;window.pcmFixture.lateStop=()=>late?.();this.state="inactive";
      };
    });
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput");
    for(const mode of ["complete","missing","invalid","meter-failure","meter-runtime","meter-no-decoder","recorder-error","early-native-error","empty-native","corrupt-native","start-error"]){
      await page.evaluate(mode=>window.pcmFixture.mode=mode,mode);await input.fill("");
      const before=requests.length;
      await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
      assert.equal(requests.length,before);
      if(mode==="meter-runtime")await page.waitForFunction(()=>document.querySelector("#dictationWave").hidden);
      if(mode==="early-native-error"){
        await page.evaluate(()=>{const native=window.pcmFixture.native;native.state="inactive";native.onerror?.(new Event("error"))});
        assert.equal(await mic.getAttribute("data-dictation-phase"),"recording");assert.equal(requests.length,before);
      }
      await mic.click();await page.waitForFunction(()=>document.querySelector("#messageInput").value==="Сәлем");
      assert.equal(requests.length,before+1);
      const timing=await page.evaluate(()=>window.KazSession.dictationTiming());
      const fast=["complete","meter-failure","meter-runtime","meter-no-decoder","recorder-error","early-native-error","empty-native","corrupt-native","start-error"].includes(mode);
      assert.equal(timing.localPcm,fast);
      assert.ok(Number.isFinite(timing.captureReadyMs)&&timing.captureReadyMs>=0);
      assert.ok(Math.abs(timing.preparationMs-timing.captureReadyMs-timing.audioPreparationMs)<=1);
      if(mode==="corrupt-native")assert.ok(timing.captureReadyMs>=timing.recorderFlushMs);
      if(fast&&mode!=="corrupt-native"){assert.equal(timing.recorderFlushMs,null);if(!["recorder-error","early-native-error","empty-native","start-error"].includes(mode))await page.evaluate(()=>window.pcmFixture.lateStop());assert.equal(requests.length,before+1)}
      else assert.ok(Number.isFinite(timing.recorderFlushMs));
      assert.equal(requests.at(-1).readInt16LE(44),fast?12345:0);
    }
    await page.evaluate(()=>window.pcmFixture.mode="both-fail");await input.fill("Keep draft");
    await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="idle");assert.equal(await input.inputValue(),"Keep draft");assert.equal(requests.length,11);
    await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");
    await page.locator("#dictationCancel").click();assert.equal(requests.length,11);
    const counts=await page.evaluate(()=>window.pcmFixture);
    assert.equal(counts.permissions,13);assert.equal(counts.contexts,13);assert.equal(counts.closed,13);assert.equal(counts.ports,13);assert.equal(counts.portClosed,13);assert.equal(counts.resumed,13);assert.equal(counts.earlyResume,13);
  });
});

test("gated live dictation preserves provisional text through Stop and ignores stale results",async()=>{
  await withDesignPreview(async page=>{
    const original=readFileSync(resolve("public/preview.html"),"utf8");
    const gate="const DICTATION_LIVE_PREVIEW_APPROVED=false;";
    assert.equal(original.split(gate).length,2);
    // Only this intercepted test document enables the candidate. No real provider.
    const html=original.replace(gate,"const DICTATION_LIVE_PREVIEW_APPROVED=true;");
    await page.route("https://kaz-ai.test/**",route=>{
      assert.notEqual(new URL(route.request().url()).pathname,"/api/media","All provider calls must be mocked in the page");
      return route.fulfill({contentType:"text/html",body:html});
    });
    await page.goto("https://kaz-ai.test/");await installVoiceFixture(page);
    await page.evaluate(()=>{
      const get=navigator.mediaDevices.getUserMedia;
      navigator.mediaDevices.getUserMedia=async()=>{await new Promise(r=>setTimeout(r,30));return get()};
      const f=window.liveFixture={calls:[],contexts:0,closed:0,portClosed:0,starts:0};
      const wav=n=>{const bytes=new Uint8Array(44+n*2),v=new DataView(bytes.buffer);
        for(const [o,text] of [[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])for(let i=0;i<text.length;i++)bytes[o+i]=text.charCodeAt(i);
        v.setUint32(4,bytes.length-8,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
        v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,n*2,true);
        return bytes.buffer;
      };
      window.AudioContext=class extends EventTarget{
        constructor(){super();this.sampleRate=16000;this.state="running";this.epoch=performance.now();f.contexts++}
        get currentTime(){return (performance.now()-this.epoch)/1000}
        get audioWorklet(){return {addModule:async()=>{}}}
        createMediaStreamSource(){return {connect(){},disconnect(){}}}
        createAnalyser(){return {fftSize:256,getByteTimeDomainData(a){a.fill(128)},disconnect(){}}}
        decodeAudioData(){throw Error("Unexpected decode")}
        close(){this.state="closed";f.closed++;return Promise.resolve()}
      };
      window.AudioWorkletNode=class{
        constructor(){let start;
          this.port={onmessage:null,close(){f.portClosed++},postMessage:data=>{
            if(data.type==="start"){if(!data.preview)throw Error("Candidate not enabled in test");start=data.frame;f.starts++;return}
            if(data.type==="stop"){const n=data.frame-start;queueMicrotask(()=>this.port.onmessage?.({data:{type:"wav",raw:wav(n)}}))}
          }};
          f.emit=frames=>this.port.onmessage?.({data:{type:"preview",frames,raw:wav(frames)}});
        }
        disconnect(){}
      };
      const nativeFetch=window.fetch.bind(window);
      window.fetch=(url,options)=>{
        if(url!=="/api/media")return nativeFetch(url,options);
        const call={headers:options.headers,bytes:options.body.byteLength,signal:options.signal};
        f.calls.push(call);
        return new Promise(resolve=>{call.reply=text=>resolve(new Response(JSON.stringify({kind:"audio",text}),{headers:{"content-type":"application/json"}}));
          call.stream=()=>{const encoder=new TextEncoder();resolve(new Response(new ReadableStream({start(controller){
            call.push=event=>controller.enqueue(encoder.encode(JSON.stringify(event)+"\n"));call.end=()=>controller.close();
          }}),{headers:{"content-type":"application/x-ndjson"}}))};
        });
      };
    });
    const mic=page.locator(".mic-button"),input=page.locator("#messageInput"),label=page.locator("#dictationStatus");
    const waitCalls=n=>page.waitForFunction(n=>window.liveFixture.calls.length===n,n);
    const start=async()=>{await mic.click();await page.waitForFunction(()=>document.querySelector(".mic-button").dataset.dictationPhase==="recording");};
    await input.fill("Draft");await input.evaluate(el=>el.setSelectionRange(5,5));
    await start();
    assert.equal(await page.evaluate(()=>window.liveFixture.calls.length),0);
    assert.equal(await page.locator("#dictationLanguage, #dictationElapsed").count(),0);
    await page.evaluate(()=>window.liveFixture.emit(64000));await waitCalls(1);
    assert.equal(await page.evaluate(()=>window.liveFixture.calls[0].bytes),128044);
    await page.evaluate(()=>window.liveFixture.calls[0].reply("Сәлем"));await page.waitForFunction(()=>document.querySelector("#dictationStatus").textContent==="Сәлем");
    assert.equal(await input.inputValue(),"Draft");
    await page.evaluate(()=>window.liveFixture.emit(192000));await waitCalls(2);
    await page.evaluate(()=>window.liveFixture.emit(384000));assert.equal(await page.evaluate(()=>window.liveFixture.calls.length),2,"No overlapping preview");
    await mic.click();await waitCalls(3);
    assert.equal(await label.textContent(),"Сәлем");
    assert.equal(await page.evaluate(()=>window.liveFixture.calls[1].signal.aborted),true);
    await page.evaluate(()=>{const f=window.liveFixture;f.calls[1].reply("Stale");f.calls[2].stream()});
    await page.waitForFunction(()=>typeof window.liveFixture.calls[2].push==="function");
    await page.evaluate(()=>window.liveFixture.calls[2].push({seq:1,type:"partial",text:""}));
    assert.equal(await label.textContent(),"Сәлем");
    await page.evaluate(()=>window.liveFixture.calls[2].push({seq:2,type:"partial",text:"Привет"}));
    await page.waitForFunction(()=>document.querySelector("#dictationStatus").textContent==="Привет");
    assert.equal(await input.inputValue(),"Draft");
    await page.evaluate(()=>{const c=window.liveFixture.calls[2];c.push({seq:3,type:"final",text:"Hello, world!"});c.end()});
    await page.waitForFunction(()=>document.querySelector("#messageInput").value==="Draft Hello, world!");
    assert.equal(await page.locator("#dictationInline").isVisible(),false);
    assert.equal(await page.evaluate(()=>window.liveFixture.calls.every(c=>!("x-kaz-ai-dictation-language" in c.headers))),true);
    assert.deepEqual(await page.evaluate(()=>window.liveFixture.calls.map(c=>c.headers["x-kaz-ai-dictation-preview"]??null)),["1","1",null]);
    await start();await page.evaluate(()=>window.liveFixture.emit(64000));await waitCalls(4);
    assert.equal(await page.evaluate(()=>window.liveFixture.calls[3].headers["x-kaz-ai-dictation-preview"]),"1");
    await page.locator("#dictationCancel").click();
    assert.equal(await page.evaluate(()=>window.liveFixture.calls[3].signal.aborted),true);
    await page.evaluate(()=>window.liveFixture.calls[3].reply("Late cancellation"));
    assert.equal(await input.inputValue(),"Draft Hello, world!");
    // Cancellation deliberately leaves the accessible inline status, not an active recorder.
    assert.equal(await page.locator("#dictationInline").isVisible(),true);
    assert.equal(await label.textContent(),"Запрос отменён.");
    assert.equal(await mic.getAttribute("data-dictation-phase"),"idle");
    assert.equal(await page.locator("#dictationCancel").isVisible(),false);
    assert.equal(await input.evaluate(el=>el.readOnly),false);
    assert.equal(await page.evaluate(()=>window.liveFixture.calls.length),4);
    const counts=await page.evaluate(()=>({starts:window.liveFixture.starts,closed:window.liveFixture.closed,portClosed:window.liveFixture.portClosed,stops:window.voiceFixture.stops}));
    assert.deepEqual(counts,{starts:2,closed:2,portClosed:2,stops:2});
  });
});
