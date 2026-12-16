"use strict";
/* Kaz AI session functionality. No persistent storage, no secrets and no fake AI replies. */
(function () {
  const $ = selector => document.querySelector(selector);
  const make = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  };
  const button = (label, action, id, css="session-button") => {
    const el=make("button",css,label);
    el.type="button";el.dataset.session=action;
    if(id!==undefined && id!==null)el.dataset.id=String(id);
    return el;
  };
  const threads=[];
  // Explicit text model selection is a tab-only preference, never a provider override.
  let selectedTextModel;
  let nextChatMemory=null; // one response only; never serialized or exported
  let dictationJob=null,dictationStatus="",lastDictationTiming=null;
  const editorDrafts=new WeakMap();
  let welcomeEditor=null,editorOpen=null;
  const mediaResults=new WeakMap(); // Only explicitly saved results, scoped to one in-memory chat.
  const projects=[];
  const restoredAccountSnapshots=new Map(); // Tab-only, confirmed account context and revision; tracks restored IDs.
  const drafts=new Map();
  // A rejected paste belongs to its draft, never to another conversation.
  const rejectedComposerDrafts=new Set();
  const readingPositions=new WeakMap();
  const listPositions=new Map(); // In-memory list navigation only.
  let composerComposing=false;
  let welcomeDraft="";
  // Unsaved text-tool drafts belong to the current conversation, not to storage.
  const helperDrafts=new WeakMap();
  const welcomeHelperDrafts=new Map();
  let requestsAttempted=0; // Per-tab attempts only; never claim this is token usage.
  let requestsSucceeded=0,requestsFailed=0,requestsStopped=0;
  const activeAttempts=new WeakSet();
  function finishAttempt(controller,outcome){
    if(!controller||!activeAttempts.delete(controller))return;
    if(outcome==="success")requestsSucceeded++;
    else if(outcome==="failed")requestsFailed++;
    else requestsStopped++;
    window.KazInternalSettings?.refreshUsage?.();
  }
  function cancelAttempt(controller,reason){
    if(!controller)return;
    finishAttempt(controller,"stopped");controller.abort(reason);
  }
  let activitySerial=0;
  const touchChat=chat=>{chat.activity=++activitySerial};
  const newestFirst=(a,b)=>(b.activity||0)-(a.activity||0);
  const projectCountLabel=count=>{
    const lang=window.KazI18n?.language||"ru";
    if(lang==="kk")return count+" чат";
    if(lang!=="ru"){
      const unit={
        en:["chat","chats"],pt:["conversa","conversas"],es:["chat","chats"],
        fr:["discussion","discussions"],ar:["محادثة","محادثات"],
        zh:["聊天","聊天"],ko:["채팅","채팅"],ja:["チャット","チャット"],
        de:["Chat","Chats"],it:["chat","chat"],tr:["sohbet","sohbet"],
        pl:["czat","czatów"],hi:["चैट","चैट"],vi:["cuộc trò chuyện","cuộc trò chuyện"],
        id:["obrolan","obrolan"]
      }[lang]||["chat","chats"];
      if(lang==="ar"&&count===2)return count+" محادثتان";
      if(lang==="pl"&&count%10>=2&&count%10<=4&&(count%100<12||count%100>14))
        return count+" czaty";
      return count+" "+unit[count===1?0:1];
    }
    const last=count%10,lastTwo=count%100;
    const suffix=last===1&&lastTwo!==11?"чат":last>=2&&last<=4&&(lastTwo<12||lastTwo>14)?"чата":"чатов";
    return count+" "+suffix;
  };
  let current=null,serial=0,modalReturn=null,abort=null,pending=null,pendingReplaceId=null,personalInstructions="",retryAnswerId=null;
  let instructionsDraft=null,instructionsPasteRejected=false,instructionsEditorPosition=null;
  let refreshSessionDialog=()=>{},saveDialogPosition=()=>{};
  let activeStreamingBubble=null,activeStreamText="";
  let incompleteBubble=null; // Visible transient UI only, never a saved message.
  const incompleteByThread=new WeakMap();
  // Keep only user-visible partial output, separately from saved messages.
  // Match the same bounded conversation the Worker receives. Store the result mode
  // with each answer so reopening the chat never reclassifies old content.
  const resultFormat=history=>resolveHelperMode(history)||"normal";
  // The same 17-language table supplies UI prefixes and classification.
  const revisionLocaleOrder=["en","ru","kk","pt","es","fr","ar","zh","ko","ja","de","it","tr","pl","hi","vi","id"];
  function toolRevisionPrefix(kind,locale=window.KazI18n?.language){
    if(!Object.hasOwn(explicitPrefixes,kind))return "";
    const index=revisionLocaleOrder.indexOf(locale);
    const prefix=explicitPrefixes[kind][index<0?0:index];
    return prefix[0].toUpperCase()+prefix.slice(1)+":";
  }

  const resultOptions=(kind,chat)=>({literal:kind==="translation",preserveLines:kind==="document",
    // Copying is local but must still belong to the visible conversation.
    canCopy:()=>state.screen==="chat"&&selected()===chat});
  function codeExtension(language){
    const extensions={javascript:"js",js:"js",typescript:"ts",ts:"ts",python:"py",py:"py",java:"java",kotlin:"kt",kt:"kt",c:"c",h:"h",hpp:"hpp",hxx:"hxx",cxx:"cxx",cpp:"cpp","c++":"cpp",asm:"asm",nasm:"asm",cmake:"cmake",zsh:"zsh",fish:"fish",csharp:"cs","c#":"cs",cs:"cs",fsharp:"fs","f#":"fs",fs:"fs",fsx:"fsx",vb:"vb",go:"go",rust:"rs",rs:"rs",sql:"sql",json:"json",yaml:"yaml",yml:"yaml",xml:"xml",html:"html",css:"css",bash:"sh",sh:"sh",shell:"sh",markdown:"md",md:"md",text:"txt",plaintext:"txt",jsx:"jsx",tsx:"tsx",mjs:"mjs",cjs:"cjs",swift:"swift",ruby:"rb",rb:"rb",php:"php",dart:"dart",lua:"lua",r:"r",racket:"rkt",scala:"scala",groovy:"groovy",gradle:"gradle",toml:"toml",ini:"ini",powershell:"ps1",ps1:"ps1",bat:"bat",batch:"bat",vue:"vue",svelte:"svelte",scss:"scss",sass:"sass",less:"less",dockerfile:"dockerfile",makefile:"mk",latex:"tex",tex:"tex",csv:"csv",tsv:"tsv",diff:"diff",patch:"patch",rst:"rst",properties:"properties",srt:"srt",vtt:"vtt",log:"log"};
    const key=String(language||"").toLowerCase();
    return Object.hasOwn(extensions,key)?extensions[key]:"txt";
  }
  function retainIncomplete(chat,bubble,text,stopped=false){
    if(!chat||!bubble||!hasVisibleName(text))return false;
    const previous=incompleteByThread.get(chat);
    if(previous&&previous!==bubble)previous.remove();
    const reading=captureTextLayout();
    incompleteBubble=bubble;
    bubble.dataset.thread=chat.id;
    incompleteByThread.set(chat,bubble);
    const answer=bubble.querySelector(".session-stream-answer");
    if(answer){
      repaintStreamAnswer(answer,text,resultOptions(bubble.dataset.resultFormat,chat));
    }
    bubble.querySelector(".session-stream-interrupted")?.remove();
    const warning=stopped
      ?"Генерация ответа остановлена. Текст выше неполный и не сохранён."
      :"⚠️ Ответ прервался. Текст выше неполный и не сохранён. Нажмите «Повторить запрос».";
    const notice=make("div","session-stream-interrupted",uiText(warning));
    notice.dataset.warning=warning;bubble.append(notice);
    if(reading&&reading.chat===chat)refreshTextLayout(reading,false);
    return true;
  }
  function appendAnswerEffort(bubble,effort){
    if(!["low","medium","high"].includes(effort))return;
    const level=make("span","session-answer-effort");level.dataset.effort=effort;
    level.textContent=uiText("Выбранный уровень рассуждения")+": "+uiText(REASONS[effort].name);
    bubble.append(level);
  }
  function refreshIncompleteNotice(bubble){
    const notice=bubble?.querySelector(".session-stream-interrupted");
    if(notice?.dataset.warning)notice.textContent=uiText(notice.dataset.warning);
  }
  function clearIncomplete(chat){
    const bubble=chat&&incompleteByThread.get(chat);
    if(bubble){bubble.remove();if(incompleteBubble===bubble)incompleteBubble=null}
    if(chat)incompleteByThread.delete(chat);
  }
  // In-memory UI state only: do not collapse opened questions when answers arrive.
  const expandedPrompts=new Set();
  const pendingAnswerCopies=new WeakSet();
  const forgetExpandedPrompts=chat=>{for(const message of chat.messages)expandedPrompts.delete(message.id)};
  // One deletion path for explicit deletion and discarded private chats.
  function removeSessionThread(chat){
    const index=threads.indexOf(chat);
    if(index<0)return false;
    forgetExpandedPrompts(chat);
    mediaResults.delete(chat);
    editorDrafts.delete(chat);
    if(editorOpen?.chat===chat)closeSideEditor();
    helperDrafts.delete(chat);retryStates.delete(chat);readingPositions.delete(chat);clearIncomplete(chat);
    drafts.delete(chat.id);rejectedComposerDrafts.delete(chat.id);
    for(const message of chat.messages)messageSearchCache.delete(message);
    threads.splice(index,1);
    // Drop the private message contents even if a cancelled request still holds the thread object.
    if(chat.temporary)chat.messages.length=0;
    return true;
  }
  let statusRetryable=false;
  const retryStates=new WeakMap();
  const nextId=()=>String(++serial);
  const uiText=value=>window.KazI18n?.translate?.(value)||value;
  const selected=()=>threads.find(c=>c.id===current)||null;
  function rememberReadingPosition(){
    const chat=selected(),area=$("#mainContent");
    if(!chat||state.screen!=="chat"||$("#chatMessages").dataset.renderedThread!==chat.id)return;
    readingPositions.set(chat,{top:area.scrollTop,following:area.scrollHeight-area.scrollTop-area.clientHeight<130});
  }
  function restoreReadingPosition(){
    const chat=selected(),area=$("#mainContent");
    const position=chat&&readingPositions.get(chat);
    if(chat)area.scrollTop=!position||position.following?area.scrollHeight:position.top;
  }
  const displayThread=c=>{
    const next=c?.id||null;
    const input=$("#messageInput");
    if(current!==next){
      nextChatMemory=null;
      cancelComposerDictation();
      if(mediaCleanup)closeModal();
      closeSideEditor();
      if(input){
        if(current&&threads.some(thread=>thread.id===current)){
          if(input.value)drafts.set(current,input.value);else drafts.delete(current);
        }
        else welcomeDraft=input.value;
      }
      current=next;
      if(input)input.value=next?(drafts.get(next)||""):welcomeDraft;
      resizeInput();
    }
    state.chat=c?c.messages:[];
    state.draftTitle=c?c.title:"Новый чат";
    // A saved chat is never temporary, even if the previous composer was.
    const temporarySetting=$("#sessionTemporary");
    if(c&&temporarySetting)temporarySetting.checked=Boolean(c.temporary);
  };
  // A message may start with indentation or end with an intentional newline.
  // Reject whitespace-only input, but do not silently rewrite valid code/text.
  const composeText=()=>$("#messageInput").value;
  const requestEncoder=new TextEncoder();
  const requestBytes=payload=>requestEncoder.encode(JSON.stringify(payload)).length;
  // Use exactly the same envelope for byte accounting and the actual request.
  const chatPayload=(messages,effort,instructions,model)=>({messages,effort,instructions,...(model?{model}:{})});
  const latestFits=text=>requestBytes(chatPayload([{role:"user",content:text}],state.reason,personalInstructions,selectedTextModel))<=50000;
  function refreshInstructionsSummary(){
    const label=uiText("Применённые инструкции:")+" "+personalInstructions.length+" / 2000";
    const dirty=instructionsPasteRejected||(instructionsDraft!==null&&instructionsDraft!==personalInstructions);
    for(const id of ["sessionInstructionsSummary","sessionInstructionsState"]){
      const el=$("#"+id);if(!el)continue;
      el.textContent=label+(dirty?" · "+uiText("Есть неприменённые изменения"):"");
    }
  }
  function showStatus(text,quota=false,retryable=false,remember=true){
    const banner=$("#statusBanner");
    // Keep the incident identifier separate so the status and its label can
    // be localized without modifying the identifier itself.
    const incident=/^(.*) Код ошибки: ([a-f0-9]{12})$/su.exec(text);
    if(incident)banner.replaceChildren(document.createTextNode(incident[1]),document.createTextNode(" Код ошибки: "),document.createTextNode(incident[2]));
    else banner.textContent=text;
    if(!retryable)retryAnswerId=null;
    statusRetryable=Boolean(text&&retryable);
    const chat=selected();
    if(remember&&chat){
      if(statusRetryable)retryStates.set(chat,{text,quota,replaceId:retryAnswerId,lastId:chat.messages.at(-1)?.id});
      else retryStates.delete(chat);
    }
    banner.classList.toggle("is-quota",quota);
    banner.hidden=!text||state.screen!=="chat";
    const retry=$("#sessionRetry");
    if(retry)retry.hidden=!statusRetryable||state.screen!=="chat";
  }
  function rememberNavigationRetry(){
    const chat=selected(),last=chat?.messages.at(-1);
    if(!abort||!chat||chat.temporary||pending!==chat.id||!last)return;
    if(pendingReplaceId?last.id!==pendingReplaceId:last.role!=="user")return;
    // Leaving a saved conversation cancels its request, but must not erase
    // text already received. It remains a separate, explicitly incomplete preview.
    retainIncomplete(chat,activeStreamingBubble,activeStreamText,true);
    retryStates.set(chat,{text:"Генерация ответа остановлена.",quota:false,replaceId:pendingReplaceId,lastId:last.id});
  }
  function restoreChatRetry(chat){
    const saved=retryStates.get(chat);
    if(!saved||saved.lastId!==chat.messages.at(-1)?.id){retryStates.delete(chat);showStatus("");return}
    retryAnswerId=saved.replaceId;
    showStatus(saved.text,saved.quota,true,false);
  }
  const baseResizeInput=resizeInput;
  function focusAfterRequest(stop,chat){
    // Never steal focus from a draft, settings, another chat or a rich answer.
    if(document.activeElement!==stop||state.screen!=="chat"||selected()!==chat)return;
    const viewport=$("#mainContent"),top=viewport.scrollTop;
    const reading=viewport.scrollHeight-top-viewport.clientHeight>140;
    const retry=$("#sessionRetry");
    if(retry&&!retry.hidden&&!retry.disabled)retry.focus({preventScroll:true});
    else $("#messageInput").focus({preventScroll:true});
    if(reading)viewport.scrollTop=top;
    else viewport.scrollTop=viewport.scrollHeight;
  }
  function refreshRetryControls(){
    const stop=$("#sessionStop");
    if(stop){
      const effort=abort&&REASONS[stop.dataset.effort];
      if(effort){const label=uiText("Выбранный уровень рассуждения")+": "+uiText(effort.name);stop.setAttribute("aria-description",label);stop.title=label}
      else{stop.removeAttribute("aria-description");stop.removeAttribute("data-effort");stop.removeAttribute("title")}
    }
    const nextEffort=uiText("Выбранный уровень рассуждения")+": "+uiText(REASONS[state.reason].name);
    const retry=$("#sessionRetry");
    if(retry){
      retry.disabled=Boolean(abort)||composerComposing;
      retry.title=abort?uiText("Дождитесь завершения текущего запроса."):nextEffort;
      if(retry.disabled)retry.removeAttribute("aria-description");
      else retry.setAttribute("aria-description",nextEffort);
    }
    for(const control of document.querySelectorAll('#chatMessages [data-session="refine-tool-answer"]'))control.disabled=Boolean(abort)||composerComposing;
    for(const control of document.querySelectorAll('#chatMessages [data-session="retry-answer"]')){
      const eligible=control.dataset.retryEligible==="true";
      control.disabled=Boolean(abort)||composerComposing||!eligible;
      control.title=!eligible?uiText("Повторить можно только последний ответ.")
        :abort?uiText("Дождитесь завершения текущего запроса."):control.disabled?"":nextEffort;
      if(control.disabled)control.removeAttribute("aria-description");
      else control.setAttribute("aria-description",nextEffort);
    }
  }
  function refreshComposerValidation(){
    const rejected=rejectedComposerDrafts.has(current),input=$("#messageInput");
    if(rejected)input.setAttribute("aria-invalid","true");else input.removeAttribute("aria-invalid");
    if(abort||dictationJob||composerComposing||rejected||emptyToolRevision(input.value)||(allowRemote()&&!hasVisibleName(input.value)))$("#sendButton").disabled=true;
  }
  resizeInput=function(){baseResizeInput();refreshComposerValidation();refreshRetryControls()};
  const baseRenderChat=renderChat;
  const baseRenderTools=renderTools;
  const baseShowScreen=showScreen;
  const baseShowFeature=showFeature;
  const baseToggleTheme=toggleTheme;
  // A name containing only default-ignorable Unicode controls looks empty.
  // Validate its visible portion, but keep the original user text unchanged.
  const hasVisibleName=value=>Boolean(value.normalize("NFKC")
    .replace(/\p{Default_Ignorable_Code_Point}/gu,"").trim());
  const hasVisibleAnswer=value=>typeof value==="string"&&hasVisibleName(value);
  // Count whole visible symbols including emoji sequences in older browsers.
  const shortText=(value,max)=>{
    // Stop scanning the input after the title limit, rather than collecting
    // thousands of Unicode segments for a 55-symbol chat name.
    let title="",count=0;
    for(const {segment} of textSegments(value)){
      if(count>=max)break;
      title+=segment;count++;
    }
    return title;
  };
  const safeExportName=name=>{
    const cleaned=name.normalize("NFKC")
      // Remove filename controls only, never edit the exported conversation.
      .replace(/[\\/:*?"<>|\x00-\x1f\x7f-\x9f\u00ad\u034f\u061c\u180e\u200b\u200e\u200f\u2028\u2029\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/gi,"")
      .replace(/\p{Default_Ignorable_Code_Point}/gu,symbol=>
        /[\u200c\u200d\ufe00-\ufe0f\u{e0100}-\u{e01ef}\u{e0020}-\u{e007f}]/u.test(symbol)?symbol:"")
      .trim().replace(/^\.+/,"");
    // Filesystems often limit names to 255 UTF-8 bytes. Leave room for both
    // "Kaz-AI-project-" and ".txt", without splitting emoji or accents.
    const encoder=new TextEncoder();
    let result="",bytes=0,count=0;
    for(const {segment} of textSegments(cleaned)){
      const size=encoder.encode(segment).length;
      if(bytes+size>180||count>=70)break;
      result+=segment;bytes+=size;count++;
    }
    return result.replace(/[. ]+$/u,"")||"chat";
  };
  // Build each transcript as Blob parts. Even one huge conversation no longer
  // needs a second complete JavaScript string or a mapped array of all messages.
  const isExportable=chat=>Boolean(chat&&!chat.temporary&&chat.messages.length&&threads.includes(chat));
  const exportableChats=()=>threads.filter(chat=>!chat.temporary&&(chat.messages.length||mediaResults.get(chat)?.length));
  const exportParts=c=>{
    const lang=window.KazI18n?.language||"ru";
    const labels={
      ru:{note:"Экспорт текущей переписки (без сохранения в облаке)",user:"Вы: "},
      en:{note:"Current conversation export (not saved to the cloud)",user:"You: "},
      kk:{note:"Ағымдағы әңгіме экспорты (бұлтта сақталмайды)",user:"Сіз: "},
      pt:{note:"Exportação da conversa atual (não salva na nuvem)",user:"Você: "},
      es:{note:"Exportación de la conversación actual (no guardada en la nube)",user:"Tú: "},
      fr:{note:"Export de la conversation actuelle (non enregistré dans le cloud)",user:"Vous : "},
      ar:{note:"تصدير المحادثة الحالية (غير محفوظة في السحابة)",user:"أنت: "},
      zh:{note:"当前对话导出（未保存到云端）",user:"你："},
      ko:{note:"현재 대화 내보내기 (클라우드에 저장되지 않음)",user:"사용자: "},
      ja:{note:"現在の会話をエクスポート（クラウドには保存されません）",user:"あなた: "},
      de:{note:"Export der aktuellen Unterhaltung (nicht in der Cloud gespeichert)",user:"Sie: "},
      it:{note:"Esportazione della conversazione attuale (non salvata nel cloud)",user:"Tu: "},
      tr:{note:"Mevcut sohbet dışa aktarımı (buluta kaydedilmez)",user:"Siz: "},
      pl:{note:"Eksport bieżącej rozmowy (nie zapisano w chmurze)",user:"Ty: "},
      hi:{note:"वर्तमान बातचीत निर्यात (क्लाउड में सहेजी नहीं गई)",user:"आप: "},
      vi:{note:"Xuất cuộc trò chuyện hiện tại (không lưu trên đám mây)",user:"Bạn: "},
      id:{note:"Ekspor percakapan saat ini (tidak disimpan di cloud)",user:"Anda: "}
    }[lang]||{note:"Current conversation export (not saved to the cloud)",user:"You: "};
    const parts=["Kaz AI — ",c.title,"\n",labels.note,"\n"];
    for(const m of c.messages){
      parts.push("\n",m.role==="assistant"?"Kaz AI: ":labels.user,m.content,"\n");
    }
    for(const entry of mediaResults.get(c)||[]){
      parts.push("\n",uiText("Мультимедиа в этой переписке"),": ",uiText(entry.label),"\n",entry.prompt||"","\n",entry.text||uiText("Изображение скачивается отдельно."),"\n");
    }
    return parts;
  };
  function download(name,body,mime){
    // Blob accepts parts directly. Keep the original transcript unmodified.
    // A blocked download must not be reported as successfully saved.
    let url=null,link=null;
    try{
      const blob=new Blob([mime.startsWith("text/plain")?"\uFEFF":"",...(Array.isArray(body)?body:[body])],{type:mime});
      url=URL.createObjectURL(blob);
      link=document.createElement("a");link.href=url;link.download=name;
      document.body.append(link);link.click();
      setTimeout(()=>{try{URL.revokeObjectURL(url)}catch{}},30000);
      return true;
    }catch{
      if(url)try{URL.revokeObjectURL(url)}catch{}
      notify("Не удалось подготовить файл для скачивания. Попробуйте ещё раз.");
      return false;
    }finally{link?.remove()}
  }
  // Adapt session dialogs to a keyboard-reduced visual viewport, not
  // to pinch zoom. Retain each dialog’s agreed normal geometry.
  function updateSessionDialogViewport(){
    const overlay=$("#sessionOverlay"),viewport=window.visualViewport;
    if(!overlay)return;
    const active=!overlay.hidden&&viewport&&Math.abs(viewport.scale-1)<0.01&&viewport.height<window.innerHeight-40;
    overlay.classList.toggle("is-keyboard-viewport",Boolean(active));
    if(active){
      overlay.style.setProperty("--kaz-keyboard-top",Math.max(0,viewport.offsetTop)+"px");
      overlay.style.setProperty("--kaz-keyboard-height",Math.max(1,viewport.height)+"px");
      // Keep the focused control reachable when the software keyboard opens.
      const dialog=overlay.querySelector(".session-dialog"),focus=document.activeElement;
      if(dialog?.contains(focus)){
        const area=dialog.getBoundingClientRect(),control=focus.getBoundingClientRect();
        if(control.top<area.top+8)dialog.scrollTop+=control.top-area.top-8;
        else if(control.bottom>area.bottom-8){
          const available=area.height-16;
          dialog.scrollTop+=control.height>available
            ?Math.max(0,control.top-area.top-8)
            :control.bottom-area.bottom+8;
        }
      }
    }
    else{overlay.style.removeProperty("--kaz-keyboard-top");overlay.style.removeProperty("--kaz-keyboard-height")}
  }
  // When a software keyboard resizes only the visual viewport, the fixed
  // height shell must follow it while the composer is focused. Do not
  // interfere with pinch zoom, modal dialogs or the normal desktop layout.
  function updateComposerViewport(){
    const shell=$(".app-shell"),viewport=window.visualViewport;
    if(!shell)return;
    const active=Boolean(viewport&&Math.abs(viewport.scale-1)<.01&&viewport.height<window.innerHeight-40
      &&(state.screen==="chat"||state.screen==="welcome")
      &&$("#sessionOverlay")?.hidden&&$("#modalOverlay")?.hidden&&$("#googleOverlay")?.hidden
      &&$("#composerRegion")?.contains(document.activeElement));
    const height=active?Math.max(1,viewport.height)+"px":"";
    const top=active?Math.max(0,viewport.offsetTop)+"px":"";
    if(shell.classList.contains("is-composer-keyboard-viewport")===active
      &&shell.style.getPropertyValue("--kaz-composer-viewport-height")===height
      &&shell.style.getPropertyValue("--kaz-composer-viewport-top")===top)return;
    const position=captureTextLayout();
    shell.classList.toggle("is-composer-keyboard-viewport",active);
    if(active){
      shell.style.setProperty("--kaz-composer-viewport-height",height);
      shell.style.setProperty("--kaz-composer-viewport-top",top);
    }else{
      shell.style.removeProperty("--kaz-composer-viewport-height");
      shell.style.removeProperty("--kaz-composer-viewport-top");
    }
    resizeInput();
    if(position)refreshTextLayout(position,false);
  }
  function openDialog(title,paragraph="",build,kind=""){
    cancelComposerDictation();
    modalReturn=document.activeElement;
    const overlay=$("#sessionOverlay");const titleEl=$("#sessionTitle"),body=$("#sessionBody");
    refreshSessionDialog=()=>{};saveDialogPosition=()=>{};
    overlay.dataset.dialog=kind;
    titleEl.textContent=title;body.replaceChildren();
    if(paragraph)body.append(make("p","session-help",paragraph));
    if(build)build(body);
    overlay.hidden=false;
    updateSessionDialogViewport();
    const focus=Array.from(body.querySelectorAll("input,textarea,select,button"))
      .find(el=>!el.disabled&&!el.hidden&&el.getClientRects().length)||$("#sessionClose");
    focus.focus();
  }
  function closeDialog(){
    const previous=modalReturn;
    const overlay=$("#sessionOverlay");
    // Save the editor position before the dialog becomes hidden.
    if(overlay.dataset.dialog==="instructions"&&!overlay.hidden){
      const area=$("#sessionBody textarea");
      if(area)instructionsEditorPosition={start:area.selectionStart,end:area.selectionEnd,direction:area.selectionDirection,top:area.scrollTop};
    }
    if(!overlay.hidden)saveDialogPosition();
    overlay.hidden=true;delete overlay.dataset.dialog;updateSessionDialogViewport();refreshSessionDialog=()=>{};saveDialogPosition=()=>{};
    $("#sessionBody").replaceChildren();
    $("#sessionTitle").textContent="";
    // Editing chats/projects rebuilds their buttons. Restore focus to the same
    // action and item when it still exists, rather than jumping to the page top.
    const scope=state.screen==="projects"?"#projectsWorkspace"
      :state.screen==="history"?"#historyList":state.screen==="tools"?"#toolGroups":null;
    const action=previous?.dataset?.session;
    const id=previous?.dataset?.id;
    // A background response or locale change may replace the original button.
    // Prefer the same list (including the sidebar) rather than another copy.
    const originalScope=previous?.classList.contains("session-recent")?"#recentChats":scope;
    const feature=previous?.dataset?.feature;
    const matching=originalScope&&action?Array.from(document.querySelectorAll(originalScope+" [data-session]"))
      .find(el=>el.dataset.session===action&&el.dataset.id===id)
      :scope==="#toolGroups"&&feature?Array.from(document.querySelectorAll("#toolGroups [data-feature]")).find(el=>el.dataset.feature===feature):null;
    const fallback=state.screen==="projects"
      ?$("#projectsWorkspace [data-session='new-project']")
      :state.screen==="history" ?$("#historySearch"):$("#messageInput");
    const visible=element=>element?.isConnected&&!element.disabled&&!element.closest("[hidden]")
      &&element.getClientRects().length>0&&typeof element.focus==="function";
    if(visible(previous))previous.focus({preventScroll:true});
    else if(visible(matching))matching.focus({preventScroll:true});
    else if(visible(fallback))fallback.focus({preventScroll:true});
    else $("#messageInput")?.focus({preventScroll:true});
    modalReturn=null;
  }
  const addButtons=(target,items)=>{
    const actions=make("div","session-actions");
    for(const item of items){
      const label=item.label.startsWith("＋ ")?"＋ "+uiText(item.label.slice(2)):uiText(item.label);
      actions.append(button(label,item.action,item.id,item.className||"session-button"));
    }
    target.append(actions);
  };
  function sessionNewChat(temporary=false,allowDiscard=false,privacyChanged=false){
    cancelComposerDictation();
    // An accidental New Chat click must not destroy an unsent welcome or
    // temporary conversation draft. Saved-chat drafts are kept separately.
    const input=$("#messageInput");
    const previous=selected();
    if(composerComposing&&!allowDiscard){
      showScreen(previous?"chat":"welcome");input.focus();return;
    }
    if(!allowDiscard&&input?.value.length&&(!previous||previous.temporary)){
      notify("В поле сообщения есть черновик. Сначала отправьте или очистите его.");
      // Reveal the unsent draft when New Chat was pressed from another screen.
      const destination=selected()?"chat":"welcome";
      if(state.screen!==destination)showScreen(destination);
      input.focus();
      return;
    }
    if(mediaCleanup)closeModal();
    rememberReadingPosition();
    rememberNavigationRetry();
    cancelAttempt(abort,"navigation");
    abort=null;pending=null;pendingReplaceId=null;
    activeStreamingBubble?.remove();activeStreamingBubble=null;activeStreamText="";
    incompleteBubble?.remove();incompleteBubble=null;
    if(allowDiscard)composerComposing=false;
    $("#sessionStop").hidden=true;
    for(let i=threads.length-1;i>=0;i--)if(threads[i].temporary)removeSessionThread(threads[i]);
    if(current&&threads.some(thread=>thread.id===current)){
      if($("#messageInput").value)drafts.set(current,$("#messageInput").value);
      else drafts.delete(current);
    }
    // Reopening the same empty welcome composer is not a new conversation.
    // Keep unsent tool drafts there, but never carry them across privacy modes.
    const sameWelcome=!previous&&!allowDiscard&&!privacyChanged&&Boolean($("#sessionTemporary")?.checked)===temporary;
    closeSideEditor();
    welcomeDraft="";rejectedComposerDrafts.delete(null);if(!sameWelcome){welcomeHelperDrafts.clear();welcomeEditor=null;}
    current=null;
    state.chat=[];state.draftTitle="Новый чат";
    $("#messageInput").value="";
    $("#sendButton").disabled=true;
    const temp=$("#sessionTemporary");if(temp)temp.checked=temporary;
    showStatus("");
    renderHistory();renderChat();showScreen("welcome");
    resizeInput();$("#messageInput").focus();
    if(temporary)notify("Временный чат не будет добавлен в историю.");
  }
  function newThread(firstMessage){
    const initialHelpers=new Map(welcomeHelperDrafts);
    welcomeHelperDrafts.clear();
    const temporary=Boolean($("#sessionTemporary")?.checked);
    // Never cut a surrogate pair in half when the first message contains emoji.
    const candidate=shortText(firstMessage.replace(/^[\s\p{Default_Ignorable_Code_Point}]+/u,""),55);
    const title=hasVisibleName(candidate)?candidate:"Новый чат";
    const chat={id:nextId(),title,
      messages:[],pinned:false,projectId:null,temporary};
    if(initialHelpers.size)helperDrafts.set(chat,initialHelpers);
    if(welcomeEditor&&welcomeEditor.privacy===temporary)editorDrafts.set(chat,welcomeEditor);
    welcomeEditor=null;
    touchChat(chat);threads.unshift(chat);displayThread(chat);
    return chat;
  }
  // Match equivalent Unicode spellings while highlighting the exact original text.
  // Cache the grapheme segmenter so repeated searches don't rebuild it for every match.
  const graphemes=typeof Intl.Segmenter==="function"
    ?new Intl.Segmenter(undefined,{granularity:"grapheme"}):null;
  function* textSegments(value){
    if(graphemes){yield* graphemes.segment(value);return}
    // Conservative fallback, not a complete Unicode segmentation algorithm.
    let combined="",startIndex=0,offset=0,regionalCount=0;
    for(const symbol of value){
      const extender=/\p{M}|\p{Emoji_Modifier}/u.test(symbol)||symbol==="\u200d";
      const regional=/\p{Regional_Indicator}/u.test(symbol);
      const attaches=combined&&(extender||combined.endsWith("\u200d")||(regional&&regionalCount===1));
      if(combined&&!attaches){
        yield {segment:combined,index:startIndex};
        combined="";regionalCount=0;
      }
      if(!combined)startIndex=offset;
      combined+=symbol;offset+=symbol.length;
      if(regional)regionalCount++;
      else if(!extender)regionalCount=0;
    }
    if(combined)yield {segment:combined,index:startIndex};
  }
  function findTextMatch(text,query){
    const fold=value=>value.normalize("NFKC").toLocaleLowerCase()
      .replace(/\u0307/g,"").replace(/\u03c2/g,"\u03c3").replace(/ё/g,"е");
    const needle=fold(query);
    if(!needle)return null;
    const folded=fold(text);
    const start=folded.indexOf(needle);
    if(start<0)return null;
    // Equal lengths can still hide an expansion and contraction at different
    // offsets; joined emoji also must be highlighted as whole visible symbols.
    const complex=text.normalize("NFKC")!==text
      || /[\u200d\uFE0E\uFE0F]|\p{M}|\p{Emoji_Modifier}|\p{Regional_Indicator}/u.test(text);
    if(!complex&&folded.length===text.length)return {start,end:start+needle.length};
    const starts=[],ends=[];
    const append=(symbol,offset)=>{
      const end=offset+symbol.length;
      const normalized=fold(symbol);
      for(let n=0;n<normalized.length;n++){starts.push(offset);ends.push(end)}
      if(!normalized&&ends.length)ends[ends.length-1]=end;
    };
    for(const {segment,index} of textSegments(text)){
      append(segment,index);
      if(ends.length>=start+needle.length)break;
    }
    if(start+needle.length>ends.length)return null;
    return {start:starts[start],end:ends[start+needle.length-1]};
  }
  // Assistant Markdown markers are not visible to users. Search the same
  // words they read, while mapping matches back to the original export text.
  // Cache only the last search per message, and invalidate on regenerated text.
  // WeakMap entries disappear with the message; nothing is stored on disk.
  const messageSearchCache=new WeakMap();
  function findMessageMatch(message,query){
    const cached=messageSearchCache.get(message);
    if(cached&&cached.query===query&&cached.content===message.content&&cached.role===message.role&&cached.resultFormat===message.resultFormat)return cached.range;
    const range=computeMessageMatch(message,query);
    messageSearchCache.set(message,{query,content:message.content,role:message.role,resultFormat:message.resultFormat,range});
    return range;
  }
  function computeMessageMatch(message,query){
    const direct=findTextMatch(message.content,query);
    // Translation output is displayed literally; Markdown marker removal
    // must not fabricate search hits that are absent from the visible text.
    if(direct||message.role!=="assistant"||message.resultFormat==="translation")return direct;
    const source=message.content;
    // Avoid creating one large offset array per character of an AI reply.
    if(!/[*_~\x60]/u.test(source))return null;
    const markerSize=i=>{
      if(source.startsWith("**",i)||source.startsWith("__",i)
        ||source.startsWith("~~",i))return 2;
      if(source.charCodeAt(i)===96)return 1;
      if(source[i]==="*"||source[i]==="_"){
        const before=source[i-1]||"",after=source[i+1]||"";
        const opening=(!before||/[\s([{]/u.test(before))&&!!after&&!/\s/u.test(after);
        const closing=!!before&&!/\s/u.test(before)
          &&(!after||/[\s.,!?)}\]]/u.test(after));
        if(opening||closing)return 1;
      }
      return 0;
    };
    let visible="";
    for(let i=0;i<source.length;){
      const skip=markerSize(i);
      if(skip){i+=skip;continue}
      visible+=source[i++];
    }
    const found=findTextMatch(visible,query);
    if(!found)return null;
    // Map only the matched range back to original UTF-16 indices.
    let position=0,start=-1,end=-1;
    for(let i=0;i<source.length&&position<found.end;){
      const skip=markerSize(i);
      if(skip){i+=skip;continue}
      if(position===found.start)start=i;
      i++;position++;
      if(position===found.end)end=i;
    }
    return start>=0&&end>start?{start,end}:null;
  }
  function searchExcerptBounds(text,range){
    let from=Math.max(0,range.start-38),to=Math.min(text.length,range.end+46);
    for(const {segment,index} of textSegments(text)){
      const end=index+segment.length;
      if(index<from&&from<end)from=index;
      if(index<to&&to<end)to=end;
      if(index>=to)break;
    }
    return {from,to};
  }
  // Rebuilding lists must not drop keyboard focus when a reply arrives.
  function captureListFocus(...roots){
    const focused=document.activeElement;
    const root=roots.find(node=>node?.contains(focused));
    if(!root||!focused?.dataset.session)return ()=>{};
    const {session,id}=focused.dataset;
    return ()=>{
      const replacement=Array.from(root.querySelectorAll("[data-session]"))
        .find(el=>el.dataset.session===session&&el.dataset.id===id);
      if(replacement?.getClientRects().length&&!replacement.disabled){
        replacement.focus({preventScroll:true});
      }else if(root.id==="historyList"&&state.screen==="history"){
        // A changed filter or removed row must not strand keyboard focus on body.
        $("#historySearch")?.focus({preventScroll:true});
      }
    };
  }
  function refreshExportSummary(){
    const summary=$("#sessionExportSummary");
    if(!summary)return;
    const saved=exportableChats();
    const count=saved.reduce((total,chat)=>total+chat.messages.length,0);
    summary.textContent=uiText("Переписок для экспорта:")+" "+saved.length+" · "+uiText("Сообщений:")+" "+count;
  }
  const pinnedFirst=(a,b)=>Number(b.pinned)-Number(a.pinned)||newestFirst(a,b);
  function renderSessionHistory(){
    const list=$("#historyList"),recent=$("#recentChats"),summary=$("#historySearchSummary");
    const viewport=$("#mainContent"),listScrollTop=viewport.scrollTop;
    const restoreFocus=captureListFocus(list,recent);
    list.replaceChildren();recent.replaceChildren();
    const query=($("#historySearch").value||"").trim();
    const value=query.toLocaleLowerCase();
    const saved=threads.filter(c=>!c.temporary).sort(pinnedFirst);
    // Cache the matching message index for this render. Previously every
    // message was searched once for filtering and again for the snippet.
    const matchingMessage=new Map();
    const matchingTitle=new Map();
    const shown=saved.filter(c=>{
      if(!value)return true;
      const titleMatch=findTextMatch(c.title,query);
      matchingTitle.set(c.id,titleMatch);
      let index=-1,range=null;
      for(let i=0;i<c.messages.length;i++){
        const found=findMessageMatch(c.messages[i],query);
        if(found){index=i;range=found;break}
      }
      matchingMessage.set(c.id,{index,range});
      return Boolean(titleMatch)||index>=0;
    });
    if(summary){
      const lang=window.KazI18n?.language||"ru";
      const separator=lang==="ru"?" из ":lang==="en"?" of ":" / ";
      summary.textContent=value
        ?uiText("Найдено переписок:")+" "+shown.length+separator+saved.length
        :uiText("Переписок в текущей вкладке:")+" "+saved.length;
    }
    const clearButton=$("#sessionClearSearch");
    if(clearButton){
      clearButton.hidden=!$("#historySearch").value;
      clearButton.textContent=uiText("Очистить");
      clearButton.setAttribute("aria-label",uiText("Очистить поиск переписок"));
    }
    if(!shown.length){
      const empty=make("div","empty-card");
      empty.append(make("h2","",uiText(value?"Совпадений не найдено":"Пока нет чатов")),
        make("p","",uiText(value?"Попробуйте другое слово. Недавние чаты слева остаются доступны.":"История доступна, пока открыта эта вкладка. После обновления страницы разговоры исчезнут.")));
      list.append(empty);
    }
    function highlighted(target,text,range=value?findTextMatch(text,query):null){
      if(!range){target.textContent=text;return}
      target.append(document.createTextNode(text.slice(0,range.start)),
        make("mark","session-search-hit",text.slice(range.start,range.end)),
        document.createTextNode(text.slice(range.end)));
    }
    for(const c of shown){
      const card=make("div","session-chat-row"+(c.id===current?" active":""));
      const name=button("","open-chat",c.id,"session-chat-name");
      const matchIndex=value?(matchingMessage.get(c.id)?.index??-1):-1;
      if(matchIndex>=0)name.dataset.matchIndex=String(matchIndex);
      name.setAttribute("aria-label",uiText(c.pinned?"Закреплённый чат":"Открыть чат")+": "+c.title);
      if(c.id===current)name.setAttribute("aria-current","true");
      if(c.pinned)name.append(make("span","session-pin","📌 "));
      const label=make("span","session-chat-label");
      label.dir="auto";
      highlighted(label,c.title,value?matchingTitle.get(c.id):null);
      name.append(label);
      card.append(name);
      if(value){
        const matched=matchIndex>=0?c.messages[matchIndex]:null;
        if(matched){
          const range=matchingMessage.get(c.id).range;
          const {from,to}=searchExcerptBounds(matched.content,range);
          const snippet=make("div","session-search-snippet");
          snippet.dir="auto";
          if(from)snippet.append(document.createTextNode("…"));
          highlighted(snippet,matched.content.slice(from,to),
            {start:range.start-from,end:range.end-from});
          if(to<matched.content.length)snippet.append(document.createTextNode("…"));
          card.append(snippet);
        }
      }
      const ops=make("div","session-chat-ops");
      const chatAction=(label,action,css)=>{
        const control=button(uiText(label),action,c.id,css||"session-button");
        control.setAttribute("aria-label",uiText(label)+": "+c.title);
        return control;
      };
      const pin=chatAction(c.pinned?"Открепить":"Закрепить","pin-chat");
      pin.setAttribute("aria-pressed",String(Boolean(c.pinned)));
      ops.append(pin,
        chatAction("Название","rename-chat"),
        chatAction("Проект","assign-chat"),
        chatAction("Скачать","export-chat"),
        chatAction("Удалить","delete-chat","session-button session-danger")
      );
      card.append(ops);list.append(card);
    }
    for(const c of saved.slice(0,6)){
      const entry=button((c.pinned?"📌 ":"")+c.title,"open-chat",c.id,"recent-item session-recent");
      entry.dir="auto";
      if(c.id===current)entry.setAttribute("aria-current","true");
      entry.setAttribute("aria-label",uiText(c.pinned?"Закреплённый чат":"Открыть чат")+": "+c.title);
      recent.append(entry);
    }
    if(!saved.length)recent.append(make("div","sidebar-empty",uiText("Нет переписок")));
    refreshExportSummary();
    if(state.screen==="history")viewport.scrollTop=listScrollTop;
    restoreFocus();
  }
  // Keep long user prompts compact without changing their saved or submitted text.
  // Measure the real rendered lines, not a character count (works on narrow screens).
  // Use the same 17-language UI dictionary as other chat controls.
  // This also avoids showing English buttons in an otherwise localized session.
  const promptLabel=expanded=>uiText(expanded?"Свернуть":"Показать полностью");
  function updateLongPromptButtons(){
    if(state.screen!=="chat")return;
    for(const bubble of document.querySelectorAll("#chatMessages .message-user")){
      const text=bubble.querySelector(":scope > .session-user-text");
      const toggle=bubble.querySelector(":scope > .session-message-expand");
      if(!text||!toggle)continue;
      // Updating labels must not collapse an already expanded prompt.
      const expanded=toggle.getAttribute("aria-expanded")==="true";
      const label=promptLabel(expanded);
      toggle.querySelector("span").textContent=label;
      toggle.setAttribute("aria-label",label);
      if(expanded)continue;
      // scrollHeight is the uncropped text height. Hidden pages have no dimensions.
      toggle.hidden=!(text.scrollHeight>text.clientHeight+2);
    }
  }
  let promptMeasureFrame=0;
  const measureLongPrompts=()=>{
    if(promptMeasureFrame)return;
    promptMeasureFrame=requestAnimationFrame(()=>{promptMeasureFrame=0;updateLongPromptButtons()});
  };
  window.addEventListener("resize",measureLongPrompts);
  if(typeof ResizeObserver==="function"){
    let previousWidth=-1;
    const observer=new ResizeObserver(entries=>{
      const width=entries[0]?.contentRect.width;
      if(!Number.isFinite(width)||Math.abs(width-previousWidth)<1)return;
      previousWidth=width;measureLongPrompts();
      if(state.screen==="chat"||state.screen==="welcome")resizeInput();
    });
    const area=$("#mainContent");if(area)observer.observe(area);
  }
  // Retain the reader's current message when fonts change, or follow the bottom if already there.
  function captureTextLayout(){
    const chat=selected(),area=$("#mainContent");
    if(state.screen!=="chat"||!chat||!area)return null;
    const top=area.getBoundingClientRect().top;
    const following=area.scrollHeight-area.scrollTop-area.clientHeight<130;
    const bubble=Array.from($("#chatMessages").children).find(el=>el.getBoundingClientRect().bottom>top);
    const rect=bubble?.getBoundingClientRect();
    return {chat,following,bubble,messageId:bubble?.dataset.messageId,top:area.scrollTop,offset:rect?rect.top-top:0,
      fraction:rect&&rect.top<top&&rect.height>0?Math.min(1,(top-rect.top)/rect.height):0};
  }
  function refreshTextLayout(position,proportional=true){
    updateLongPromptButtons();
    const area=$("#mainContent");
    if(!position||!area||state.screen!=="chat"||selected()!==position.chat)return;
    if(position.following){area.scrollTop=area.scrollHeight;return}
    const transcript=$("#chatMessages");
    const anchor=position.bubble?.isConnected&&transcript.contains(position.bubble)?position.bubble
      :position.messageId?Array.from(transcript.children).find(el=>el.dataset.messageId===position.messageId):null;
    if(anchor){
      const rect=anchor.getBoundingClientRect(),top=area.getBoundingClientRect().top;
      const offset=proportional&&position.offset<0?-position.fraction*rect.height:position.offset;
      area.scrollTop+=rect.top-top-offset;
    }else area.scrollTop=position.top;
  }
  // Retain the visible message during the existing desktop sidebar transition.
  // User scrolling, pointer interaction or a new transcript takes precedence.
  let cancelSidebarReading=()=>{};
  function preserveSidebarReading(){
    cancelSidebarReading();
    const position=captureTextLayout();
    if(!position)return null;
    const area=$("#mainContent"),transcript=$("#chatMessages");
    const last=transcript.lastElementChild;
    let frame=0,finished=false;
    const events=["wheel","touchstart","pointerdown","keydown"];
    const cancel=()=>{
      if(finished)return;
      finished=true;cancelAnimationFrame(frame);
      for(const name of events)document.removeEventListener(name,cancel,true);
    };
    cancelSidebarReading=cancel;
    for(const name of events)document.addEventListener(name,cancel,true);
    return ()=>{
      const started=performance.now();
      const tick=()=>{
        if(finished)return;
        if(state.screen!=="chat"||selected()!==position.chat||transcript.lastElementChild!==last||!position.bubble?.isConnected){cancel();return}
        refreshTextLayout(position);
        if(performance.now()-started<300)frame=requestAnimationFrame(tick);
        else cancel();
      };
      frame=requestAnimationFrame(tick);
    };
  }
  function scrollChatToBottom(){
    const area=$("#mainContent");
    if(!area||state.screen!=="chat")return;
    area.scrollTop=area.scrollHeight;
    // Ensure screen visibility, bubble layout and expanding text are finalized.
    const thread=current;
    requestAnimationFrame(()=>{
      if(state.screen==="chat"&&current===thread)area.scrollTop=area.scrollHeight;
    });
  }
  // Rich answer controls and expanded prompts are not delegated session actions.
  // Keep their focus and horizontal reading position on a same-chat redraw.
  const richControlSelectors=[".session-message-expand",".answer-code-copy:not(.answer-code-download)",".answer-code-download",".answer-code-block pre",".answer-table-scroll", "pre.answer-plain-fallback[tabindex]"];
  function captureRichFocus(root,resolveRoot=()=>root){
    const active=document.activeElement;
    if(!active||!root.contains(active))return null;
    const selector=richControlSelectors.find(value=>active.matches(value));
    if(!selector)return null;
    const index=Array.from(root.querySelectorAll(selector)).indexOf(active);
    if(index<0)return null;
    const offset=active.scrollLeft,tag=active.tagName,css=active.className;
    return ()=>{
      // Do not steal focus from an element the user chose while reading.
      if(document.activeElement!==active&&document.activeElement!==document.body)return;
      const next=resolveRoot()?.querySelectorAll(selector)[index];
      if(next&&next.tagName===tag&&next.className===css&&!next.hidden&&!next.disabled&&next.getClientRects().length){
        next.scrollLeft=offset;next.focus({preventScroll:true});
      }
    };
  }
  function captureTranscriptFocus(transcript){
    const active=document.activeElement;
    const bubble=active?.closest?.("[data-message-id]");
    if(!bubble||!transcript.contains(bubble))return captureListFocus(transcript);
    const id=bubble.dataset.messageId;
    return captureRichFocus(bubble,()=>Array.from(transcript.children).find(el=>el.dataset.messageId===id))||captureListFocus(transcript);
  }
  const scrollableAnswerSelector=".answer-code-block pre,.answer-table-scroll,pre.answer-plain-fallback[tabindex],.answer-math-block";
  function captureRichScroll(root,resolveRoot=()=>root){
    const positions=Array.from(root.querySelectorAll(scrollableAnswerSelector))
      .map((el,index)=>({index,left:el.scrollLeft,top:el.scrollTop,tag:el.tagName,css:el.className}))
      .filter(item=>item.left!==0||item.top!==0);
    if(!positions.length)return ()=>{};
    return ()=>{
      const controls=resolveRoot()?.querySelectorAll(scrollableAnswerSelector);
      for(const item of positions){
        const el=controls?.[item.index];
        if(el&&el.tagName===item.tag&&el.className===item.css){
          el.scrollLeft=item.left;el.scrollTop=item.top;
        }
      }
    };
  }
  function captureTranscriptScroll(transcript){
    const restores=new Map();
    // If a regenerated answer and its transient replacement share an ID,
    // the later (new) result owns the final reading position.
    for(const bubble of transcript.children){
      const id=bubble.dataset.messageId;
      if(!id)continue;
      restores.set(id,captureRichScroll(bubble,()=>Array.from(transcript.children).find(el=>el.dataset.messageId===id)));
    }
    return ()=>{for(const restore of restores.values())restore()};
  }
  function repaintStreamAnswer(answer,value,options){
    const restore=captureRichFocus(answer),restoreScroll=captureRichScroll(answer);
    if(window.KazFormat?.render)answer.replaceChildren(window.KazFormat.render(value,options));
    else answer.textContent=value;
    restoreScroll();restore?.();
  }
  function renderSessionChat(){
    // A completed/retried answer redraws the transcript. Preserve the reader's
    // position when they deliberately scrolled up in this SAME conversation;
    // otherwise follow the newest answer as before.
    const viewport=$("#mainContent"),transcript=$("#chatMessages");
    const chat=selected(),sameThread=chat&&transcript.dataset.renderedThread===chat.id;
    const distance=viewport.scrollHeight-viewport.scrollTop-viewport.clientHeight;
    // The transcript is also updated while History, Projects or Settings is
    // open. Its base renderer must not scroll the currently visible screen.
    const preserveScroll=state.screen!=="chat"||Boolean(sameThread&&distance>140);
    const previousTop=viewport.scrollTop;
    const reading=preserveScroll&&sameThread&&state.screen==="chat"?captureTextLayout():null;
    const restoreFocus=sameThread?captureTranscriptFocus(transcript):()=>{};
    const restoreScroll=sameThread?captureTranscriptScroll(transcript):()=>{};
    baseRenderChat();
    transcript.dataset.renderedThread=chat?.id||"";
    if(!chat){renderMediaResults(null);if(preserveScroll)viewport.scrollTop=previousTop;return}
    const bubbles=Array.from(transcript.children);
    chat.messages.forEach((message,i)=>{
      const bubble=bubbles[i];if(!bubble)return;
      message.id||=nextId();bubble.dataset.messageId=message.id;
      if(message.role==="user"){
        const plain=bubble.querySelector(":scope > span");
        if(plain){
          const expanded=expandedPrompts.has(message.id);
          plain.classList.add("session-user-text");
          // Keep each message's original writing direction even when the
          // interface language is Arabic or the conversation mixes scripts.
          plain.dir="auto";
          plain.classList.toggle("is-collapsed",!expanded);
          const toggle=make("button","session-message-expand");
          toggle.type="button";
          toggle.hidden=!expanded;
          toggle.setAttribute("aria-expanded",String(expanded));
          toggle.setAttribute("aria-label",promptLabel(expanded));
          toggle.append(make("span","",promptLabel(expanded)));
          const arrow=document.createElementNS("http://www.w3.org/2000/svg","svg");
          arrow.setAttribute("class","icon");
          arrow.setAttribute("aria-hidden","true");
          const use=document.createElementNS("http://www.w3.org/2000/svg","use");
          use.setAttribute("href","#ic-chevron");
          arrow.append(use);toggle.append(arrow);
          toggle.addEventListener("click",()=>{
            const expanded=toggle.getAttribute("aria-expanded")!=="true";
            if(expanded)expandedPrompts.add(message.id);
            else expandedPrompts.delete(message.id);
            plain.classList.toggle("is-collapsed",!expanded);
            toggle.setAttribute("aria-expanded",String(expanded));
            toggle.setAttribute("aria-label",promptLabel(expanded));
            toggle.querySelector("span").textContent=promptLabel(expanded);
          });
          bubble.append(toggle);
        }
      }
      if(message.role==="assistant"){
        const plain=bubble.querySelector(":scope > span");
        if(plain&&window.KazFormat?.render){
          const kind=message.resultFormat||"normal";
          const options=resultOptions(kind,chat);
          if(!message.localGreeting)options.downloadCode=(language,value,index)=>{
            if(state.screen!=="chat"||selected()!==chat||!chat.messages.includes(message)||!bubble.isConnected)return;
            if(download("Kaz-AI-code-"+index+"."+codeExtension(language),value,"application/octet-stream"))
              notify(uiText("Файл кода подготовлен."));
          };
          const formatted=window.KazFormat.render(message.content,options);
          formatted.dir="auto";
          plain.replaceWith(formatted);
        }
        // Local greetings are not AI answers and cannot be rated.
        if(message.localGreeting)return;
        appendAnswerEffort(bubble,message.effort);
        const actions=make("div","session-message-actions");
        actions.setAttribute("role","group");actions.setAttribute("aria-label",uiText("Действия с ответом"));
        actions.setAttribute("aria-description",uiText("Оценки действуют только в этой вкладке."));
        const up=button("👍","rate-up",message.id),down=button("👎","rate-down",message.id);
        if(message.rating==="up")up.classList.add("selected");
        if(message.rating==="down")down.classList.add("selected");
        up.setAttribute("aria-label",uiText("Положительная оценка ответа"));
        down.setAttribute("aria-label",uiText("Отрицательная оценка ответа"));
        up.title=up.getAttribute("aria-label");down.title=down.getAttribute("aria-label");
        up.setAttribute("aria-pressed",String(message.rating==="up"));
        down.setAttribute("aria-pressed",String(message.rating==="down"));
        actions.append(up,down);
        // Arrow navigation changes focus, never the stored vote; Enter/Space keep native activation.
        for(const control of [up,down])control.addEventListener("keydown",event=>{
          if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return;
          if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
          event.preventDefault();(event.key==="Home"?up:event.key==="End"?down:control===up?down:up).focus({preventScroll:true});
        });
        const copy=button(uiText("Скопировать текст"),"copy-answer",message.id);
        actions.append(copy,button(uiText("Скачать ответ"),"download-answer",message.id),button(uiText("Озвучить ответ"),"speak-answer",message.id),button(uiText("Открыть в редакторе"),"edit-side-answer",message.id));
        const retry=button(uiText("Повторить ответ"),"retry-answer",message.id);
        // Keep the existing control but clearly disable actions that cannot run.
        // Older answers cannot be regenerated without discarding later turns.
        const canRetry=i===chat.messages.length-1&&chat.messages[i-1]?.role==="user";
        retry.dataset.retryEligible=String(canRetry);
        retry.disabled=!canRetry||Boolean(abort)||composerComposing;
        if(!canRetry)retry.title=uiText("Повторить можно только последний ответ.");
        else if(abort)retry.title=uiText("Дождитесь завершения текущего запроса.");
        else if(!retry.disabled){
          const label=uiText("Выбранный уровень рассуждения")+": "+uiText(REASONS[state.reason].name);
          retry.title=label;retry.setAttribute("aria-description",label);
        }
        actions.append(retry);
        if(canRetry&&toolRevisionPrefix(message.resultFormat)){
          const refine=button(uiText("Уточнить результат"),"refine-tool-answer",message.id);
          refine.disabled=Boolean(abort)||composerComposing;
          actions.append(refine);
        }
        bubble.append(actions);
      }
    });
    // Reopening the same chat must not detach its live response or its
    // unsaved interrupted preview. Neither belongs to saved chat.messages.
    if(activeStreamingBubble&&pending===chat.id)transcript.append(activeStreamingBubble);
    // A saved chat can restore its own interrupted preview after navigation.
    // It is still excluded from history, exports, ratings and model context.
    incompleteBubble=incompleteByThread.get(chat)||null;
    if(incompleteBubble&&incompleteBubble!==activeStreamingBubble){
      refreshIncompleteNotice(incompleteBubble);
      transcript.append(incompleteBubble);
    }
    renderMediaResults(chat);
    if(reading)refreshTextLayout(reading,false);
    else if(preserveScroll)viewport.scrollTop=previousTop;
    restoreScroll();restoreFocus();
    measureLongPrompts();
  }
  function renderSessionProjects(){
    const target=$("#projectsWorkspace");if(!target)return;
    const viewport=$("#mainContent"),listScrollTop=viewport.scrollTop;
    const restoreFocus=captureListFocus(target);
    target.replaceChildren();
    // Group saved chats once per render instead of scanning all threads twice
    // for every folder. Unknown/removed folder IDs fall back to "Без проекта".
    const grouped=new Map(projects.map(project=>[project.id,[]]));
    const ungrouped=[];
    for(const chat of threads){
      if(chat.temporary)continue;
      const bucket=grouped.get(chat.projectId);
      if(bucket)bucket.push(chat);
      else ungrouped.push(chat);
    }
    const top=make("div","session-project-header");
    top.append(make("p","session-help",uiText("Папки группируют чаты. Общей памяти, файлов и облачного хранения у них пока нет.")));
    top.append(button("＋ "+uiText("Новый проект"),"new-project",null,"session-primary"));
    target.append(top);
    if(!projects.length){
      const empty=make("div","empty-card");
      empty.append(make("h2","",uiText("Пока нет проектов")),make("p","",uiText("Создайте папку, чтобы сгруппировать переписки текущего сеанса.")));
      target.append(empty);
    }
    function projectChatRow(c,removable){
      const row=make("div","session-project-chat-row");
      const open=button((c.pinned?"📌 ":"↳ ")+c.title,"open-chat",c.id,"session-project-chat");
      open.dir="auto";
      open.setAttribute("aria-label",uiText(c.pinned?"Закреплённый чат":"Открыть чат")+": "+c.title);
      if(c.id===current)open.setAttribute("aria-current","true");
      const controls=make("div","session-chat-ops");
      const action=(label,key)=>{
        const control=button(uiText(label),key,c.id,"session-button");
        control.setAttribute("aria-label",uiText(label)+": "+c.title);return control;
      };
      const pin=action(c.pinned?"Открепить":"Закрепить","pin-chat");
      pin.setAttribute("aria-pressed",String(Boolean(c.pinned)));
      controls.append(pin,action("Название","rename-chat"));
      if(removable){
        const remove=action("Убрать","remove-chat-from-project");
        remove.setAttribute("aria-label",uiText("Убрать из проекта")+": "+c.title);
        controls.append(remove);
      }
      row.append(open,controls);return row;
    }
    for(const project of projects){
      const card=make("section","session-project-card");
      const header=make("div","session-project-title");
      const chats=grouped.get(project.id).sort(pinnedFirst);
      const projectName=make("h2","",project.name);projectName.dir="auto";
      header.append(projectName,make("small","",projectCountLabel(chats.length)));
      card.append(header);
      if(!chats.length)card.append(make("p","session-help",uiText("Пока нет чатов в этом проекте.")));
      for(const c of chats)card.append(projectChatRow(c,true));
      addButtons(card,[{label:"＋ Добавить чат",action:"add-chat-to-project",id:project.id},
        ...(chats.some(isExportable)?[{label:"Скачать чаты",action:"export-project",id:project.id}]:[]),
        {label:"Переименовать",action:"rename-project",id:project.id},
        {label:"Удалить проект",action:"delete-project",id:project.id,className:"session-button session-danger"}]);
      for(const control of card.querySelectorAll(".session-actions [data-session]")){
        control.setAttribute("aria-label",uiText(control.textContent)+": "+project.name);
      }
      target.append(card);
    }
    ungrouped.sort(pinnedFirst);
    if(ungrouped.length){
      const box=make("section","session-project-card");
      box.append(make("h2","",uiText("Без проекта")));
      for(const c of ungrouped)box.append(projectChatRow(c,false));
      target.append(box);
    }
    if(state.screen==="projects")viewport.scrollTop=listScrollTop;
    restoreFocus();
  }
  const allowRemote=()=>{
    const hostname=location.hostname;
    return (location.protocol==="https:"||hostname==="localhost"||hostname==="127.0.0.1")
      && !/raw\.githack\.com|github\.io|htmlpreview\.github\.io|github\.com|raw\.githubusercontent\.com/.test(hostname)
      && !location.pathname.endsWith("/preview.html");
  };

  // Handle native Cloudflare Workers AI Server-Sent Events (SSE).
  // Bound and cancel JSON fallback responses too. A stopped request must
  // not retain a pending reader even when the network ignores fetch abort.
  // A successful transport must not acknowledge contradictory or malformed
  // provider metadata as a completed answer. Null error fields are allowed.
  function invalidAnswerEnvelope(packet){
    return (packet.success!==undefined&&packet.success!==true)
      ||(packet.errors!=null&&(!Array.isArray(packet.errors)||packet.errors.length>0))
      ||Boolean(packet.error);
  }
  function incompleteAnswerMetadata(packet){
    return packet.incomplete_details!=null
      ||(packet.finish_reason!=null&&packet.finish_reason!=="stop")
      ||(packet.choices!==undefined&&(!Array.isArray(packet.choices)
        ||packet.choices.some(choice=>!choice||typeof choice!=="object"||Array.isArray(choice)
          ||(choice.finish_reason!=null&&choice.finish_reason!=="stop"))));
  }
  // The server sends early headers and heartbeats. A lost transport must not
  // leave the composer locked forever, even if fetch ignores AbortSignal.
  const CHAT_HEADER_WAIT_MS=45000,CHAT_IDLE_WAIT_MS=150000;
  const CHAT_JSON_WAIT_MS=370000,CHAT_TERMINAL_GRACE_MS=1500;
  function waitForChatIO(start,signal,ms,onLate=()=>{}){
    return new Promise((resolve,reject)=>{
      let settled=false,timer;
      const complete=(fn,value)=>{
        if(settled)return false;
        settled=true;clearTimeout(timer);signal?.removeEventListener("abort",onAbort);
        fn(value);return true;
      };
      const onAbort=()=>complete(reject,new DOMException("Aborted","AbortError"));
      if(signal?.aborted){onAbort();return}
      signal?.addEventListener("abort",onAbort,{once:true});
      timer=setTimeout(()=>{
        const error=new Error("STREAM_INTERRUPTED");error.code="STREAM_INTERRUPTED";error.chatTransportTimeout=true;
        complete(reject,error);
      },Math.max(1,ms));
      Promise.resolve().then(()=>{
        if(settled)return;
        return start();
      }).then(value=>{
        if(!complete(resolve,value)&&value!==undefined){
          try{onLate(value)}catch{}
        }
      },error=>complete(reject,error));
    });
  }
  async function readAIJson(response,signal){
    const reader=response.body?.getReader();
    if(!reader)return null;
    const decoder=new TextDecoder("utf-8",{fatal:true});
    let buffer="",bytes=0,ended=false,cancelled=false;
    const deadline=performance.now()+CHAT_JSON_WAIT_MS;
    const cancel=()=>{
      if(ended||cancelled)return;
      cancelled=true;
      try{void reader.cancel("response cancelled").catch(()=>{})}catch{}
    };
    const fail=code=>{const error=new Error(code);error.code=code;throw error};
    const check=()=>{if(signal?.aborted){cancel();throw new DOMException("Aborted","AbortError")}};
    signal?.addEventListener("abort",cancel,{once:true});
    try{
      check();
      while(true){
        const {value,done}=await waitForChatIO(()=>reader.read(),signal,deadline-performance.now());
        check();
        if(done){ended=true;break}
        bytes+=value.byteLength;
        // 500,000 UTF-16 units can occupy six escaped JSON bytes each.
        if(bytes>3100000)fail("STREAM_TOO_LONG");
        buffer+=decoder.decode(value,{stream:true});
      }
      buffer+=decoder.decode();
      return JSON.parse(buffer);
    }catch(error){
      if(signal?.aborted||error.code==="STREAM_TOO_LONG"||error.chatTransportTimeout)throw error;
      if(response.ok)fail("STREAM_INVALID");
      return null;
    }finally{
      signal?.removeEventListener("abort",cancel);
      if(!ended)cancel();
      try{reader.releaseLock()}catch{}
    }
  }
  async function readAIStream(response,onText,signal,effort){
    const reader=response.body?.getReader();
    if(!reader)throw new Error("STREAM_UNAVAILABLE");
    let buffer="",output="",preview="",finished=false,ended=false,finalReceived=false,cancelled=false;
    let terminalAt=null;
    const cancelReader=()=>{
      if(cancelled||ended)return;
      cancelled=true;
      try{void reader.cancel("response cancelled").catch(()=>{})}catch{}
    };
    const checkAbort=()=>{
      if(signal?.aborted){cancelReader();throw new DOMException("Aborted","AbortError")}
    };
    signal?.addEventListener("abort",cancelReader,{once:true});
    const decoder=new TextDecoder("utf-8",{fatal:true});
    const decodeChunk=(value,options)=>{
      try{return decoder.decode(value,options)}catch{
        const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error;
      }
    };
    try{
      checkAbort();
      while(true){
        let read;
        try{
          read=await waitForChatIO(()=>reader.read(),signal,terminalAt===null?CHAT_IDLE_WAIT_MS:terminalAt+CHAT_TERMINAL_GRACE_MS-performance.now());
        }catch(error){
          if(terminalAt===null||!error.chatTransportTimeout)throw error;
          // The Worker acknowledged completion; do not wait indefinitely for
          // the network to close. A truncated buffered tail still fails below.
          buffer+=decodeChunk();buffer=buffer.replace(/\r\n?/g,"\n");
          break;
        }
        const {value,done}=read;
        checkAbort();
        // Decode the final bytes and process all complete frames before EOF.
        // A CRLF may be split across reader.read() calls: keep a trailing CR
        // until the following chunk is available.
        if(done)buffer+=decodeChunk();
        else buffer+=decodeChunk(value,{stream:true});

        buffer=done?buffer.replace(/\r\n?/g,"\n")
          :buffer.replace(/\r\n/g,"\n").replace(/\r(?!$)/g,"\n");
        let boundary;
        while((boundary=buffer.indexOf("\n\n"))>=0){
          if(boundary>1_000_000){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
          const frame=buffer.slice(0,boundary);buffer=buffer.slice(boundary+2);
          const lines=frame.split("\n");
          const eventLines=lines.filter(line=>line.startsWith("event:"));
          if(eventLines.length>1){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
          const event=eventLines.length?eventLines[0].slice(6).trim():"message";
          if(!event){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
          const data=lines.filter(line=>line.startsWith("data:")).map(line=>line.slice(5).trimStart()).join("\n");
          if(event==="done"){
            if(finished||preview||data!=="{}"){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            finished=true;terminalAt=performance.now();continue;
          }
          // Comment-only heartbeats are valid; named protocol events need data.
          if(!data){
            if(lines.some(line=>line.startsWith("event:"))){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            continue;
          }
          if(finished){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
          if(data==="[DONE]"&&event==="message")continue; // upstream completion is not the server's final acknowledgement
          if(!["message","progress","preview","final","review","error"].includes(event)){
            const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error
          }
          let packet;
          try{packet=JSON.parse(data)}
          catch{const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
          if(!packet||typeof packet!=="object"||Array.isArray(packet)){
            const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error;
          }
          if(event==="error"||invalidAnswerEnvelope(packet)){
            const rawMessage=packet.message??packet.error?.message;
            const message=typeof rawMessage==="string"&&rawMessage.length<=2000?rawMessage:"Ошибка ответа";
            const error=new Error(message);
            error.code=typeof packet.code==="string"&&/^[A-Z_]{1,80}$/.test(packet.code)?packet.code:"AI_UNAVAILABLE";
            if(typeof packet.incidentId==="string"&&/^[a-f0-9]{12}$/.test(packet.incidentId))
              error.incidentId=packet.incidentId;
            throw error;
          }
          if((packet.model!==undefined&&packet.model!=="gpt-oss-120b")||(packet.effort!==undefined&&packet.effort!==effort)){
            const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error;
          }
          if(event!=="preview"&&packet.incomplete!==undefined&&packet.incomplete!==false){
            const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error;
          }
          if((event==="message"||event==="final")&&incompleteAnswerMetadata(packet)){
            const error=new Error("AI_OUTPUT_INCOMPLETE");error.code="AI_OUTPUT_INCOMPLETE";throw error;
          }
          if(event==="progress"){
            if(finalReceived||typeof packet.message!=="string"||packet.message.length>2000){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            const message=packet.message;
            onText(preview||output,message||"Проверяю доказательство…");
            continue;
          }
          if(event==="preview"){
            if(finalReceived||typeof packet.text!=="string"||!hasVisibleName(packet.text)||(packet.message!==undefined&&(typeof packet.message!=="string"||packet.message.length>2000))){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            // Preliminary model work remains visible while the optional audit
            // runs. The final event replaces this preview in the saved chat.
            if(typeof packet?.text==="string"&&packet.text.trim()){
              if(packet.text.length>500000){const error=new Error("STREAM_TOO_LONG");error.code="STREAM_TOO_LONG";throw error}
              preview=packet.text;
              onText(preview,typeof packet?.message==="string"&&packet.message?packet.message:"Проверяю решение…");
            }
            continue;
          }
          if(event==="final"){
            if(finalReceived){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            finalReceived=true;
            if(packet.incomplete!==undefined&&packet.incomplete!==false){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            if(typeof packet?.text!=="string"||!hasVisibleName(packet.text))throw new Error("EMPTY_RESPONSE");
            if(packet.text.length>500000){const error=new Error("STREAM_TOO_LONG");error.code="STREAM_TOO_LONG";throw error}
            output=packet.text;preview="";
            onText(output);
            continue;
          }
          if(event==="review"){
            if(finalReceived||typeof packet.text!=="string"||!hasVisibleName(output)){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            const review=packet.text.slice(0,4500);
            if(review){output+="\n\n---\n\n### Независимая проверка доказательства\n\n"+review;if(output.length>500000){const error=new Error("STREAM_TOO_LONG");error.code="STREAM_TOO_LONG";throw error}onText(output)}
            continue;
          }
          if((packet.response!==undefined&&typeof packet.response!=="string")
            ||(packet.choices!==undefined&&(!Array.isArray(packet.choices)||packet.choices.some(choice=>!choice||typeof choice!=="object"||Array.isArray(choice))))
            ||(packet.choices?.some(choice=>choice.delta!=null&&(typeof choice.delta!=="object"||Array.isArray(choice.delta)||(choice.delta.content!=null&&typeof choice.delta.content!=="string"))))
            ||(packet.type==="response.output_text.delta"&&typeof packet.delta!=="string")
            ||(packet.choices?.[0]?.delta?.content!=null&&typeof packet.choices[0].delta.content!=="string")
            ||finalReceived){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
          const delta=typeof packet?.response==="string"?packet.response:
            typeof packet?.choices?.[0]?.delta?.content==="string"?packet.choices[0].delta.content:
            packet?.type==="response.output_text.delta"&&typeof packet.delta==="string"?packet.delta:"";
          if(delta){
            if(finalReceived){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
            output+=delta;
            if(output.length>500000){const error=new Error("STREAM_TOO_LONG");error.code="STREAM_TOO_LONG";throw error}
            onText(output);
          }
        }
        if(buffer.length>1_000_000){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
        if(done){ended=true;break}
      }
      if(buffer.trim()){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error;}
      if(!finished){const error=new Error("STREAM_INTERRUPTED");error.code="STREAM_INTERRUPTED";throw error;}
      if(!hasVisibleName(output))throw new Error("EMPTY_RESPONSE");
      return output;
    }finally{
      signal?.removeEventListener("abort",cancelReader);
      if(!ended)cancelReader();
      try{reader.releaseLock()}catch{}
    }
  }

  // Keep each assistant reply with its own question; never omit that question
  // to fit an unrelated reply. Reserve the latest question before older context.
  function isProgrammingHelper(question){
    const header=String(question||"").split(/\r?\n\r?\n/,1)[0];
    return /^(?:Помоги с программированием\. Если информации не хватает, уточни её\. Объясняй простыми словами, а код приводи в удобном виде\. Задача:|Help with programming\. Ask for missing details\. Explain simply and format code clearly\. Task:|Бағдарламалауға көмектес\. Ақпарат жетіспесе, нақтылап сұра\. Қарапайым тілмен түсіндіріп, кодты түсінікті түрде көрсет\. Тапсырма:)$/u.test(header);
  }
  function isTranslationHelper(question){
    const header=String(question||"").split(/\r?\n\r?\n/,1)[0];
    return /^(?:Переведи следующий текст на [^\n]{1,60} язык\. Сохрани смысл, имена и форматирование\. Выведи только перевод\.|Translate the following text into [^\n]{1,60}\. Preserve meaning, names, and formatting\. Return only the translation\.|Келесі мәтінді [^\n]{1,60} тіліне аудар\. Мағынасын, есімдерді және пішімдеуді сақта\. Тек аударманы бер\.)$/u.test(header);
  }
  function isDocumentHelper(question){
    const header=String(question||"").split(/\r?\n\r?\n/,1)[0];
    return /^(?:Подготовь текст документа по описанию\. Структурируй его\. Язык описания, если не указан другой\. Не выдумывай реквизиты: оставь места для заполнения\. Выведи только документ\. Описание:|Draft the document text\. Structure it\. Use the description language unless specified otherwise\. Leave placeholders for unknown details\. Return only the document\. Description:|Сипаттамаға сай құжат мәтінін дайында\. Жүйелі жаз\. Басқа тіл сұралмаса, сипаттама тілін қолдан\. Белгісіз деректерге толтырылатын орын қалдыр\. Тек құжат мәтінін бер\. Сипаттама:)$/u.test(header);
  }
  // Keep this narrow classifier in sync with the Worker (covered by a regression test).
  function helperKind(question){
    if(isTranslationHelper(question))return "translation";
    if(isDocumentHelper(question))return "document";
    if(isProgrammingHelper(question))return "programming";
    return null;
  }
  // A deliberately narrow set of referential revisions. Never infer a tool
  // mode from a generic "now", a new topic or merely a keyword in source text.
  // Only accept language changes without a new source or unrelated task.
  const revisionLanguages=new Set([
    "english","russian","kazakh","portuguese","spanish","french","arabic","chinese","korean","japanese","german","italian","turkish","polish","hindi","vietnamese","indonesian",
    "английский","русский","казахский","португальский","испанский","французский","арабский","китайский","корейский","японский","немецкий","итальянский","турецкий","польский","хинди","вьетнамский","индонезийский",
    "ағылшын","орыс","қазақ","португал","испан","француз","араб","қытай","корей","жапон","неміс","итальян","түрік","поляк","хинди","вьетнам","индонезия",
    "español","français","deutsch","português","italiano","türkçe","polski","العربية","عربي","الإنجليزية","الروسية","الكازاخية","الفرنسية","الإسبانية","الألمانية","الصينية","اليابانية","الكورية","البرتغالية","الإيطالية","التركية","البولندية","الهندية","الفيتنامية","الإندونيسية","中文","日本語","한국어","हिन्दी","tiếng việt","bahasa indonesia","қазақ тілі","қазақша","inglês","russo","cazaque","espanhol","francês","alemão","inglés","ruso","kazajo","francés","alemán","anglais","russe","kazakh","espagnol","allemand","englisch","russisch","kasachisch","spanisch","französisch","inglese","kazako","spagnolo","francese","tedesco","ingilizce","rusça","kazakça","almanca","angielski","rosyjski","kazachski","angielsku","rosyjsku","kazachsku","polsku","英语","俄语","哈萨克语","法语","西班牙语","英語","ロシア語","カザフ語","フランス語","영어","러시아어","카자흐어","프랑스어","अंग्रेज़ी","अंग्रेजी","रूसी","कज़ाख","tiếng anh","tiếng nga","tiếng pháp","inggris","rusia","kazakh","indonesia"
  ]);
  // Native names of supported target languages.
  for(const name of ["chinês","japonês","coreano","turco","polonês","árabe","vietnamita","indonésio","portugués","chino","japonés","polaco","indonesio","portugais","chinois","japonais","coréen","italien","turc","polonais","arabe","vietnamien","indonésien","portugiesisch","chinesisch","japanisch","koreanisch","italienisch","türkisch","polnisch","arabisch","vietnamesisch","indonesisch","portoghese","cinese","giapponese","arabo","polacco","indonesiano","portekizce","ispanyolca","fransızca","arapça","çince","korece","japonca","italyanca","lehçe","hintçe","vietnamca","endonezce","portugalski","hiszpański","francuski","arabski","chiński","koreański","japoński","niemiecki","włoski","turecki","wietnamski","indonezyjski","portugalsku","hiszpańsku","francusku","arabsku","chińsku","koreańsku","japońsku","niemiecku","włosku","turecku","wietnamsku","indonezyjsku","葡萄牙语","阿拉伯语","汉语","韩语","朝鲜语","日语","德语","意大利语","土耳其语","波兰语","印地语","越南语","印度尼西亚语","印尼语","ポルトガル語","スペイン語","アラビア語","中国語","韓国語","ドイツ語","イタリア語","トルコ語","ポーランド語","ヒンディー語","ベトナム語","インドネシア語","포르투갈어","스페인어","아랍어","중국어","일본어","독일어","이탈리아어","튀르키예어","터키어","폴란드어","힌디어","베트남어","인도네시아어","पुर्तगाली","स्पेनिश","स्पेनी","फ़्रेंच","फ्रेंच","अरबी","चीनी","कोरियाई","जापानी","जर्मन","इतालवी","तुर्की","पोलिश","हिंदी","वियतनामी","इंडोनेशियाई","tiếng bồ đào nha","tiếng tây ban nha","tiếng ả rập","tiếng trung","tiếng hàn","tiếng nhật","tiếng đức","tiếng ý","tiếng thổ nhĩ kỳ","tiếng ba lan","tiếng hindi","tiếng indonesia","tiếng kazakh","portugis","spanyol","prancis","arab","mandarin","tionghoa","korea","jepang","jerman","italia","turki","polandia","vietnam","bahasa kazakh"])revisionLanguages.add(name);
  function helperLanguageRevision(q,kind){
    const patterns={
      translation:[/^(?:translate (?:it|the (?:original )?text) into|translate into) (.+?)(?: instead)?$/u,/^(?:теперь )?переведи (?:(?:его|это|исходный текст) )?на (.+?)(?: язык)?$/u,/^(?:енді )?(.+?) тіліне аудар$/u,/^(?:ترجم النص|ترجم هذا النص|ترجمه|ترجم) إلى (.+)$/u,/^(?:traduce el texto|tradúcelo|traduce) al (.+)$/u,/^(?:traduis le texte|traduis-le|traduis) en (.+)$/u,/^(?:übersetze den text|übersetze ihn|übersetze) (?:ins|auf) (.+)$/u,/^(?:traduz|traduza) (?:o texto|isto) (?:para o |para )(.+)$/u,/^traduci (?:il testo|questo) in (.+)$/u,/^metni (.+?) diline çevir$/u,/^przetłumacz (?:tekst|to) na (.+)$/u,/^把(?:原文|这段文字)翻译成\s*(.+)$/u,/^(?:原文|この文章)を\s*(.+?)に翻訳して$/u,/^(?:원문|이 글)을\s*(.+?)(?:으)?로 번역해(?: 줘| 주세요)?$/u,/^(?:मूल पाठ|इस पाठ) का (.+?) में अनुवाद करो$/u,/^dịch (?:văn bản|đoạn văn) sang (.+)$/u,/^terjemahkan (?:teks|teks asli) ke (?:bahasa )?(.+)$/u],
      document:[/^(?:rewrite|edit|write) the document in (.+?)(?: instead)?$/u,/^(?:перепиши|напиши) документ на (.+?)(?: языке)?$/u,/^құжатты (.+?) тілінде жаз$/u,/^(?:أعد كتابة|اكتب) المستند (?:باللغة |ب)(.+)$/u,/^(?:reescribe|escribe) el documento en (.+)$/u,/^(?:réécris|écris) le document en (.+)$/u,/^schreibe das dokument auf (.+)$/u,/^(?:reescreva|escreva) o documento em (.+)$/u,/^(?:riscrivi|scrivi) il documento in (.+)$/u,/^belgeyi (.+?) dilinde yaz$/u,/^napisz dokument po (.+)$/u,/^用\s*(.+?)\s*(?:重写|写)文档$/u,/^文書を\s*(.+?)で書き直して$/u,/^문서를\s*(.+?)(?:으)?로 다시 써(?: 줘| 주세요)?$/u,/^दस्तावेज़ (.+?) में लिखो$/u,/^viết lại tài liệu bằng (.+)$/u,/^tulis ulang dokumen dalam (?:bahasa )?(.+)$/u],
      programming:[/^explain the code in (.+?)(?: instead)?$/u,/^объясни код на (.+?)(?: языке)?$/u,/^кодты (.+?) тілінде түсіндір$/u,/^اشرح (?:الكود|الشفرة) (?:باللغة |ب)(.+)$/u,/^explica el código en (.+)$/u,/^explique le code en (.+)$/u,/^erkläre den code auf (.+)$/u,/^explique o código em (.+)$/u,/^spiega il codice in (.+)$/u,/^kodu (.+?) dilinde açıkla$/u,/^wyjaśnij kod po (.+)$/u,/^用\s*(.+?)\s*解释代码$/u,/^コードを\s*(.+?)で説明して$/u,/^코드를\s*(.+?)(?:으)?로 설명해(?: 줘| 주세요)?$/u,/^कोड को (.+?) में समझाओ$/u,/^giải thích mã bằng (.+)$/u,/^jelaskan kode dalam (?:bahasa )?(.+)$/u]
    };
    // Russian prepositional forms are explicit, not a wildcard.
    const russianCases={"английском":"английский","русском":"русский","казахском":"казахский","португальском":"португальский","испанском":"испанский","французском":"французский","арабском":"арабский","китайском":"китайский","корейском":"корейский","японском":"японский","немецком":"немецкий","итальянском":"итальянский","турецком":"турецкий","польском":"польский","хинди":"хинди","вьетнамском":"вьетнамский","индонезийском":"индонезийский"};
    return (patterns[kind]||[]).some(pattern=>{
      const match=pattern.exec(q);if(!match)return false;
      const language=match[1];
      return revisionLanguages.has(language)||Object.hasOwn(russianCases,language);
    });
  }
  const explicitPrefixes={"translation":["revise the translation","исправь перевод","аударманы түзет","revise a tradução","corrige la traducción","corrige la traduction","صحح الترجمة","修改译文","번역을 수정해","翻訳を修正して","korrigiere die übersetzung","correggi la traduzione","çeviriyi düzelt","popraw tłumaczenie","अनुवाद सुधारो","sửa bản dịch","perbaiki terjemahan"],"programming":["fix the code","исправь код","кодты түзет","corrija o código","corrige el código","corrige le code","صحح الكود","修正代码","코드를 수정해","コードを修正して","korrigiere den code","correggi il codice","kodu düzelt","popraw kod","कोड सुधारो","sửa mã","perbaiki kode"],"document":["revise the document","исправь документ","құжатты түзет","revise o documento","corrige el documento","corrige le document","صحح المستند","修改文档","문서를 수정해","文書を修正して","überarbeite das dokument","correggi il documento","belgeyi düzelt","popraw dokument","दस्तावेज़ सुधारो","sửa tài liệu","perbaiki dokumen"]};
  function emptyToolRevision(value){
    const text=value.normalize("NFC").trim().replace(/\s+/gu," ").toLowerCase();
    const colon=text.search(/[:：]/u);
    if(colon<0)return false;
    const prefix=text.slice(0,colon).trim();
    return Object.values(explicitPrefixes).some(group=>group.includes(prefix))
      &&!/[\p{L}\p{N}\p{S}]/u.test(text.slice(colon+1));
  }
  function isHelperRevision(question,kind){
    const q=String(question||"").normalize("NFC").trim().replace(/\s+/gu," ").replace(/[.!?。؟！।]+$/u,"").toLowerCase();
    if(/^(?:make (?:it|the answer) (?:shorter|longer|clearer)|shorten it|rewrite it|revise it|сделай (?:его |это |ответ )?(?:короче|длиннее|понятнее)|сократи (?:его|ответ|текст)|перепиши (?:его|это|ответ)|қысқарт|қысқаша жаз|қайта жаз)$/u.test(q))return true;
    if(/^(?:make it more concise|make it easier to understand|make it more detailed|сделай его лаконичнее|объясни его проще|сделай его подробнее|оны қысқаша жаз|оны түсініктірек жаз|оны толығырақ жаз|torne-o mais conciso|torne-o mais claro|torne-o mais detalhado|hazlo más breve|hazlo más claro|hazlo más detallado|rends-le plus court|rends-le plus clair|rends-le plus détaillé|اجعله أقصر|اجعله أوضح|اجعله أكثر تفصيلا|把它写得更简洁|把它写得更清楚|把它写得更详细|더 짧게 써 줘|더 명확하게 써 줘|더 자세히 써 줘|もっと短くして|もっとわかりやすくして|もっと詳しくして|mach es kürzer|mach es verständlicher|mach es ausführlicher|rendilo più breve|rendilo più chiaro|rendilo più dettagliato|onu daha kısa yap|onu daha anlaşılır yap|onu daha ayrıntılı yap|skróć to|napisz to jaśniej|opisz to dokładniej|इसे छोटा करो|इसे स्पष्ट करो|इसे विस्तार से लिखो|viết nó ngắn hơn|viết nó rõ hơn|viết nó chi tiết hơn|buat itu lebih singkat|buat itu lebih jelas|buat itu lebih terperinci)$/u.test(q))return true;
    if(/^(?:make it shorter and clearer|make it longer and more detailed|сделай короче и понятнее|сделай длиннее и подробнее|қысқа әрі түсінікті жаз|ұзақ әрі толық жаз|torne-o mais curto e claro|torne-o mais longo e detalhado|hazlo más breve y claro|hazlo más largo y detallado|rends-le plus court et plus clair|rends-le plus long et plus détaillé|اجعله أقصر وأوضح|اجعله أطول وأكثر تفصيلا|把它写得更简短清楚|把它写得更长更详细|더 짧고 명확하게 써 줘|더 길고 자세하게 써 줘|もっと短くわかりやすくして|もっと長く詳しくして|mach es kürzer und verständlicher|mach es länger und ausführlicher|rendilo più breve e chiaro|rendilo più lungo e dettagliato|onu daha kısa ve anlaşılır yap|onu daha uzun ve ayrıntılı yap|skróć to i napisz jaśniej|napisz to dłużej i dokładniej|इसे छोटा और स्पष्ट करो|इसे लंबा और विस्तृत करो|viết nó ngắn gọn và rõ ràng hơn|viết nó dài và chi tiết hơn|buat itu lebih singkat dan jelas|buat itu lebih panjang dan terperinci)$/u.test(q))return true;
    if(helperLanguageRevision(q,kind))return true;
    if(kind==="translation"&&["preserve the original line breaks","сохрани исходные переносы строк","бастапқы жол тасымалдарын сақта","preserve as quebras de linha originais","conserva los saltos de línea originales","conserve les sauts de ligne d’origine","حافظ على فواصل الأسطر الأصلية","保留原文的换行","원문의 줄바꿈을 유지해","原文の改行を維持して","behalte die ursprünglichen zeilenumbrüche bei","mantieni le interruzioni di riga originali","özgün satır sonlarını koru","zachowaj oryginalne podziały wierszy","मूल पंक्ति विराम बनाए रखो","giữ nguyên các ngắt dòng của bản gốc","pertahankan jeda baris asli"].includes(q))return true;
    if(kind==="document"&&["preserve the original document sections","сохрани исходные разделы документа","құжаттың бастапқы бөлімдерін сақта","preserve as seções originais do documento","conserva las secciones originales del documento","conserve les sections d’origine du document","حافظ على أقسام المستند الأصلية","保留文档的原始章节","문서의 원래 섹션을 유지해","文書の元の節を維持して","behalte die ursprünglichen dokumentabschnitte bei","mantieni le sezioni originali del documento","belgenin özgün bölümlerini koru","zachowaj oryginalne sekcje dokumentu","दस्तावेज़ के मूल अनुभाग बनाए रखो","giữ nguyên các phần gốc của tài liệu","pertahankan bagian asli dokumen"].includes(q))return true;
    if(kind==="programming"&&["preserve the public function signatures","сохрани сигнатуры публичных функций","жария функциялардың сигнатураларын сақта","preserve as assinaturas das funções públicas","conserva las firmas de las funciones públicas","conserve les signatures des fonctions publiques","حافظ على تواقيع الدوال العامة","保留公共函数的签名","공개 함수의 시그니처를 유지해","公開関数のシグネチャを維持して","behalte die signaturen öffentlicher funktionen bei","mantieni le firme delle funzioni pubbliche","genel işlev imzalarını koru","zachowaj sygnatury funkcji publicznych","सार्वजनिक फ़ंक्शन सिग्नेचर बनाए रखो","giữ nguyên chữ ký các hàm công khai","pertahankan tanda tangan fungsi publik"].includes(q))return true;
    if(kind==="translation"&&["preserve the original date formats","сохрани исходные форматы дат","бастапқы күн пішімдерін сақта","preserve os formatos de data originais","conserva los formatos de fecha originales","conserve les formats de date d’origine","حافظ على تنسيقات التاريخ الأصلية","保留原文的日期格式","원문의 날짜 형식을 유지해","原文の日付形式を維持して","behalte die ursprünglichen datumsformate bei","mantieni i formati di data originali","özgün tarih biçimlerini koru","zachowaj oryginalne formaty dat","मूल दिनांक प्रारूप बनाए रखो","giữ nguyên định dạng ngày của bản gốc","pertahankan format tanggal asli"].includes(q))return true;
    if(kind==="document"&&["add a conclusions section to the document","добавь раздел выводов в документ","құжатқа қорытынды бөлімін қос","adicione uma seção de conclusões ao documento","añade una sección de conclusiones al documento","ajoute une section de conclusions au document","أضف قسم الاستنتاجات إلى المستند","给文档添加结论章节","문서에 결론 섹션을 추가해","文書に結論の節を追加して","füge dem dokument einen abschnitt mit schlussfolgerungen hinzu","aggiungi una sezione di conclusioni al documento","belgeye sonuçlar bölümü ekle","dodaj sekcję wniosków do dokumentu","दस्तावेज़ में निष्कर्ष अनुभाग जोड़ो","thêm phần kết luận vào tài liệu","tambahkan bagian kesimpulan pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["explain what changed in the code","объясни что изменилось в коде","кодта не өзгергенін түсіндір","explique o que mudou no código","explica qué cambió en el código","explique ce qui a changé dans le code","اشرح ما تغير في الكود","解释代码中发生了哪些变化","코드에서 무엇이 변경되었는지 설명해","コードで何が変わったか説明して","erkläre was sich im code geändert hat","spiega cosa è cambiato nel codice","kodda neyin değiştiğini açıkla","wyjaśnij co zmieniło się w kodzie","कोड में क्या बदला है समझाओ","giải thích những thay đổi trong mã","jelaskan apa yang berubah dalam kode"].includes(q))return true;
    if(kind==="translation"&&["preserve the original bullet lists","сохрани исходные маркированные списки","бастапқы таңбалы тізімдерді сақта","preserve as listas com marcadores originais","conserva las listas con viñetas originales","conserve les listes à puces d’origine","حافظ على القوائم النقطية الأصلية","保留原文的项目符号列表","원문의 글머리 기호 목록을 유지해","原文の箇条書きを維持して","behalte die ursprünglichen aufzählungen bei","mantieni gli elenchi puntati originali","özgün madde işaretli listeleri koru","zachowaj oryginalne listy punktowane","मूल बुलेट सूचियाँ बनाए रखो","giữ nguyên danh sách dấu đầu dòng của bản gốc","pertahankan daftar berpoin asli"].includes(q))return true;
    if(kind==="document"&&["add a deadline field to the document","добавь поле срока в документ","құжатқа мерзім өрісін қос","adicione um campo de prazo ao documento","añade un campo de plazo al documento","ajoute un champ de délai au document","أضف حقل الموعد النهائي إلى المستند","给文档添加截止日期字段","문서에 마감일 필드를 추가해","文書に期限欄を追加して","füge dem dokument ein fristfeld hinzu","aggiungi un campo scadenza al documento","belgeye son tarih alanı ekle","dodaj pole terminu do dokumentu","दस्तावेज़ में समय सीमा का स्थान जोड़ो","thêm trường thời hạn vào tài liệu","tambahkan kolom tenggat pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["explain the error messages in the code","объясни сообщения об ошибках в коде","кодтағы қате хабарларын түсіндір","explique as mensagens de erro no código","explica los mensajes de error del código","explique les messages d’erreur du code","اشرح رسائل الخطأ في الكود","解释代码中的错误消息","코드의 오류 메시지를 설명해","コードのエラーメッセージを説明して","erkläre die fehlermeldungen im code","spiega i messaggi di errore nel codice","koddaki hata mesajlarını açıkla","wyjaśnij komunikaty błędów w kodzie","कोड के त्रुटि संदेश समझाओ","giải thích các thông báo lỗi trong mã","jelaskan pesan kesalahan dalam kode"].includes(q))return true;
    // Explicit, narrow refinements of the current complete result.
    if(kind==="translation"&&["preserve the original units of measurement","сохрани исходные единицы измерения","бастапқы өлшем бірліктерін сақта","preserve as unidades de medida originais","conserva las unidades de medida originales","conserve les unités de mesure d’origine","حافظ على وحدات القياس الأصلية","保留原文的计量单位","원문의 측정 단위를 유지해","原文の測定単位を維持して","behalte die ursprünglichen maßeinheiten bei","mantieni le unità di misura originali","özgün ölçü birimlerini koru","zachowaj oryginalne jednostki miary","मूल माप इकाइयाँ बनाए रखो","giữ nguyên đơn vị đo của bản gốc","pertahankan satuan ukuran asli"].includes(q))return true;
    if(kind==="document"&&["add a recipient field to the document","добавь поле получателя в документ","құжатқа алушы өрісін қос","adicione um campo de destinatário ao documento","añade un campo de destinatario al documento","ajoute un champ destinataire au document","أضف حقل المستلم إلى المستند","给文档添加收件人字段","문서에 수신자 필드를 추가해","文書に宛先欄を追加して","füge dem dokument ein empfängerfeld hinzu","aggiungi un campo destinatario al documento","belgeye alıcı alanı ekle","dodaj pole odbiorcy do dokumentu","दस्तावेज़ में प्राप्तकर्ता का स्थान जोड़ो","thêm trường người nhận vào tài liệu","tambahkan kolom penerima pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["add regression tests to the code","добавь регрессионные тесты в код","кодқа регрессиялық тесттерді қос","adicione testes de regressão ao código","añade pruebas de regresión al código","ajoute des tests de régression au code","أضف اختبارات الانحدار إلى الكود","为代码添加回归测试","코드에 회귀 테스트를 추가해","コードに回帰テストを追加して","füge regressionstests zum code hinzu","aggiungi test di regressione al codice","koda regresyon testleri ekle","dodaj testy regresji do kodu","कोड में रिग्रेशन टेस्ट जोड़ो","thêm kiểm thử hồi quy cho mã","tambahkan pengujian regresi pada kode"].includes(q))return true;
    // Presentation changes must not be mistaken for a new source to translate.
    if(kind==="document"&&/^(?:(?:make it|make the document|rewrite it in|limit it to) (?:about |at most |exactly )?[1-9]\d{0,3} words|(?:сделай|сократи|перепиши) (?:его |текст |документ )?(?:до |на |примерно )?[1-9]\d{0,3} (?:слов|слова|слово)|[1-9]\d{0,3} сөзге (?:қысқарт|дейін қысқарт)|make it more formal|make it less formal|use bullet points|remove the headings|сделай официальнее|сделай менее официальным|оформи списком|убери заголовки|ресми түрде жаз|тізім түрінде жаз|add a signature field|remove the signature field|correct spelling in the document|make the document more concise|добавь поле для подписи|убери поле для подписи|исправь орфографию в документе|сделай документ лаконичнее|қол қою орнын қос|қол қою орнын алып таста|құжаттағы емле қателерін түзет|keep the headings|remove duplicate sentences|сохрани заголовки|убери повторяющиеся предложения|тақырыптарды сақта|қайталанатын сөйлемдерді алып таста|add a table of contents|remove the introduction|добавь оглавление|убери вступление|мазмұнын қос|кіріспені алып таста|add a subject line to the document|add a date field to the document|replace unknown details with placeholders|convert the document to numbered sections|добавь тему документа|добавь поле для даты в документ|замени неизвестные данные заполнителями|раздели документ на нумерованные разделы|құжаттың тақырыбын қос|құжатқа күн өрісін қос|белгісіз деректерді толтырғыштармен ауыстыр|құжатты нөмірленген бөлімдерге бөл|ajoute un champ de date au document|añade un campo de fecha al documento|füge dem dokument ein datumsfeld hinzu|adicione um campo de data ao documento|أضف حقل التاريخ إلى المستند|رقم أقسام المستند|给文档添加日期字段|为文档章节编号|文書に日付欄を追加して|文書の節に番号を付けて|문서에 날짜 필드를 추가해|문서의 섹션에 번호를 매겨|aggiungi un campo data al documento|numera le sezioni del documento|belgeye tarih alanı ekle|belge bölümlerini numaralandır|dodaj pole daty do dokumentu|ponumeruj sekcje dokumentu|दस्तावेज़ में तारीख का स्थान जोड़ो|दस्तावेज़ के अनुभागों को क्रमांकित करो|thêm trường ngày vào tài liệu|đánh số các phần của tài liệu|tambahkan kolom tanggal pada dokumen|beri nomor bagian dokumen)$/u.test(q))return true;
    if(kind==="programming"&&/^(?:add comments to the code|remove comments from the code|explain the code step by step|добавь комментарии в код|убери комментарии из кода|объясни код пошагово|кодқа түсініктеме қос|кодты қадамдап түсіндір|add error handling to the code|add tests for the code|fix syntax errors in the code|добавь обработку ошибок в код|добавь тесты для кода|исправь синтаксические ошибки в коде|кодқа қате өңдеуді қос|кодқа тест қос|кодтағы синтаксистік қателерді түзет|add type annotations to the code|explain the errors in the code|добавь аннотации типов в код|объясни ошибки в коде|кодқа тип аннотацияларын қос|кодтағы қателерді түсіндір|add input validation to the code|simplify the code without changing behavior|добавь проверку входных данных в код|упрости код без изменения поведения|кодқа кіріс деректерін тексеруді қос|кодтың жұмысын өзгертпей жеңілдет|add example usage to the code|handle empty input in the code|explain the time complexity of the code|keep the public interface unchanged|добавь пример использования кода|обработай пустой ввод в коде|объясни временную сложность кода|сохрани публичный интерфейс без изменений|кодты қолдану мысалын қос|кодтағы бос енгізуді өңде|кодтың уақыт күрделілігін түсіндір|жалпыға қолжетімді интерфейсті өзгертпе|ajoute un exemple d’utilisation du code|añade un ejemplo de uso del código|füge ein verwendungsbeispiel für den code hinzu|adicione um exemplo de uso do código|أضف مثالاً لاستخدام الكود|اشرح تعقيد الكود الزمني|添加代码使用示例|解释代码的时间复杂度|コードの使用例を追加して|コードの時間計算量を説明して|코드 사용 예제를 추가해|코드의 시간 복잡도를 설명해|aggiungi un esempio di utilizzo del codice|spiega la complessità temporale del codice|kodun kullanım örneğini ekle|kodun zaman karmaşıklığını açıkla|dodaj przykład użycia kodu|wyjaśnij złożoność czasową kodu|कोड का उपयोग उदाहरण जोड़ो|कोड की समय जटिलता समझाओ|thêm ví dụ sử dụng mã|giải thích độ phức tạp thời gian của mã|tambahkan contoh penggunaan kode|jelaskan kompleksitas waktu kode)$/u.test(q))return true;
    if(kind==="translation"&&/^(?:preserve the original formatting|keep the original line breaks|make the translation more natural|сохрани исходное форматирование|сохрани переносы строк|сделай перевод естественнее|бастапқы пішімді сақта|аударманы табиғи ет|make the translation more formal|make the translation less formal|use a literal translation|correct typos in the translation|сделай перевод официальнее|сделай перевод менее официальным|переведи дословно|исправь опечатки в переводе|аударманы ресми ет|сөзбе-сөз аудар|аудармадағы қателерді түзет|preserve the original names|preserve the original punctuation|сохрани исходные имена|сохрани исходную пунктуацию|бастапқы есімдерді сақта|бастапқы тыныс белгілерін сақта|preserve the original numbers|preserve the original urls|сохрани исходные числа|сохрани исходные ссылки|бастапқы сандарды сақта|бастапқы сілтемелерді сақта|preserve the original placeholders|keep the terminology consistent|preserve the paragraph breaks|use simpler vocabulary in the translation|сохрани исходные заполнители|сохрани единообразие терминов|сохрани абзацы исходника|используй более простые слова в переводе|бастапқы толтырғыштарды сақта|терминдердің бірізділігін сақта|бастапқы абзацтарды сақта|аудармада қарапайым сөздерді қолдан|conserve les paragraphes du texte source|conserva los párrafos originales|behalte die ursprünglichen absätze bei|preserve os parágrafos originais|حافظ على فقرات النص الأصلي|حافظ على المصطلحات الأصلية|保留原文段落|保留原文术语|原文の段落を維持して|原文の用語を維持して|원문의 문단을 유지해|원문의 용어를 유지해|mantieni i paragrafi originali|mantieni la terminologia originale|özgün paragrafları koru|özgün terimleri koru|zachowaj oryginalne akapity|zachowaj oryginalną terminologię|मूल अनुच्छेद बनाए रखो|मूल शब्दावली बनाए रखो|giữ nguyên các đoạn văn gốc|giữ nguyên thuật ngữ gốc|pertahankan paragraf asli|pertahankan istilah asli)$/u.test(q))return true;
    // Explicit refinements for code preservation, tables and boundary tests.
    if(kind==="translation"&&["preserve the original code blocks","сохрани блоки кода исходника","бастапқы код блоктарын сақта","preserve os blocos de código originais","conserva los bloques de código originales","conserve les blocs de code d’origine","حافظ على كتل الكود الأصلية","保留原文代码块","원문의 코드 블록을 유지해","原文のコードブロックを維持して","behalte die ursprünglichen codeblöcke bei","mantieni i blocchi di codice originali","özgün kod bloklarını koru","zachowaj oryginalne bloki kodu","मूल कोड ब्लॉक बनाए रखो","giữ nguyên các khối mã gốc","pertahankan blok kode asli"].includes(q))return true;
    if(kind==="document"&&["format the document as a table","оформи документ в виде таблицы","құжатты кесте түрінде жаз","formate o documento como tabela","formatea el documento como tabla","présente le document sous forme de tableau","نسق المستند في جدول","将文档整理成表格","문서를 표 형식으로 정리해","文書を表形式にして","formatiere das dokument als tabelle","formatta il documento come tabella","belgeyi tablo biçiminde düzenle","sformatuj dokument jako tabelę","दस्तावेज़ को तालिका के रूप में लिखो","trình bày tài liệu dưới dạng bảng","format dokumen sebagai tabel"].includes(q))return true;
    if(kind==="programming"&&["add edge case tests to the code","добавь тесты граничных случаев в код","кодқа шеткі жағдайлардың тесттерін қос","adicione testes de casos extremos ao código","añade pruebas de casos límite al código","ajoute des tests de cas limites au code","أضف اختبارات الحالات الحدية للكود","为代码添加边界情况测试","코드에 경계 사례 테스트를 추가해","コードに境界ケースのテストを追加して","füge grenzfalltests zum code hinzu","aggiungi test dei casi limite al codice","koda sınır durum testlerini ekle","dodaj testy przypadków brzegowych do kodu","कोड में सीमांत मामलों के परीक्षण जोड़ो","thêm kiểm thử trường hợp biên cho mã","tambahkan pengujian kasus batas pada kode"].includes(q))return true;
    // Exact refinements: line breaks, table of contents and change explanations.
    if(kind==="translation"&&["preserve the original line breaks","сохрани исходные переносы строк","бастапқы жол үзілімдерін сақта","preserve as quebras de linha originais","conserva los saltos de línea originales","conserve les sauts de ligne d’origine","حافظ على فواصل الأسطر الأصلية","保留原文的换行","원문의 줄바꿈을 유지해","原文の改行を維持して","behalte die ursprünglichen zeilenumbrüche bei","mantieni le interruzioni di riga originali","özgün satır sonlarını koru","zachowaj oryginalne podziały wierszy","मूल पंक्ति विराम बनाए रखो","giữ nguyên các ngắt dòng gốc","pertahankan jeda baris asli"].includes(q))return true;
    if(kind==="document"&&["add a table of contents to the document","добавь оглавление в документ","құжатқа мазмұн қос","adicione um sumário ao documento","añade un índice al documento","ajoute une table des matières au document","أضف جدول محتويات إلى المستند","给文档添加目录","문서에 목차를 추가해","文書に目次を追加して","füge dem dokument ein inhaltsverzeichnis hinzu","aggiungi un indice al documento","belgeye içindekiler tablosu ekle","dodaj spis treści do dokumentu","दस्तावेज़ में विषयसूची जोड़ो","thêm mục lục vào tài liệu","tambahkan daftar isi pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["explain the changes to the code","объясни изменения в коде","кодтағы өзгерістерді түсіндір","explique as alterações no código","explica los cambios en el código","explique les modifications du code","اشرح التغييرات في الكود","解释代码中的改动","코드 변경 사항을 설명해","コードの変更点を説明して","erkläre die änderungen am code","spiega le modifiche al codice","koddaki değişiklikleri açıkla","wyjaśnij zmiany w kodzie","कोड में बदलाव समझाओ","giải thích các thay đổi trong mã","jelaskan perubahan pada kode"].includes(q))return true;
    // Exact refinements: inline code, checklist and execution instructions.
    if(kind==="translation"&&["preserve inline code in the translation","сохрани встроенный код в переводе","аудармадағы кірістірілген кодты сақта","preserve o código inline na tradução","conserva el código en línea de la traducción","conserve le code en ligne dans la traduction","حافظ على الشفرة المضمنة في الترجمة","保留译文中的行内代码","번역의 인라인 코드를 유지해","翻訳のインラインコードを維持して","behalte inline-code in der übersetzung bei","mantieni il codice inline nella traduzione","çeviride satır içi kodu koru","zachowaj kod śródtekstowy w tłumaczeniu","अनुवाद में इनलाइन कोड बनाए रखो","giữ nguyên mã nội tuyến trong bản dịch","pertahankan kode sebaris dalam terjemahan"].includes(q))return true;
    if(kind==="document"&&["turn the document into a checklist","преобразуй документ в контрольный список","құжатты бақылау тізіміне айналдыр","transforme o documento em uma lista de verificação","convierte el documento en una lista de verificación","transforme le document en liste de contrôle","حوّل المستند إلى قائمة تحقق","将文档转换为检查清单","문서를 체크리스트로 바꿔","文書をチェックリストに変換して","wandle das dokument in eine checkliste um","trasforma il documento in una lista di controllo","belgeyi kontrol listesine dönüştür","przekształć dokument w listę kontrolną","दस्तावेज़ को चेकलिस्ट में बदलो","chuyển tài liệu thành danh sách kiểm tra","ubah dokumen menjadi daftar periksa"].includes(q))return true;
    if(kind==="programming"&&["add instructions to run the code","добавь инструкции запуска кода","кодты іске қосу нұсқауларын қос","adicione instruções para executar o código","añade instrucciones para ejecutar el código","ajoute des instructions pour exécuter le code","أضف تعليمات تشغيل الكود","添加代码运行说明","코드 실행 방법을 추가해","コードの実行手順を追加して","füge anweisungen zum ausführen des codes hinzu","aggiungi istruzioni per eseguire il codice","kodu çalıştırma talimatlarını ekle","dodaj instrukcje uruchomienia kodu","कोड चलाने के निर्देश जोड़ो","thêm hướng dẫn chạy mã","tambahkan petunjuk menjalankan kode"].includes(q))return true;
    // Exact refinements: markup, summary and dependency versions.
    if(kind==="translation"&&["preserve the original html tags","сохрани исходные html-теги","бастапқы html тегтерін сақта","preserve as tags html originais","conserva las etiquetas html originales","conserve les balises html d’origine","حافظ على وسوم html الأصلية","保留原文的 html 标签","원문의 html 태그를 유지해","原文の html タグを維持して","behalte die ursprünglichen html-tags bei","mantieni i tag html originali","özgün html etiketlerini koru","zachowaj oryginalne znaczniki html","मूल html टैग बनाए रखो","giữ nguyên các thẻ html gốc","pertahankan tag html asli"].includes(q))return true;
    if(kind==="document"&&["add an executive summary to the document","добавь краткое резюме в документ","құжатқа қысқаша түйін қос","adicione um resumo executivo ao documento","añade un resumen ejecutivo al documento","ajoute une synthèse au document","أضف ملخصًا تنفيذيًا إلى المستند","给文档添加执行摘要","문서에 요약을 추가해","文書に要約を追加して","füge dem dokument eine kurzfassung hinzu","aggiungi una sintesi al documento","belgeye yönetici özeti ekle","dodaj streszczenie do dokumentu","दस्तावेज़ में संक्षिप्त सारांश जोड़ो","thêm bản tóm tắt vào tài liệu","tambahkan ringkasan eksekutif pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["specify the dependency versions for the code","укажи версии зависимостей для кода","кодтың тәуелділік нұсқаларын көрсет","indique as versões das dependências do código","indica las versiones de las dependencias del código","indique les versions des dépendances du code","حدد إصدارات تبعيات الكود","注明代码依赖的版本","코드의 의존성 버전을 명시해","コードの依存関係のバージョンを明記して","gib die versionsnummern der codeabhängigkeiten an","specifica le versioni delle dipendenze del codice","kodun bağımlılık sürümlerini belirt","podaj wersje zależności kodu","कोड की निर्भरताओं के संस्करण बताओ","chỉ rõ phiên bản phụ thuộc của mã","sebutkan versi dependensi kode"].includes(q))return true;
    if(kind==="translation"&&["preserve the original markdown links","сохрани исходные markdown-ссылки","бастапқы markdown сілтемелерін сақта","preserve os links markdown originais","conserva los enlaces markdown originales","conserve les liens markdown d’origine","حافظ على روابط markdown الأصلية","保留原文的 markdown 链接","원문의 markdown 링크를 유지해","原文の markdown リンクを維持して","behalte die ursprünglichen markdown-links bei","mantieni i link markdown originali","özgün markdown bağlantılarını koru","zachowaj oryginalne linki markdown","मूल markdown लिंक बनाए रखो","giữ nguyên các liên kết markdown gốc","pertahankan tautan markdown asli"].includes(q))return true;
    if(kind==="document"&&["add an action items section to the document","добавь раздел действий в документ","құжатқа әрекеттер бөлімін қос","adicione uma seção de ações ao documento","añade una sección de acciones al documento","ajoute une section d’actions au document","أضف قسم الإجراءات إلى المستند","给文档添加行动事项章节","문서에 실행 항목 섹션을 추가해","文書に対応事項の節を追加して","füge dem dokument einen abschnitt mit maßnahmen hinzu","aggiungi una sezione di azioni al documento","belgeye eylemler bölümü ekle","dodaj sekcję działań do dokumentu","दस्तावेज़ में कार्रवाई अनुभाग जोड़ो","thêm phần hành động vào tài liệu","tambahkan bagian tindakan pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["add tests for invalid input to the code","добавь тесты некорректного ввода в код","кодқа жарамсыз енгізу тесттерін қос","adicione testes de entrada inválida ao código","añade pruebas de entrada no válida al código","ajoute des tests de saisie invalide au code","أضف اختبارات الإدخال غير الصالح للكود","为代码添加无效输入测试","코드에 잘못된 입력 테스트를 추가해","コードに不正な入力のテストを追加して","füge tests für ungültige eingaben zum code hinzu","aggiungi test per input non validi al codice","koda geçersiz girdi testleri ekle","dodaj testy nieprawidłowych danych wejściowych do kodu","कोड में अमान्य इनपुट के परीक्षण जोड़ो","thêm kiểm thử đầu vào không hợp lệ cho mã","tambahkan pengujian input tidak valid pada kode"].includes(q))return true;
    if(kind==="translation"&&["preserve the original placeholders","сохрани исходные заполнители","бастапқы толтырғыштарды сақта","preserve os marcadores de posição originais","conserva los marcadores de posición originales","conserve les espaces réservés d’origine","حافظ على العناصر النائبة الأصلية","保留原始占位符","원래 자리 표시자를 유지해","元のプレースホルダーを維持して","behalte die ursprünglichen platzhalter bei","mantieni i segnaposto originali","özgün yer tutucuları koru","zachowaj oryginalne symbole zastępcze","मूल प्लेसहोल्डर बनाए रखो","giữ nguyên các chỗ giữ chỗ gốc","pertahankan placeholder asli"].includes(q))return true;
    if(kind==="document"&&["add an assumptions section to the document","добавь раздел предположений в документ","құжатқа болжамдар бөлімін қос","adicione uma seção de premissas ao documento","añade una sección de supuestos al documento","ajoute une section d’hypothèses au document","أضف قسم الافتراضات إلى المستند","给文档添加假设章节","문서에 가정 섹션을 추가해","文書に前提条件の節を追加して","füge dem dokument einen abschnitt mit annahmen hinzu","aggiungi una sezione sulle ipotesi al documento","belgeye varsayımlar bölümü ekle","dodaj sekcję założeń do dokumentu","दस्तावेज़ में मान्यताओं का अनुभाग जोड़ो","thêm phần giả định vào tài liệu","tambahkan bagian asumsi pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["preserve the original file names","сохрани исходные имена файлов","бастапқы файл атауларын сақта","preserve os nomes de arquivo originais","conserva los nombres de archivo originales","conserve les noms de fichiers d’origine","حافظ على أسماء الملفات الأصلية","保留原始文件名","원래 파일 이름을 유지해","元のファイル名を維持して","behalte die ursprünglichen dateinamen bei","mantieni i nomi dei file originali","özgün dosya adlarını koru","zachowaj oryginalne nazwy plików","मूल फ़ाइल नाम बनाए रखो","giữ nguyên tên tệp gốc","pertahankan nama berkas asli"].includes(q))return true;
    if(kind==="translation"&&["preserve the original numbers","сохрани исходные числа","бастапқы сандарды сақта","preserve os números originais","conserva los números originales","conserve les nombres d’origine","حافظ على الأرقام الأصلية","保留原始数字","원래 숫자를 유지해","元の数字を維持して","behalte die ursprünglichen zahlen bei","mantieni i numeri originali","özgün sayıları koru","zachowaj oryginalne liczby","मूल संख्याएँ बनाए रखो","giữ nguyên các số gốc","pertahankan angka asli"].includes(q))return true;
    if(kind==="document"&&["add a risks section to the document","добавь раздел рисков в документ","құжатқа тәуекелдер бөлімін қос","adicione uma seção de riscos ao documento","añade una sección de riesgos al documento","ajoute une section sur les risques au document","أضف قسم المخاطر إلى المستند","给文档添加风险章节","문서에 위험 섹션을 추가해","文書にリスクの節を追加して","füge dem dokument einen risikoabschnitt hinzu","aggiungi una sezione sui rischi al documento","belgeye riskler bölümü ekle","dodaj sekcję ryzyka do dokumentu","दस्तावेज़ में जोखिमों का अनुभाग जोड़ो","thêm phần rủi ro vào tài liệu","tambahkan bagian risiko pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["explain the time and space complexity of the code","объясни временную и пространственную сложность кода","кодтың уақыттық және кеңістіктік күрделілігін түсіндір","explique a complexidade de tempo e espaço do código","explica la complejidad temporal y espacial del código","explique la complexité temporelle et spatiale du code","اشرح التعقيد الزمني والمكاني للكود","解释代码的时间和空间复杂度","코드의 시간 및 공간 복잡도를 설명해","コードの時間計算量と空間計算量を説明して","erkläre die zeit- und speicherkomplexität des codes","spiega la complessità temporale e spaziale del codice","kodun zaman ve alan karmaşıklığını açıkla","wyjaśnij złożoność czasową i pamięciową kodu","कोड की समय और स्थान जटिलता समझाओ","giải thích độ phức tạp thời gian và không gian của mã","jelaskan kompleksitas waktu dan ruang kode"].includes(q))return true;
    if(kind==="translation"&&["preserve the original paragraph numbering","сохрани исходную нумерацию абзацев","абзацтардың бастапқы нөмірленуін сақта","preserve a numeração original dos parágrafos","conserva la numeración original de los párrafos","conserve la numérotation originale des paragraphes","حافظ على ترقيم الفقرات الأصلي","保留原文的段落编号","원래 문단 번호를 유지해","元の段落番号を維持して","behalte die ursprüngliche absatznummerierung bei","mantieni la numerazione originale dei paragrafi","özgün paragraf numaralandırmasını koru","zachowaj oryginalną numerację akapitów","मूल अनुच्छेद क्रमांकन बनाए रखो","giữ nguyên số thứ tự đoạn văn gốc","pertahankan penomoran paragraf asli"].includes(q))return true;
    if(kind==="document"&&["add a responsibilities section to the document","добавь раздел обязанностей в документ","құжатқа міндеттер бөлімін қос","adicione uma seção de responsabilidades ao documento","añade una sección de responsabilidades al documento","ajoute une section sur les responsabilités au document","أضف قسم المسؤوليات إلى المستند","给文档添加职责章节","문서에 책임 항목을 추가해","文書に責任分担の節を追加して","füge dem dokument einen abschnitt zu verantwortlichkeiten hinzu","aggiungi una sezione sulle responsabilità al documento","belgeye sorumluluklar bölümü ekle","dodaj sekcję odpowiedzialności do dokumentu","दस्तावेज़ में जिम्मेदारियों का अनुभाग जोड़ो","thêm phần trách nhiệm vào tài liệu","tambahkan bagian tanggung jawab pada dokumen"].includes(q))return true;
    if(kind==="programming"&&["add error handling to the code","добавь обработку ошибок в код","кодқа қателерді өңдеуді қос","adicione tratamento de erros ao código","añade manejo de errores al código","ajoute la gestion des erreurs au code","أضف معالجة الأخطاء إلى الكود","为代码添加错误处理","코드에 오류 처리를 추가해","コードにエラー処理を追加して","füge dem code eine fehlerbehandlung hinzu","aggiungi la gestione degli errori al codice","koda hata işleme ekle","dodaj obsługę błędów do kodu","कोड में त्रुटि प्रबंधन जोड़ो","thêm xử lý lỗi vào mã","tambahkan penanganan kesalahan pada kode"].includes(q))return true;
    const patterns={
      translation:/^(?:correct the translation|revise the translation|fix the translation|исправь перевод|уточни перевод|отредактируй перевод|аударманы түзет|аударманы қысқарт)$/u,
      document:/^(?:revise the document|edit the document|shorten the document|отредактируй документ|исправь документ|сократи документ|құжатты түзет|құжатты қысқарт)$/u,
      programming:/^(?:fix the code|correct the code|refactor the code|исправь код|оптимизируй код|перепиши код|кодты түзет|кодты оңтайландыр)$/u
    };
    // Explicit tool-specific edit followed by a colon and actual instructions.
  // Keep the original result and constraints, but never revive an abandoned tool.
  const colon=q.search(/[:：]/u);
  if(colon>0&&(explicitPrefixes[kind]||[]).includes(q.slice(0,colon).trim())&&/[\p{L}\p{N}\p{S}]/u.test(q.slice(colon+1)))return true;
  return Boolean(patterns[kind]?.test(q));
  }
  function resolveHelperMode(messages){
    const latest=messages.at(-1)?.content||"";
    const direct=helperKind(latest);
    if(direct)return direct;
    const start=messages.findLastIndex(m=>m.role==="user"&&helperKind(m.content));
    if(start<0)return null;
    const kind=helperKind(messages[start].content);
    // Once the user changes topic, do not silently resume the prior tool.
    const revisions=messages.slice(start+1).filter(m=>m.role==="user");
    return revisions.length&&revisions.every(m=>isHelperRevision(m.content,kind))?kind:null;
  }
  const isExplicitTextTask=text=>isProgrammingHelper(text)||isTranslationHelper(text)||isDocumentHelper(text);
  function missingHelperResult(messages){
    const latest=messages.at(-1);
    if(latest?.role!=="user"||helperKind(latest.content))return false;
    const mode=resolveHelperMode(messages);
    if(!mode)return false;
    const normalized=latest.content.normalize("NFC").trim().replace(/\s+/gu," ").replace(/[.!?。؟！।]+$/u,"").toLowerCase();
    // Only a translation language change can be generated from the original source.
    // Document rewrites and code explanations need the exact completed result.
    const fromSource=mode==="translation"&&helperLanguageRevision(normalized,mode);
    return !fromSource&&messages.at(-2)?.role!=="assistant";
  }
  function missingHelperSource(messages){
    if(!resolveHelperMode(messages))return false;
    const task=messages.findLast(m=>m.role==="user"&&helperKind(m.content));
    if(!task)return false;
    const boundary=task.content.search(/\r?\n\r?\n/u);
    return boundary<0||!hasVisibleAnswer(task.content.slice(boundary));
  }
  function buildRequestHistory(messages,effort,instructions,model=selectedTextModel){
    if(missingHelperSource(messages)||missingHelperResult(messages))return null;
    // Scope before applying the byte/turn budget. Earlier unrelated questions
    // must not consume space or displace the active text task header.
    const taskStart=messages.findLastIndex(m=>m.role==="user"&&isExplicitTextTask(m.content));
    if(taskStart>0)messages=messages.slice(taskStart);
    const fullMode=resolveHelperMode(messages);
    const latest=messages.at(-1);
    if(!latest||latest.role!=="user"||latest.content.length>20000)return null;
    if(fullMode)return packHelperHistory(messages,effort,instructions,fullMode,model);
    const payload=messages=>chatPayload(messages,effort,instructions,model);
    const clean=m=>({role:m.role,content:m.content});
    const history=[clean(latest)];
    if(requestBytes(payload(history))>50000)return null;
    const messageBytes=item=>requestBytes(item)+1;
    function fitAssistantContext(item,limitBytes){
      const source=item.content;
      const marker="\n\n[... середина предыдущего ответа сокращена для контекста ...]\n\n";
      if(limitBytes<500||source.length<200)return null;
      let low=0,high=Math.min(8000,source.length-1),best=null;
      while(low<=high){
        const keep=Math.floor((low+high)/2);
        const first=Math.ceil(keep*.35),last=keep-first;
        const prefix=source.slice(0,first).replace(/[\uD800-\uDBFF]$/u,"");
        const suffix=last?source.slice(-last).replace(/^[\uDC00-\uDFFF]/u,""):"";
        const compact={role:"assistant",content:prefix+marker+suffix};
        if(compact.content.length<=20000&&messageBytes(compact)<=limitBytes){
          best=compact;low=keep+1;
        }else high=keep-1;
      }
      return best?.content.length>=200?best:null;
    }

    const turns=[];
    for(const m of messages.slice(0,-1)){
      if(m.role==="user")turns.push([clean(m)]);
      else if(m.role==="assistant"&&turns.length&&turns.at(-1).length===1)turns.at(-1).push(clean(m));
    }
    // Preserve the original question when possible, as in the previous
    // context policy. Reserve one slot and its byte cost before older turns.
    const original=turns.length&&(turns.length>=8||taskStart>=0)?turns[0][0]:null;
    const reserve=original&&original.content.length<=20000&&requestBytes(payload([original,...history]))<=50000?original:null;
    const fits=items=>requestBytes(payload(reserve?[reserve,...items]:items))<=50000;
    const max=reserve?15:16;
    for(let i=turns.length-1;i>=(reserve?1:0)&&history.length<max;i--){
      const [question,answer]=turns[i];
      if(question.content.length>20000)continue;
      const withQuestion=[question,...history];
      if(!fits(withQuestion))continue;
      if(answer&&history.length<=max-2){
        const budget=50000-requestBytes(payload(reserve?[reserve,...withQuestion]:withQuestion));
        let reply=answer;
        if(reply.content.length>20000||messageBytes(reply)>budget)reply=fitAssistantContext(answer,Math.min(budget,12000));
        if(reply&&fits([question,reply,...history])){history.unshift(question,reply);continue}
      }
      history.unshift(question);
    }
    if(reserve){
      const answer=turns[0][1];
      if(taskStart>=0&&answer&&history.length<15){
        const budget=50000-requestBytes(payload([reserve,...history]));
        const reply=answer.content.length<=20000&&messageBytes(answer)<=budget
          ?answer:fitAssistantContext(answer,Math.min(budget,12000));
        if(reply&&requestBytes(payload([reserve,reply,...history]))<=50000)history.unshift(reply);
      }
      history.unshift(reserve);
    }
    // The byte/turn limit can hide an intervening topic change while keeping
    // the old tool header. Never let compression resurrect a retired mode.
    const packedMode=resolveHelperMode(history);
    if(packedMode){
      const start=messages.findLastIndex(m=>m.role==="user"&&helperKind(m.content));
      const kind=helperKind(messages[start]?.content);
      const boundary=messages.findIndex((m,index)=>index>start&&m.role==="user"&&!isHelperRevision(m.content,kind));
      if(boundary>start)return buildRequestHistory(messages.slice(boundary),effort,instructions,model);
    }
    if(missingHelperResult(history))return null;
    return history;
  }

  // For an active text tool, every explicit user revision is a constraint.
  // Evict optional model answers before user requirements; never truncate a result.
  function packHelperHistory(messages,effort,instructions,mode,model){
    const latest=messages.at(-1);
    const normalized=latest.content.normalize("NFC").trim().replace(/\s+/gu," ").replace(/[.!?。؟！।]+$/u,"").toLowerCase();
    const requiredAnswer=!helperKind(latest.content)&&!(mode==="translation"&&helperLanguageRevision(normalized,mode));
    const lastAnswerIndex=messages.length-2;
    if(requiredAnswer&&messages[lastAnswerIndex]?.role!=="assistant")return null;
    const chosen=new Set();
    for(let i=0;i<messages.length;i++){
      if(messages[i].role==="user"||(requiredAnswer&&i===lastAnswerIndex)){
        if(messages[i].content.length>20000)return null;
        chosen.add(i);
      }
    }
    const materialize=()=>messages.filter((_,i)=>chosen.has(i)).map(m=>({role:m.role,content:m.content}));
    const fits=()=>chosen.size<=16&&requestBytes(chatPayload(materialize(),effort,instructions,model))<=50000;
    if(!fits())return null;
    for(let i=messages.length-2;i>=0&&chosen.size<16;i--){
      if(chosen.has(i)||messages[i].role!=="assistant"||messages[i].content.length>20000)continue;
      chosen.add(i);
      if(!fits())chosen.delete(i);
    }
    const packed=materialize();
    if(resolveHelperMode(packed)!==mode||missingHelperResult(packed))return null;
    return packed;
  }

  // Use the same history projection before committing a question and on retry.
  function remoteHistory(messages,replaceId=null){
    const projected=messages.filter(m=>(m.role==="user"||m.role==="assistant")&&!m.localGreeting&&!(m.role==="user"&&isMotherName(m.content))&&m.id!==replaceId);
    // Older sessions can contain duplicate submissions of the same unanswered
    // question. Collapse only identical adjacent user turns in the outgoing
    // context; never delete or modify the visible conversation.
    return projected.filter((m,i)=>i===0||m.role!=="user"||projected[i-1].role!=="user"||m.content!==projected[i-1].content);
  }
  async function runAI(chat,replaceId=null,preparedHistory=null){
    cancelComposerDictation();
    // Never submit an old conversation when the user is now in another chat.
    if(!threads.includes(chat)||current!==chat.id)return;
    const last=chat.messages.at(-1);
    if(replaceId?last?.id!==replaceId||last.role!=="assistant"||last.localGreeting||chat.messages.at(-2)?.role!=="user":last?.role!=="user")return;
    if(!allowRemote()){
      showStatus("Предпросмотр: настоящий GPT-OSS 120B ещё не подключён. Сообщения никуда не отправляются.");
      return;
    }
    if(abort||composerComposing){if(!composerComposing)notify("Завершите предыдущий запрос.");return}
    // A retry must not destroy the previous fragment before a replacement
    // arrives. A new user message already clears that fragment in sendMessage.
    activeStreamText="";
    const previousFocus=document.activeElement;
    const effort=state.reason,instructions=personalInstructions;
    const controller=new AbortController();abort=controller;pending=chat.id;pendingReplaceId=replaceId;retryAnswerId=null;
    // Do not stop complex inference after an arbitrary 45 seconds.
    // The user retains the explicit Stop button.
    const stop=$("#sessionStop");stop.dataset.effort=effort;stop.hidden=false;$("#sendButton").disabled=true;
    refreshRetryControls();
    showStatus("Анализирую запрос…");
    // Retry hides its own button; focus the visible Stop control, not a hidden element.
    if(previousFocus?.id==="sessionRetry"||previousFocus?.dataset.session==="retry-answer"||previousFocus?.closest("#view-tools"))stop.focus({preventScroll:true});
    const entireHistory=remoteHistory(chat.messages,replaceId);
    const history=preparedHistory||buildRequestHistory(entireHistory,effort,instructions);
    if(!history){
      retryAnswerId=replaceId;
      showStatus("Уточнение не помещается вместе с исходной задачей. Сократите текст или подготовьте новый запрос.",false,true);
      abort=null;pending=null;pendingReplaceId=null;activeStreamText="";
      resizeInput();focusAfterRequest(stop,chat);stop.hidden=true;
      return;
    }
    const kind=resultFormat(history);
    const approvedMemory=nextChatMemory;nextChatMemory=null;
    const memoryContext=approvedMemory?.chat===chat&&!chat.temporary&&!$("#sessionTemporary")?.checked&&kind==="normal"?approvedMemory.context:null;
    const formatting=resultOptions(kind,chat);
    let streamingBubble=null,streamedPartial="",keepIncomplete=false;
    try{
      requestsAttempted++;activeAttempts.add(controller);
      window.KazInternalSettings?.refreshUsage?.();
      const response=await waitForChatIO(()=>fetch("/api/chat",{
        method:"POST",headers:{"content-type":"application/json","accept":"text/event-stream",...(memoryContext?{"x-kaz-memory-context":memoryContext,"x-kaz-chat-temporary":"false","x-kaz-memory-revision":String(approvedMemory.revision),"x-kaz-memory-ids":approvedMemory.ids.join(",")}:{})},
        credentials:"same-origin",signal:controller.signal,
        body:JSON.stringify(chatPayload(history,effort,instructions,selectedTextModel))
      }),controller.signal,CHAT_HEADER_WAIT_MS,late=>{
        if(late?.body&&!late.body.locked)void late.body.cancel().catch(()=>{});
      });
      // An aborted transport may still resolve its fetch. Do not attach
      // even a temporary response to a different conversation.
      if(abort!==controller||controller.signal.aborted||current!==chat.id||!threads.includes(chat)){
        if(response.body&&!response.body.locked)void response.body.cancel().catch(()=>{});
        return;
      }
      const reportedEffort=response.headers.get("x-kaz-ai-reasoning-effort");
      if(response.ok&&reportedEffort!==null&&reportedEffort!==effort){
        if(response.body&&!response.body.locked)void response.body.cancel().catch(()=>{});
        const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error;
      }
      let data=null;
      if(response.ok&&/text\/event-stream/i.test(response.headers.get("content-type")||"")){
        streamingBubble=make("div","message message-assistant");
        streamingBubble.dataset.resultFormat=kind;
        activeStreamingBubble=streamingBubble;
        streamingBubble.dataset.thread=chat.id;
        streamingBubble.append(make("div","message-label","Kaz AI"));
        const answerSpan=make("div","session-stream-answer");
        answerSpan.dir="auto";
        streamingBubble.append(answerSpan);
        appendAnswerEffort(streamingBubble,effort);
        const viewport=$("#mainContent");
        const following=state.screen==="chat"&&viewport.scrollHeight-viewport.scrollTop-viewport.clientHeight<130;
        $("#chatMessages").append(streamingBubble);
        // A delayed first response must not displace an older message being read.
        if(following)viewport.scrollTop=viewport.scrollHeight;
        let lastPaint=0,lastRenderedValue="";
        const streamed=await readAIStream(response,(value,status)=>{
          if(abort!==controller||controller.signal.aborted||current!==chat.id)return;
          if(hasVisibleName(value)){
            if(incompleteByThread.has(chat)){
              const before=captureTextLayout();clearIncomplete(chat);
              if(before)refreshTextLayout(before,false);
            }
            streamedPartial=value;activeStreamText=value;
          }
          // Avoid parsing huge Markdown replies every 100 ms; long answers
          // update less often, keeping scrolling and Stop responsive.
          const minInterval=Math.min(1200,120+Math.floor(value.length/40));
          if(value===lastRenderedValue){if(status)showStatus(status);return}
          if(lastRenderedValue&&!status&&Date.now()-lastPaint<minInterval)return;
          lastPaint=Date.now();lastRenderedValue=value;
          const area=$("#mainContent");
          const following=state.screen==="chat"&&area.scrollHeight-area.scrollTop-area.clientHeight<130;
          const reading=state.screen==="chat"&&!following?captureTextLayout():null;
          repaintStreamAnswer(answerSpan,value,formatting);
          if(following)area.scrollTop=area.scrollHeight;
          else if(reading)refreshTextLayout(reading,false);
          showStatus(status||"ИИ отвечает…");
        },controller.signal,effort);
        if(abort!==controller||controller.signal.aborted)return;
        if(streamed!==lastRenderedValue){
          const finalPosition=captureTextLayout();
          repaintStreamAnswer(answerSpan,streamed,formatting);
          if(finalPosition)refreshTextLayout(finalPosition,false);
        }
        data={text:streamed};
      }else{
        data=await readAIJson(response,controller.signal);
      }
      // An outdated answer cannot change the status of a different chat.
      if(abort!==controller||controller.signal.aborted||!threads.includes(chat)||current!==chat.id)return;
      if(!response.ok){
        const incident=typeof data?.incidentId==="string"&&/^[a-f0-9]{12}$/.test(data.incidentId)?" Код ошибки: "+data.incidentId:"";
        finishAttempt(controller,"failed");
        if(data?.code==="AI_QUOTA_EXHAUSTED"){
          // A quota reset must not require resending and duplicating a question.
          // Retrying remains manual: never spend the user's quota automatically.
          retryAnswerId=replaceId;
          const mayRetry=replaceId
            ? chat.messages.at(-1)?.id===replaceId
            : chat.messages.at(-1)?.role==="user";
          showStatus("Дневной лимит ИИ исчерпан. Попробуйте после его обновления."+incident,true,Boolean(mayRetry));
        }
        else if(data?.code==="AI_RATE_LIMITED"||(response.status===429&&!data?.code)){
          retryAnswerId=replaceId;
          showStatus("Слишком много запросов за короткое время. Попробуйте позднее."+incident,false,true);
        }else if(data?.code==="ACCESS_REQUIRED"){
          retryAnswerId=replaceId;
          const mayRetry=replaceId
            ? chat.messages.at(-1)?.id===replaceId
            : chat.messages.at(-1)?.role==="user";
          showStatus("Серверный ИИ ещё не настроен. Повторите запрос после настройки сервера."+incident,false,Boolean(mayRetry));
        }
        else if(["AI_RESPONSE_INTERRUPTED","AI_PROVIDER_TIMEOUT","AI_STAGE_TIMEOUT","AI_PROVIDER_ABORTED","AI_CAPACITY_UNAVAILABLE","AI_PROVIDER_REQUEST_TOO_LARGE","AI_MODEL_ACCESS_DENIED","AI_MODEL_UNAVAILABLE","AI_MODEL_EMPTY","AI_EMPTY","AI_REVIEW_OUTPUT_LIMIT","AI_STREAM_FRAME_LIMIT","AI_STREAM_INVALID","AI_OUTPUT_INCOMPLETE"].includes(data?.code)){
          const error=new Error("AI request failed");error.code=data.code;
          if(typeof data.incidentId==="string"&&/^[a-f0-9]{12}$/.test(data.incidentId))error.incidentId=data.incidentId;
          throw error;
        }
        else{
          retryAnswerId=replaceId;
          const message=typeof data?.message==="string"&&data.message.trim()&&data.message.length<=2000
            ?data.message:"Ответ ИИ сейчас недоступен. Попробуйте позже.";
          showStatus(message+incident,false,true);
        }
        window.KazInternalSettings?.notify("failed");
        return;
      }
      if(abort!==controller||controller.signal.aborted||!threads.includes(chat))return;
      if(data&&typeof data==="object"&&(invalidAnswerEnvelope(data)||incompleteAnswerMetadata(data))){const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error}
      if(!data||typeof data.text!=="string"||!hasVisibleName(data.text))throw new Error("EMPTY_RESPONSE");
      if((data.model!==undefined&&data.model!=="gpt-oss-120b")
        ||(data.effort!==undefined&&data.effort!==effort)
        ||(data.incomplete!==undefined&&typeof data.incomplete!=="boolean")){
        const error=new Error("STREAM_INVALID");error.code="STREAM_INVALID";throw error;
      }
      if(data.text.length>500000){const error=new Error("STREAM_TOO_LONG");error.code="STREAM_TOO_LONG";throw error}
      // A nonempty, validated replacement can now supersede the old preview.
      clearIncomplete(chat);
      if(data.incomplete===true){
        // The JSON fallback must never silently save an unfinished AI answer.
        streamingBubble=make("div","message message-assistant");
        streamingBubble.dataset.resultFormat=kind;
        streamingBubble.append(make("div","message-label","Kaz AI"));
        const partial=make("div","session-stream-answer");
        partial.dir="auto";
        if(window.KazFormat?.render)partial.append(window.KazFormat.render(data.text,formatting));
        else partial.textContent=data.text;
        streamingBubble.append(partial);
        appendAnswerEffort(streamingBubble,effort);
        $("#chatMessages").append(streamingBubble);
        streamedPartial=data.text;
        const error=new Error("AI_OUTPUT_INCOMPLETE");error.code="AI_OUTPUT_INCOMPLETE";
        throw error;
      }
      if(replaceId){
        const existing=chat.messages.at(-1);
        if(existing?.id!==replaceId||existing.role!=="assistant")throw new Error("STREAM_INVALID");
        existing.content=data.text;existing.rating=null;existing.effort=effort;existing.resultFormat=kind;
      }else{
        if(threads.includes(chat))chat.messages.push({id:nextId(),role:"assistant",content:data.text,effort,resultFormat:kind});
      }
      // Give the transient answer its final ID before the same-chat redraw.
      // Focus and reading anchors can then follow the actual saved message.
      if(streamingBubble&&chat.messages.at(-1)?.role==="assistant")streamingBubble.dataset.messageId=chat.messages.at(-1).id;
      if(activeStreamingBubble===streamingBubble)activeStreamingBubble=null;
      if(current===chat.id){
        const viewport=$("#mainContent"),outsideChat=state.screen!=="chat",previousTop=viewport.scrollTop;
        touchChat(chat);displayThread(chat);renderChat();renderHistory();
        // Activity order must also stay current in the already-open project list.
        if(state.screen==="projects")renderSessionProjects();
        // Rebuilding a visible list can temporarily shrink its height and
        // clamp scrollTop even when the hidden transcript preserved it.
        if(outsideChat)viewport.scrollTop=previousTop;
      }
      showStatus("");
      finishAttempt(controller,"success");
      window.KazInternalSettings?.notify("completed");
    }catch(e){
      if(abort!==controller)return;
      if(controller.signal.aborted){
        const canRetry=replaceId
          ? chat.messages.at(-1)?.id===replaceId
          : chat.messages.at(-1)?.role==="user";
        if(controller.signal.reason==="manual"){
          retryAnswerId=replaceId;
          showStatus("Генерация ответа остановлена.",false,Boolean(canRetry));
        }
        // Navigation and deletion must not display stale status messages.
      }else{
        finishAttempt(controller,"failed");
        retryAnswerId=replaceId;
        const quota=e?.code==="AI_QUOTA_EXHAUSTED";
        const offline=typeof navigator!=="undefined"&&navigator.onLine===false;
        const message=quota?"Дневной лимит ИИ исчерпан. Попробуйте после его обновления."
          :e?.code==="AI_RATE_LIMITED"?"Слишком много запросов за короткое время. Попробуйте позднее."
          :e?.code==="AI_RESPONSE_INTERRUPTED"?"Сервис ИИ прервал обработку ответа. Можно повторить запрос."
          :e?.code==="AI_PROVIDER_TIMEOUT"||e?.code==="AI_STAGE_TIMEOUT"?"Cloudflare превысил время обработки ответа. Можно повторить запрос."
          :e?.code==="AI_PROVIDER_ABORTED"?"Cloudflare прервал запрос. Можно повторить его позже."
          :e?.code==="AI_CAPACITY_UNAVAILABLE"?"Cloudflare сейчас перегружен. Попробуйте позже."
          :e?.code==="AI_PROVIDER_REQUEST_TOO_LARGE"?"Cloudflare отклонил слишком большой запрос."
          :e?.code==="AI_MODEL_ACCESS_DENIED"?"Cloudflare не разрешает использовать выбранную модель в этом аккаунте."
          :e?.code==="AI_MODEL_UNAVAILABLE"?"Модель сейчас недоступна в Cloudflare. Попробуйте позже."
          :e?.code==="AI_MODEL_EMPTY"||e?.code==="AI_EMPTY"?"Нейросеть не вернула текст решения."
          :e?.code==="STREAM_TOO_LONG"?"Решение слишком длинное для проверки. Попробуйте уточнить задание."
          :e?.code==="AI_REVIEW_OUTPUT_LIMIT"?"Решение слишком длинное для проверки. Попробуйте уточнить задание."
          :e?.code==="AI_STREAM_FRAME_LIMIT"?"Нейросеть вернула повреждённые данные. Попробуйте снова."
          :e?.code==="AI_UNAVAILABLE"?"Сервис ИИ временно недоступен. Это не обязательно проблема вашего интернета."
          :e?.code==="STREAM_INTERRUPTED"?"Ответ от сервера оборвался до завершения. Попробуйте повторить запрос."
          :e?.code==="STREAM_INVALID"||e?.code==="AI_STREAM_INVALID"?"Получены повреждённые данные ответа. Часть текста могла не дойти."
          :e?.code==="AI_OUTPUT_INCOMPLETE"?"Нейросеть остановилась до завершения ответа. Неполный текст не сохранён, запрос можно повторить."
          :e instanceof TypeError&&offline?"Ваше устройство сейчас не подключено к сети. Проверьте подключение."
          :e instanceof TypeError?"Не удалось связаться с сайтом. Интернет на других сайтах может работать."
          :"Не удалось завершить ответ ИИ. Попробуйте повторить запрос.";
        // Keep genuinely received user-visible output on screen as a temporary,
        // explicitly incomplete preview. Do not commit an unfinished or unaudited
        // answer into conversation history; manual Retry starts a fresh request.
        if(current===chat.id)keepIncomplete=retainIncomplete(chat,streamingBubble,streamedPartial);
        const incident=typeof e?.incidentId==="string"&&/^[a-f0-9]{12}$/.test(e.incidentId)
          ?" Код ошибки: "+e.incidentId:"";
        showStatus(message+incident,quota,true);
        window.KazInternalSettings?.notify("failed");
      }
    }finally{
      if(!keepIncomplete&&incompleteByThread.get(chat)!==streamingBubble)streamingBubble?.remove();
      if(activeStreamingBubble===streamingBubble)activeStreamingBubble=null;
      if(activeAttempts.has(controller))finishAttempt(controller,controller.signal.aborted?"stopped":"failed");
      if(abort===controller){
        abort=null;pending=null;pendingReplaceId=null;activeStreamText="";
        // Also stop a transport that ignored the request's deadline; no new
        // model call is made and the user's existing retry state is preserved.
        if(!controller.signal.aborted)controller.abort("request finished");
        // Enable Retry before moving focus away from Stop.
        resizeInput();focusAfterRequest(stop,chat);stop.hidden=true;
      }
    }
  }
  function stopActiveRequest(reason="manual"){
    const controller=abort;
    if(!controller)return;
    const chat=selected(),replaceId=pendingReplaceId;
    const viewport=$("#mainContent"),previousTop=viewport.scrollTop;
    const preservePosition=state.screen==="chat"&&viewport.scrollHeight-previousTop-viewport.clientHeight>140;
    const canRetry=Boolean(chat&&chat.id===pending&&(
      replaceId ? chat.messages.at(-1)?.id===replaceId
        : chat.messages.at(-1)?.role==="user"
    ));
    // Detach before signalling cancellation: even if the transport ignores Abort,
    // a late answer is rejected by the active-controller identity checks.
    finishAttempt(controller,"stopped");
    abort=null;pending=null;pendingReplaceId=null;
    if(!(reason==="manual"&&canRetry&&retainIncomplete(chat,activeStreamingBubble,activeStreamText,true)))
      activeStreamingBubble?.remove();
    activeStreamingBubble=null;activeStreamText="";
    controller.abort(reason);
    $("#sessionStop").hidden=true;
    retryAnswerId=replaceId;
    const message="Генерация ответа остановлена.";
    showStatus(message,false,canRetry);
    resizeInput();
    // Only an explicit manual Stop action changes focus.
    if(reason==="manual"){
      if(canRetry&&!$("#sessionRetry").hidden&&!$("#sessionRetry").disabled)$("#sessionRetry").focus({preventScroll:true});
      else $("#messageInput").focus({preventScroll:true});
      if(preservePosition)viewport.scrollTop=previousTop;
      else if(state.screen==="chat")viewport.scrollTop=viewport.scrollHeight;
    }
  }
  // This fixed family surprise never calls a model or changes real account limits.
  const isMotherName=value=>/^(муханова айслу|муханова айсулу)$/u.test(
    value.normalize("NFKC").trim().replace(/\s+/gu," ").toLocaleLowerCase("ru"));
  const motherGreeting="Здравствуйте, мама создателя. ❤️\n\nДля вас все ограничения платных систем выключены.";
  function sendMessage(){
    const text=composeText();if(abort||dictationJob||composerComposing)return;
    if(rejectedComposerDrafts.has(current)){
      notify(uiText("Сообщение длиннее 8000 символов. Сократите его перед отправкой."));
      $("#messageInput").focus({preventScroll:true});return;
    }
    if(!text.trim()||(allowRemote()&&!hasVisibleName(text)))return;
    if(emptyToolRevision(text)){notify(uiText("Сначала введите текст или описание задачи."));$("#messageInput").focus();return}
    if(text.length>8000){notify("Сообщение длиннее 8000 символов. Сократите его перед отправкой.");return}
    if(!isMotherName(text)&&!latestFits(text)){
      notify("Запрос слишком большой. Сократите последнее сообщение.");return;
    }
    const familyGreeting=isMotherName(text);
    const previous=state.screen==="welcome"?null:selected();
    const last=previous?.messages.at(-1);
    const savedRetry=previous&&retryStates.get(previous);
    // Re-entering the same unanswered question after an error or Stop is a
    // manual retry, not a second user turn. A completed turn remains repeatable.
    const repeatUnanswered=!familyGreeting&&Boolean(last?.role==="user"&&last.content===text&&
      savedRetry?.lastId===last.id&&savedRetry.replaceId===null);
    let preparedHistory=null;
    if(!familyGreeting&&allowRemote()){
      const projected=remoteHistory(previous?.messages||[]);
      if(!repeatUnanswered)projected.push({role:"user",content:text});
      if(missingHelperSource(projected)){
        notify(uiText("Сначала введите текст или описание задачи."));
        $("#messageInput").focus();return;
      }
      if(missingHelperResult(projected)){
        notify(uiText("Сначала получите полный ответ. Черновик уточнения сохранён."));
        $("#messageInput").focus();return;
      }
      preparedHistory=buildRequestHistory(projected,state.reason,personalInstructions);
      // A rejected context must not consume a draft, a prior incomplete
      // answer, or a new chat ID. Keep the editable input unchanged.
      if(!preparedHistory){
        notify(uiText("Уточнение не помещается вместе с исходной задачей. Сократите текст или подготовьте новый запрос."));
        $("#messageInput").focus();return;
      }
    }
    const chat=previous||newThread(text);
    if(!repeatUnanswered){
      clearIncomplete(chat);
      chat.messages.push({id:nextId(),role:"user",content:text});
    }
    if(familyGreeting)chat.messages.push({id:nextId(),role:"assistant",content:motherGreeting,localGreeting:true});
    touchChat(chat);displayThread(chat);
    $("#messageInput").value="";drafts.delete(chat.id);rejectedComposerDrafts.delete(chat.id);rejectedComposerDrafts.delete(null);welcomeDraft="";resizeInput();
    renderChat();renderHistory();showScreen("chat");scrollChatToBottom();
    if(familyGreeting){nextChatMemory=null;showStatus("");}
    else runAI(chat,null,preparedHistory);
  }
  // Use the actual UTF-16 input limit (the same one enforced by the browser).
  // Numeric counts work in every interface language without changing the draft.
  // Prevent the native maxlength behaviour from silently discarding a pasted suffix.
  // Count the actual replacement, not the original draft plus the clipboard.
  function pastedTextFits(value,start,end,text,limit){
    return value.length-(end-start)+text.replace(/\r\n?/g,"\n").length<=limit;
  }
  function protectTextPaste(field,onReject){
    field.addEventListener("paste",event=>{
      const clipboard=event.clipboardData;
      const text=clipboard?.getData("text/plain");
      if(!text||field.maxLength<0)return;
      if(!pastedTextFits(field.value,field.selectionStart,field.selectionEnd,text,field.maxLength)){
        event.preventDefault();
        onReject();
      }
    });
    // External text drops insert at the pointer, not necessarily at the
    // selected range. Reject potentially truncated copies as a whole.
    // Native drag-to-move inside this same field does not increase length.
    let ownDrag=false;
    field.addEventListener("dragstart",()=>{ownDrag=true});
    field.addEventListener("dragend",()=>{ownDrag=false});
    field.addEventListener("drop",event=>{
      const transfer=event.dataTransfer,move=ownDrag&&transfer?.dropEffect==="move";
      ownDrag=false;
      if(event.defaultPrevented||!transfer||transfer.files?.length||Array.from(transfer.types||[]).includes("Files"))return;
      const text=transfer.getData("text/plain");
      if(!text||field.maxLength<0||move)return;
      if(!pastedTextFits(field.value,0,0,text,field.maxLength)){
        event.preventDefault();
        onReject();
      }
    });
  }
  function appendLengthCounter(body,field){
    const count=make("output","session-length-count");
    count.dir="ltr";count.setAttribute("aria-live","off");
    const update=()=>{count.textContent=field.value.length+" / "+field.maxLength};
    field.addEventListener("input",update);update();body.append(count);return update;
  }
  // A single-line input normalizes newlines in auto-generated names. Saving
  // without an actual edit must retain the original title, not its display form.
  function editedName(value,initial,edited){return initial===edited?value:edited.trim()}
  function nameError(original,initial,edited,limit){
    if(edited.length>limit&&edited!==initial)return "Название не должно превышать 100 символов.";
    if(!hasVisibleName(editedName(original,initial,edited)))return "Введите название.";
    return "";
  }
  function textDialog(title,label,value,onSave){
    openDialog(title,"",body=>{
      const field=make("input","session-input");field.type="text";field.dir="auto";field.maxLength=100;
      field.value=value;const initial=field.value;field.setAttribute("aria-label",uiText(label));
      // Select the existing name on first entry only; validation and cancellation
      // must never select over a user's subsequent edit.
      if(initial)field.addEventListener("focus",()=>field.select(),{once:true});
      body.append(field);appendLengthCounter(body,field);
      const error=make("p","session-help session-name-error");error.id="sessionNameError";error.setAttribute("role","alert");error.hidden=true;
      field.setAttribute("aria-describedby",error.id);
      body.append(error);
      const save=button(uiText("Сохранить"),"dialog-save",null,"session-primary");
      const cancel=button(uiText("Отменить"),"dialog-close",null,"session-button");
      let errorKey="",composing=false,rejectedPaste=false;
      const updateSave=()=>{save.disabled=composing||rejectedPaste};
      field.addEventListener("compositionstart",()=>{composing=true;updateSave()});
      field.addEventListener("compositionend",()=>{composing=false;updateSave();if(errorKey&&!rejectedPaste)showError(nameError(value,initial,field.value,field.maxLength))});
      const showError=key=>{
        errorKey=key;error.textContent=key?uiText(key):"";error.hidden=!key;
        if(key)field.setAttribute("aria-invalid","true");else field.removeAttribute("aria-invalid");
      };
      protectTextPaste(field,()=>{
        rejectedPaste=true;updateSave();
        showError("Название не должно превышать 100 символов.");
      });
      save.addEventListener("click",()=>{
        if(!field.isConnected||composing||rejectedPaste)return;
        const key=nameError(value,initial,field.value,field.maxLength);
        if(key){showError(key);notify(uiText(key));field.focus();return}
        if(onSave(editedName(value,initial,field.value))===false)return;
        closeDialog();
      });
      field.addEventListener("input",()=>{rejectedPaste=false;updateSave();if(errorKey)showError(nameError(value,initial,field.value,field.maxLength))});
      refreshSessionDialog=()=>{
        if(!field.isConnected)return;
        field.setAttribute("aria-label",uiText(label));
        save.textContent=uiText("Сохранить");cancel.textContent=uiText("Отменить");
        if(errorKey)showError(errorKey);
      };
      // IME confirmation must not save a half-composed Kazakh or other name.
      field.addEventListener("keydown",e=>{
        if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){
          e.preventDefault();save.click();
        }
      });
      body.append(save,cancel);
    });
  }
  function confirmDialog(title,explanation,onYes){
    openDialog(title,explanation,body=>{
      const yes=button("Удалить","dialog-confirm",null,"session-danger-button");
      // Make destructive confirmations single-use even if the button receives
      // multiple queued clicks or keyboard activations.
      let confirmed=false;
      yes.addEventListener("click",()=>{
        if(confirmed||!yes.isConnected)return;
        confirmed=true;
        yes.disabled=true;
        try{onYes()}finally{closeDialog()}
      });
      body.append(yes);
    });
  }
  // Tool actions target the current saved chat even if an old history filter
  // would hide it. Clear only a filter that prevents revealing that target.
  function revealHistoryAction(chat,action){
    if(state.screen!=="history")showScreen("history");
    const find=()=>Array.from(document.querySelectorAll("#historyList [data-session]"))
      .find(el=>el.dataset.session===action&&el.dataset.id===chat.id);
    let control=find();
    if(!control&&$("#historySearch").value){$("#historySearch").value="";renderHistory();control=find()}
    control?.focus({preventScroll:true});control?.scrollIntoView({block:"nearest",inline:"nearest"});return control;
  }
  function handle(action,id,details={}){
    const chat=threads.find(c=>c.id===id);
    const project=projects.find(p=>p.id===id);
    if(action==="open-chat"&&chat){
      if(composerComposing){showScreen(selected()?"chat":"welcome");$("#messageInput").focus();return}
      const switching=current!==chat.id;
      if(switching){
        const old=selected();
        // Do not discard an unsent private draft when opening a saved chat.
        const privateWelcome=!old&&Boolean($("#sessionTemporary")?.checked);
        if((old?.temporary||privateWelcome)&&$("#messageInput").value.length){
          notify("В поле сообщения есть черновик. Сначала отправьте или очистите его.");
          showScreen(old?"chat":"welcome");
          $("#messageInput").focus();
          return;
        }
        rememberReadingPosition();
        rememberNavigationRetry();
        cancelAttempt(abort,"navigation");
        abort=null;pending=null;pendingReplaceId=null;$("#sessionStop").hidden=true;
        activeStreamingBubble?.remove();activeStreamingBubble=null;activeStreamText="";
        incompleteBubble?.remove();incompleteBubble=null;
        showStatus("",false,false,false);
        if(privateWelcome){welcomeDraft="";rejectedComposerDrafts.delete(null);welcomeHelperDrafts.clear();$("#messageInput").value=""}
        if(old?.temporary){
          removeSessionThread(old);
          // Temporary drafts must not leak into the welcome composer during navigation.
          welcomeDraft="";rejectedComposerDrafts.delete(null);
          $("#messageInput").value="";
        }
      }
      // Same-chat reopen also retains the current reading position.
      if(current===chat.id)rememberReadingPosition();
      displayThread(chat);renderChat();renderHistory();showScreen("chat");
      if(switching){restoreChatRetry(chat);restoreReadingPosition()}
      if(details.matchIndex!==undefined){
        const index=Number(details.matchIndex);
        const bubble=Number.isSafeInteger(index)?$("#chatMessages").children[index]:null;
        if(bubble){
          bubble.classList.add("session-jump-hit");
          const phrase=$("#historySearch").value.trim();
          // Rich Markdown replies use nested elements instead of a plain span.
          // Highlight inside text nodes without destroying links or code blocks.
          const content=bubble.querySelector(":scope > .rich-answer")
            ||bubble.querySelector(":scope > span");
          if(phrase&&content){
            // Search matches can cross Markdown elements (e.g. bold + plain).
            const walker=document.createTreeWalker(content,NodeFilter.SHOW_TEXT);
            const parts=[];let whole="",node;
            while((node=walker.nextNode())){
              const start=whole.length;whole+=node.nodeValue||"";
              parts.push({node,start,end:whole.length});
            }
            const match=findTextMatch(whole,phrase);
            if(match){
              const first=parts.find(p=>p.end>match.start);
              const last=parts.find(p=>p.end>=match.end&&p.start<match.end);
              if(first&&last){
                const range=document.createRange();
                range.setStart(first.node,match.start-first.start);
                range.setEnd(last.node,match.end-last.start);
                const wrappers=[first.node.parentElement,last.node.parentElement];
                const highlighted=make("mark","session-search-hit");
                highlighted.append(range.extractContents());
                range.insertNode(highlighted);
                // Range extraction can leave an empty <strong>/<em> element.
                // Remove only empty formatting shells, never actual text.
                for(const wrapper of wrappers){
                  if(wrapper?.isConnected&&/^(STRONG|EM|B|I)$/u.test(wrapper.tagName)
                    &&!wrapper.textContent&&!wrapper.children.length)wrapper.remove();
                }
              }
            }
          }
          // A search hit in the clipped part of a long question must actually
          // become visible. Preserve the user's normal expand/collapse control.
          const mark=bubble.querySelector(".session-search-hit");
          const plain=bubble.querySelector(".session-user-text.is-collapsed");
          const toggle=bubble.querySelector(".session-message-expand");
          if(mark&&plain&&toggle&&plain.scrollHeight>plain.clientHeight+2){
            const clip=plain.getBoundingClientRect(),hit=mark.getBoundingClientRect();
            if(hit.bottom>clip.bottom||hit.top<clip.top){toggle.hidden=false;toggle.click()}
          }
          (mark||bubble).scrollIntoView({block:"center"});
        }
      }
      return
    }
    if(action==="rename-chat"&&chat){textDialog("Переименовать чат","Название",chat.title,v=>{
      if(!threads.includes(chat))return false;
      if(chat.title===v)return;
      chat.title=v;
      if(current===chat.id)state.draftTitle=v;
      const viewport=$("#mainContent"),previousTop=viewport.scrollTop;
      renderHistory();renderSessionProjects();
      // A long project list can temporarily shrink while its rows are rebuilt.
      // Preserve its reading position before the dialog returns focus.
      if(state.screen==="projects")viewport.scrollTop=previousTop;
      // Direct history edits have the same guarantee as the Tools shortcut.
      // Keep a matching query, but reveal the result if its title was the only match.
      if(!chat.temporary&&state.screen==="history")revealHistoryAction(chat,"rename-chat");
    });
      // Some browsers do not focus a button on pointer activation.
      if(details.trigger?.isConnected)modalReturn=details.trigger;
      return;
    }
    if(action==="pin-chat"&&chat){
      if(chat.temporary){notify(uiText("Временные чаты нельзя закреплять в истории."));return}
      const focused=(document.activeElement?.dataset.session==="pin-chat"
        &&document.activeElement.dataset.id===chat.id)||details.trigger?.dataset.session==="pin-chat";
      chat.pinned=!chat.pinned;renderHistory();renderSessionProjects();
      // Reordering rebuilds the history list. Restore focus to the same action.
      if(focused){
        const root=state.screen==="projects"?"#projectsWorkspace":"#historyList";
        const next=Array.from(document.querySelectorAll(root+' [data-session="pin-chat"]'))
          .find(el=>el.dataset.id===chat.id);
        next?.focus({preventScroll:true});next?.scrollIntoView({block:"nearest",inline:"nearest"});
      }
      return;
    }
    if(action==="export-chat"&&isExportable(chat)){
      if(download("Kaz-AI-"+safeExportName(chat.title)+".txt",exportParts(chat),"text/plain;charset=utf-8"))
        notify("Переписка скачана в текстовый файл.");return
    }
    if(action==="remove-chat-from-project"&&chat&&!chat.temporary&&chat.projectId&&projects.some(p=>p.id===chat.projectId)){
      const focused=document.activeElement?.dataset.session==="remove-chat-from-project";
      chat.projectId=null;renderSessionProjects();renderHistory();
      if(focused){
        const next=Array.from(document.querySelectorAll('#projectsWorkspace [data-session="open-chat"]'))
          .find(el=>el.dataset.id===chat.id);
        next?.focus();
      }
      notify("Чат перемещён в «Без проекта».");return
    }
    if(action==="delete-chat"&&chat){confirmDialog("Удалить чат?","Сообщения будут удалены из текущей вкладки.",()=>{
      if(!threads.includes(chat))return;
      if(pending===chat.id){cancelAttempt(abort,"navigation");abort=null;pending=null;pendingReplaceId=null;$("#sessionStop").hidden=true;showStatus("")}
      // A detached confirmation must never delete a different chat.
      if(!removeSessionThread(chat))return;
      if(current===chat.id)sessionNewChat(false,true);
      renderHistory();renderSessionProjects();
    });return}
    if(action==="assign-chat"&&chat&&!chat.temporary){
      openDialog("Добавить чат в проект","Выберите проект для переписки.",body=>{
        const select=make("select","session-input");select.setAttribute("aria-label","Проект");
        for(const [value,label] of [[null,"Без проекта"],...projects.map(p=>[p.id,p.name])]){
          const option=make("option","",label);option.dir="auto";option.value=value||"";option.selected=(value===chat.projectId);select.append(option);
        }
        body.append(select);
        const save=button("Сохранить","dialog-save",null,"session-primary");
        save.addEventListener("click",()=>{
          if(!select.isConnected)return;
          const target=select.value;
          if(!threads.includes(chat)||chat.temporary){notify("Чат больше недоступен для проекта.");closeDialog();return}
          if(target&&!projects.some(p=>p.id===target)){
            notify("Проект больше не существует. Выберите другой проект.");return;
          }
          if(chat.projectId===(target||null)){closeDialog();return}
          chat.projectId=target||null;
          // Rebuild first so closing the dialog can return keyboard focus to
          // the current history action, not a detached old button.
          renderSessionProjects();renderHistory();closeDialog();
          notify("Проект чата изменён.");
        });
        body.append(save);
        if(!projects.length)body.append(make("p","session-help","Сначала создайте проект в разделе «Проекты»."));
      });return}
    if(action==="export-project"&&project){
      const saved=exportableChats().filter(c=>c.projectId===project.id).sort(newestFirst);
      if(!saved.length){notify("В этом проекте пока нет переписок для скачивания.");return}
      const separator="\n\n"+"=".repeat(45)+"\n\n";
      const parts=[];
      saved.forEach((chat,index)=>{
        if(index)parts.push(separator);
        for(const segment of exportParts(chat))parts.push(segment);
      });
      if(download("Kaz-AI-project-"+safeExportName(project.name)+".txt",
        parts,"text/plain;charset=utf-8"))
        notify("Переписки проекта скачаны. Временные чаты не включены.");return
    }
    if(action==="add-chat-to-project"&&project){
      const available=threads.filter(c=>!c.temporary&&c.projectId!==project.id);
      if(!available.length){notify("Нет других чатов для добавления.");return}
      // Keep the user-written project name unchanged across interface languages.
      const lang=window.KazI18n?.language||"ru";
      const title=lang==="en"?"Add chat to “"+project.name+"”"
        :lang==="kk"?"«"+project.name+"» жобасына чат қосу"
          :"Добавить чат в «"+project.name+"»";
      openDialog(title,"Можно выбрать чат без проекта или перенести из другого проекта.",body=>{
        const select=make("select","session-input");
        select.setAttribute("aria-label","Выберите чат для проекта");
        for(const candidate of available){
          const option=make("option","",candidate.title);option.dir="auto";option.value=candidate.id;select.append(option);
        }
        body.append(select);
        const save=button("Добавить","dialog-save",null,"session-primary");
        save.addEventListener("click",()=>{
          if(!select.isConnected)return;
          const chosen=threads.find(c=>c.id===select.value);
          if(!chosen||chosen.temporary||!projects.includes(project)){
            notify("Чат или проект уже недоступен.");return;
          }
          if(chosen.projectId===project.id){closeDialog();return}
          chosen.projectId=project.id;renderSessionProjects();renderHistory();closeDialog();
          notify("Чат добавлен в проект.");
        });
        body.append(save);
      });return
    }
    // NFKC also treats visually equivalent Unicode forms as one project name.
    // Compare visually identical project names as one, without rewriting
    // the user's original label shown in Projects or exported transcripts.
    const projectKey=name=>name.normalize("NFKC")
      .replace(/\p{Default_Ignorable_Code_Point}/gu,symbol=>
        // Preserve meaningful joiners, variation selectors and emoji tags.
        /[\u200c\u200d\ufe00-\ufe0f\u{e0100}-\u{e01ef}\u{e0020}-\u{e007f}]/u.test(symbol)?symbol:"")
      .normalize("NFKC").trim().replace(/\s+/gu," ").toLocaleLowerCase();
    const duplicateProject=(name,except=null)=>projects.some(p=>p.id!==except&&projectKey(p.name)===projectKey(name));
    if(action==="new-project"){textDialog("Новый проект","Название проекта","",name=>{
      if(!projectKey(name)){notify(uiText("Введите название."));return false}
      if(duplicateProject(name)){notify(uiText("Проект с таким названием уже существует."));return false}
      projects.push({id:nextId(),name});renderSessionProjects();
    });return}
    if(action==="rename-project"&&project){textDialog("Название проекта","Название",project.name,name=>{
      if(!projects.includes(project)){notify(uiText("Чат или проект уже недоступен."));return false}
      if(!projectKey(name)){notify(uiText("Введите название."));return false}
      if(duplicateProject(name,project.id)){notify(uiText("Проект с таким названием уже существует."));return false}
      project.name=name;renderSessionProjects();
    });return}
    if(action==="delete-project"&&project){confirmDialog("Удалить проект?","Чаты не удалятся, они перейдут в раздел «Без проекта».",()=>{
      const i=projects.indexOf(project);
      // Prevent a stale confirmation from accidentally deleting the last project.
      if(i<0)return;
      projects.splice(i,1);
      for(const c of threads)if(c.projectId===project.id)c.projectId=null;
      renderSessionProjects();renderHistory();
    });return}
    if(["download-answer","copy-answer","rate-up","rate-down","retry-answer","refine-tool-answer","speak-answer","edit-side-answer"].includes(action)&&details.trigger){
      if(state.screen!=="chat"||!details.trigger.isConnected||details.trigger.hidden||details.trigger.disabled||!details.trigger.getClientRects().length||!$("#chatMessages").contains(details.trigger)||details.trigger.dataset.id!==id)return;
    }
    if(action==="refine-tool-answer"){
      const chat=selected(),last=chat?.messages.at(-1),input=$("#messageInput");
      if(state.screen!=="chat"||!last||last.id!==id||last.role!=="assistant"||last.localGreeting||abort||composerComposing)return;
      const prefix=toolRevisionPrefix(last.resultFormat);if(!prefix)return;
      if(input.value.length||rejectedComposerDrafts.has(current)){
        notify(uiText("В поле сообщения есть черновик. Сначала отправьте или очистите его."));input.focus();return;
      }
      // A minimal one-byte instruction must fit together with the original
      // task and the full previous result; never silently truncate either.
      const projected=[...remoteHistory(chat.messages),{role:"user",content:prefix+" x"}];
      if(resolveHelperMode(projected)!==last.resultFormat||!buildRequestHistory(projected,state.reason,personalInstructions)){
        notify(uiText("Уточнение не помещается вместе с исходной задачей. Сократите текст или подготовьте новый запрос."));
        input.focus();return;
      }
      input.value=prefix+" ";resizeInput();input.focus();input.setSelectionRange(input.value.length,input.value.length);
      return;
    }
    if(action==="edit-side-answer"){
      const message=selected()?.messages.find(m=>m.id===id&&m.role==="assistant"&&!m.localGreeting);
      if(state.screen==="chat"&&message)openSideEditor(message);
      return;
    }
    if(action==="speak-answer"){
      const message=selected()?.messages.find(m=>m.id===id&&m.role==="assistant"&&!m.localGreeting);
      if(state.screen==="chat"&&message)openSpeechTool(message.content);
      return;
    }
    if(action==="download-answer"){
      const conversation=selected();
      const message=conversation?.messages.find(m=>m.id===id&&m.role==="assistant"&&!m.localGreeting);
      if(!message)return;
      if(download("Kaz-AI-"+safeExportName(conversation.title)+"-answer.txt",message.content,"text/plain;charset=utf-8"))notify(uiText("Файл ответа подготовлен."));
      return;
    }
    if(action==="copy-answer"){
      const owner=selected();
      const message=owner?.messages.find(m=>m.id===id&&m.role==="assistant"&&!m.localGreeting);
      if(!message)return;
      if(pendingAnswerCopies.has(message))return;
      const text=message.content;
      pendingAnswerCopies.add(message);
      const stillCurrent=()=>selected()===owner&&state.screen==="chat"&&owner.messages.includes(message)&&message.content===text;
      // Copy the exact original, not the visually transformed Markdown.
      (async()=>{
        try{
          if(!navigator.clipboard?.writeText)throw new Error("Clipboard unavailable");
          await navigator.clipboard.writeText(text);
          if(stillCurrent())notify(uiText("Текст скопирован."));
        }catch{
          // A denied clipboard permission must not be reported as success.
          if(stillCurrent())notify(uiText("Не удалось скопировать текст."));
        }finally{pendingAnswerCopies.delete(message)}
      })();
      return;
    }
    if(action==="rate-up"||action==="rate-down"||action==="retry-answer"){
      const c=selected(),index=c?.messages.findIndex(m=>m.id===id)??-1;
      if(index<0)return;
      const m=c.messages[index];
      if(action==="retry-answer"){
        if(m.localGreeting)return;
        if(composerComposing){$("#messageInput").focus();return}
        if(abort){notify("Дождитесь завершения предыдущего запроса.");return}
        if(m.role!=="assistant"||index!==c.messages.length-1){notify("Повторить можно только последний ответ.");return}
        if(c.messages[index-1]?.role==="user")runAI(c,m.id);
        else showStatus("Не удалось определить вопрос для повторного ответа.");
        return;
      }
      if(action==="rate-up"||action==="rate-down"){
        if(m.role!=="assistant"||m.localGreeting)return;
        const nextRating=action==="rate-up"?"up":"down";
        m.rating=m.rating===nextRating?null:nextRating;
        // Restrict selection updates to the current message; long transcripts stay untouched.
        const controls=details.trigger?.closest(".session-message-actions")||$("#chatMessages");
        for(const control of controls.querySelectorAll('[data-session="rate-up"],[data-session="rate-down"]')){
          if(control.dataset.id!==m.id)continue;
          const active=control.dataset.session===(m.rating==="up"?"rate-up":m.rating==="down"?"rate-down":"");
          control.classList.toggle("selected",active);
          control.setAttribute("aria-pressed",String(active));
        }
        notify(uiText(m.rating?"Оценка сохранена в текущей вкладке.":"Оценка снята."));
        return
      }

    }
    if(action==="stop"){
      if(details.trigger&&(state.screen!=="chat"||details.trigger!==$("#sessionStop")||details.trigger.hidden||details.trigger.disabled||!details.trigger.isConnected||!details.trigger.getClientRects().length))return;
      stopActiveRequest();return
    }
    if(action==="retry-request"){
      if(details.trigger&&(state.screen!=="chat"||details.trigger!==$("#sessionRetry")||!details.trigger.isConnected||!statusRetryable||details.trigger.hidden||details.trigger.disabled||!details.trigger.getClientRects().length))return;
      if(composerComposing){$("#messageInput").focus();return}
      if(abort){notify("Дождитесь завершения текущего запроса.");return}
      const fromRetryButton=document.activeElement?.id==="sessionRetry"||details.trigger?.id==="sessionRetry";
      const c=selected(),last=c?.messages.at(-1);
      const saved=c&&retryStates.get(c);
      if(!saved||saved.lastId!==last?.id||saved.replaceId!==retryAnswerId)return;
      if(last?.role==="user"){showStatus("");runAI(c)}
      else if(last?.role==="assistant"&&last.id===retryAnswerId){
        const target=retryAnswerId;
        showStatus("");runAI(c,target);
      }else notify("Не найден вопрос для повторной отправки.");
      // Clearing the old banner hides Retry before runAI can inspect focus.
      // At this point runAI has synchronously opened Stop for an active request.
      if(fromRetryButton){
        if(abort&&!$("#sessionStop").hidden)$("#sessionStop").focus({preventScroll:true});
        else if(!$("#sessionRetry").hidden&&!$("#sessionRetry").disabled)$("#sessionRetry").focus({preventScroll:true});
        else $("#messageInput").focus({preventScroll:true});
      }
      return;
    }
    if(action==="temp-toggle"){
    cancelComposerDictation();
      const checkbox=$("#sessionTemporary"),requested=Boolean(checkbox.checked);
      if(composerComposing){
        checkbox.checked=!requested;
        showScreen(selected()?"chat":"welcome");$("#messageInput").focus();return;
      }
      const active=selected(),unsent=$("#messageInput").value;
      // A saved chat keeps its own draft when starting a new session. But the
      // welcome draft or an active temporary draft would otherwise be erased.
      if(unsent.length&&(!active||active.temporary)){
        checkbox.checked=!requested;
        notify("В поле сообщения есть черновик. Сначала отправьте или очистите его.");
        // Settings hides the composer. Show the draft before asking to clear it.
        showScreen(active?"chat":"welcome");
        $("#messageInput").focus();
        return;
      }
      sessionNewChat(requested,false,true);return;
    }
    if(action==="export"){
      const saved=exportableChats().sort(newestFirst);
      if(!saved.length){notify("Для экспорта пока нет переписок.");return}
      const separator="\n\n"+"=".repeat(45)+"\n\n";
      const parts=[];
      saved.forEach((chat,index)=>{
        if(index)parts.push(separator);
        for(const segment of exportParts(chat))parts.push(segment);
      });
      if(download("Kaz-AI-history.txt",parts,"text/plain;charset=utf-8"))
        notify("История текущей вкладки скачана. Временные чаты не включены.");return;
    }
    if(action==="instructions"){
      openDialog("Личные инструкции","Правила действуют только в этой вкладке. Они передаются модели вместе с вашим запросом при подключённом ИИ.",body=>{
        const area=make("textarea","session-textarea");area.dir="auto";area.value=instructionsDraft??personalInstructions;area.maxLength=2000;
        // Restore the editor selection and scroll for the same in-tab draft.
        const position=instructionsEditorPosition;
        if(position)area.addEventListener("focus",()=>{
          area.setSelectionRange(position.start,position.end,position.direction);area.scrollTop=position.top;
        },{once:true});
        const rememberPosition=()=>{if(area.isConnected&&!$("#sessionOverlay").hidden)instructionsEditorPosition={start:area.selectionStart,end:area.selectionEnd,direction:area.selectionDirection,top:area.scrollTop}};
        for(const event of ["select","input","scroll","blur"])area.addEventListener(event,rememberPosition);
        const ownsEditor=()=>area.isConnected&&!$("#sessionOverlay").hidden&&$("#sessionOverlay").dataset.dialog==="instructions";
        area.addEventListener("input",()=>{if(!ownsEditor())return;instructionsDraft=area.value;refreshInstructionsSummary()});
        area.setAttribute("aria-label",uiText("Личные инструкции"));
        area.placeholder="Например: отвечай кратко, на русском языке";
        body.append(area);const updateInstructionsCount=appendLengthCounter(body,area);
        const counter=body.querySelector(".session-length-count");counter.id="sessionInstructionsLength";
        const status=make("p","session-help session-instructions-state");status.id="sessionInstructionsState";status.setAttribute("aria-live","polite");
        body.append(status);refreshInstructionsSummary();
        const error=make("p","session-help session-name-error");error.id="sessionInstructionsError";
        error.setAttribute("role","alert");error.hidden=true;body.append(error);
        area.setAttribute("aria-describedby",status.id+" "+error.id+" "+counter.id);
        area.setAttribute("aria-keyshortcuts","Control+Enter Meta+Enter");
        let rejectedPaste=instructionsPasteRejected;
        const validateInstructions=()=>{
          const invalid=rejectedPaste||area.value.length>area.maxLength;
          error.hidden=!invalid;
          error.textContent=invalid?uiText("Личные инструкции не должны превышать 2000 символов."):"";
          if(invalid)area.setAttribute("aria-invalid","true");else area.removeAttribute("aria-invalid");
          return !invalid;
        };
        protectTextPaste(area,()=>{if(!ownsEditor())return;rejectedPaste=instructionsPasteRejected=true;validateInstructions();refreshRestore();refreshInstructionsSummary()});
        area.addEventListener("input",()=>{if(!ownsEditor())return;rejectedPaste=instructionsPasteRejected=false;validateInstructions();refreshInstructionsSummary()});
        validateInstructions();
        const restore=make("button","session-button");restore.type="button";
        let composing=false;
        const refreshRestore=()=>{
          restore.textContent=uiText("Восстановить применённые инструкции");
          restore.disabled=composing||(area.value===personalInstructions&&!rejectedPaste);
        };
        area.addEventListener("input",refreshRestore);
        restore.addEventListener("click",()=>{
          if(!area.isConnected||composing)return;
          area.value=personalInstructions;
          area.dispatchEvent(new Event("input",{bubbles:true}));
          instructionsDraft=null;refreshInstructionsSummary();area.focus({preventScroll:true});
        });
        refreshRestore();body.append(restore);
        refreshSessionDialog=()=>{if(area.isConnected){refreshRestore();refreshInstructionsSummary();validateInstructions()}};
        const save=button("Применить","dialog-save",null,"session-primary");
        area.addEventListener("compositionstart",()=>{composing=true;save.disabled=true;restore.disabled=true});
        area.addEventListener("compositionend",()=>{
          if(!ownsEditor())return;
          composing=false;save.disabled=false;
          instructionsDraft=area.value;rememberPosition();updateInstructionsCount();refreshInstructionsSummary();
          refreshRestore();validateInstructions();
        });
        save.addEventListener("click",()=>{
          if(!area.isConnected||composing)return;
          if(rejectedPaste||!validateInstructions()){
            notify(uiText("Личные инструкции не должны превышать 2000 символов."));area.focus({preventScroll:true});return;
          }
          personalInstructions=area.value;
          instructionsDraft=null;refreshInstructionsSummary();
          closeDialog();notify("Инструкции применены на текущий сеанс.");
        });
        area.addEventListener("keydown",event=>{
          if(!event.isComposing&&event.keyCode!==229&&event.key==="Enter"&&(event.ctrlKey||event.metaKey)&&!event.altKey){event.preventDefault();save.click()}
        });
        body.append(save);
      },"instructions");return;
    }
    if(action==="calc"){showCalculator();return}
  }
  const compute=window.KazCalculator.compute;

  // Identify supported Unicode text formats without guessing legacy or binary encodings.
  function helperTextEncoding(bytes){
    const b=new Uint8Array(bytes);
    if(b.length>=4&&((b[0]===255&&b[1]===254&&b[2]===0&&b[3]===0)||(b[0]===0&&b[1]===0&&b[2]===254&&b[3]===255)))throw new Error("FILE_ENCODING");
    if(b[0]===255&&b[1]===254)return "utf-16le";
    if(b[0]===254&&b[1]===255)return "utf-16be";
    return "utf-8";
  }
  // Read bounded Unicode text locally. No file is sent to the Worker by the picker.
  async function readHelperTextFile(file,limit){
    if(!file||!Number.isSafeInteger(file.size)||file.size<0||file.size>limit*4+3)
      throw new Error("FILE_SIZE");
    if(file.size===0)throw new Error("FILE_EMPTY");
    // Reject explicit binary document/media types without requiring a MIME type.
    const mime=String(file.type||"").toLowerCase();
    if(/^(?:image|audio|video)\//u.test(mime)||/^application\/(?:pdf(?:;|$)|msword(?:;|$)|vnd\.ms-|vnd\.openxmlformats-|vnd\.oasis\.opendocument|zip(?:;|$)|x-7z-compressed(?:;|$)|x-rar-compressed(?:;|$)|gzip(?:;|$))/u.test(mime))throw new Error("FILE_ENCODING");
    const bytes=await file.arrayBuffer();
    if(bytes.byteLength>limit*4+3)throw new Error("FILE_SIZE");
    let text;
    try{text=new TextDecoder(helperTextEncoding(bytes),{fatal:true}).decode(bytes)}
    catch{throw new Error("FILE_ENCODING")}
    if(/[\x00-\x08\x0b\x0c\x0e-\x1f]/u.test(text)||/^%PDF-\d+\.\d+/u.test(text))throw new Error("FILE_ENCODING");
    // A textarea normalizes line endings; validate the same representation.
    text=text.replace(/\r\n?/g,"\n");
    if(text.length>limit)throw new Error("FILE_SIZE");
    if(!hasVisibleName(text))throw new Error("FILE_EMPTY");
    return text;
  }
  // These text tools only prepare a draft. They never send it automatically.
  function openTextHelper(kind){
    const definitions={
      22:["Переводчик","Вставьте текст и выберите язык перевода. Отправка произойдёт только после вашего подтверждения."],
      23:["Помощь с программированием","Опишите задачу или вставьте код. Kaz AI подготовит вопрос для текстовой модели."],
      24:["Помощь с документами","Опишите, какой текст необходимо составить. Файлы Word и PDF здесь пока не создаются."]
    };
    const definition=definitions[kind];if(!definition)return;
    const owner=selected();
    let saved=owner?helperDrafts.get(owner):welcomeHelperDrafts;
    if(!saved){saved=new Map();helperDrafts.set(owner,saved)}
    const prior=saved.get(kind);
    openDialog(definition[0],definition[1],body=>{
      let languageSelect=null;
      if(kind===22){
        languageSelect=make("select","session-input");
        languageSelect.setAttribute("aria-label","Язык перевода");
        for(const [value,label] of [
          ["ru","Русский"],["kk","Қазақ тілі"],["en","English"],["pt","Português"],
          ["es","Español"],["fr","Français"],["ar","العربية"],["zh","中文"],
          ["ko","한국어"],["ja","日本語"],["de","Deutsch"],["it","Italiano"],
          ["tr","Türkçe"],["pl","Polski"],["hi","हिन्दी"],["vi","Tiếng Việt"],
          ["id","Bahasa Indonesia"]
        ]){
          const option=make("option","",label);option.value=value;languageSelect.append(option);
        }
        const selectedLanguage=window.KazI18n?.language||"ru";
        const preferred=prior?.language||selectedLanguage;
        languageSelect.value=Array.from(languageSelect.options).some(option=>option.value===preferred)
          ?preferred:"en";
        body.append(languageSelect);
      }
      const field=make("textarea","session-textarea");field.dir="auto";field.rows=6;field.maxLength=8000;
      // Source code must not be autocorrected or visually wrapped mid-line.
      if(kind===23){field.classList.add("session-code-editor");field.wrap="off";field.spellcheck=false;field.setAttribute("autocapitalize","off");field.setAttribute("autocorrect","off")}
      field.setAttribute("aria-label",kind===22?"Текст для перевода":kind===23?"Задача по программированию":"Описание документа");
      field.placeholder=kind===22?"Введите текст для перевода":kind===23?"Что нужно исправить или написать?":"Например: деловое письмо о встрече";
      field.value=prior?.text||"";
      body.append(field);const updateFieldCount=appendLengthCounter(body,field);
      const fieldCount=body.querySelector(".session-length-count");fieldCount.id="sessionHelperLength";
      const privateMode=Boolean($("#sessionTemporary")?.checked);
      let rejectedPaste=prior?.rejectedPaste===true;
      // The original composer is never cleared while editing. A saved modal
      // revision may replace it only if that exact draft is still present.
      let replacing=prior?.replacement&&prior.replacement===$("#messageInput").value?prior.replacement:null;
      let prepared=false;
      const stillOwnsDraft=()=>!prepared&&field.isConnected&&!$("#sessionOverlay").hidden&&selected()===owner&&Boolean($("#sessionTemporary")?.checked)===privateMode;
      const remember=()=>{
        if(stillOwnsDraft())saved.set(kind,{text:field.value,language:languageSelect?.value,rejectedPaste,replacement:replacing,
          position:positionPending?prior.position:{start:field.selectionStart,end:field.selectionEnd,direction:field.selectionDirection,top:field.scrollTop,left:field.scrollLeft}});
      };
      saveDialogPosition=remember;
      // A translation selector can receive initial focus. Do not replace the
      // saved editor position with a default position before its first focus.
      const position=prior?.position;
      let positionPending=Boolean(position);
      if(position)field.addEventListener("focus",()=>{
        if(!positionPending)return;
        positionPending=false;
        field.setSelectionRange(position.start,position.end,position.direction);field.scrollTop=position.top;field.scrollLeft=position.left??0;
      },{once:true});
      for(const event of ["select","scroll","blur"])field.addEventListener(event,remember);
      field.addEventListener("input",()=>{positionPending=false;rejectedPaste=false;remember()});
      languageSelect?.addEventListener("change",remember);
      // Clear only this tool draft, with a reversible action until the dialog closes.
      let clearedText=null,composing=false;
      const clear=make("button","session-button");clear.type="button";
      const updateClear=()=>{clear.textContent=uiText(clearedText!==null?"Восстановить текст":"Очистить");clear.disabled=composing||(clearedText===null&&!field.value.length&&!rejectedPaste)};
      field.addEventListener("input",()=>{clearedText=null;updateClear()});
      clear.addEventListener("click",()=>{
        if(!stillOwnsDraft()||composing)return;
        if(clearedText!==null){
          const previous=clearedText;clearedText=null;field.value=previous.text;
          field.dispatchEvent(new Event("input",{bubbles:true}));
          rejectedPaste=previous.rejected;field.focus();
          field.setSelectionRange(previous.start,previous.end,previous.direction);field.scrollTop=previous.top;field.scrollLeft=previous.left??0;
          remember();updateCapacity();updateClear();return;
        }
        if(field.value.length){
          const previous={text:field.value,rejected:rejectedPaste,...(positionPending?position:{start:field.selectionStart,end:field.selectionEnd,direction:field.selectionDirection,top:field.scrollTop,left:field.scrollLeft})};
          field.value="";field.dispatchEvent(new Event("input",{bubbles:true}));clearedText=previous;updateClear();field.focus();return;
        }
        field.dispatchEvent(new Event("input",{bubbles:true}));updateClear();field.focus();
      });
      updateClear();body.append(clear);
      const prepare=button("Подготовить запрос","dialog-save",null,"session-primary");
      function buildPrompt(value,ui=window.KazI18n?.language||"ru",targetCode=languageSelect?.value){
        let prompt="";
        // Every supported interface locale can use these tools. Their existing
        // Russian, Kazakh and English prompt wording is retained.
        const promptLocale=["ru","kk","en"].includes(ui)?ui:"en";
        if(kind===22){
          const englishNames={
            en:"English",ru:"Russian",kk:"Kazakh",pt:"Portuguese",es:"Spanish",
            fr:"French",ar:"Arabic",zh:"Chinese",ko:"Korean",ja:"Japanese",
            de:"German",it:"Italian",tr:"Turkish",pl:"Polish",
            hi:"Hindi",vi:"Vietnamese",id:"Indonesian"
          };
          const localNames={
            ru:{ru:"русский",kk:"казахский",en:"английский",pt:"португальский",es:"испанский",
              fr:"французский",ar:"арабский",zh:"китайский",ko:"корейский",ja:"японский",
              de:"немецкий",it:"итальянский",tr:"турецкий",pl:"польский",
              hi:"хинди",vi:"вьетнамский",id:"индонезийский"},
            kk:{ru:"орыс",kk:"қазақ",en:"ағылшын",pt:"португал",es:"испан",
              fr:"француз",ar:"араб",zh:"қытай",ko:"корей",ja:"жапон",
              de:"неміс",it:"итальян",tr:"түрік",pl:"поляк",
              hi:"хинди",vi:"вьетнам",id:"индонезия"}
          };
          const target=(promptLocale==="en"?englishNames:localNames[promptLocale])?.[targetCode];
          if(!target)return null;
          const prefix={
            ru:"Переведи следующий текст на "+target+" язык. Сохрани смысл, имена и форматирование. Выведи только перевод.\n\n",
            en:"Translate the following text into "+target+". Preserve meaning, names, and formatting. Return only the translation.\n\n",
            kk:"Келесі мәтінді "+target+" тіліне аудар. Мағынасын, есімдерді және пішімдеуді сақта. Тек аударманы бер.\n\n"
          }[promptLocale];
          prompt=prefix+value;
        }else if(kind===23){
          prompt={
            ru:"Помоги с программированием. Если информации не хватает, уточни её. Объясняй простыми словами, а код приводи в удобном виде. Задача:\n\n",
            en:"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:\n\n",
            kk:"Бағдарламалауға көмектес. Ақпарат жетіспесе, нақтылап сұра. Қарапайым тілмен түсіндіріп, кодты түсінікті түрде көрсет. Тапсырма:\n\n"
          }[promptLocale]+value;
        }else{
          // The English fallback is only an instruction language, not the
          // requested output language. Keep the user's document language.
          prompt={
            ru:"Подготовь текст документа по описанию. Структурируй его. Язык описания, если не указан другой. Не выдумывай реквизиты: оставь места для заполнения. Выведи только документ. Описание:\n\n",
            en:"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:\n\n",
            kk:"Сипаттамаға сай құжат мәтінін дайында. Жүйелі жаз. Басқа тіл сұралмаса, сипаттама тілін қолдан. Белгісіз деректерге толтырылатын орын қалдыр. Тек құжат мәтінін бер. Сипаттама:\n\n"
          }[promptLocale]+value;
        }
        return prompt;
      }
      const capacity=make("p","session-helper-capacity");capacity.id="sessionHelperCapacity";capacity.setAttribute("aria-live","polite");
      const budget=make("output","session-length-count");budget.id="sessionHelperBudget";budget.dir="ltr";budget.setAttribute("aria-live","off");
      field.setAttribute("aria-describedby",capacity.id+" "+budget.id);
      field.setAttribute("aria-keyshortcuts","Control+Enter Meta+Enter");
      let attemptedEmpty=false,readingFile=false;
      const updateCapacity=()=>{
        // Reserve exactly the characters needed by the current tool header.
        // Changing the translation language must never truncate a saved draft.
        const prefix=buildPrompt("");
        field.maxLength=prefix===null?8000:8000-prefix.length;
        updateFieldCount();
        const prompt=buildPrompt(field.value);
        const bytes=prompt===null?0:requestBytes(chatPayload([{role:"user",content:prompt}],state.reason,personalInstructions,selectedTextModel));
        const tooLong=prompt!==null&&(prompt.length>8000||bytes>50000);
        const lang=window.KazI18n?.language||"ru";
        let format=n=>n+" B";
        try{const units=new Intl.NumberFormat(lang,{style:"unit",unit:"byte",unitDisplay:"short"});format=n=>units.format(n)}catch{}
        budget.textContent=format(bytes)+" / "+format(50000);budget.dataset.bytes=String(bytes);
        budget.dataset.effort=state.reason;
        const effortLabel=uiText("Выбранный уровень рассуждения")+": "+uiText(REASONS[state.reason].name);
        budget.title=effortLabel;budget.setAttribute("aria-description",effortLabel);
        const missingText=attemptedEmpty&&!hasVisibleName(field.value);
        capacity.textContent=(tooLong||rejectedPaste)?uiText("Текст слишком длинный. Сократите описание.")
          :missingText?uiText("Сначала введите текст или описание задачи."):"";
        capacity.hidden=!(tooLong||missingText||rejectedPaste);
        field.setAttribute("aria-invalid",String(tooLong||missingText||rejectedPaste));
        // Invalid or rejected text must be corrected before preparation.
        prepare.disabled=tooLong||composing||rejectedPaste||readingFile;
      };
      field.addEventListener("compositionstart",()=>{composing=true;revision++;updateCapacity();updateClear()});
      field.addEventListener("compositionend",()=>{
        if(!stillOwnsDraft())return;
        composing=false;positionPending=false;remember();
        updateCapacity();updateClear();
      });
      field.addEventListener("input",()=>{if(hasVisibleName(field.value))attemptedEmpty=false;updateCapacity()});
      languageSelect?.addEventListener("change",updateCapacity);
      updateCapacity();body.append(budget,capacity);
      // A prepared tool must never overwrite another unsent message. Make
      // the blocking reason and a safe way back to that draft discoverable.
      const conflict=make("div","session-helper-conflict");conflict.id="sessionHelperDraftConflict";
      const conflictText=make("p","session-help");conflictText.setAttribute("aria-live","polite");
      const returnDraft=make("button","session-button");returnDraft.type="button";
      conflict.append(conflictText,returnDraft);body.append(conflict);
      field.setAttribute("aria-describedby",fieldCount.id+" "+capacity.id+" "+budget.id+" "+conflict.id);
      const editPrepared=make("button","session-button");editPrepared.type="button";editPrepared.id="sessionHelperEditPrepared";
      // Recognize only our own exact generated header, including the target
      // language saved at preparation, across interface language changes.
      const preparedSource=()=>{
        const draft=$("#messageInput").value;
        if(!draft||field.value.length||rejectedPaste||composerComposing||rejectedComposerDrafts.has(current))return null;
        // A saved selector preference may have changed since preparation.
        // Recover the target from an exact generated header, never from that preference.
        const targets=languageSelect?Array.from(languageSelect.options,option=>option.value):[undefined];
        for(const target of targets)for(const locale of ["ru","kk","en"]){
          const prefix=buildPrompt("",locale,target);
          if(prefix&&draft.startsWith(prefix)&&hasVisibleName(draft.slice(prefix.length)))
            return {draft,source:draft.slice(prefix.length),target};
        }
        return null;
      };
      const refreshDraftConflict=()=>{
        const input=$("#messageInput");
        conflict.hidden=replacing!==null?replacing===input.value:!input.value.length;
        conflictText.textContent=uiText("В поле сообщения есть черновик. Сначала отправьте или очистите его.");
        returnDraft.textContent=uiText("Вернуться к черновику");
        if(!conflict.hidden&&preparedSource()){
          editPrepared.textContent=uiText("Изменить подготовленный запрос");
          if(!editPrepared.isConnected)conflict.append(editPrepared);
        }else editPrepared.remove();
      };
      editPrepared.addEventListener("click",()=>{
        if(!stillOwnsDraft()||composing||readingFile)return;
        const source=preparedSource();if(!source)return;
        replacing=source.draft;
        if(languageSelect&&source.target)languageSelect.value=source.target;
        field.value=source.source;
        field.dispatchEvent(new Event("input",{bubbles:true}));field.focus();remember();refreshDraftConflict();
      });
      field.addEventListener("input",refreshDraftConflict);
      returnDraft.addEventListener("click",()=>{
        if(!stillOwnsDraft()||composing)return;
        remember();closeDialog();showScreen(selected()?"chat":"welcome");$("#messageInput").focus();
      });
      refreshDraftConflict();
      const picker=make("input","session-helper-file");picker.type="file";picker.hidden=true;
      picker.accept="text/*,.txt,.md,.csv,.json,.xml,.html,.css,.js,.ts,.py,.java,.kt,.c,.cpp,.cxx,.h,.hpp,.hxx,.asm,.nasm,.cmake,.zsh,.fish,.cs,.fs,.fsx,.vb,.rs,.go,.sql,.sh,.yaml,.yml,.log,.jsx,.tsx,.mjs,.cjs,.swift,.rb,.php,.dart,.lua,.r,.rkt,.scala,.groovy,.gradle,.toml,.ini,.ps1,.bat,.vue,.svelte,.scss,.sass,.less,.dockerfile,.mk,.tex,.tsv,.diff,.patch,.rst,.properties,.srt,.vtt";
      const importButton=make("button","session-button",uiText("Загрузить текстовый файл"));importButton.type="button";
      picker.setAttribute("aria-label",uiText("Загрузить текстовый файл"));
      importButton.title=uiText("Можно перетащить или вставить текстовый файл из буфера обмена.");
      // An explicit cancel invalidates the local asynchronous read without closing the draft.
      const cancelImport=make("button","session-button",uiText("Отмена"));cancelImport.type="button";
      cancelImport.id="sessionHelperCancelImport";cancelImport.hidden=true;
      body.append(picker,importButton,cancelImport);
      // File-reading feedback remains visible after the transient toast.
      const importError=make("p","session-help session-name-error");importError.id="sessionHelperImportError";
      importError.setAttribute("role","alert");importError.hidden=true;body.append(importError);
      field.setAttribute("aria-describedby",field.getAttribute("aria-describedby")+" "+importError.id);
      let importErrorKey="";
      const showImportError=key=>{
        importErrorKey=key;importError.textContent=key?uiText(key):"";importError.hidden=!key;
      };
      field.addEventListener("input",()=>showImportError(""));
      if(rejectedPaste)showImportError("Текст слишком длинный. Сократите описание.");
      const setFileReading=value=>{
        readingFile=value;
        importButton.disabled=value;
        cancelImport.hidden=!value;
        cancelImport.textContent=uiText("Отмена");
        importButton.textContent=uiText(value?"Читаю текстовый файл…":"Загрузить текстовый файл");
        if(value)importButton.setAttribute("aria-busy","true");else importButton.removeAttribute("aria-busy");
        updateCapacity();
      };
      refreshSessionDialog=()=>{
        if(!stillOwnsDraft())return;
        updateCapacity();updateClear();refreshDraftConflict();showImportError(importErrorKey);
        setFileReading(readingFile);
        picker.setAttribute("aria-label",uiText("Загрузить текстовый файл"));
        importButton.title=uiText("Можно перетащить или вставить текстовый файл из буфера обмена.");
      };
      let revision=0,importSequence=0;
      // An invalid newer file operation must also supersede an earlier pending read.
      const invalidateFileRead=()=>{
        ++importSequence;setFileReading(false);
      };
      cancelImport.addEventListener("click",()=>{
        if(!stillOwnsDraft()||composing||!readingFile)return;
        invalidateFileRead();showImportError("");field.focus();
      });
      const rejectFileSelection=()=>{
        if(!stillOwnsDraft()||composing)return;
        invalidateFileRead();
        showImportError("Выберите один текстовый файл.");notify("Выберите один текстовый файл.");
      };
      const draftChanged=()=>{
        revision++;
        // Invalidate immediately rather than keeping the picker disabled until
        // an obsolete file read happens to settle.
        invalidateFileRead();
      };
      field.addEventListener("input",draftChanged);
      field.addEventListener("compositionstart",draftChanged);
      languageSelect?.addEventListener("change",draftChanged);
      importButton.addEventListener("click",()=>{
        if(!stillOwnsDraft())return;
        if(composing)return;
        if(field.value.length){showImportError("Сначала очистите поле текста.");notify("Сначала очистите поле текста.");field.focus();return}
        showImportError("");picker.click();
      });
      // File selection, drag/drop and file-only clipboard paste share one bounded reader.
      async function importFile(file){
        if(!file||!stillOwnsDraft()||composing)return;
        if(field.value.length){invalidateFileRead();showImportError("Сначала очистите поле текста.");notify("Сначала очистите поле текста.");return}
        showImportError("");
        const before=revision,sequence=++importSequence;setFileReading(true);
        try{
          const text=await readHelperTextFile(file,field.maxLength);
          // Do not overwrite typing, a newly opened dialog or another chat.
          if(!stillOwnsDraft()||sequence!==importSequence||revision!==before||field.value.length||composing)return;
          const prompt=buildPrompt(text);
          if(prompt===null||prompt.length>8000||!latestFits(prompt))throw new Error("FILE_SIZE");
          field.value=text;field.dispatchEvent(new Event("input",{bubbles:true}));field.focus();
          notify("Текст загружен. Проверьте его перед отправкой.");
        }catch(error){
          if(stillOwnsDraft()&&sequence===importSequence&&revision===before){
            const key=error?.message==="FILE_SIZE"?"Текстовый файл слишком большой.":error?.message==="FILE_EMPTY"?"Текстовый файл пуст.":"Не удалось прочитать текстовый файл UTF-8 или UTF-16 с BOM.";
            showImportError(key);notify(key);
          }
        }finally{if(importButton.isConnected&&sequence===importSequence)setFileReading(false)}
      }
      picker.addEventListener("change",()=>{
        const file=picker.files?.[0];picker.value="";
        void importFile(file);
      });
      protectTextPaste(field,()=>{
        if(!stillOwnsDraft())return;
        rejectedPaste=true;remember();invalidateFileRead();updateCapacity();updateClear();
        showImportError("Текст слишком длинный. Сократите описание.");notify(uiText("Текст слишком длинный. Сократите описание."));
      });
      field.addEventListener("paste",event=>{
        if(event.defaultPrevented)return;
        const clipboard=event.clipboardData;
        if(!clipboard?.files?.length||clipboard.getData("text/plain"))return;
        event.preventDefault();
        if(!stillOwnsDraft()||composing)return;
        if(clipboard.files.length!==1){rejectFileSelection();return}
        void importFile(clipboard.files[0]);
      });
      field.addEventListener("dragover",event=>{
        if(Array.from(event.dataTransfer?.types||[]).includes("Files")){
          event.preventDefault();event.dataTransfer.dropEffect=field.value.length?"none":"copy";
        }
      });
      field.addEventListener("drop",event=>{
        const transfer=event.dataTransfer;
        if(!transfer||!Array.from(transfer.types||[]).includes("Files"))return;
        event.preventDefault();event.stopPropagation();
        if(transfer.files.length!==1){rejectFileSelection();return}
        void importFile(transfer.files[0]);
      });
      // Ctrl/Cmd+Enter prepares text without sending it to GPT-OSS.
      field.addEventListener("keydown",event=>{
        if(event.isComposing||event.keyCode===229)return;
        if(event.key==="Enter"&&(event.ctrlKey||event.metaKey)&&!event.altKey){
          event.preventDefault();prepare.click();
        }
      });
      prepare.addEventListener("click",()=>{
        // Leading whitespace and final newlines can be meaningful in code or
        // source text. Validate using trim, but preserve the original payload.
        if(!stillOwnsDraft()||composing||rejectedPaste||readingFile)return;
        const value=field.value;
        if(!hasVisibleName(value)){attemptedEmpty=true;updateCapacity();notify("Сначала введите текст или описание задачи.");field.focus();return}
        const input=$("#messageInput");
        if(composerComposing||(replacing!==null&&replacing!==input.value)||(input.value.length&&(replacing!==input.value||rejectedComposerDrafts.has(current)))){refreshDraftConflict();notify(uiText("В поле сообщения есть черновик. Сначала отправьте или очистите его."));if(!conflict.hidden)returnDraft.focus();else field.focus();return}
        const prompt=buildPrompt(value);
        if(prompt===null){notify("Выберите язык перевода.");languageSelect?.focus();return}
        if(prompt.length>8000){notify("Текст слишком длинный. Сократите описание.");field.focus();return}
        if(!latestFits(prompt)){notify("Запрос слишком большой. Сократите последнее сообщение.");field.focus();return}
        // Prevent close/blur events from restoring the already prepared source.
        prepared=true;
        // Retain the chosen target language, not a second copy of the source.
        if(languageSelect)saved.set(kind,{text:"",language:languageSelect.value});
        else saved.delete(kind);
        closeDialog();showScreen(selected()?"chat":"welcome");
        input.value=prompt;rejectedComposerDrafts.delete(current);resizeInput();input.focus();
        notify("Запрос подготовлен. Проверьте текст и нажмите отправку.");
      });
      body.append(prepare);
    },"text-helper");
  }
  function showCalculator(){
    openDialog("Простой калькулятор","Поддерживает +, −, ×, ÷ и скобки. Не использует ИИ.",body=>{
      const field=make("input","session-input");field.type="text";field.inputMode="text";field.maxLength=150;
      field.value="(15 + 7) × 2";field.setAttribute("aria-label","Выражение");
      const output=make("output","session-calc-output");output.setAttribute("aria-live","polite");
      const submit=button("Рассчитать","calc-run",null,"session-primary");
      let result=null,errorKey="",composing=false,rejectedPaste=false;
      const updateSubmit=()=>{submit.disabled=composing||rejectedPaste};
      field.addEventListener("compositionstart",()=>{composing=true;updateSubmit()});
      field.addEventListener("compositionend",()=>{composing=false;updateSubmit()});
      const renderResult=()=>{
        output.textContent=errorKey?uiText(errorKey):result===null?uiText("Результат появится здесь"):uiText("Ответ:")+" "+result;
      };
      renderResult();
      refreshSessionDialog=()=>{if(output.isConnected)renderResult()};
      protectTextPaste(field,()=>{
        rejectedPaste=true;result=null;errorKey="Проверьте математическое выражение.";
        field.setAttribute("aria-invalid","true");updateSubmit();renderResult();
      });
      field.addEventListener("input",()=>{
        if(!rejectedPaste)return;
        rejectedPaste=false;errorKey="";field.removeAttribute("aria-invalid");updateSubmit();renderResult();
      });
      submit.addEventListener("click",()=>{
        if(composing||rejectedPaste||!field.isConnected)return;
        try{result=window.KazCalculator.format(field.value);errorKey=""}
        catch(e){result=null;errorKey=e.message==="ZERO"?"На ноль делить нельзя.":e.message==="UNSAFE"?"Число слишком большое для точного расчёта.":"Проверьте математическое выражение."}
        renderResult();
      });
      field.addEventListener("keydown",e=>{
        if(composing||e.isComposing||e.keyCode===229)return;
        if(e.key==="Enter"){e.preventDefault();submit.click()}
      });
      body.append(field,submit,output);
    });
  }
  function setup(){
    const historyInput=$("#historySearch");
    if(historyInput&&!$("#historySearchSummary")){
      const counter=make("p","session-history-summary");counter.id="historySearchSummary";
      counter.setAttribute("role","status");counter.setAttribute("aria-live","polite");
      historyInput.closest(".search-bar")?.insertAdjacentElement("afterend",counter);
      const clear=make("button","session-clear-search","Очистить");
      clear.type="button";clear.id="sessionClearSearch";
      clear.setAttribute("aria-label","Очистить поиск переписок");clear.hidden=true;
      historyInput.closest(".search-bar")?.append(clear);
      const updateSearch=()=>{
        clear.hidden=!historyInput.value;
        listPositions.set("history",0);
        if(state.screen==="history")$("#mainContent").scrollTop=0;
      };
      historyInput.addEventListener("input",updateSearch);
      historyInput.addEventListener("keydown",event=>{
        // Escape during keyboard composition rejects a candidate, not the search.
        if(event.isComposing||event.keyCode===229)return;
        if(event.key!=="Escape"||!historyInput.value)return;
        event.preventDefault();event.stopPropagation();
        historyInput.value="";updateSearch();renderHistory();
      });
      clear.addEventListener("click",()=>{historyInput.value="";updateSearch();renderHistory();historyInput.focus()});
    }
    const projectsView=$("#view-projects");
    if(projectsView){
      const old=projectsView.querySelector(".empty-card");old?.remove();
      const workspace=make("div","session-projects");workspace.id="projectsWorkspace";projectsView.append(workspace);
    }
    const settings=$("#view-settings .settings-list");
    const tempRow=make("div","setting-item");tempRow.dataset.settingsDestination="general";tempRow.append(make("div","",undefined));
    tempRow.firstChild.append(make("h2","","Временный чат"),make("p","","Без добавления в историю текущей вкладки"));
    const label=make("label","session-checkbox-label");
    const checkbox=make("input","");checkbox.type="checkbox";checkbox.id="sessionTemporary";
    label.append(checkbox,make("span","","Включить"));tempRow.append(label);
    settings?.append(tempRow);
    const instructionsRow=settings?.querySelector('[data-feature="instructions"]')?.closest(".setting-item");
    if(instructionsRow){const summary=make("p","session-instructions-state");summary.id="sessionInstructionsSummary";summary.setAttribute("aria-live","polite");instructionsRow.firstElementChild.append(summary);refreshInstructionsSummary()}
    const exportRow=settings?.querySelector('[data-settings-destination="export"]');
    if(exportRow){const summary=make("p","session-export-summary");summary.id="sessionExportSummary";summary.setAttribute("aria-live","polite");exportRow.firstElementChild.append(summary);refreshExportSummary()}
    const overlay=make("div","session-overlay");overlay.id="sessionOverlay";overlay.hidden=true;
    const dialog=make("section","session-dialog");dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","true");dialog.setAttribute("aria-labelledby","sessionTitle");
    const close=button("×","dialog-close",null,"session-dialog-close");close.id="sessionClose";
    close.setAttribute("aria-label",uiText("Закрыть окно"));
    const title=make("h2","");title.id="sessionTitle";
    const body=make("div","session-dialog-body");body.id="sessionBody";
    dialog.append(close,title,body);overlay.append(dialog);document.body.append(overlay);
    window.visualViewport?.addEventListener("resize",updateSessionDialogViewport);
    window.visualViewport?.addEventListener("scroll",updateSessionDialogViewport);
    overlay.addEventListener("focusin",updateSessionDialogViewport);
    window.addEventListener("resize",updateSessionDialogViewport);
    window.visualViewport?.addEventListener("resize",updateComposerViewport);
    window.visualViewport?.addEventListener("scroll",updateComposerViewport);
    window.addEventListener("resize",updateComposerViewport);
    document.addEventListener("focusin",updateComposerViewport);
    // Blur to the page itself does not necessarily produce a focusin event.
    // Recheck after the focus transition, retaining viewport handling for controls inside the composer.
    document.addEventListener("focusout",event=>{
      if($("#composerRegion")?.contains(event.target))requestAnimationFrame(updateComposerViewport);
    });
    const stop=button("Остановить","stop",null,"session-stop");
    stop.id="sessionStop";stop.hidden=true;
    $("#sendButton").parentElement.insertBefore(stop,$("#sendButton"));
    const retry=button("Повторить запрос","retry-request",null,"session-retry");
    retry.id="sessionRetry";retry.hidden=true;
    $("#statusBanner").insertAdjacentElement("afterend",retry);
    document.addEventListener("click",e=>{
      const target=e.target.closest("[data-session]");if(!target)return;
      const action=target.dataset.session;
      if(action==="dialog-close"){closeDialog();return}
      if(["dialog-save","dialog-confirm","calc-run"].includes(action))return;
      handle(action,target.dataset.id||null,{...target.dataset,trigger:target});
    },true);
    checkbox.addEventListener("change",()=>handle("temp-toggle"));
    // The shell already subscribed to the original resizeInput callback before
    // this module replaced it. Enforce the pending-request lock after that handler.
    const composer=$("#messageInput");
    protectTextPaste(composer,()=>{
      rejectedComposerDrafts.add(current);refreshComposerValidation();
      notify(uiText("Сообщение длиннее 8000 символов. Сократите его перед отправкой."));
    });
    composer.addEventListener("compositionstart",()=>{composerComposing=true;resizeInput()});
    composer.addEventListener("compositionend",()=>{composerComposing=false;resizeInput()});
    composer.addEventListener("input",()=>{rejectedComposerDrafts.delete(current);if(!dictationJob&&dictationStatus)reportComposerDictation("");refreshComposerValidation()});
    document.addEventListener("keydown",event=>{
      // Shortcuts must not interrupt conversion in a language input method.
      if(event.isComposing||event.keyCode===229)return;
      if(composerComposing)return;
      if((event.ctrlKey||event.metaKey)&&!event.altKey&&event.key.toLowerCase()==="k"
         &&$("#sessionOverlay").hidden&&$("#modalOverlay").hidden&&$("#googleOverlay").hidden){
        event.preventDefault();showScreen("history");
        const search=$("#historySearch");search.focus();search.select();
      }
    });
    overlay.addEventListener("click",e=>{if(e.target===overlay)closeDialog()});
    document.addEventListener("keydown",e=>{
      if(overlay.hidden)return;
      if(e.isComposing||e.keyCode===229)return;
      if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();closeDialog();return}
      if(e.key!=="Tab")return;
      const focusable=Array.from(dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href]'))
        .filter(el=>!el.hidden&&el.getClientRects().length>0);
      if(!focusable.length){e.preventDefault();dialog.focus();return}
      const first=focusable[0],last=focusable[focusable.length-1];
      if(e.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){
        e.preventDefault();last.focus();
      }else if(!e.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){
        e.preventDefault();first.focus();
      }
    },true);
    $("#dictationCancel").addEventListener("click",()=>cancelComposerDictation("Запрос отменён.",true));
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&dictationJob&&!event.isComposing&&event.keyCode!==229){event.preventDefault();event.stopImmediatePropagation();cancelComposerDictation("Запрос отменён.",true)}
    },true);
    window.addEventListener("pagehide",()=>cancelComposerDictation());
    window.addEventListener("beforeunload",()=>{cancelComposerDictation();abort?.abort();mediaCleanup?.()});
    renderHistory();renderSessionProjects();
  }
  renderHistory=renderSessionHistory;
  renderChat=renderSessionChat;
  renderTools=function(query=""){
    baseRenderTools(query);
    const language=window.KazI18n?.language||"ru";
    for(const heading of document.querySelectorAll("#toolGroups .tool-group-title small")){
      const count=Number.parseInt(heading.textContent,10);
      if(!Number.isSafeInteger(count))continue;
      if(language==="ru"){
        const last=count%10,lastTwo=count%100;
        const plural=last===1&&lastTwo!==11?"функция":last>=2&&last<=4&&(lastTwo<12||lastTwo>14)?"функции":"функций";
        heading.textContent=count+" "+plural;
      }else{
        const units={
          en:["function","functions"],kk:["функция","функция"],
          pt:["função","funções"],es:["función","funciones"],fr:["fonction","fonctions"],
          ar:["وظيفة","وظائف"],zh:["项功能","项功能"],ko:["개 기능","개 기능"],
          ja:["機能","機能"],de:["Funktion","Funktionen"],it:["funzione","funzioni"],
          tr:["işlev","işlev"],pl:["funkcja","funkcji"],hi:["सुविधा","सुविधाएँ"],
          vi:["chức năng","chức năng"],id:["fungsi","fungsi"]
        }[language]||["function","functions"];
        heading.textContent=count+" "+units[count===1?0:1];
      }
    }
    // Ratings are complete within the local-tab scope, not model feedback.
    // Stop is complete within the local cancellation/late-response contract; provider computation is not guaranteed to stop.
    const working=new Set([1,2,3,4,5,6,7,9,10,13,15,16,22,23,24,25,27,28,29,31,32,33,35,36,37,38,40,41,42,43,44,45]);
    for(const card of document.querySelectorAll("#toolGroups [data-feature^='tool-']")){
      const id=Number(card.dataset.feature.slice(5));
      const status=card.querySelector("small");
      const statusKey=working.has(id)?"Работает":"В плане";
      if(status)status.textContent=uiText(statusKey);
      card.setAttribute("aria-label",uiText(card.querySelector("strong")?.textContent||"Инструмент")+", "+uiText(statusKey));
    }
  };

  // A temporary media dialog owns every pending request and recording.
  let mediaCleanup=null;
  const previousCloseModal=closeModal;
  closeModal=function(){const cleanup=mediaCleanup;mediaCleanup=null;cleanup?.();previousCloseModal()};
  function mediaEncode(bytes){
    let raw="";for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(raw)
  }
  function mediaImageMime(bytes){
    if(bytes.length>=12&&[137,80,78,71,13,10,26,10].every((x,i)=>bytes[i]===x))return "image/png";
    if(bytes.length>=12&&bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217)return "image/jpeg";
    return null;
  }
  function mediaAwait(promise,signal){
    if(!signal)return promise;
    return new Promise((resolve,reject)=>{
      const abort=()=>{cleanup();reject(new DOMException("Aborted","AbortError"))};
      const cleanup=()=>signal.removeEventListener("abort",abort);
      Promise.resolve(promise).then(value=>{cleanup();if(signal.aborted)abort();else resolve(value)},error=>{cleanup();reject(error)});
      if(signal.aborted)abort();else signal.addEventListener("abort",abort,{once:true});
    });
  }
  // Fast path for complete 16-bit 16 kHz PCM WAV, including safe metadata
  // chunks. No speech is trimmed; unsupported layouts use the decoder.
  function directDictationWav(raw){
    const b=new Uint8Array(raw);
    // Bound the full container independently of the actual sample duration.
    if(b.length<46||b.length>8*1024*1024||b.length%2)return null;
    const v=new DataView(raw),label=(o,n)=>String.fromCharCode(...b.subarray(o,o+n));
    if(label(0,4)!=="RIFF"||v.getUint32(4,true)!==b.length-8||label(8,4)!=="WAVE")return null;
    let format=null,data=null,chunks=0;
    // Only known non-audio metadata may be skipped. Unknown or ambiguous
    // structures use the existing decoder instead of guessing sample layout.
    for(let offset=12;offset<b.length;){
      if(++chunks>128||offset+8>b.length)return null;
      const id=label(offset,4),length=v.getUint32(offset+4,true),body=offset+8,next=body+length+(length%2);
      if(next>b.length)return null;
      if(id==="fmt "){
        if(format||data||!(length===16||(length===18&&v.getUint16(body+16,true)===0)))return null;
        const channels=v.getUint16(body+2,true),block=channels*2;
        if(![1,2].includes(channels)||v.getUint16(body,true)!==1||v.getUint32(body+4,true)!==16000||v.getUint32(body+8,true)!==16000*block||v.getUint16(body+12,true)!==block||v.getUint16(body+14,true)!==16)return null;
        format={channels,block};
      }else if(id==="data"){
        if(!format||data||length===0||length%format.block||length/format.block>960000)return null;
        data={offset:body,length};
      }else if(id==="LIST"){
        // LIST/wavl may carry audio or silence chunks, not mere metadata.
        if(length<4||label(body,4)!=="INFO")return null;
      }else if(!["JUNK","PAD ","bext","iXML","cue ","smpl","fact"].includes(id))return null;
      offset=next;
    }
    if(!format||!data)return null;
    const {channels,block}=format,n=data.length/block;
    if(channels===1&&data.offset===44&&b.length===44+data.length&&chunks===2)return b;
    // Strip metadata and retain every sample. The Worker still receives
    // its exact canonical 16-bit/16 kHz mono container.
    const bytes=new Uint8Array(44+n*2),out=new DataView(bytes.buffer);
    const write=(offset,value)=>{for(let i=0;i<value.length;i++)bytes[offset+i]=value.charCodeAt(i)};
    write(0,"RIFF");out.setUint32(4,bytes.length-8,true);write(8,"WAVEfmt ");out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,1,true);out.setUint32(24,16000,true);out.setUint32(28,32000,true);out.setUint16(32,2,true);out.setUint16(34,16,true);write(36,"data");out.setUint32(40,n*2,true);
    if(channels===1)bytes.set(b.subarray(data.offset,data.offset+data.length),44);
    else for(let i=0;i<n;i++){const at=data.offset+i*4,sample=(v.getInt16(at,true)+v.getInt16(at+2,true))/65536;out.setInt16(44+i*2,sample<0?sample*32768:sample*32767,true)}
    return bytes;
  }
  function packMediaPcm(samples,rightChannel,view,n,fastDictation){
    const direct=fastDictation&&new Uint8Array(new Uint16Array([1]).buffer)[0]===1;
    const pcm=direct?new Int16Array(view.buffer,view.byteOffset+44,n):null;
    for(let i=0;i<n;i++){
      const left=samples[i],right=rightChannel?rightChannel[i]:left;
      if(!Number.isFinite(left)||!Number.isFinite(right))throw Error("Не удалось подготовить аудио для распознавания.");
      const sample=rightChannel?left*.5+right*.5:left,s=Math.max(-1,Math.min(1,sample));
      const value=s<0?s*32768:s*32767;
      if(pcm)pcm[i]=value;else view.setInt16(44+i*2,value,true);
    }
  }
  async function mediaAudio(file,signal,range=null,fastDictation=false,dictationOwner=null){
    signal?.throwIfAborted();
    if(!file||!file.size||file.size>8*1024*1024)throw Error("Аудиофайл должен быть не больше 8 МБ.");
    const Audio=window.AudioContext||window.webkitAudioContext,Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    // Read first: an already valid 16 kHz mono WAV needs no audio engine.
    const raw=await mediaAwait(file.arrayBuffer(),signal);
    signal?.throwIfAborted();
    if(fastDictation&&!range){const pcm=directDictationWav(raw);if(pcm)return pcm}
    if(!Audio||(!Offline&&!fastDictation))throw Error("Обработка аудио не поддерживается.");
    let ctx,borrowed=false;
    try{
      if(fastDictation){
        // Transfer ownership of the already warmed meter context only after
        // the input is read and cancellation checked. The decoder closes it.
        const warm=dictationOwner?.decodeContext;
        if(warm&&warm.state!=="closed"&&warm.sampleRate===16000&&typeof warm.decodeAudioData==="function"){
          ctx=warm;borrowed=dictationOwner.pcmCapture?.context===ctx;
          if(!borrowed)dictationOwner.decodeContext=null;
        }else{try{ctx=new Audio({sampleRate:16000})}catch{ctx=new Audio()}}
      }else ctx=new Audio();
    }catch{throw Error("Обработка аудио не поддерживается.")}
    try{
      let original;try{original=await mediaAwait(ctx.decodeAudioData(raw),signal)}catch{signal?.throwIfAborted();throw Error("Не удалось прочитать звуковую дорожку. Проверьте формат файла.")}
      if(!Number.isFinite(original.duration)||original.duration<=0||original.duration>(range?120:60))throw Error(range?"Не удалось прочитать звуковую дорожку. Проверьте формат файла.":"Выберите аудио длительностью до 60 секунд.");
      const start=range?.start??0,end=range?.end??original.duration;
      if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end-start>60||start>=original.duration)throw Error("Укажите корректный интервал видео.");
      // The audio track can end slightly before the video track. Never send
      // samples outside the approved interval, and do not pad missing speech.
      const directPcm=fastDictation&&!range&&original.sampleRate===16000&&[1,2].includes(original.numberOfChannels)&&Number.isInteger(original.length)&&original.length>0&&original.length<=960000;
      const n=directPcm?original.length:Math.floor((Math.min(end,original.duration)-start)*16000);if(!n)throw Error("Аудиозапись пуста.");
      let samples,rightChannel=null;
      try{
        // The warmed decoder has already resampled to 16 kHz. Stereo
        // microphones may ignore the mono hint: use Web Audio's stereo-to-mono
        // speaker mix (0.5 L + 0.5 R) while packing PCM, without another render.
        if(directPcm){
          samples=original.getChannelData(0);
          if(original.numberOfChannels===2)rightChannel=original.getChannelData(1);
        }else{
          const offline=new Offline(1,n,16000),source=offline.createBufferSource();source.buffer=original;source.connect(offline.destination);source.start(0,start,n/16000);
          samples=(await mediaAwait(offline.startRendering(),signal)).getChannelData(0);
        }
        if(samples.length!==n||(rightChannel&&rightChannel.length!==n))throw Error("Invalid rendered length");
      }catch{signal?.throwIfAborted();throw Error("Не удалось подготовить аудио для распознавания.")}
      const bytes=new Uint8Array(44+n*2),v=new DataView(bytes.buffer);
      signal?.throwIfAborted();
      const label=(o,t)=>{for(let i=0;i<t.length;i++)bytes[o+i]=t.charCodeAt(i)};
      label(0,"RIFF");v.setUint32(4,bytes.length-8,true);label(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);
      v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);label(36,"data");v.setUint32(40,n*2,true);
      packMediaPcm(samples,rightChannel,v,n,fastDictation);
      return fastDictation?bytes:mediaEncode(bytes);
    }finally{if(!borrowed)try{const closing=ctx.close();if(fastDictation||signal?.aborted)void closing.catch(()=>{});else await mediaAwait(closing,signal)}catch{}}
  }
  async function mediaResponse(response,signal){
    const reader=response.body?.getReader();if(!reader)throw Error("Пустой ответ.");
    let total=0,raw="",ended=false;const decoder=new TextDecoder("utf-8",{fatal:true});
    const cancel=()=>{if(!ended){try{void reader.cancel("media cancelled").catch(()=>{})}catch{}}};
    const check=()=>{if(signal?.aborted)throw new DOMException("Aborted","AbortError")};
    signal?.addEventListener("abort",cancel,{once:true});
    try{
      check();
      while(true){const {value,done}=await mediaAwait(reader.read(),signal);check();if(done){ended=true;break}total+=value.byteLength;if(total>6*1024*1024)throw Error("Ответ слишком большой.");raw+=decoder.decode(value,{stream:true})}
      raw+=decoder.decode();return JSON.parse(raw);
    }finally{signal?.removeEventListener("abort",cancel);cancel();try{reader.releaseLock()}catch{}}
  }
  // Shared local-only speech queue. Small chunks avoid browser engines
  // silently stopping long utterances. Stale callbacks cannot restart speech.
  function createLocalSpeech(synth){
    let active=null;
    const stop=()=>{const job=active;active=null;if(job){clearTimeout(job.timer);try{synth?.cancel()}catch{}}};
    function speak(text,voice,finish){
      stop();
      if(!voice||voice.localService!==true||typeof SpeechSynthesisUtterance!=="function"||typeof synth?.speak!=="function")return false;
      const parts=[];let part="";
      for(const word of text.match(/\s+|\S+/gu)||[]){
        if(part.length+word.length>240&&part){parts.push(part);part=""}
        for(const ch of word){if(part.length+ch.length>240){parts.push(part);part=""}part+=ch}
      }
      if(part)parts.push(part);
      if(!parts.length)return false;
      const job={};active=job;
      const complete=ok=>{if(active!==job)return;clearTimeout(job.timer);active=null;if(!ok){try{synth.cancel()}catch{}}finish(ok)};
      const next=i=>{
        if(active!==job)return;
        if(i>=parts.length){complete(true);return}
        try{
          const utterance=new SpeechSynthesisUtterance(parts[i]);utterance.voice=voice;utterance.lang=voice.lang;
          let settled=false;
          utterance.onend=()=>{if(settled||active!==job)return;settled=true;clearTimeout(job.timer);queueMicrotask(()=>next(i+1))};
          utterance.onerror=()=>{if(settled||active!==job)return;settled=true;complete(false)};
          // A broken local speech engine may never send end/error. Release the UI.
          job.timer=setTimeout(()=>{if(!settled&&active===job){settled=true;complete(false)}},120000);
          synth.speak(utterance);
        }catch{complete(false)}
      };
      next(0);return true;
    }
    return {speak,stop,get active(){return Boolean(active)}};
  }
  function localVoiceOptions(select,synth){
    const prior=select.selectedOptions[0]?.dataset.voiceURI;
    let voices=[];try{voices=(synth?.getVoices?.()||[]).filter(v=>v.localService===true&&typeof v.lang==="string")}catch{}
    select.replaceChildren();
    for(const [i,v] of voices.entries()){
      const opt=make("option","",v.name+" ("+v.lang+")");opt.value=String(i);opt.dataset.voiceURI=v.voiceURI||v.name;select.append(opt);
    }
    const language=window.KazI18n?.language||"ru";
    const match=voices.findIndex(v=>(v.voiceURI||v.name)===prior),fallback=voices.findIndex(v=>v.lang.toLowerCase().split("-")[0]===language);
    if(match>=0)select.value=String(match);else if(fallback>=0)select.value=String(fallback);
    return voices;
  }

  // Office files stay in this tab. Read only word/document.xml, never
  // resolve relationships, macros, external XML entities or other entries.
  const officeCRC=bytes=>{
    let c=0xffffffff;
    for(const byte of bytes){c^=byte;for(let bit=0;bit<8;bit++)c=(c>>>1)^((c&1)?0xedb88320:0)}
    return (c^0xffffffff)>>>0
  };
  const officeUTF8=new TextEncoder();
  const officeDecode=bytes=>new TextDecoder("utf-8",{fatal:true}).decode(bytes);
  const wordNS="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const strictWordNS="http://purl.oclc.org/ooxml/wordprocessingml/main";
  const officeError=()=>Error("Некорректный или неподдерживаемый файл DOCX.");
  const documentTextLimit=24000;
  async function readOfficeBytes(file,signal){
    signal?.throwIfAborted();
    if(!file.size||file.size>8*1024*1024)throw Error("Документ должен быть не больше 8 МБ.");
    const bytes=new Uint8Array(await mediaAwait(file.arrayBuffer(),signal));
    signal?.throwIfAborted();return bytes;
  }
  async function readOfficePart(bytes,name,signal){
    signal?.throwIfAborted();
    const v=new DataView(bytes.buffer);
    let end=-1;
    for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){
      if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===bytes.length){end=i;break}
    }
    if(end<0||v.getUint16(end+4,true)||v.getUint16(end+6,true))throw officeError();
    const count=v.getUint16(end+10,true),start=v.getUint32(end+16,true),size=v.getUint32(end+12,true);
    if(!count||count>2048||count!==v.getUint16(end+8,true)||start+size!==end)throw officeError();
    let p=start,entry=null;
    for(let i=0;i<count;i++){
      if(p+46>end||v.getUint32(p,true)!==0x02014b50)throw officeError();
      const nameLength=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),comment=v.getUint16(p+32,true),next=p+46+nameLength+extra+comment;
      if(next>end||v.getUint16(p+34,true))throw officeError();
      const entryName=officeDecode(bytes.subarray(p+46,p+46+nameLength));
      if(entryName===name){
        if(entry)throw officeError();
        entry={flags:v.getUint16(p+8,true),method:v.getUint16(p+10,true),crc:v.getUint32(p+16,true),compressed:v.getUint32(p+20,true),expanded:v.getUint32(p+24,true),offset:v.getUint32(p+42,true)};
      }
      p=next;
    }
    if(p!==end||!entry||entry.flags&0x2041||![0,8].includes(entry.method)||!entry.expanded||entry.expanded>1024*1024||entry.compressed>8*1024*1024)throw officeError();
    const o=entry.offset;
    if(o+30>start||v.getUint32(o,true)!==0x04034b50||v.getUint16(o+6,true)!==entry.flags||v.getUint16(o+8,true)!==entry.method)throw officeError();
    const nameLength=v.getUint16(o+26,true),dataStart=o+30+nameLength+v.getUint16(o+28,true);
    if(dataStart+entry.compressed>start||officeDecode(bytes.subarray(o+30,o+30+nameLength))!==name)throw officeError();
    if(!(entry.flags&8)&&(v.getUint32(o+14,true)!==entry.crc||v.getUint32(o+18,true)!==entry.compressed||v.getUint32(o+22,true)!==entry.expanded))throw officeError();
    const packed=bytes.subarray(dataStart,dataStart+entry.compressed);
    let xmlBytes=packed;
    if(entry.method===8){
      if(typeof DecompressionStream!=="function")throw Error("Браузер не поддерживает распаковку DOCX.");
      const reader=new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      const output=new Uint8Array(entry.expanded);let offset=0;
      const abortRead=()=>{reader.cancel().catch(()=>{})};
      signal?.addEventListener("abort",abortRead,{once:true});
      try{
        signal?.throwIfAborted();
        while(true){const {value,done}=await mediaAwait(reader.read(),signal);signal?.throwIfAborted();if(done)break;if(offset+value.length>output.length)throw officeError();output.set(value,offset);offset+=value.length}
        if(offset!==output.length)throw officeError();
      }finally{signal?.removeEventListener("abort",abortRead);await reader.cancel().catch(()=>{});reader.releaseLock()}
      xmlBytes=output;
    }
    if(xmlBytes.length!==entry.expanded||officeCRC(xmlBytes)!==entry.crc)throw officeError();
    const xml=officeDecode(xmlBytes);
    if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw officeError();
    const doc=new DOMParser().parseFromString(xml,"application/xml");
    if(doc.querySelector("parsererror"))throw officeError();return doc;
  }
  async function readWord(file,signal){
    const doc=await readOfficePart(await readOfficeBytes(file,signal),"word/document.xml",signal),root=doc.documentElement;
    if(root.localName!=="document"||![wordNS,strictWordNS].includes(root.namespaceURI))throw officeError();
    const ns=root.namespaceURI,body=Array.from(root.children).find(el=>el.localName==="body"&&el.namespaceURI===ns);
    if(!body)throw officeError();
    const paragraphs=[];let total=0;
    for(const paragraph of body.getElementsByTagNameNS(ns,"p")){
      let text="";
      const walker=doc.createTreeWalker(paragraph,NodeFilter.SHOW_ELEMENT);let el;
      while((el=walker.nextNode())){
        if(el.namespaceURI!==ns)continue;
        if(el.localName==="t")text+=el.textContent;
        else if(el.localName==="tab")text+="\t";
        else if(["br","cr"].includes(el.localName))text+="\n";
        if(text.length>documentTextLimit)throw Error("Текст документа превышает 24000 символов.");
      }
      total+=text.length+(paragraphs.length?1:0);
      if(total>documentTextLimit)throw Error("Текст документа превышает 24000 символов.");
      paragraphs.push(text);
    }
    return paragraphs.join("\n");
  }

  // Read the listed worksheets locally, following only validated
  // internal relationship. Never execute formulas or fetch linked resources.
  // Values are raw stored cell values, not Excel display formatting.
  async function readExcel(file,signal){
    const invalid=()=>Error("Некорректный или неподдерживаемый файл XLSX.");
    const limit=()=>Error("Таблица: максимум 1000 строк и 64 столбца.");
    const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    const relNS="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    const pkgNS="http://schemas.openxmlformats.org/package/2006/relationships";
    const children=(el,space,tag)=>Array.from(el.children).filter(x=>x.namespaceURI===space&&x.localName===tag);
    const strings=el=>children(el,ns,"t").map(x=>x.textContent).concat(children(el,ns,"r").flatMap(r=>children(r,ns,"t").map(x=>x.textContent))).join("");
    const root=(doc,space,tag)=>{const el=doc.documentElement;if(el.namespaceURI!==space||el.localName!==tag)throw invalid();return el};
    const bytes=await readOfficeBytes(file,signal);
    try{
      const read=async path=>readOfficePart(bytes,path,signal);
      const book=root(await read("xl/workbook.xml"),ns,"workbook");
      const container=children(book,ns,"sheets")[0],sheets=container?children(container,ns,"sheet"):[];
      if(!sheets.length||sheets.length>8)throw Error("XLSX: максимум 8 листов. Разделите книгу.");
      const rels=root(await read("xl/_rels/workbook.xml.rels"),pkgNS,"Relationships");
      const relationships=children(rels,pkgNS,"Relationship");
      let shared=null,total=0;const blocks=[],used=new Set();
      for(const sheet of sheets){
      signal?.throwIfAborted();
      const id=sheet.getAttributeNS(relNS,"id"),name=sheet.getAttribute("name");
      if(!id||!name||used.has(id))throw invalid();used.add(id);
      const relation=relationships.filter(r=>r.getAttribute("Id")===id);
      if(relation.length!==1||relation[0].getAttribute("Type")!==relNS+"/worksheet"||relation[0].hasAttribute("TargetMode"))throw invalid();
      const target=relation[0].getAttribute("Target")||"";
      if(!/^(?:\/xl\/)?worksheets\/[A-Za-z0-9_-]+\.xml$/.test(target))throw invalid();
      const worksheet=root(await read(target.startsWith("/")?target.slice(1):"xl/"+target),ns,"worksheet");
      const data=children(worksheet,ns,"sheetData")[0];if(!data)throw invalid();
      const lines=[];
      const add=line=>{total+=line.length+(lines.length?1:0);if(total>documentTextLimit)throw Error("Текст документа превышает 24000 символов.");lines.push(line)};
      for(const row of children(data,ns,"row")){
        signal?.throwIfAborted();
        const rawRow=row.getAttribute("r"),index=rawRow===null?lines.length+1:Number(rawRow);
        if(!Number.isSafeInteger(index)||index<=lines.length||index>1000)throw limit();
        while(lines.length<index-1)add("");
        const values=[];
        for(const cell of children(row,ns,"c")){
          const ref=cell.getAttribute("r");let col=values.length;
          if(ref!==null){
            const match=/^([A-Z]{1,3})([1-9]\d*)$/.exec(ref);if(!match||Number(match[2])!==index)throw invalid();
            col=Array.from(match[1]).reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1;
          }
          if(col<values.length||col>=64)throw limit();
          while(values.length<col)values.push("");
          const type=cell.getAttribute("t")||"n",v=children(cell,ns,"v")[0],formula=children(cell,ns,"f")[0];
          let value="";
          if(formula&&!v)throw invalid();
          if(type==="inlineStr"){
            const inline=children(cell,ns,"is")[0];if(inline)value=strings(inline);
          }else if(type==="s"){
            if(!v||!/^\d+$/.test(v.textContent))throw invalid();
            if(!shared){
              const ss=relationships.filter(r=>r.getAttribute("Type")===relNS+"/sharedStrings");
              if(ss.length!==1||ss[0].hasAttribute("TargetMode")||!["sharedStrings.xml","/xl/sharedStrings.xml"].includes(ss[0].getAttribute("Target")))throw invalid();
              shared=children(root(await read("xl/sharedStrings.xml"),ns,"sst"),ns,"si").map(strings);
            }
            const n=Number(v.textContent);if(!Number.isSafeInteger(n)||n>=shared.length)throw invalid();value=shared[n];
          }else if(["n","str","b","e","d"].includes(type))value=v?.textContent||"";
          else throw invalid();
          if(/[\t\r\n"]/.test(value))value='"'+value.replace(/"/g,'""')+'"';
          values.push(value);
        }
        add(values.join("\t"));
      }
      const heading=sheets.length>1?"["+name.replace(/[\r\n\t]/g," ")+"]\n":"";
      total+=heading.length+(blocks.length?2:0);
      if(total>documentTextLimit)throw Error("Текст документа превышает 24000 символов.");
      blocks.push(heading+lines.join("\n"));
      }
      return blocks.join("\n\n");
    }catch(error){
      if(signal?.aborted)signal.throwIfAborted();
      if(error?.message===limit().message||error?.message==="Текст документа превышает 24000 символов."||error?.message==="XLSX: максимум 8 листов. Разделите книгу.")throw error;
      throw invalid();
    }
  }
  // Minimal standards-compliant ZIP (stored entries, UTF-8 filenames).
  // No third-party libraries, remote code, macro or executable content.
  function officeZip(entries){
    const local=[],central=[];let offset=0,centralSize=0;
    for(const [name,text] of entries){
      const path=officeUTF8.encode(name),body=officeUTF8.encode(text),crc=officeCRC(body);
      const l=new Uint8Array(30+path.length),lv=new DataView(l.buffer);
      lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint16(12,33,true);
      lv.setUint32(14,crc,true);lv.setUint32(18,body.length,true);lv.setUint32(22,body.length,true);lv.setUint16(26,path.length,true);l.set(path,30);
      const c=new Uint8Array(46+path.length),cv=new DataView(c.buffer);
      cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(14,33,true);
      cv.setUint32(16,crc,true);cv.setUint32(20,body.length,true);cv.setUint32(24,body.length,true);cv.setUint16(28,path.length,true);cv.setUint32(42,offset,true);c.set(path,46);
      local.push(l,body);central.push(c);offset+=l.length+body.length;centralSize+=c.length;
    }
    const end=new Uint8Array(22),ev=new DataView(end.buffer);
    ev.setUint32(0,0x06054b50,true);ev.setUint16(8,entries.length,true);ev.setUint16(10,entries.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);
    const result=new Uint8Array(offset+centralSize+22);let p=0;
    for(const part of [...local,...central,end]){result.set(part,p);p+=part.length}
    return result;
  }
  function officeXML(text){
    // XML 1.0 cannot contain unpaired surrogates or control characters.
    let result="";
    for(const ch of text){
      const cp=ch.codePointAt(0);
      if(!(cp===9||cp===10||cp===13||cp>=32&&cp<=0xd7ff||cp>=0xe000&&cp<=0xfffd||cp>=0x10000&&cp<=0x10ffff))throw Error("Текст содержит недопустимые символы.");
      result+=ch==="&"?"&amp;":ch==="<"?"&lt;":ch===">"?"&gt;":ch;
    }
    return result;
  }
  const officeHeader='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const officeRelNS="http://schemas.openxmlformats.org/package/2006/relationships";
  const officeTypeNS="http://schemas.openxmlformats.org/package/2006/content-types";
  const officeRelType="http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
  const officeMime="application/vnd.openxmlformats-officedocument.";
  function officeTypes(parts){
    return officeHeader+'<Types xmlns="'+officeTypeNS+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+parts.map(([name,type])=>'<Override PartName="/'+name+'" ContentType="'+type+'"/>').join("")+'</Types>';
  }
  function officeRels(parts){
    return officeHeader+'<Relationships xmlns="'+officeRelNS+'">'+parts.map(([type,target],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+officeRelType+type+'" Target="'+target+'"/>').join("")+'</Relationships>';
  }
  function makeWord(text){
    const part="word/document.xml";
    const paragraphs=text.replace(/\r\n?/g,"\n").split("\n").map(line=>'<w:p><w:r>'+line.split("\t").map((piece,i)=>(i?'<w:tab/>':'')+'<w:t xml:space="preserve">'+officeXML(piece)+'</w:t>').join("")+'</w:r></w:p>').join("");
    return officeZip([["[Content_Types].xml",officeTypes([[part,officeMime+"wordprocessingml.document.main+xml"]])],["_rels/.rels",officeRels([["officeDocument",part]])],[part,officeHeader+'<w:document xmlns:w="'+wordNS+'"><w:body>'+paragraphs+'</w:body></w:document>']]);
  }
  function sheetRows(text,mode="plain"){
    const limit=()=>Error("Таблица: максимум 1000 строк и 64 столбца.");
    if(mode==="plain"){
      const rows=text.replace(/\r\n?/g,"\n").split("\n").map(line=>line.split("\t"));
      if(rows.length>1000||rows.some(row=>row.length>64))throw limit();
      return rows;
    }
    const separator=mode==="csv"?",":"\t",rows=[];let row=[],value="",quoted=false,closed=false;
    const invalid=()=>Error("Некорректные кавычки в таблице.");
    const cell=()=>{row.push(value);if(row.length>64)throw limit();value="";closed=false};
    const line=()=>{cell();rows.push(row);if(rows.length>1000)throw limit();row=[]};
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(quoted){
        if(ch==='"'){if(text[i+1]==='"'){value+='"';i++}else{quoted=false;closed=true}}
        else value+=ch;
      }else if(ch===separator)cell();
      else if(ch==="\r"||ch==="\n"){if(ch==="\r"&&text[i+1]==="\n")i++;line()}
      else if(closed)throw invalid();
      else if(ch==='"'){if(value)throw invalid();quoted=true}
      else value+=ch;
    }
    if(quoted)throw invalid();
    line();return rows;
  }
  function makeExcel(rows){
    const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main",book="xl/workbook.xml",sheet="xl/worksheets/sheet1.xml";
    const col=n=>{let s="";for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
    const cells=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((value,j)=>'<c r="'+col(j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+officeXML(value)+'</t></is></c>').join("")+'</row>').join("");
    return officeZip([["[Content_Types].xml",officeTypes([[book,officeMime+"spreadsheetml.sheet.main+xml"],[sheet,officeMime+"spreadsheetml.worksheet+xml"]])],["_rels/.rels",officeRels([["officeDocument",book]])],[book,officeHeader+'<workbook xmlns="'+ns+'" xmlns:r="'+officeRelType.slice(0,-1)+'"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>'],["xl/_rels/workbook.xml.rels",officeRels([["worksheet","worksheets/sheet1.xml"]])],[sheet,officeHeader+'<worksheet xmlns="'+ns+'"><sheetData>'+cells+'</sheetData></worksheet>']]);
  }
  function makeCSV(rows){
    return rows.map(row=>row.map(value=>{
      // CSV readers may evaluate even quoted formulas; neutralize them.
      const safe=/^[\s\u0000-\u001f]*[=+\-@]/u.test(value)?"'"+value:value;
      return '"'+safe.replace(/"/g,'""')+'"'
    }).join(",")).join("\r\n");
  }

  // Keep the visual pages and add a Unicode text layer using invisible
  // monospaced glyphs and explicit Unicode maps. No remote fonts or services.
  function pdfTextLayer(rows){
    const hexText=text=>Array.from({length:text.length},(_,i)=>text.charCodeAt(i).toString(16).padStart(4,"0")).join("").toUpperCase();
    const fonts=[],codes=new Map();
    for(const line of rows)for(const ch of line){
      if(codes.has(ch))continue;
      const index=codes.size,f=Math.floor(index/95),code=32+index%95;
      if(!fonts[f])fonts[f]=[];
      fonts[f].push([code,ch]);codes.set(ch,{f,code});
    }
    const cmap=entries=>{
      const head="/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /KazAIUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<20> <7E>\nendcodespacerange\n";
      return head+entries.length+" beginbfchar\n"+entries.map(([code,ch])=>"<"+code.toString(16).padStart(2,"0")+"> <"+hexText(ch)+">").join("\n")+"\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n";
    };
    function lineCommands(line,x,y,width){
      const chars=Array.from(line);if(!chars.length)return "";
      const tz=Math.max(.01,width/(chars.length*14*.6)*100).toFixed(3);
      let out="/Span << /ActualText <FEFF"+hexText(line)+"> >> BDC\nBT\n3 Tr\n"+tz+" Tz\n1 0 0 1 "+x+" "+y+" Tm\n",current=-1,run="";
      for(const ch of chars){
        const {f,code}=codes.get(ch);
        if(f!==current){if(run)out+="<"+run+"> Tj\n";out+="/F"+f+" 14 Tf\n";current=f;run=""}
        run+=code.toString(16).padStart(2,"0");
      }
      if(run)out+="<"+run+"> Tj\n";
      return out+"ET\nEMC\n";
    }
    return {fonts,cmap,lineCommands};
  }
  // Local PDF 1.4: rendered Unicode pages plus invisible searchable text.
  // The text layer preserves logical characters; selection geometry and
  // bidirectional ordering depend on the PDF reader.
  async function makeLocalPDF(text,signal){
    const canvas=document.createElement("canvas");canvas.width=1190;canvas.height=1684;
    const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Создание PDF недоступно.");
    const margin=100,width=990,step=43,rowsPerPage=34,maxPages=40;
    ctx.font='28px Arial, "Segoe UI", sans-serif';ctx.textBaseline="top";
    const rows=[];
    const add=line=>{rows.push(line);if(rows.length>rowsPerPage*maxPages)throw Error("PDF ограничен 40 страницами. Разделите документ.")};
    // Wrap at whitespace when possible; split long runs by graphemes so an
    // emoji or combined character is not separated by a page boundary.
    for(const paragraph of text.replace(/\r\n?/g,"\n").replace(/\t/g,"    ").split("\n")){
      let line="";
      for(const token of paragraph.match(/\s+|\S+/gu)||[]){
        if(ctx.measureText(line+token).width<=width){line+=token;continue}
        if(line){add(line);line=""}
        if(ctx.measureText(token).width<=width){line=token;continue}
        const units=typeof Intl.Segmenter==="function"?Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(token),x=>x.segment):Array.from(token);
        for(const unit of units){
          if(line&&ctx.measureText(line+unit).width>width){add(line);line=""}
          if(ctx.measureText(unit).width>width)throw Error("Строка слишком широкая для PDF.");
          line+=unit;
        }
      }
      add(line);
    }
    const pages=[],pageText=[],layer=pdfTextLayer(rows);
    try{
      for(let i=0;i<rows.length;i+=rowsPerPage){
        if(signal.aborted)throw Error("Запрос отменён.");
        ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle="#172033";ctx.font='28px Arial, "Segoe UI", sans-serif';ctx.textBaseline="top";
        let textCommands="";
        for(const [j,line] of rows.slice(i,i+rowsPerPage).entries()){
          ctx.direction=/^[\s\p{P}\p{N}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(line)?"rtl":"ltr";
          ctx.textAlign=ctx.direction==="rtl"?"right":"left";
          ctx.fillText(line,ctx.direction==="rtl"?canvas.width-margin:margin,margin+j*step);
          const lineWidth=ctx.measureText(line).width/2,x=ctx.direction==="rtl"?545-lineWidth:50;
          textCommands+=layer.lineCommands(line,x.toFixed(3),(842-(margin+j*step+28)/2).toFixed(3),lineWidth);
        }
        pageText.push(textCommands);
        ctx.direction="ltr";ctx.textAlign="center";ctx.font="20px Arial, sans-serif";
        ctx.fillText(String(pages.length+1),canvas.width/2,canvas.height-70);
        const blob=await mediaAwait(new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.92)),signal);
        if(!blob||signal.aborted)throw Error("Создание PDF прервано.");
        const bytes=new Uint8Array(await mediaAwait(blob.arrayBuffer(),signal));
        if(bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)throw Error("Не удалось создать страницу PDF.");
        pages.push(bytes);
        if(pages.reduce((n,p)=>n+p.length,0)>20*1024*1024)throw Error("PDF превышает 20 МБ. Разделите документ.");
      }
    }finally{canvas.width=canvas.height=1}
    if(signal.aborted)throw Error("Запрос отменён.");
    const chunks=[],offsets=[0];let length=0;
    const push=value=>{const b=typeof value==="string"?officeUTF8.encode(value):value;chunks.push(b);length+=b.length};
    const obj=(id,parts)=>{offsets[id]=length;push(id+" 0 obj\n");for(const part of parts)push(part);push("\nendobj\n")};
    push("%PDF-1.4\n");push(new Uint8Array([37,226,227,207,211,10]));
    obj(1,["<< /Type /Catalog /Pages 2 0 R >>"]);
    obj(2,["<< /Type /Pages /Count "+pages.length+" /Kids ["+pages.map((_,i)=>(3+i*3)+" 0 R").join(" ")+"] >>"]);
    const fontBase=3+pages.length*3;
    const fontResources=layer.fonts.map((_,f)=>"/F"+f+" "+(fontBase+f*2)+" 0 R").join(" ");
    for(const [i,bytes] of pages.entries()){
      const p=3+i*3,im=p+1,content=p+2,commands="q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n"+pageText[i];
      obj(p,["<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 "+im+" 0 R >> /Font << "+fontResources+" >> >> /Contents "+content+" 0 R >>"]);
      obj(im,["<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+bytes.length+" >>\nstream\n",bytes,"\nendstream"]);
      obj(content,["<< /Length "+officeUTF8.encode(commands).length+" >>\nstream\n",commands,"endstream"]);
    }
    for(const [f,entries] of layer.fonts.entries()){
      const font=fontBase+f*2,map=font+1,cmap=layer.cmap(entries);
      obj(font,["<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding /ToUnicode "+map+" 0 R >>"]);
      obj(map,["<< /Length "+officeUTF8.encode(cmap).length+" >>\nstream\n",cmap,"endstream"]);
    }
    const xref=length,count=offsets.length;
    push("xref\n0 "+count+"\n0000000000 65535 f \n");
    for(let i=1;i<count;i++)push(String(offsets[i]).padStart(10,"0")+" 00000 n \n");
    push("trailer\n<< /Size "+count+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");
    return chunks;
  }

  function openExportTool(sourceText){
    if(mediaCleanup){const clean=mediaCleanup;mediaCleanup=null;clean()}
    featureModal("Создание файлов","Подготовьте текст для TXT, Word или PDF. Для Excel и CSV выберите формат исходной таблицы. PDF сохраняет внешний вид страниц и текстовый слой для поиска и копирования.");
    const modal=$("#modalOverlay .feature-modal"),eyebrow=modal.querySelector(".eyebrow");eyebrow.textContent="Kaz AI";
    const panel=make("div","media-tool");panel.id="officeExport";
    const input=make("textarea","media-field");input.rows=8;input.dir="auto";input.id="officeText";input.setAttribute("aria-label","Текст документа");
    input.value=typeof sourceText==="string"?sourceText:([...(selected()?.messages||[])].reverse().find(m=>m.role==="assistant"&&!m.localGreeting)?.content||"");
    const formats=make("select","media-field");formats.id="officeFormat";formats.setAttribute("aria-label","Формат файла");
    for(const name of ["TXT","DOCX","XLSX","CSV","PDF"]){const opt=make("option","",name);opt.value=name;formats.append(opt)}
    const filename=make("input","media-field");filename.type="text";filename.id="officeFilename";filename.value="Kaz-AI";filename.dir="auto";filename.setAttribute("aria-label","Имя файла без расширения");filename.placeholder="Имя файла без расширения";
    const tableMode=make("select","media-field");tableMode.id="officeTableMode";tableMode.setAttribute("aria-label","Формат исходной таблицы");
    for(const [value,label] of [["plain","Табуляция (обычный текст)"],["tsv","TSV с кавычками"],["csv","CSV с запятыми"]]){const opt=make("option","",label);opt.value=value;tableMode.append(opt)}
    const updateTableMode=()=>{tableMode.hidden=!["XLSX","CSV"].includes(formats.value)};
    formats.addEventListener("change",updateTableMode);updateTableMode();
    const action=make("button","session-button","Скачать");action.type="button";action.id="officeDownload";
    const status=make("p","media-status");status.setAttribute("role","status");
    const cancel=make("button","session-button","Отменить запрос");cancel.id="officeCancel";cancel.type="button";cancel.hidden=true;
    panel.append(input,filename,formats,tableMode,action,cancel,status);modal.insertBefore(panel,modal.querySelector(".modal-ok"));
    let alive=true,exportController=null;
    cancel.addEventListener("click",()=>exportController?.abort());
    mediaCleanup=()=>{alive=false;exportController?.abort();input.value="";panel.remove();eyebrow.textContent="В ПЛАНЕ РАЗРАБОТКИ"};
    action.addEventListener("click",async()=>{
      if(!alive||exportController)return;
      const value=input.value;if(!value.trim()||value.length>100000){status.textContent="Требуется непустой текст до 100000 символов.";return}
      const name=filename.value.trim();
      if(!name||name.length>100||/[<>:"/\\|?*\u0000-\u001f\u007f]/u.test(name)||/[. ]$/.test(name)||/^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)/i.test(name)||name==="."||name===".."){status.textContent="Введите допустимое имя файла до 100 символов без расширения.";return}
      const controller=new AbortController();exportController=controller;action.disabled=true;input.disabled=true;filename.disabled=true;formats.disabled=true;tableMode.disabled=true;cancel.hidden=false;status.textContent="Обработка...";
      try{
        const format=formats.value;
        const body=format==="PDF"?await makeLocalPDF(value,controller.signal):format==="DOCX"?makeWord(value):format==="XLSX"?makeExcel(sheetRows(value,tableMode.value)):format==="CSV"?makeCSV(sheetRows(value,tableMode.value)):value;
        if(!alive||controller.signal.aborted)return;
        const mime=format==="PDF"?"application/pdf":format==="DOCX"?officeMime+"wordprocessingml.document":format==="XLSX"?officeMime+"spreadsheetml.sheet":format==="CSV"?"text/csv;charset=utf-8":"text/plain;charset=utf-8";
        status.textContent=download(name+"."+format.toLowerCase(),body,mime)?"Файл подготовлен.":"Не удалось подготовить файл.";
      }catch(error){if(alive)status.textContent=controller.signal.aborted?"Запрос отменён.":error?.message||"Не удалось подготовить файл."}
      finally{if(alive){exportController=null;action.disabled=false;input.disabled=false;filename.disabled=false;formats.disabled=false;tableMode.disabled=false;cancel.hidden=true}}
    });
  }
  function openSpeechTool(sourceText){
    if(mediaCleanup){const clean=mediaCleanup;mediaCleanup=null;clean()}
    featureModal("Озвучивание ответов","Озвучивание использует только локальные голоса устройства. Выберите голос и нажмите воспроизведение.");
    const modal=$("#modalOverlay .feature-modal"),eyebrow=modal.querySelector(".eyebrow");eyebrow.textContent="Kaz AI";
    const panel=make("div","media-tool");panel.id="speechTool";
    const input=make("textarea","media-field");input.rows=7;input.dir="auto";input.id="speechText";input.setAttribute("aria-label","Текст для озвучивания");
    input.value=typeof sourceText==="string"?sourceText:([... (selected()?.messages||[])].reverse().find(m=>m.role==="assistant"&&!m.localGreeting)?.content||"");
    const select=make("select","media-field");select.id="speechVoice";select.setAttribute("aria-label","Голос");
    const play=make("button","session-button","Воспроизвести");play.id="speechPlay";play.type="button";
    const stop=make("button","session-button","Остановить");stop.type="button";stop.disabled=true;
    const playSelection=make("button","session-button","Озвучить выделенный текст");playSelection.type="button";playSelection.id="speechSelection";playSelection.disabled=true;
    const status=make("p","media-status");status.setAttribute("role","status");
    panel.append(input,select,play,playSelection,stop,status);modal.insertBefore(panel,modal.querySelector(".modal-ok"));
    const synth=window.speechSynthesis,queue=createLocalSpeech(synth);let voices=[],alive=true;
    const updateSelection=()=>{playSelection.disabled=!voices.length||queue.active||!selectedText(input).trim()};
    for(const event of ["select","keyup","pointerup","input"])input.addEventListener(event,updateSelection);
    const refresh=()=>{
      if(!alive)return;voices=localVoiceOptions(select,synth);
      play.disabled=!voices.length||queue.active;updateSelection();
      if(!queue.active)status.textContent=voices.length?"":"Локальные голоса недоступны.";
    };
    const unlock=()=>{stop.disabled=true;input.disabled=false;select.disabled=false;refresh()};
    const stopSpeech=()=>{queue.stop();unlock()};
    mediaCleanup=()=>{alive=false;synth?.removeEventListener?.("voiceschanged",refresh);queue.stop();input.value="";panel.remove();eyebrow.textContent="В ПЛАНЕ РАЗРАБОТКИ"};
    synth?.addEventListener?.("voiceschanged",refresh);refresh();
    const playText=text=>{
      const voice=voices[Number(select.value)];
      if(!alive||queue.active||!voice||!text.trim()||text.length>12000){status.textContent="Выберите локальный голос и текст до 12000 символов.";return}
      play.disabled=true;playSelection.disabled=true;stop.disabled=false;input.disabled=true;select.disabled=true;status.textContent="Воспроизведение...";
      const finish=ok=>{if(alive){unlock();status.textContent=ok?"Озвучивание завершено.":"Не удалось озвучить текст."}};
      if(!queue.speak(text,voice,finish))finish(false);
    };
    play.addEventListener("click",()=>playText(input.value.trim()));
    playSelection.addEventListener("click",()=>playText(selectedText(input)));
    stop.id="speechStop";stop.addEventListener("click",()=>{stopSpeech();status.textContent="Озвучивание остановлено."});
  }



  function closeSideEditor(){
    if(!editorOpen)return;
    const open=editorOpen;editorOpen=null;
    open.panel.remove();$("#mainContent")?.classList.remove("editor-open");
  }
  function editorDraft(chat,privacy){
    if(chat)return editorDrafts.get(chat);
    return welcomeEditor?.privacy===privacy?welcomeEditor:null;
  }
  function editorSet(chat,record){
    if(chat)editorDrafts.set(chat,record);else welcomeEditor=record;
  }
  // Explicit selections never silently truncate a document.
  const selectedText=field=>field.value.slice(field.selectionStart,field.selectionEnd);
  function appendResultText(value){
    if(composerComposing||!["chat","welcome"].includes(state.screen))return false;
    const input=$("#messageInput"),before=input.value;
    const next=before+(before?"\n\n":"")+value;
    if(!value.trim()||next.length>8000||!latestFits(next)||rejectedComposerDrafts.has(current)){
      notify(uiText("Текст не помещается в сообщение. Сократите результат."));return false;
    }
    input.value=next;input.dispatchEvent(new Event("input",{bubbles:true}));input.focus();return true;
  }
  function openSideEditor(source,appendText){
    cancelComposerDictation();
    const chat=selected(),privacy=Boolean($("#sessionTemporary")?.checked);
    if(!["chat","welcome"].includes(state.screen))showScreen(chat?"chat":"welcome");
    let record=editorDraft(chat,privacy);
    if(typeof appendText==="string"){
      if(!appendText.trim())return false;
      const prior=record?.text||"",next=prior+(prior?"\n\n":"")+appendText;
      const others=threads.reduce((n,c)=>n+(c===chat?0:editorDrafts.get(c)?.text.length||0),0)+(chat?(welcomeEditor?.text.length||0):0);
      if(next.length>100000){notify("Текст редактора ограничен 100000 символами.");return false}
      if(others+next.length>500000){notify("Лимит черновиков редактора в этой вкладке.");return false}
      record={text:next,sourceId:record?.sourceId||null,privacy};
      editorSet(chat,record);
    }
    closeSideEditor();
    if(!record){
      // Large answers must not be silently truncated by the editor.
      if(source?.content.length>100000){notify("Текст редактора ограничен 100000 символами.");return}
      const total=threads.reduce((n,c)=>n+(editorDrafts.get(c)?.text.length||0),0)+(chat?(welcomeEditor?.text.length||0):0);
      if(total+(source?.content.length||0)>500000){notify("Лимит черновиков редактора в этой вкладке.");return}
      record={text:source?.content||"",sourceId:source?.id||null,privacy};
      editorSet(chat,record);
    }
    const panel=make("aside","chat-side-editor");panel.id="chatSideEditor";
    panel.setAttribute("role","region");panel.setAttribute("aria-label","Редактор рядом с чатом");
    const header=make("div","chat-editor-header"),heading=make("h2","","Редактор рядом с чатом");
    const close=make("button","session-button","Закрыть");close.type="button";close.id="chatEditorClose";
    header.append(heading,close);
    const text=make("textarea","media-field");text.id="chatEditorText";text.dir="auto";text.rows=16;
    text.setAttribute("aria-label","Текст редактора");text.value=record.text;
    const controls=make("div","session-message-actions"),apply=make("button","session-button","Вставить в сообщение"),save=make("button","session-button","Скачать");
    apply.type=save.type="button";apply.id="chatEditorApply";save.id="chatEditorDownload";
    const status=make("p","media-status");status.id="chatEditorStatus";status.setAttribute("role","status");
    const hint=make("p","chat-editor-hint","Черновик хранится только в этой вкладке. Исходный ответ не изменяется.");
    const valid=()=>editorOpen?.panel===panel&&selected()===chat&&Boolean($("#sessionTemporary")?.checked)===privacy&&["chat","welcome"].includes(state.screen);
    const reportEditor=message=>{status.textContent=message;window.KazI18n?.translateRoot?.(panel)};
    const editorLimit=length=>{
      if(length>100000)return "Текст редактора ограничен 100000 символами.";
      const others=threads.reduce((n,c)=>n+(c===chat?0:editorDrafts.get(c)?.text.length||0),0)+(chat?(welcomeEditor?.text.length||0):0);
      return others+length>500000?"Лимит черновиков редактора в этой вкладке.":"";
    };
    let beforeSelection=[0,0];
    const rememberSelection=()=>{beforeSelection=[text.selectionStart,text.selectionEnd]};
    const rejectOversize=(event,inserted)=>{
      if(!valid()||typeof inserted!=="string")return;
      const problem=editorLimit(text.value.length-(text.selectionEnd-text.selectionStart)+inserted.replace(/\r\n?/g,"\n").length);
      if(problem){event.preventDefault();reportEditor(problem)}
    };
    // Reject an oversized paste in full, rather than letting maxlength silently cut it.
    text.addEventListener("paste",event=>{rememberSelection();rejectOversize(event,event.clipboardData?.getData("text/plain"))});
    text.addEventListener("beforeinput",event=>{rememberSelection();if(event.inputType?.startsWith("insert")&&event.inputType!=="insertCompositionText"&&event.inputType!=="insertFromDrop")rejectOversize(event,event.data)});
    const sync=()=>{
      if(!valid())return false;
      const problem=editorLimit(text.value.length);
      if(problem){text.value=record.text;text.setSelectionRange(Math.min(beforeSelection[0],record.text.length),Math.min(beforeSelection[1],record.text.length));reportEditor(problem);return false}
      if(record.text!==text.value){record.text=text.value;reportEditor("")}
      rememberSelection();return true;
    };
    const applySelection=make("button","session-button","Вставить выделенный текст");applySelection.type="button";applySelection.id="chatEditorSelection";applySelection.disabled=true;
    const updateSelection=()=>{applySelection.disabled=!selectedText(text).trim()};
    for(const event of ["select","keyup","pointerup","input"])text.addEventListener(event,updateSelection);
    const applied=()=>reportEditor("Текст добавлен в черновик сообщения.");
    text.addEventListener("input",()=>{sync();updateSelection()});
    apply.addEventListener("click",()=>{if(valid()&&sync()&&appendResultText(record.text))applied()});
    applySelection.addEventListener("click",()=>{const value=selectedText(text);if(valid()&&value.trim()&&sync()&&appendResultText(value))applied()});
    save.addEventListener("click",()=>{if(valid()&&sync()&&record.text.trim())download("Kaz-AI-editor.txt",record.text,"text/plain;charset=utf-8")});
    close.addEventListener("click",()=>{if(valid()){sync();closeSideEditor();$("#messageInput").focus()}});
    const exportFile=make("button","session-button","Экспорт документа");exportFile.type="button";exportFile.id="chatEditorExport";
    const speakText=make("button","session-button","Озвучить текст");speakText.type="button";speakText.id="chatEditorSpeak";
    speakText.addEventListener("click",()=>{if(valid()&&sync()&&record.text.trim())openSpeechTool(record.text)});
    exportFile.addEventListener("click",()=>{if(valid()&&sync()&&record.text.trim())openExportTool(record.text)});
    controls.append(apply,applySelection,save,exportFile,speakText);
    if(source&&record.sourceId!==source.id){
      const load=make("button","session-button","Заменить черновик выбранным ответом");load.type="button";load.id="chatEditorLoad";
      load.addEventListener("click",()=>{
        if(!valid()||source.content.length>100000||!chat?.messages.includes(source))return;
        const before=record.text;text.value=source.content;
        if(sync()){record.sourceId=source.id;load.remove();reportEditor("Ответ загружен в редактор.")}else text.value=before;
      });
      controls.append(load);
    }
    panel.append(header,hint,text,controls,status);$("#mainContent").append(panel);
    editorOpen={chat,panel,privacy};$("#mainContent").classList.add("editor-open");
    window.KazI18n?.translateRoot?.(panel);
    text.focus();if(window.innerWidth<=900)panel.scrollIntoView({block:"start"});return true;
  }

  function renderMediaResults(chat){
    const transcript=$("#chatMessages");
    let panel=$("#chatMediaResults");
    if(!panel){panel=make("section","chat-media-results");panel.id="chatMediaResults";transcript.after(panel)}
    const entries=chat?mediaResults.get(chat)||[]:[];
    panel.replaceChildren();panel.hidden=!entries.length;
    if(!entries.length)return;
    panel.append(make("h2","","Мультимедиа в этой переписке"));
    for(const entry of entries){
      const card=make("article","chat-media-card"),heading=make("h3","",entry.label);
      card.append(heading);
      if(entry.prompt){const p=make("p","chat-media-content",entry.prompt);p.dir="auto";card.append(p)}
      if(entry.image){
        const img=make("img","media-picture");img.alt="Результат";img.src="data:"+entry.image.mime+";base64,"+entry.image.data;card.append(img);
      }else{const p=make("p","chat-media-content",entry.text);p.dir="auto";card.append(p)}
      const controls=make("div","session-message-actions");
      const valid=()=>selected()===chat&&state.screen==="chat"&&card.isConnected&&(mediaResults.get(chat)||[]).includes(entry);
      if(entry.image){
        const save=make("button","session-button","Скачать");save.type="button";
        save.addEventListener("click",()=>{
          if(!valid())return;
          downloadStoredImage(entry.image);
        });controls.append(save);
        const analyze=make("button","session-button","Анализировать изображение");analyze.type="button";analyze.dataset.mediaAnalyze="true";
        analyze.addEventListener("click",()=>{
          if(!valid())return;
          try{
            const source=entry.image,bytes=Uint8Array.from(atob(source.data),c=>c.charCodeAt(0));
            if(bytes.length>4*1024*1024||mediaImageMime(bytes)!==source.mime){notify(uiText("Не удалось открыть изображение."));return}
            openMediaTool("photo",{file:new File([bytes],"kaz-ai-image."+(source.mime==="image/png"?"png":"jpg"),{type:source.mime}),resizeSaved:true});
          }catch{notify(uiText("Не удалось открыть изображение."))}
        });controls.append(analyze);
        const prepareEdit=make("button","session-button","Подготовить редактирование");prepareEdit.type="button";prepareEdit.dataset.mediaPrepareEdit="true";
        prepareEdit.addEventListener("click",()=>{
          if(!valid())return;
          try{
            const source=entry.image,bytes=Uint8Array.from(atob(source.data),c=>c.charCodeAt(0));
            if(bytes.length>4*1024*1024||mediaImageMime(bytes)!==source.mime)throw Error("Invalid source");
            openMediaTool("edit",{file:new File([bytes],"kaz-ai-image."+(source.mime==="image/png"?"png":"jpg"),{type:source.mime})});
          }catch{notify(uiText("Не удалось открыть изображение."))}
        });controls.append(prepareEdit);
        if(entry.prompt&&entry.prompt.length<=2048){
          const regenerate=make("button","session-button","Использовать описание снова");regenerate.type="button";regenerate.dataset.mediaRegenerate="true";
          regenerate.addEventListener("click",()=>{if(valid())openMediaTool("image",{prompt:entry.prompt})});
          controls.append(regenerate);
        }
      }
      if(entry.text){
        const use=make("button","session-button","Вставить в сообщение");use.type="button";use.dataset.mediaUse="true";
        use.addEventListener("click",()=>{if(valid())appendResultText(entry.text)});
        controls.append(use);
        const edit=make("button","session-button","Добавить в редактор");edit.type="button";edit.dataset.mediaEditor="true";
        edit.addEventListener("click",()=>{if(valid())openSideEditor(undefined,entry.text)});controls.append(edit);
        const exportText=make("button","session-button","Экспорт документа");exportText.type="button";exportText.dataset.mediaExport="true";
        exportText.addEventListener("click",()=>{if(valid())openExportTool(entry.text)});controls.append(exportText);
        const speakText=make("button","session-button","Озвучить текст");speakText.type="button";speakText.dataset.mediaSpeech="true";
        speakText.addEventListener("click",()=>{if(valid())openSpeechTool(entry.text)});controls.append(speakText);
      }
      const remove=make("button","session-button","Удалить результат");remove.type="button";
      remove.addEventListener("click",()=>{
        if(!valid())return;
        mediaResults.set(chat,(mediaResults.get(chat)||[]).filter(x=>x!==entry));renderMediaResults(chat);
      });controls.append(remove);card.append(controls);panel.append(card);
    }
    window.KazI18n?.translateRoot?.(panel);
  }
  function saveMediaResult(entry,owner,privacy,draft){
    if(current!==owner||Boolean($("#sessionTemporary")?.checked)!==privacy||composeText()!==draft||composerComposing)return false;
    // The saved payload is bounded across the entire tab, not just one chat.
    const all=threads.flatMap(chat=>mediaResults.get(chat)||[]);
    const cost=item=>(item.text?.length||0)*2+(item.prompt?.length||0)*2+(item.image?.data.length||0)*2;
    if(all.length>=30||all.reduce((n,item)=>n+cost(item),cost(entry))>16*1024*1024){
      notify(uiText("Лимит мультимедиа в этой вкладке. Удалите ненужные результаты."));return false;
    }
    if(!selected()&&draft){notify(uiText("Сначала отправьте или очистите черновик."));return false}
    closeModal();
    const chat=selected()||newThread(entry.prompt||entry.label);
    mediaResults.set(chat,[...(mediaResults.get(chat)||[]),entry]);touchChat(chat);
    renderChat();renderHistory();showScreen("chat");
    $("#chatMediaResults")?.scrollIntoView({block:"end"});return true;
  }


  function openImageDownloads(){
    if(mediaCleanup){const clean=mediaCleanup;mediaCleanup=null;clean()}
    const owner=selected();
    featureModal("Скачивание созданных изображений","Здесь находятся изображения, сохранённые в переписках этой вкладки. Скачивание не запускает генерацию.");
    const modal=$("#modalOverlay .feature-modal"),eyebrow=modal.querySelector(".eyebrow");eyebrow.textContent="Kaz AI";
    const panel=make("div","media-tool");panel.id="imageDownloads";
    const search=make("input","media-field");search.type="search";search.id="imageDownloadSearch";search.placeholder="Поиск изображений";search.setAttribute("aria-label",search.placeholder);
    const list=make("div","image-download-list");list.id="imageDownloadList";
    const status=make("p","media-status");status.id="imageDownloadStatus";status.setAttribute("role","status");
    const eligible=()=>threads.filter(c=>!c.temporary||c===owner&&c===selected());
    const entries=()=>eligible().flatMap(chat=>(mediaResults.get(chat)||[]).filter(entry=>entry.image).map(entry=>({chat,entry})));
    let alive=true;
    const render=()=>{
      if(!alive)return;
      list.replaceChildren();status.textContent="";
      const query=search.value.trim().toLowerCase(),all=entries(),visible=all.filter(({chat,entry})=>[chat.title,entry.prompt||""].some(s=>s.toLowerCase().includes(query)));
      if(!visible.length){
        list.append(make("p","media-status",all.length?"Изображения не найдены.":"Нет сохранённых изображений. Сначала создайте изображение и сохраните его в переписке."));return;
      }
      for(const {chat,entry} of visible){
        const card=make("article","image-download-card"),img=make("img","media-picture");img.alt=uiText("Результат");img.loading="lazy";
        img.src="data:"+entry.image.mime+";base64,"+entry.image.data;
        const title=make("strong","session-chat-name",chat.title),prompt=make("p","chat-media-content",entry.prompt||"");title.dir="auto";prompt.dir="auto";
        const save=make("button","session-button","Скачать");save.type="button";
        save.addEventListener("click",()=>{
          if(!alive||!card.isConnected||!eligible().includes(chat)||!(mediaResults.get(chat)||[]).includes(entry))return;
          status.textContent=downloadStoredImage(entry.image)?"Файл подготовлен.":"Не удалось подготовить файл для скачивания. Попробуйте ещё раз.";
        });
        card.append(img,title,prompt,save);list.append(card);
      }
    };
    search.addEventListener("input",render);
    panel.append(search,list,status);modal.insertBefore(panel,modal.querySelector(".modal-ok"));render();
    mediaCleanup=()=>{alive=false;list.replaceChildren();search.value="";panel.remove();eyebrow.textContent="В ПЛАНЕ РАЗРАБОТКИ"};
  }
  function downloadStoredImage(image){
    try{
      if(!image||!["image/png","image/jpeg"].includes(image.mime)||typeof image.data!=="string"||!image.data.length||image.data.length>5600000)throw Error("Invalid saved image");
      return download("kaz-ai-image."+(image.mime==="image/png"?"png":"jpg"),Uint8Array.from(atob(image.data),c=>c.charCodeAt(0)),image.mime);
    }catch{notify(uiText("Не удалось подготовить файл для скачивания. Попробуйте ещё раз."));return false}
  }
  // Video is decoded in the browser, not uploaded. Only the displayed
  // contact sheet is sent on explicit confirmation via the photo adapter.
  async function prepareVideoSheet(file,signal,range=null){
    if(!file||!file.size||file.size>25*1024*1024||!/\.(mp4|webm|mov)$/i.test(file.name)||!/^video\//i.test(file.type))throw Error("Выберите MP4, WebM или MOV до 25 МБ.");
    const video=document.createElement("video"),canvas=document.createElement("canvas");
    video.muted=true;video.preload="metadata";video.playsInline=true;
    const url=URL.createObjectURL(file);
    const check=()=>{if(signal.aborted)throw new DOMException("Aborted","AbortError")};
    function wait(event,action,ready){
      return new Promise((resolve,reject)=>{
        let settled=false,timer;
        const finish=error=>{
          if(settled)return;settled=true;clearTimeout(timer);
          video.removeEventListener(event,done);video.removeEventListener("error",failed);signal.removeEventListener("abort",cancel);
          if(error)reject(error);else resolve();
        };
        const done=()=>finish(),failed=()=>finish(Error("Не удалось прочитать видео в этом браузере.")),cancel=()=>finish(new DOMException("Aborted","AbortError"));
        video.addEventListener(event,done);video.addEventListener("error",failed);signal.addEventListener("abort",cancel,{once:true});
        timer=setTimeout(()=>finish(Error("Видео не успело загрузиться.")),8000);
        try{check();action?.();if(ready?.())finish()}catch(error){finish(error)}
      });
    }
    try{
      await wait("loadedmetadata",()=>{video.src=url;video.load()},()=>video.readyState>=1);
      if(!Number.isFinite(video.duration)||video.duration<=0||video.duration>120||!video.videoWidth||!video.videoHeight||video.videoWidth>4096||video.videoHeight>4096)throw Error("Видео: до 120 секунд и 4096 × 4096.");
      const duration=video.duration,start=range?.start??0,end=range?.end??duration;
      if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>duration||end<=start)throw Error("Укажите корректный интервал видео.");
      if(video.readyState<2)await wait("loadeddata",null,()=>video.readyState>=2);
      canvas.width=1200;canvas.height=744;
      const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Извлечение кадров недоступно.");
      ctx.fillStyle="#101820";ctx.fillRect(0,0,1200,744);
      ctx.font="18px sans-serif";ctx.textBaseline="middle";
      const times=[];
      for(let i=0;i<6;i++){
        check();
        const t=start+(end-start)*(i+.5)/6;
        if(Math.abs(video.currentTime-t)>.00001||video.readyState<2)await wait("seeked",()=>{video.currentTime=t},()=>!video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-t)<.00001);
        check();
        const x=(i%2)*600,y=Math.floor(i/2)*248,scale=Math.min(600/video.videoWidth,220/video.videoHeight),w=video.videoWidth*scale,h=video.videoHeight*scale;
        ctx.drawImage(video,x+(600-w)/2,y+(220-h)/2,w,h);
        const label=t.toFixed(2)+" s";times.push(label);ctx.fillStyle="#fff";ctx.fillText(label,x+12,y+233);
      }
      const blob=await mediaAwait(new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.85)),signal);
      check();if(!blob||!blob.size||blob.size>2*1024*1024)throw Error("Не удалось подготовить кадры видео.");
      return {data:mediaEncode(new Uint8Array(await mediaAwait(blob.arrayBuffer(),signal))),times,duration,start,end};
    }finally{
      video.pause();video.removeAttribute("src");video.load();URL.revokeObjectURL(url);canvas.width=canvas.height=1;
    }
  }

  // Inline dictation owns its recorder, stream, timers and original draft.
  // Whisper transcribes a complete bounded recording, not live partial words.
  function renderComposerDictation(){
    const button=$(".mic-button"),row=$("#dictationInline"),label=$("#dictationStatus"),cancel=$("#dictationCancel");
    if(!button||!row)return;
    const phase=dictationJob?.phase||"idle";
    const key=phase==="recording"?"Остановить и распознать":phase==="permission"?"Ожидается разрешение на использование микрофона.":phase==="processing"?"Распознавание речи...":"Голосовой ввод";
    button.title=uiText(key);button.setAttribute("aria-label",uiText(key));button.setAttribute("aria-pressed",String(phase==="recording"));
    button.dataset.dictationPhase=phase;button.disabled=phase==="processing"||phase==="permission";
    button.querySelector("use").setAttribute("href",phase==="recording"?"#ic-check":"#ic-mic");
    // Partial recognition is untrusted literal text, never a translation key.
    const preview=phase==="processing"||phase==="recording"?dictationJob?.previewText:"";
    const translated=preview||uiText(dictationStatus);
    if(label.textContent!==translated)label.textContent=translated;
    if(preview)label.setAttribute("dir","auto");else label.removeAttribute("dir");
    row.hidden=phase==="idle"&&!dictationStatus;row.dataset.phase=phase;
    cancel.hidden=phase==="idle";cancel.title=uiText("Отменить");cancel.setAttribute("aria-label",uiText("Отменить"));
    $("#dictationWave").hidden=phase!=="recording"||!dictationJob?.meter;
  }
  function reportComposerDictation(text){dictationStatus=text;renderComposerDictation()}
  // Warm the optional local PCM processor during permission acquisition, never
  // delay recorder.start() for a module download. The old path is always recorded.
  // Release gate: do not enable before owner approval of before-Stop audio,
  // quota impact and user disclosure/consent. No UI or network path is active.
  const DICTATION_LIVE_PREVIEW_APPROVED=false;
  function prepareDictationPcm(job){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio||typeof window.AudioWorkletNode!=="function"||!("audioWorklet" in Audio.prototype))return;
    // A native WAV recorder is already a lossless fast path.
    try{if(!job.previewPump&&typeof MediaRecorder.isTypeSupported==="function"&&MediaRecorder.isTypeSupported("audio/wav"))return}catch{}
    let context;
    try{
      context=new Audio({sampleRate:16000});
      job.preparedAudio=context;
      if(context.sampleRate!==16000||!context.audioWorklet)return;
      // Resume within the original click, before the asynchronous permission
      // result can consume user activation. Never delay the native recorder.
      if(context.state==="suspended")try{Promise.resolve(context.resume()).catch(()=>{})}catch{}
      Promise.resolve(context.audioWorklet.addModule("./dictation-pcm.js")).then(()=>{
        if(ownsDictation(job)&&job.preparedAudio===context)job.pcmReady=true;
      }).catch(()=>{});
    }catch{if(context){job.preparedAudio=null;try{void context.close().catch(()=>{})}catch{}}}
  }
  // A visual meter is optional. Retain a shared PCM context until capture
  // completes, and reuse a valid warmed decoder even if the meter failed.
  function retainDictationContext(job,context){
    if(!context||context.state==="closed")return false;
    if(context.sampleRate===16000&&typeof context.decodeAudioData==="function"){
      job.decodeContext=context;return true;
    }
    if(job.pcmCapture?.context===context){job.preparedAudio=context;return true}
    return false;
  }
  function closeDictationPcm(job,keepDecoder=false){
    job.previewPump?.cancel();
    job.pcmFinalResolve?.(null);
    const capture=job.pcmCapture;job.pcmCapture=null;
    if(capture){
      capture.node.port.onmessage=null;
      try{capture.context.removeEventListener("statechange",capture.onStateChange)}catch{}
      try{capture.node.removeEventListener?.("processorerror",capture.onProcessorError)}catch{}
      try{capture.node.port.close()}catch{}
      try{capture.source.disconnect()}catch{}
      try{capture.node.disconnect()}catch{}
      capture.wav=null;
    }
    const context=job.preparedAudio;job.preparedAudio=null;
    if(!(keepDecoder&&retainDictationContext(job,context)))try{context?.close()?.catch(()=>{})}catch{}
  }
  function startDictationPcm(job){
    const context=job.preparedAudio;
    if(!job.pcmReady||!context||context.state!=="running"||context.sampleRate!==16000)return;
    let source,node;
    try{
      source=context.createMediaStreamSource(job.stream);
      // Zero outputs: a local analysis sink, no connection to speakers.
      node=new AudioWorkletNode(context,"kaz-dictation-pcm",{numberOfInputs:1,numberOfOutputs:0,channelCount:1,channelCountMode:"explicit",channelInterpretation:"speakers"});
      const capture={context,source,node,startFrame:null,stopFrame:null,wav:null,invalid:false};job.pcmCapture=capture;
      capture.onStateChange=()=>{if(context.state!=="running")invalidateDictationPcm(job,capture)};
      capture.onProcessorError=()=>invalidateDictationPcm(job,capture);
      context.addEventListener?.("statechange",capture.onStateChange);
      node.addEventListener?.("processorerror",capture.onProcessorError);
      node.port.onmessage=({data})=>{
        if(!ownsDictation(job)||job.pcmCapture!==capture)return;
        if(data?.type==="fallback"){invalidateDictationPcm(job,capture);return}
        if(data?.type==="preview"){
          if(!capture.invalid&&job.phase==="recording")void job.previewPump?.offer(data);
          return;
        }
        if(!capture.invalid&&data?.type==="wav"){
          const n=capture.stopFrame-capture.startFrame;
          // Reject incomplete or malformed results; no guessing missing samples.
          if(capture.stopFrame!==null&&data.raw instanceof ArrayBuffer&&n>0&&n<=960000&&data.raw.byteLength===44+n*2){
            const audio=directDictationWav(data.raw);
            if(audio?.byteLength===44+n*2){capture.wav=audio;job.pcmFinalAt=performance.now();job.pcmFinalResolve?.(audio);startApprovedDictationTranscription(job);return}
          }
          invalidateDictationPcm(job,capture);
        }
      };
      source.connect(node);
      capture.startAt=performance.now();capture.startFrame=Math.round(context.currentTime*16000);
      node.port.postMessage({type:"start",frame:capture.startFrame,...(job.previewPump?{preview:true}:{})});
    }catch{
      closeDictationPcm(job);
      try{source?.disconnect()}catch{}try{node?.port.close()}catch{}try{node?.disconnect()}catch{}
    }
  }
  function canCompleteDictationPcm(job){
    const capture=job.pcmCapture;
    return Boolean(capture&&!capture.invalid&&Number.isSafeInteger(capture.startFrame)&&Number.isSafeInteger(capture.stopFrame)&&capture.stopFrame>capture.startFrame&&capture.stopFrame-capture.startFrame<=960000);
  }
  function invalidateDictationPcm(job,capture){
    if(!ownsDictation(job)||job.pcmCapture!==capture)return;
    capture.invalid=true;capture.wav=null;job.previewPump?.cancel();job.pcmFinalResolve?.(null);
    if(job.recorderFailed)finishComposerDictation(job,"Не удалось записать аудио.",true);
  }
  function canContinueDictationPcm(job){
    const capture=job.pcmCapture;
    return Boolean(capture&&!capture.invalid&&capture.context?.state==="running"&&
      Number.isSafeInteger(capture.startFrame)&&capture.startFrame>=0&&Number.isFinite(capture.startAt)&&
      capture.stopFrame===null&&job.tracks?.some(track=>track.readyState!=="ended"));
  }
  function handleDictationRecorderFailure(job){
    if(!ownsDictation(job)||job.transcribing)return false;
    // An independent PCM capture may outlive a failed native recorder.
    // While recording, keep listening locally; never authorize an upload.
    const recording=job.phase==="recording"&&!job.approved&&canContinueDictationPcm(job);
    const processing=job.phase==="processing"&&job.approved&&job.stopIssued&&canCompleteDictationPcm(job);
    if(!recording&&!processing){
      finishComposerDictation(job,"Не удалось записать аудио.",true);return false;
    }
    job.recorderFailed=true;job.recorderFlushed=false;
    if(job.recorder){
      job.recorder.ondataavailable=null;job.recorder.onstop=null;job.recorder.onerror=null;
      // Do not stop shared microphone tracks while PCM still owns them.
      if(recording)try{if(job.recorder.state==="recording")job.recorder.stop()}catch{}
    }
    job.chunks.length=0;job.bytes=0;
    if(processing)startApprovedDictationTranscription(job);
    return true;
  }
  function stopDictationPcm(job){
    const capture=job.pcmCapture;
    if(!capture)return;
    try{
      capture.stopFrame=Math.round(capture.context.currentTime*16000);
      const audioMs=(capture.stopFrame-capture.startFrame)/16,wallMs=job.stoppedAt-capture.startAt;
      // A suspended or throttled audio clock can hide a gap even if samples
      // are contiguous in audio time. Fall back to the complete native recording.
      if(capture.context.state!=="running"||capture.invalid||audioMs<=0||Math.abs(audioMs-wallMs)>40){invalidateDictationPcm(job,capture);return}
      capture.node.port.postMessage({type:"stop",frame:capture.stopFrame});
    }catch{closeDictationPcm(job,true)}
  }
  // Meter observes the SAME stream locally. It never connects to speakers,
  // stores samples, opens another microphone or sends sound separately.
  function startDictationMeter(job){
    let context,source,analyser;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      // Prepare the decoder at recording start, not after pressing Stop.
      context=job.preparedAudio;job.preparedAudio=null;
      if(!context){try{context=new Audio({sampleRate:16000})}catch{context=new Audio()}}
      source=context.createMediaStreamSource(job.stream);
      analyser=context.createAnalyser();analyser.fftSize=256;
      source.connect(analyser);
      const wave=$("#dictationWave"),bars=Array.from(wave.children);
      const samples=new Uint8Array(analyser.fftSize);
      const meter={context,source,analyser,frame:null};job.meter=meter;
      let lastDraw=-Infinity;
      const levels=new Array(bars.length);
      const draw=now=>{
        if(!ownsDictation(job)||job.phase!=="recording"||job.meter!==meter)return;
        // Avoid unnecessary DOM work on 60/120/144 Hz screens.
        if(now-lastDraw<30){meter.frame=requestAnimationFrame(draw);return}
        lastDraw=now;
        try{analyser.getByteTimeDomainData(samples)}catch{
          // Rendering is optional; retain the warmed capture/decoder context.
          stopDictationMeter(job,true);renderComposerDictation();return;
        }
        for(let i=0;i<bars.length;i++){
          const start=Math.floor(i*samples.length/bars.length),end=Math.floor((i+1)*samples.length/bars.length);
          let peak=0;for(let k=start;k<end;k++)peak=Math.max(peak,Math.abs(samples[k]-128)/128);
          const level=Math.min(1,.12+peak*2.8);
          if(level!==levels[i]){levels[i]=level;bars[i].style.transform="scaleY("+level+")"}
        }
        meter.frame=requestAnimationFrame(draw);
      };
      // A restricted WebAudio implementation must not break recording.
      if(context.state==="suspended")Promise.resolve(context.resume()).catch(()=>{if(job.meter===meter){stopDictationMeter(job,true);renderComposerDictation()}});
      meter.frame=requestAnimationFrame(draw);
    }catch{
      try{source?.disconnect()}catch{}try{analyser?.disconnect()}catch{}
      // A visual meter failure must not destroy the independent capture.
      // Keep ownership of its context so Stop/cancel still releases it.
      if(!retainDictationContext(job,context)){
        closeDictationPcm(job);try{context?.close()?.catch(()=>{})}catch{}
      }
      job.meter=null;
    }
  }
  function closeDictationDecoder(job){
    const context=job.decodeContext;job.decodeContext=null;
    try{context?.close()?.catch(()=>{})}catch{}
  }
  function stopDictationMeter(job,keepDecoder=false){
    const meter=job.meter;job.meter=null;if(!meter)return;
    if(meter.frame!==null)cancelAnimationFrame(meter.frame);
    try{meter.source.disconnect()}catch{}try{meter.analyser.disconnect()}catch{}
    if(!(keepDecoder&&retainDictationContext(job,meter.context)))try{meter.context.close().catch(()=>{})}catch{}
    for(const bar of $("#dictationWave").children)bar.style.removeProperty("transform");
    $("#dictationWave").hidden=true;
  }
  function releaseDictationTracks(job){
    clearTimeout(job.recordTimer);job.recordTimer=null;
    stopDictationMeter(job);
    for(const track of job.tracks||[])track.removeEventListener?.("ended",job.onTrackEnded);
    job.tracks=[];
    const stream=job.stream;job.stream=null;
    if(stream)for(const track of stream.getTracks())try{track.stop()}catch{}
  }
  function ownsDictation(job){
    return dictationJob===job&&!job.controller.signal.aborted&&current===job.owner&&state.screen===job.screen&&Boolean($("#sessionTemporary")?.checked)===job.privacy;
  }
  function finishComposerDictation(job,message,focus=false){
    if(dictationJob!==job)return;
    dictationJob=null;job.controller.abort();clearTimeout(job.requestTimer);clearTimeout(job.stopTimer);clearTimeout(job.permissionTimer);
    const recorder=job.recorder;job.recorder=null;
    if(recorder){recorder.ondataavailable=null;recorder.onstop=null;recorder.onerror=null;try{if(recorder.state==="recording")recorder.stop()}catch{}}
    closeDictationPcm(job);releaseDictationTracks(job);closeDictationDecoder(job);job.chunks.length=0;job.transcript.cancel();job.previewText="";
    const input=$("#messageInput");input.readOnly=job.wasReadOnly;
    reportComposerDictation(message);resizeInput();
    if(focus&&["chat","welcome"].includes(state.screen))input.focus({preventScroll:true});
  }
  function cancelComposerDictation(message="",focus=false){
    if(dictationJob)finishComposerDictation(dictationJob,message,focus);
    else if(!message&&dictationStatus)reportComposerDictation("");
  }
  // Provider-independent transcript snapshots. A partial replaces the prior
  // partial; the final replaces all partials. Only the final may be inserted
  // in the composer. No provider, network request or storage is owned here.
  function createDictationTranscript(){
    let seq=0,text="",final=false,cancelled=false;
    const snapshot=()=>({seq,text,final,cancelled});
    function accept(event){
      if(cancelled||final)throw Error("Dictation transcript closed");
      if(!event||typeof event!=="object"||Array.isArray(event)||
        !Number.isSafeInteger(event.seq)||event.seq!==seq+1||
        !["partial","final"].includes(event.type)||typeof event.text!=="string"||
        event.text.length>24000||event.text.includes("\0"))throw Error("Invalid transcript");
      seq=event.seq;text=event.text;final=event.type==="final";
      return snapshot();
    }
    function cancel(){cancelled=true;text=""}
    return {accept,cancel,snapshot};
  }
  // Separate live preview from authoritative post-Stop transcription.
  // A future approved streaming source can supply full partial snapshots
  // while recording; no source is activated here and no audio is sent.
  function createDictationFlow(onLive){
    let phase="permission";
    const live=createDictationTranscript(),final=createDictationTranscript();
    return {
      begin(){if(phase!=="permission")throw Error("Invalid dictation phase");phase="recording"},
      acceptLive(event){
        if(phase!=="recording"||event?.type!=="partial")throw Error("Invalid live snapshot");
        const snapshot=live.accept(event);onLive(snapshot);return snapshot;
      },
      approve(){if(phase!=="recording")throw Error("Invalid dictation phase");phase="processing";live.cancel()},
      accept(event){if(phase!=="processing")throw Error("Dictation not approved");return final.accept(event)},
      snapshot(){return final.snapshot()},
      cancel(){phase="closed";live.cancel();final.cancel()}
    };
  }
  // Candidate same-Whisper preview transport, disabled by release gate.
  // Never accumulate requests, retry, or trust a claimed frame count.
  function createDictationPreviewPump({active,language,send,onPartial}){
    const framesAllowed=[64000,192000,384000];
    let closed=false,lastFrame=0,sequence=0,inFlight=null;
    function cancel(){closed=true;inFlight?.abort()}
    async function offer(data){
      if(closed||!active()||data?.type!=="preview"||!framesAllowed.includes(data.frames)||data.frames<=lastFrame||
        !(data.raw instanceof ArrayBuffer)||data.raw.byteLength!==44+data.frames*2)return false;
      const wav=directDictationWav(data.raw);
      if(!wav||wav.byteLength!==44+data.frames*2)return false;
      lastFrame=data.frames;
      if(inFlight)return false; // no backlog; the next prefix already includes earlier speech
      const selected=language(),controller=new AbortController();inFlight=controller;
      try{
        const text=await send(wav,selected,controller.signal);
        if(closed||controller.signal.aborted||!active()||language()!==selected)return false;
        if(typeof text!=="string"||text.length>24000||text.includes("\0"))throw Error("Invalid preview text");
        if(!text.trim())return false;
        onPartial({seq:++sequence,type:"partial",text});return true;
      }catch{cancel();return false} // keep the complete post-Stop route; no retry
      finally{if(inFlight===controller)inFlight=null}
    }
    return {offer,cancel};
  }
  async function requestDictationPreview(wav,language,signal){
    if(language!=="auto")throw Error("Preview requires automatic language detection");
    const response=await mediaAwait(fetch("/api/media",{method:"POST",headers:{"content-type":"audio/wav",accept:"application/json","x-kaz-ai-dictation-preview":"1"},credentials:"same-origin",cache:"no-store",redirect:"error",body:wav,signal}),signal);
    if(!response.ok)throw Error("Preview unavailable");
    const result=await mediaResponse(response,signal);
    if(result?.kind!=="audio")throw Error("Invalid preview result");
    return result.text;
  }
  // Fixed numeric allowlist; accept old servers reporting only whisper.
  function parseDictationServerTiming(header){
    const fields={whisper:"providerMs",wavread:"workerReadMs",validate:"workerValidationMs",quota:"workerQuotaMs",encode:"workerEncodeMs",worker:"workerTotalMs"};
    const result=Object.fromEntries(Object.values(fields).map(key=>[key,null])),seen=new Set();
    if(typeof header!=="string"||header.length>1024)return result;
    for(const part of header.split(",")){
      const match=/^\s*(whisper|wavread|validate|quota|encode|worker);dur=(\d+(?:\.\d+)?)\s*$/.exec(part);
      if(!match)continue;
      const key=fields[match[1]],value=Number(match[2]);
      if(seen.has(key)){result[key]=null;continue}
      seen.add(key);
      if(Number.isFinite(value)&&value>=0&&value<=300000)result[key]=value;
    }
    return result;
  }
  // Read an optional NDJSON response from the same approved media endpoint.
  // The existing server still returns JSON; no extra requests are created.
  // A final snapshot is accepted only with a clean end of the stream.
  async function readDictationResponse(response,signal,transcript,onPartial){
    const type=(response.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
    if(type!=="application/x-ndjson"){
      const result=await mediaResponse(response,signal);
      if(result?.kind!=="audio")throw Error("Invalid transcript");
      return transcript.accept({type:"final",seq:1,text:result.text});
    }
    const reader=response.body?.getReader();
    if(!reader)throw Error("Invalid transcript stream");
    const decoder=new TextDecoder("utf-8",{fatal:true});
    let pending="",bytes=0,ended=false,count=0;
    const consume=line=>{
      if(line.endsWith("\r"))line=line.slice(0,-1);
      if(!line.trim())return;
      if(line.length>160000||++count>256)throw Error("Transcript stream limit");
      signal.throwIfAborted();
      const snapshot=transcript.accept(JSON.parse(line));
      if(!snapshot.final)onPartial(snapshot);
    };
    const cancel=()=>{if(!ended)try{void reader.cancel().catch(()=>{})}catch{}};
    signal.addEventListener("abort",cancel,{once:true});
    try{
      while(true){
        signal.throwIfAborted();
        const {done,value}=await mediaAwait(reader.read(),signal);
        signal.throwIfAborted();
        if(done){ended=true;break}
        bytes+=value.byteLength;
        if(bytes>6*1024*1024)throw Error("Transcript stream limit");
        pending+=decoder.decode(value,{stream:true});
        let pos;
        while((pos=pending.indexOf("\n"))>=0){consume(pending.slice(0,pos));pending=pending.slice(pos+1)}
        if(pending.length>160000)throw Error("Transcript stream limit");
      }
      pending+=decoder.decode();
      if(pending)consume(pending);
      const result=transcript.snapshot();
      if(!result.final||result.cancelled)throw Error("Incomplete transcript");
      return result;
    }finally{
      signal.removeEventListener("abort",cancel);cancel();
      try{reader.releaseLock()}catch{}
    }
  }
  // Exactly one approved request, using the first complete audio source.
  function startApprovedDictationTranscription(job){
    if(!ownsDictation(job)||job.phase!=="processing"||!job.approved||job.transcribing)return false;
    const pcm=job.pcmCapture;
    if((!job.recorderFlushed||job.recorderFailed)&&!(job.stopIssued&&pcm&&!pcm.invalid&&pcm.wav))return false;
    job.transcribing=true;
    void transcribeComposerDictation(job);
    return true;
  }
  function completeDictationBlob(job,pcm){
    if(pcm||job.bytes<=0||job.bytes>8*1024*1024)return null;
    const first=job.chunks[0];
    // A single complete native Blob is already the exact input. No wrapper
    // or second allocation is needed; decoding inspects the file bytes.
    if(job.chunks.length===1&&first instanceof Blob&&first.size===job.bytes)return first;
    return new Blob(job.chunks,{type:job.recorder?.mimeType||"audio/webm"});
  }
  // Both sources are local and already bounded by Stop. A native container
  // is not usable until decoding succeeds. Keep independent exact PCM alive
  // while preparing native audio, then use only the first usable result.
  async function selectDictationAudio(job,blob){
    const signal=job.controller.signal;
    if(!canCompleteDictationPcm(job))return {audio:await mediaAudio(blob,signal,null,true,job),localPcm:false};
    const nativeController=new AbortController(),abort=()=>nativeController.abort();
    signal.addEventListener("abort",abort,{once:true});
    if(signal.aborted)abort();
    let settle,timer,finished=false;
    const pcm=new Promise(resolve=>{
      settle=resolve;job.pcmFinalResolve=resolve;
      timer=setTimeout(()=>resolve(null),Math.max(0,5000-(performance.now()-job.stoppedAt)));
    });
    const waiting=mediaAwait(pcm,signal).then(audio=>{
      if(audio)return {audio,localPcm:true};
      if(!finished&&ownsDictation(job)){
        // No exact PCM will arrive. Release its microphone immediately;
        // a borrowed decoder remains owned by the job until native finishes.
        closeDictationPcm(job,true);releaseDictationTracks(job);
      }
      throw Error("Independent PCM unavailable");
    });
    const native=mediaAudio(blob,nativeController.signal,null,true,job).then(audio=>({audio,localPcm:false}));
    try{return await Promise.any([native,waiting])}
    finally{
      finished=true;clearTimeout(timer);job.pcmFinalResolve=null;settle(null);
      signal.removeEventListener("abort",abort);nativeController.abort();
    }
  }
  function dictationPreparationTiming(job,selected,flushedAt,sentAt){
    // Capture-ready means the winning source, not the first native event.
    const ready=selected.localPcm?(job.pcmFinalAt??flushedAt):flushedAt;
    const captureAt=Math.min(sentAt,Math.max(job.stoppedAt,ready));
    const ms=(end,start)=>Math.max(0,Math.round(end-start));
    return {recorderFlushMs:job.recorderFlushed?ms(flushedAt,job.stoppedAt):null,
      captureReadyMs:ms(captureAt,job.stoppedAt),
      audioPreparationMs:ms(sentAt,captureAt),preparationMs:ms(sentAt,job.stoppedAt)};
  }
  async function transcribeComposerDictation(job){
    if(!ownsDictation(job))return;
    const flushedAt=performance.now();
    // Preserve exact PCM only while a native source is being prepared.
    const pcm=job.pcmCapture&&!job.pcmCapture.invalid?job.pcmCapture.wav:null;
    const pendingPcm=!pcm&&canCompleteDictationPcm(job);
    if(job.recorder){job.recorder.ondataavailable=null;job.recorder.onstop=null;job.recorder.onerror=null}
    clearTimeout(job.stopTimer);
    // A synchronous native onstop may reach here before the Stop handler
    // transfers the warmed meter decoder. Preserve it before releasing tracks.
    stopDictationMeter(job,true);
    if(!pendingPcm){closeDictationPcm(job,!pcm);releaseDictationTracks(job)}
    job.phase="processing";reportComposerDictation("Распознавание речи...");
    const blob=completeDictationBlob(job,pcm);
    job.chunks.length=0;
    if(!blob&&!pcm){finishComposerDictation(job,"Запись пуста или слишком большая.",true);return}
    const signal=job.controller.signal;
    job.requestTimer=setTimeout(()=>finishComposerDictation(job,"Превышено время ожидания запроса.",true),120000);
    try{
      const selected=pcm?{audio:pcm,localPcm:true}:await selectDictationAudio(job,blob);
      if(!ownsDictation(job))return;
      const audio=selected.audio;
      closeDictationPcm(job);releaseDictationTracks(job);closeDictationDecoder(job);
      // The same-origin Worker validates raw WAV; avoid client Base64 and JSON overhead.
      const sentAt=performance.now();
      const response=await mediaAwait(fetch("/api/media",{method:"POST",headers:{"content-type":"audio/wav",accept:"application/json, application/x-ndjson"},credentials:"same-origin",cache:"no-store",redirect:"error",body:audio,signal}),signal);
      if(!ownsDictation(job))return;
      if(!response.ok){finishComposerDictation(job,response.status===429?"Лимит распознавания исчерпан. Попробуйте позже.":"Не удалось распознать речь.",true);return}
      const transcript=await readDictationResponse(response,signal,job.transcript,snapshot=>{
        if(!ownsDictation(job))return;
        if(!snapshot.text.trim())return; // empty progress cannot erase visible speech
        if(job.firstPartialAt===undefined)job.firstPartialAt=performance.now();
        job.previewText=snapshot.text;renderComposerDictation();
      });
      const receivedAt=performance.now();
      if(!ownsDictation(job))return;
      const text=transcript.text.trim(),input=$("#messageInput");
      if(!hasVisibleName(text)){finishComposerDictation(job,"Речь не распознана.",true);return}
      if(input.value!==job.draft||composerComposing){finishComposerDictation(job,"Черновик изменился. Запись не вставлена.",true);return}
      const left=job.draft.slice(0,job.caret),right=job.draft.slice(job.caret);
      const inserted=(left&&!/\s$/u.test(left)?" ":"")+text+(right&&!/^\s/u.test(right)?" ":"");
      const next=left+inserted+right;
      if(next.length>input.maxLength||!latestFits(next)){finishComposerDictation(job,"Текст не помещается в сообщение. Сократите результат.",true);return}
      const caret=left.length+inserted.length;
      finishComposerDictation(job,"",true);input.value=next;input.setSelectionRange(caret,caret);
      input.dispatchEvent(new Event("input",{bubbles:true}));resizeInput();
      // A single tab-local diagnostic record; no audio, transcript, identifiers or network telemetry.
      const serverTiming=parseDictationServerTiming(response.headers.get("server-timing"));
      lastDictationTiming={startupMs:Math.max(0,Math.round(job.recordingAt-job.clickedAt)),...dictationPreparationTiming(job,selected,flushedAt,sentAt),responseMs:Math.max(0,Math.round(receivedAt-sentAt)),...serverTiming,livePreviewMs:job.firstLiveAt===undefined?null:Math.max(0,Math.round(job.firstLiveAt-job.recordingAt)),localPcm:selected.localPcm,firstPartialMs:job.firstPartialAt===undefined?null:Math.max(0,Math.round(job.firstPartialAt-job.stoppedAt)),totalMs:Math.max(0,Math.round(performance.now()-job.stoppedAt))};
    }catch{if(ownsDictation(job))finishComposerDictation(job,"Не удалось распознать речь.",true)}
  }
  function stopComposerDictation(job){
    if(!ownsDictation(job)||job.phase!=="recording")return;
    // Inline dictation always lets Whisper detect the spoken language.
    job.stoppedAt=performance.now();
    // Freeze the last displayed live snapshot through Stop. It is only a
    // visual placeholder; the final transcript is still a separate authority.
    job.previewPump?.cancel();
    job.transcript.approve();job.phase="processing";job.approved=true;
    clearTimeout(job.recordTimer);job.recordTimer=null;
    try{
      job.stopTimer=setTimeout(()=>finishComposerDictation(job,"Не удалось записать аудио.",true),5000);
      // Authorize only after the user presses Stop; capture its exact boundary
      // before a native recorder error can discard the independent PCM path.
      stopDictationPcm(job);if(!ownsDictation(job))return;
      job.stopIssued=true;
      if(job.recorderFailed){
        if(!canCompleteDictationPcm(job)){finishComposerDictation(job,"Не удалось записать аудио.",true);return}
      }else{
        try{if(job.recorder?.state!=="recording")throw Error("Recorder unavailable");job.recorder.stop()}
        catch{if(!handleDictationRecorderFailure(job))return}
      }
      if(ownsDictation(job)&&!job.transcribing){stopDictationMeter(job,true);reportComposerDictation("Распознавание речи...");startApprovedDictationTranscription(job)}
    }catch{finishComposerDictation(job,"Не удалось записать аудио.",true)}
  }
  // Use native lossless PCM when the browser explicitly advertises it.
  // Do not force unsupported MIME types or change the regular audio tools.
  function createDictationRecorder(stream){
    try{
      if(typeof MediaRecorder.isTypeSupported==="function"&&MediaRecorder.isTypeSupported("audio/wav"))return new MediaRecorder(stream,{mimeType:"audio/wav"});
    }catch{}
    return new MediaRecorder(stream);
  }
  async function toggleComposerDictation(){
    const clickedAt=performance.now();
    if(dictationJob){if(dictationJob.phase==="recording")stopComposerDictation(dictationJob);return}
    if(!["chat","welcome"].includes(state.screen))showScreen(selected()?"chat":"welcome");
    if(abort||composerComposing){reportComposerDictation("Дождитесь завершения текущего запроса.");return}
    if(!allowRemote()){reportComposerDictation("В автономном предпросмотре ИИ недоступен.");return}
    if(!navigator.mediaDevices?.getUserMedia||typeof window.MediaRecorder!=="function"){reportComposerDictation("Микрофон недоступен.");return}
    const input=$("#messageInput");
    const job={owner:current,screen:state.screen,privacy:Boolean($("#sessionTemporary")?.checked),draft:input.value,caret:input.selectionEnd??input.value.length,wasReadOnly:input.readOnly,phase:"permission",controller:new AbortController(),stream:null,recorder:null,chunks:[],bytes:0,clickedAt,transcript:createDictationFlow(snapshot=>{
      if(!ownsDictation(job)||job.phase!=="recording")return;
      if(job.firstLiveAt===undefined&&snapshot.text.trim())job.firstLiveAt=performance.now();
      job.previewText=snapshot.text;renderComposerDictation();
    })};
    lastDictationTiming=null;
    if(DICTATION_LIVE_PREVIEW_APPROVED)job.previewPump=createDictationPreviewPump({
      active:()=>ownsDictation(job)&&job.phase==="recording"&&!job.pcmCapture?.invalid,
      language:()=>"auto",
      send:requestDictationPreview,onPartial:event=>job.transcript.acceptLive(event)
    });
    dictationJob=job;input.readOnly=true;closePopovers();reportComposerDictation("Ожидается разрешение на использование микрофона.");resizeInput();
    job.permissionTimer=setTimeout(()=>finishComposerDictation(job,"Истекло время ожидания разрешения микрофона.",true),30000);
    try{
      // Prefer clean microphone input without requiring support for optional constraints.
      const permission=navigator.mediaDevices.getUserMedia({audio:{channelCount:{ideal:1},echoCancellation:{ideal:true},noiseSuppression:{ideal:true},autoGainControl:{ideal:true}}});
      prepareDictationPcm(job);
      const stream=await permission;
      if(!ownsDictation(job)){for(const track of stream.getTracks())try{track.stop()}catch{};return}
      clearTimeout(job.permissionTimer);job.permissionTimer=null;
      job.stream=stream;job.tracks=stream.getTracks();
      if(!job.tracks.length||job.tracks.every(track=>track.readyState==="ended"))throw Error("No live microphone");
      job.onTrackEnded=()=>{if(ownsDictation(job)&&job.phase==="recording")finishComposerDictation(job,"Микрофон отключён. Запись не отправлена.",true)};
      for(const track of job.tracks)track.addEventListener?.("ended",job.onTrackEnded);
      const recorder=createDictationRecorder(stream);job.recorder=recorder;
      recorder.ondataavailable=event=>{
        if(!ownsDictation(job)||job.recorderFailed||!event.data?.size)return;
        job.bytes+=event.data.size;
        if(job.bytes>8*1024*1024){
          if(canContinueDictationPcm(job)||(job.approved&&job.stopIssued&&canCompleteDictationPcm(job)))handleDictationRecorderFailure(job);
          else finishComposerDictation(job,"Запись пуста или слишком большая.",true);
          return;
        }
        job.chunks.push(event.data);
      };
      recorder.onerror=()=>handleDictationRecorderFailure(job);
      recorder.onstop=()=>{
        if(!ownsDictation(job)||job.transcribing||job.recorderFailed)return;
        if(!job.approved){
          if(canContinueDictationPcm(job))handleDictationRecorderFailure(job);
          else finishComposerDictation(job,"Микрофон отключён. Запись не отправлена.",true);
          return;
        }
        // A flushed but empty native result must not preempt valid PCM.
        if(job.bytes===0&&canCompleteDictationPcm(job)){handleDictationRecorderFailure(job);return}
        job.recorderFlushed=true;startApprovedDictationTranscription(job);
      };
      startDictationPcm(job);
      // A failed native start must not discard a healthy independent PCM capture.
      job.phase="recording";job.transcript.begin();
      try{recorder.start(1000)}catch{if(!handleDictationRecorderFailure(job))return}
      if(!ownsDictation(job))return;
      job.recordingAt=performance.now();startDictationMeter(job);
      job.recordTimer=setTimeout(()=>stopComposerDictation(job),59000);
      reportComposerDictation("Идёт запись...");
    }catch{if(ownsDictation(job))finishComposerDictation(job,"Нет доступа к микрофону.",true)}
  }

  function openMediaTool(kind,initial=null){
    cancelComposerDictation();
    if(mediaCleanup){const clean=mediaCleanup;mediaCleanup=null;clean()}
    const local=kind==="file",editMode=kind==="edit",photoMode=kind==="photo"||editMode,videoMode=kind==="video",voiceMode=kind==="voice",audio=kind==="audio"||kind==="mic"||voiceMode,dictation=kind==="mic"||voiceMode;
    const titles={file:"Прикрепить файл",photo:"Прикрепить фотографию",image:"Создать изображение",edit:"Подготовить редактирование",audio:"Аудиозапись",mic:"Голосовой ввод",voice:"Живой голосовой разговор",video:"Анализ видео"};
    const descriptions={
      file:"TXT, CSV, MD, DOCX и XLSX (до 8 листов) читаются локально. PDF до 2 МБ отправляется в Cloudflare после нажатия «Прочитать файл». Сканы и старый DOC пока не поддерживаются.",
      photo:"Выберите JPEG или PNG и задайте вопрос. После подтверждения фото будет отправлено Gemma 4.",
      image:"Опишите изображение. После подтверждения запрос будет отправлен FLUX.",
      edit:"Выберите исходник и опишите изменения. Подготовка локальная. Модель редактирования пока не подключена; отправка недоступна.",
      audio:"Выберите или запишите аудио до 60 секунд. После подтверждения запись будет отправлена Whisper.",
      mic:"Запишите до 60 секунд. После распознавания проверьте текст и вставьте его в сообщение вручную.",
      video:"Видео до 25 МБ и 120 секунд: выберите интервал для шести кадров. Звук утверждённого интервала до 60 секунд можно отдельно распознать через Whisper, если видео до 8 МБ. Только подтверждённые кадры или звук отправляются ИИ.",
      voice:"Разговор по очереди: запишите речь, распознайте её через Whisper, проверьте текст и отправьте GPT-OSS. Ответ озвучивается локальным голосом. История разговора удаляется при закрытии."
    };
    if((local||dictation)&&!["chat","welcome"].includes(state.screen))showScreen(selected()?"chat":"welcome");
    const owner=current,privacy=Boolean($("#sessionTemporary")?.checked),draft=composeText();
    const composer=$("#messageInput"),draftCaret=kind==="mic"?composer?.selectionStart:null;
    featureModal(titles[kind],descriptions[kind]);
    const modal=$("#modalOverlay .feature-modal"),eyebrow=modal.querySelector(".eyebrow");eyebrow.textContent="Kaz AI";
    const panel=make("div","media-tool");panel.id="mediaTool";
    const status=make("p","media-status");status.setAttribute("role","status");
    const prompt=make("textarea","media-field");prompt.rows=3;prompt.maxLength=kind==="image"||editMode?2048:videoMode?1400:2000;prompt.dir="auto";prompt.placeholder=editMode?"Описание изменений":kind==="image"?"Описание изображения":videoMode?"Вопрос по видео":"Вопрос по изображению";prompt.setAttribute("aria-label",prompt.placeholder);
    const input=make("input","media-field");input.type="file";input.accept=local?".txt,.csv,.md,.docx,.xlsx,.pdf":audio?"audio/*":videoMode?"video/mp4,video/webm,video/quicktime":"image/jpeg,image/png";input.setAttribute("aria-label",titles[kind]);
    const ctrl=(label,id)=>{const b=make("button","session-button",label);b.type="button";if(id)b.id=id;return b};
    const run=ctrl(editMode?"Подтвердить исходник и описание":local?"Прочитать файл":audio?"Распознать":"Отправить","mediaRun"),cancel=ctrl("Отменить запрос"),record=ctrl("Начать запись","mediaRecord"),stop=ctrl("Остановить запись"),insert=ctrl("Вставить в сообщение","mediaInsert"),save=ctrl("Скачать","mediaDownload");
    const stopRecognize=ctrl("Остановить и распознать","mediaStopRecognize");stopRecognize.hidden=true;
    let recognizeOnStop=false;
    const videoAudio=ctrl("Распознать звук фрагмента","videoAudioRun");videoAudio.hidden=!videoMode;videoAudio.disabled=true;
    const videoCombine=ctrl("Объединить анализ кадров и звук","videoCombine");videoCombine.hidden=true;
    const localVideo=videoMode?make("video","media-picture"):null;
    let videoURL=null;
    if(localVideo){localVideo.id="videoLocalPreview";localVideo.controls=true;localVideo.preload="metadata";localVideo.playsInline=true;localVideo.hidden=true;localVideo.setAttribute("aria-label",uiText("Анализ видео"))}
    const clearVideoPreview=()=>{if(!localVideo)return;localVideo.pause();localVideo.removeAttribute("src");if(videoURL){localVideo.load();URL.revokeObjectURL(videoURL);videoURL=null}localVideo.hidden=true};
    const showVideoPreview=file=>{if(!localVideo)return;clearVideoPreview();try{videoURL=URL.createObjectURL(file);localVideo.src=videoURL;localVideo.hidden=false}catch{clearVideoPreview()}};
    const videoRange=make("div","media-tool");videoRange.id="videoRange";videoRange.hidden=true;
    const videoStart=make("input","media-field"),videoEnd=make("input","media-field");
    for(const [field,id,label] of [[videoStart,"videoStart","Начало фрагмента (секунды)"],[videoEnd,"videoEnd","Конец фрагмента (секунды)"]]){
      field.type="number";field.id=id;field.min="0";field.step="any";field.setAttribute("aria-label",label);
      const caption=make("label","media-status",label);caption.htmlFor=id;videoRange.append(caption,field);
    }
    const videoMarkStart=ctrl("Начало по позиции видео","videoMarkStart"),videoMarkEnd=ctrl("Конец по позиции видео","videoMarkEnd");
    const videoRestoreRange=ctrl("Вернуть подтверждённый интервал","videoRestoreRange");
    const videoResample=ctrl("Подготовить кадры фрагмента","videoResample");videoRange.append(videoMarkStart,videoMarkEnd,videoResample,videoRestoreRange);
    videoRestoreRange.hidden=true;
    videoRestoreRange.addEventListener("click",()=>{
      if(!alive||busy||videoPreparation||!photoData||!videoRangeDirty())return;
      videoStart.value=String(photoData.start);videoEnd.value=String(photoData.end);
      syncVideoRange();refreshVideoCombine();report("Кадры готовы. Проверьте их перед отправкой.");
    });
    for(const [button,field] of [[videoMarkStart,videoStart],[videoMarkEnd,videoEnd]])button.addEventListener("click",()=>{
      if(!alive||busy||videoPreparation||!photoData||!localVideo||localVideo.hidden)return;
      const time=localVideo.currentTime;
      if(!Number.isFinite(time)||time<0||time>photoData.duration)return;
      localVideo.pause();field.value=String(time);field.dispatchEvent(new Event("input",{bubbles:true}));
    });
    const videoRangeDirty=()=>videoMode&&!!photoData&&(videoStart.valueAsNumber!==photoData.start||videoEnd.valueAsNumber!==photoData.end);
    const syncVideoRange=()=>{
      videoRange.hidden=!videoMode||!photoData;videoResample.disabled=busy||!!videoPreparation;videoStart.disabled=videoEnd.disabled=videoResample.disabled;videoMarkStart.disabled=videoMarkEnd.disabled=videoResample.disabled||!videoURL;
      videoRestoreRange.hidden=!videoRangeDirty();videoRestoreRange.disabled=busy||!!videoPreparation;
      if(videoMode){
        const blocked=busy||!!videoPreparation||videoRangeDirty();
        for(const control of [output,insert,keep,editResult,exportResult])control.disabled=blocked;
        refreshSelection();
        if(photoData){run.disabled=blocked;videoAudio.disabled=blocked||photoData.file.size>8*1024*1024||photoData.end-photoData.start>60}
      }
    };
    for(const field of [videoStart,videoEnd])field.addEventListener("input",()=>{syncVideoRange();refreshVideoCombine()});
    const videoViews={frames:ctrl("Анализ кадров","videoViewFrames"),audio:ctrl("Расшифровка звука видео","videoViewAudio"),combined:ctrl("Объединённый результат","videoViewCombined")};
    for(const button of Object.values(videoViews))button.hidden=true;
    const emptyVideoResults=()=>({frames:null,audio:null,combined:null});
    let videoResults=emptyVideoResults(),videoResultKind=null;
    const rememberVideo=()=>{if(videoResultKind&&!output.hidden&&resultEntry)videoResults[videoResultKind]={...resultEntry,text:output.value}};
    const refreshVideoCombine=()=>{
      const blocked=busy||!!videoPreparation||videoRangeDirty();
      videoCombine.hidden=!videoMode||!videoResults.frames?.text.trim()||!videoResults.audio?.text.trim();videoCombine.disabled=blocked;
      for(const [key,button] of Object.entries(videoViews)){button.hidden=!videoMode||!videoResults[key];button.disabled=blocked||key===videoResultKind;button.setAttribute("aria-pressed",String(key===videoResultKind))}
    };
    const output=make("textarea","media-field");output.id="mediaResult";output.rows=5;output.dir="auto";output.setAttribute("aria-label","Результат");
    const picture=make("img","media-picture");picture.alt="Результат";
    const imageInfo=make("p","media-status");imageInfo.id="mediaImageInfo";imageInfo.dir="ltr";imageInfo.hidden=true;
    const sourceInfo=make("p","media-status");sourceInfo.id="mediaSourceInfo";sourceInfo.dir="ltr";sourceInfo.hidden=true;
    const imageDetails=(mime,width,height,size)=>(mime==="image/png"?"PNG":"JPEG")+" · "+width+" × "+height+" px · "+(size/1024).toFixed(1)+" KiB";
    const promptRestore=ctrl("Вернуть запрос результата","mediaPromptRestore");promptRestore.hidden=true;
    promptRestore.addEventListener("click",()=>{if(!alive||busy||videoPreparation||promptRestore.hidden||!resultEntry?.prompt)return;prompt.value=resultEntry.prompt;promptRejected=false;prompt.dispatchEvent(new Event("input",{bubbles:true}));report("");prompt.focus()});
    const photoPreview=make("img","media-picture");photoPreview.id="mediaPhotoPreview";photoPreview.alt="Прикреплённая фотография";photoPreview.hidden=true;let previewToken=0,photoData=null,videoPreparation=null,editApproval=null;
    const editReady=make("p","media-status");editReady.id="mediaEditReady";editReady.hidden=true;editReady.textContent="План подтверждён. Данные пока не отправлены.";
    const editSend=ctrl("Отправить","mediaEditSend");editSend.hidden=true;
    const nextEdit=ctrl("Использовать результат как исходник","mediaNextEdit");nextEdit.hidden=true;
    const restoreSource=ctrl("Вернуть предыдущий исходник","mediaRestoreSource");restoreSource.hidden=true;
    const downloadSource=ctrl("Скачать исходник","mediaDownloadSource");downloadSource.hidden=true;
    downloadSource.addEventListener("click",()=>{
      if(!alive||!editMode||busy||videoPreparation||downloadSource.hidden||!photoData?.file)return;
      const file=photoData.file;
      if(!file.size||!["image/png","image/jpeg"].includes(file.type))return;
      report(download("Kaz-AI-source."+(file.type==="image/png"?"png":"jpg"),file,file.type)?"Файл подготовлен.":"Не удалось подготовить файл.");
    });
    let previousEditSource=null;
    const clearPreviousSource=()=>{previousEditSource=null;restoreSource.hidden=true};
    restoreSource.addEventListener("click",async()=>{
      if(!alive||busy||videoPreparation||restoreSource.hidden||!previousEditSource)return;
      const previous=previousEditSource;
      try{
        await selectVisualFile(previous.file);
        if(alive&&photoData?.file===previous.file){
          prompt.value="";prompt.dispatchEvent(new Event("input",{bubbles:true}));prompt.focus();
        }
      }catch{if(alive)report("Не удалось открыть изображение.")}
    });
    nextEdit.addEventListener("click",async()=>{
      if(!alive||busy||videoPreparation||nextEdit.hidden||!image||!resultEntry?.image)return;
      const source=image,prior=photoData;
      try{
        const file=new File([source.bytes],"kaz-ai-edit."+(source.mime==="image/png"?"png":"jpg"),{type:source.mime});
        await selectVisualFile(file);
        if(alive&&photoData?.file===file){
          previousEditSource=prior;restoreSource.hidden=!prior;
          prompt.value="";prompt.dispatchEvent(new Event("input",{bubbles:true}));prompt.focus();
        }
      }catch{if(alive)report("Не удалось открыть изображение.")}
    });
    const invalidateEdit=()=>{editApproval=null;editReady.hidden=true;editSend.hidden=true};
    if(editMode)prompt.addEventListener("input",invalidateEdit);
    const keep=ctrl("Сохранить в переписке","mediaKeep"),editResult=ctrl("Добавить в редактор","mediaEditor"),exportResult=ctrl("Экспорт документа","mediaExport");
    const discard=ctrl("Удалить запись","mediaDiscard");discard.hidden=true;
    const clearFile=ctrl("Удалить выбранный файл","mediaClearFile");clearFile.hidden=true;
    const insertSelection=ctrl("Вставить выделенный текст","mediaInsertSelection");insertSelection.hidden=true;insertSelection.disabled=true;
    const insertCaret=ctrl("Вставить в позицию курсора","mediaInsertCaret");insertCaret.hidden=true;
    const refreshSelection=()=>{
      const blocked=busy||permissionPending||!!recording||!!videoPreparation||videoRangeDirty()||output.disabled;
      insertSelection.hidden=output.hidden||voiceMode;insertSelection.disabled=blocked||!selectedText(output).trim();
      insertCaret.hidden=kind!=="mic"||output.hidden||!output.value.trim()||!Number.isInteger(draftCaret);
      insertCaret.disabled=blocked;
    };
    for(const event of ["select","keyup","pointerup","input"])output.addEventListener(event,refreshSelection);
    const elapsed=make("p","media-status");elapsed.id="mediaElapsed";elapsed.hidden=true;
    const audioSave=ctrl("Скачать аудио","mediaAudioSave");audioSave.hidden=true;
    const audioPreview=make("audio","media-field");audioPreview.id="mediaAudioPreview";audioPreview.controls=true;audioPreview.preload="metadata";audioPreview.hidden=true;audioPreview.setAttribute("aria-label","Прослушать аудио");
    let audioURL=null;
    const clearAudioPreview=()=>{if(!audioURL)return;audioPreview.pause();audioPreview.removeAttribute("src");audioPreview.load();URL.revokeObjectURL(audioURL);audioURL=null;audioPreview.hidden=true;audioSave.hidden=true};
    const showAudioPreview=file=>{clearAudioPreview();if(!audio||!file?.size||file.size>8*1024*1024)return;try{audioURL=URL.createObjectURL(file);audioPreview.src=audioURL;audioPreview.hidden=false;audioSave.hidden=false}catch{clearAudioPreview()}};
    audioSave.addEventListener("click",()=>{
      if(!alive||busy||audioSave.hidden||!audioURL)return;
      const file=recorded||input.files?.[0];if(!file||!file.size||file.size>8*1024*1024)return;
      const type=file.type.split(";")[0].toLowerCase();
      const extensions={"audio/wav":"wav","audio/x-wav":"wav","audio/wave":"wav","audio/webm":"webm","audio/ogg":"ogg","audio/mp4":"m4a","audio/mpeg":"mp3","audio/aac":"aac","audio/flac":"flac","audio/x-m4a":"m4a"};
      const ext=extensions[type]||(typeof file.name==="string"?(/\.(wav|webm|ogg|m4a|mp3|aac|flac|opus|aiff|aif)$/i.exec(file.name)?.[1]?.toLowerCase()):null);
      if(!ext){report("Формат аудио для скачивания не определён.");return}
      report(download("Kaz-AI-audio."+ext,file,type||"application/octet-stream")?"Файл подготовлен.":"Не удалось подготовить файл.");
    });
    const voiceSelect=make("select","media-field");voiceSelect.id="voiceSelect";voiceSelect.setAttribute("aria-label",uiText("Голос"));
    const voiceSend=ctrl("Отправить реплику","voiceSend"),voiceStop=ctrl("Остановить озвучивание","voiceStop"),voiceReplay=ctrl("Повторить озвучивание","voiceReplay");
    const voiceManual=ctrl("Ввести реплику вручную","voiceManual");
    const voiceAutoLabel=make("label","media-status"),voiceAuto=make("input","");voiceAuto.id="voiceAutoSpeak";voiceAuto.type="checkbox";voiceAuto.checked=true;voiceAutoLabel.append(voiceAuto,make("span",""," Озвучивать ответы автоматически"));
    voiceSend.disabled=true;voiceStop.disabled=true;voiceReplay.disabled=true;
    output.addEventListener("input",()=>{
      if(busy||output.disabled||output.hidden)return;
      refreshSelection();
      if(videoMode){rememberVideo();refreshVideoCombine()}
      if(voiceMode){voiceSend.disabled=!output.value.trim();syncVoiceReplay();return}
      const usable=Boolean(output.value.trim());
      insert.hidden=!usable;editResult.hidden=!usable;exportResult.hidden=!usable;
      if(!dictation&&resultEntry?.text!==undefined)keep.hidden=!usable;
    });
    const voiceHistory=make("div","voice-history");voiceHistory.id="voiceHistory";voiceHistory.setAttribute("role","log");voiceHistory.setAttribute("aria-live","polite");
    const synth=voiceMode?window.speechSynthesis:null,speechQueue=createLocalSpeech(synth);let voices=[],turns=[],lastSpoken="",recordStarted=0,tick=null,voiceTranscript=null;
    const syncVoiceReplay=()=>{
      const blocked=busy||permissionPending||record.disabled||!voices.length||speechQueue.active;
      voiceReplay.disabled=blocked||!lastSpoken;
      voiceManual.disabled=busy||permissionPending||record.disabled||!!recording;
      for(const button of voiceHistory.querySelectorAll("[data-voice-replay]"))button.disabled=blocked;
      for(const button of voiceHistory.querySelectorAll("[data-voice-restore]"))button.disabled=busy||permissionPending||record.disabled||!!recording||(!output.hidden&&!!output.value.trim());
    };
    const refreshVoices=()=>{if(alive&&voiceMode){voices=localVoiceOptions(voiceSelect,synth);syncVoiceReplay()}};
    const releaseSpeech=()=>{speechQueue.stop();voiceStop.disabled=true;syncVoiceReplay()};
    for(const e of [cancel,stop,insert,save,output,picture,keep,editResult,exportResult,insertSelection])e.hidden=true;
    let alive=true,busy=false,controller=null,recording=null,stream=null,timer=null,recorded=null,image=null,token=0,resultEntry=null,permissionPending=false,promptRejected=false;
    protectTextPaste(prompt,()=>{promptRejected=true;if(editMode)invalidateEdit();report("Текст не помещается в сообщение. Сократите результат.")});
    prompt.addEventListener("input",()=>{if(!promptRejected)return;promptRejected=false;report("")});
    const restoreRecordControls=()=>{cancel.hidden=true;record.disabled=false;run.disabled=false;input.disabled=false;clearFile.disabled=false;discard.hidden=!recorded;if(audioURL)audioPreview.hidden=false;for(const control of [output,save,keep,insert,editResult,exportResult,audioSave])control.disabled=false;voiceSend.disabled=!voiceMode||output.hidden||!output.value.trim();refreshSelection();refreshVoices()};
    const cancelPermission=()=>{if(!permissionPending)return false;permissionPending=false;token++;cancel.hidden=true;restoreRecordControls();report("Запрос отменён.");return true};
    const report=text=>{if(alive)status.textContent=text};
    const release=()=>{clearTimeout(timer);clearInterval(tick);timer=tick=null;stream?.getTracks().forEach(t=>{try{t.stop()}catch{}});stream=null;elapsed.hidden=true;stopRecognize.hidden=true};
    const stopRecord=()=>{try{if(recording?.state==="recording")recording.stop()}finally{release();stop.hidden=true}};
    const reset=()=>{output.value="";output.hidden=true;nextEdit.hidden=true;imageInfo.hidden=true;imageInfo.textContent="";promptRestore.hidden=true;insertCaret.hidden=true;insert.hidden=true;insertSelection.hidden=true;insertSelection.disabled=true;save.hidden=true;keep.hidden=true;editResult.hidden=true;exportResult.hidden=true;picture.hidden=true;picture.removeAttribute("src");image=null;resultEntry=null;voiceSend.disabled=true};
    mediaCleanup=()=>{alive=false;recognizeOnStop=false;token++;controller?.abort();try{stopRecord()}catch{}releaseSpeech();synth?.removeEventListener?.("voiceschanged",refreshVoices);turns=[];lastSpoken="";voiceTranscript=null;voiceHistory.replaceChildren();clearAudioPreview();clearVideoPreview();videoResults=emptyVideoResults();videoResultKind=null;recorded=null;previewToken++;videoPreparation?.abort();videoPreparation=null;photoData=null;clearPreviousSource();invalidateEdit();photoPreview.removeAttribute("src");reset();panel.remove();eyebrow.textContent="В ПЛАНЕ РАЗРАБОТКИ"};
    if(photoMode||kind==="image"||videoMode){panel.append(prompt);appendLengthCounter(panel,prompt);if(kind==="photo"||kind==="image"||editMode)panel.append(promptRestore)}
    if(kind!=="image"&&!dictation)panel.append(input,clearFile);
    if(photoMode||videoMode)panel.append(make("p","media-status",videoMode?"Перетащите видео сюда.":"Перетащите фотографию сюда или вставьте из буфера обмена."));
    if(photoMode||videoMode)panel.append(photoPreview);if(photoMode)panel.append(sourceInfo);
    if(editMode)panel.append(editReady,editSend);
    if(videoMode)panel.append(localVideo,videoRange);
    if(voiceMode)panel.append(voiceHistory,voiceSelect,voiceAutoLabel,voiceManual);
    if(audio)panel.append(record,stop,stopRecognize,discard,elapsed,audioPreview,audioSave);
    panel.append(run);if(videoMode)panel.append(videoAudio,videoCombine,...Object.values(videoViews));panel.append(cancel,status,output,insert,insertSelection,insertCaret,picture,imageInfo,save,keep,editResult,exportResult);if(editMode)panel.append(nextEdit,restoreSource,downloadSource);
    if(voiceMode){panel.append(voiceSend,voiceStop,voiceReplay);synth?.addEventListener?.("voiceschanged",refreshVoices);refreshVoices()}
    modal.insertBefore(panel,modal.querySelector(".modal-ok"));
    record.addEventListener("click",async()=>{
      if(!alive||busy||permissionPending||recording?.state==="recording")return;
      releaseSpeech();if(audioURL)audioPreview.pause();recognizeOnStop=false;voiceReplay.disabled=true;
      const generation=++token;permissionPending=true;record.disabled=true;run.disabled=true;input.disabled=true;clearFile.disabled=true;discard.hidden=true;voiceSend.disabled=true;syncVoiceReplay();for(const control of [output,save,keep,insert,insertSelection,insertCaret,editResult,exportResult,audioSave])control.disabled=true;cancel.hidden=false;report("Ожидается разрешение на использование микрофона.");
      try{
        if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error("Микрофон недоступен.");
        const acquired=await navigator.mediaDevices.getUserMedia({audio:true});
        if(!alive||generation!==token){acquired.getTracks().forEach(t=>{try{t.stop()}catch{}});return}
        permissionPending=false;stream=acquired;recording=new MediaRecorder(stream);const recorder=recording,chunks=[];let bytes=0;
        recorder.ondataavailable=e=>{if(e.data.size){bytes+=e.data.size;if(bytes<=8*1024*1024)chunks.push(e.data);else stopRecord()}};
        recorder.onstop=()=>{if(!alive||generation!==token)return;release();stop.hidden=true;
          const next=bytes>0&&bytes<=8*1024*1024?new Blob(chunks,{type:recorder.mimeType}):null;const transcribe=recognizeOnStop;recognizeOnStop=false;recording=null;
          if(next){recorded=next;input.value="";clearFile.hidden=true;if(!voiceMode)reset();showAudioPreview(recorded)}
          restoreRecordControls();report(next?"Запись готова. Нажмите «Распознать».":"Запись пуста или слишком большая.");
          if(next&&transcribe)void runMedia()};
        recorder.onerror=()=>{if(!alive||generation!==token)return;token++;recognizeOnStop=false;try{stopRecord()}catch{}recording=null;restoreRecordControls();report("Не удалось записать аудио.")};
        recorder.start(1000);
        // Preserve the previous reviewed recording and text until a new recording is valid.
        audioPreview.hidden=true;discard.hidden=false;
        stop.hidden=false;stopRecognize.hidden=!allowRemote();recordStarted=Date.now();elapsed.hidden=false;elapsed.textContent="0:00 / 1:00";
        tick=setInterval(()=>{if(alive&&generation===token){const seconds=Math.min(60,Math.floor((Date.now()-recordStarted)/1000));elapsed.textContent=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" / 1:00"}},250);
        timer=setTimeout(()=>{if(alive&&generation===token)stopRecord()},59000);report("Идёт запись...");
      }catch{if(generation!==token||!alive)return;permissionPending=false;cancel.hidden=true;token++;try{stopRecord()}catch{}recording=null;restoreRecordControls();report("Нет доступа к микрофону.")}
    });
    const finishRecording=transcribe=>{
      if(!alive||busy||permissionPending||recording?.state!=="recording")return;
      recognizeOnStop=transcribe;
      try{stopRecord()}catch{recognizeOnStop=false;token++;release();recording=null;restoreRecordControls();stop.hidden=true;report("Не удалось записать аудио.")}
    };
    stop.addEventListener("click",()=>finishRecording(false));
    stopRecognize.addEventListener("click",()=>{if(!stopRecognize.hidden&&allowRemote())finishRecording(true)});
    discard.addEventListener("click",()=>{
      if(!alive||busy)return;recognizeOnStop=false;token++;try{stopRecord()}catch{}recording=null;recorded=null;voiceTranscript=null;clearAudioPreview();input.value="";clearFile.hidden=true;if(!voiceMode)reset();restoreRecordControls();report("Запись удалена.")
    });
    clearFile.addEventListener("click",()=>{
      if(!alive||busy||clearFile.disabled||recording?.state==="recording"||(!input.files?.length&&!photoData))return;
      input.value="";input.dispatchEvent(new Event("change",{bubbles:true}));report("Выбранный файл удалён.");
    });
    const prepareSelectedFile=async(file,resizeSaved=false)=>{
      if(!alive||busy)return;
      const visual=photoMode||videoMode;
      const clearResults=()=>{recorded=null;discard.hidden=true;videoResults=emptyVideoResults();videoResultKind=null;reset();refreshVideoCombine()};
      if(!visual){clearResults();clearFile.hidden=!file;report("");if(audio)showAudioPreview(file);return}
      videoPreparation?.abort();videoPreparation=null;
      const generation=++previewToken;clearFile.hidden=!file&&!photoData;videoAudio.disabled=true;
      if(!file){
        clearPreviousSource();invalidateEdit();photoData=null;downloadSource.hidden=true;photoPreview.hidden=true;photoPreview.removeAttribute("src");sourceInfo.hidden=true;sourceInfo.textContent="";clearVideoPreview();clearResults();syncVideoRange();run.disabled=false;cancel.hidden=true;report("");return;
      }
      run.disabled=true;clearFile.disabled=true;promptRestore.disabled=true;localVideo?.pause();
      const prep=new AbortController();videoPreparation=prep;let preparationTimedOut=false;const preparationTimer=setTimeout(()=>{preparationTimedOut=true;prep.abort()},120000);cancel.hidden=false;syncVideoRange();refreshVideoCombine();
      for(const control of [output,insert,insertSelection,keep,editResult,exportResult])control.disabled=true;
      try{
        if(videoMode){
          report("Извлекаю кадры видео...");
          const sheet=await prepareVideoSheet(file,prep.signal);
          if(!alive||generation!==previewToken||prep.signal.aborted)return;
          clearResults();photoData={file,...sheet};showVideoPreview(file);videoStart.max=videoEnd.max=String(sheet.duration);videoStart.value=String(sheet.start);videoEnd.value=String(sheet.end);photoPreview.src="data:image/jpeg;base64,"+sheet.data;photoPreview.alt=uiText("Кадры видео");photoPreview.hidden=false;report("Кадры готовы. Проверьте их перед отправкой.");return;
        }
        const sourceLimit=editMode||resizeSaved?4*1024*1024:2*1024*1024;
        if(!file.size||file.size>sourceLimit||!/^image\/(jpeg|png)$/.test(file.type))throw Error(editMode?"Выберите JPEG или PNG до 4 МБ.":"Выберите JPEG или PNG до 2 МБ.");
        const bytes=new Uint8Array(await mediaAwait(file.arrayBuffer(),prep.signal)),encoded=mediaEncode(bytes);
        if(!alive||generation!==previewToken||prep.signal.aborted)return;
        if(mediaImageMime(bytes)!==file.type)throw Error("Не удалось открыть изображение.");
        const source="data:"+file.type+";base64,"+encoded,probe=new Image();probe.src=source;
        await mediaAwait(probe.decode(),prep.signal);
        if(!alive||generation!==previewToken||prep.signal.aborted)return;
        if(!probe.naturalWidth||!probe.naturalHeight||probe.naturalWidth>4096||probe.naturalHeight>4096)throw Error("Максимальный размер фотографии: 4096 × 4096.");
        let preparedFile=file,preparedData=encoded,preparedSource=source,width=probe.naturalWidth,height=probe.naturalHeight;
        if(resizeSaved&&!editMode&&file.size>2*1024*1024){
          // The original stored image stays untouched. Only this local JPEG
          // copy is eligible for the existing 2 MiB analysis contract.
          const canvas=document.createElement("canvas");
          try{
            const scale=Math.min(1,1600/Math.max(width,height));canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
            const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Не удалось открыть изображение.");
            ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(probe,0,0,canvas.width,canvas.height);
            const blob=await mediaAwait(new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.82)),prep.signal);
            if(!blob?.size||blob.size>2*1024*1024||blob.type!=="image/jpeg")throw Error("Выберите JPEG или PNG до 2 МБ.");
            const copy=new Uint8Array(await mediaAwait(blob.arrayBuffer(),prep.signal));if(mediaImageMime(copy)!=="image/jpeg")throw Error("Не удалось открыть изображение.");
            preparedFile=new File([copy],"kaz-ai-analysis.jpg",{type:"image/jpeg"});preparedData=mediaEncode(copy);preparedSource="data:image/jpeg;base64,"+preparedData;width=canvas.width;height=canvas.height;
          }finally{canvas.width=canvas.height=1}
        }
        if(!alive||generation!==previewToken||prep.signal.aborted)return;
        if(preparedFile!==file){try{const transfer=new DataTransfer();transfer.items.add(preparedFile);input.files=transfer.files}catch{input.value=""}}
        clearPreviousSource();invalidateEdit();clearResults();photoData={file:preparedFile,data:preparedData};photoPreview.src=preparedSource;photoPreview.hidden=false;sourceInfo.textContent=imageDetails(preparedFile.type,width,height,preparedFile.size);sourceInfo.hidden=false;downloadSource.hidden=!editMode;
        report(preparedFile!==file?"Подготовлена уменьшенная копия для анализа. Оригинал сохранён.":"");
      }catch(error){
        if(alive&&generation===previewToken){
          if(photoData){
            // Keep the previous approved file, preview and reviewed results.
            // A failed candidate must never become the next provider input.
            try{const transfer=new DataTransfer();transfer.items.add(photoData.file);input.files=transfer.files}catch{input.value=""}
          }
          report(preparationTimedOut?"Превышено время ожидания запроса.":error?.name==="AbortError"?"Запрос отменён.":error?.message||"Не удалось открыть изображение.");
        }
      }finally{clearTimeout(preparationTimer);if(alive&&generation===previewToken){videoPreparation=null;run.disabled=false;clearFile.disabled=false;promptRestore.disabled=false;clearFile.hidden=!input.files?.length&&!photoData;videoAudio.disabled=true;cancel.hidden=true;for(const control of [output,insert,keep,editResult,exportResult])control.disabled=false;refreshSelection();syncVideoRange();refreshVideoCombine()}}
    };
    input.addEventListener("change",()=>void prepareSelectedFile(input.files?.[0]));
    const selectVisualFile=(file,resizeSaved=false)=>{
      if(!alive||busy||videoPreparation||!file)return;
      try{const transfer=new DataTransfer();transfer.items.add(file);input.files=transfer.files}catch{input.value=""}
      return prepareSelectedFile(file,resizeSaved);
    };
    if(photoMode||videoMode){
      const receiveFiles=event=>{
        const transfer=event.clipboardData||event.dataTransfer,files=Array.from(transfer?.files||[]);
        if(!files.length)return;
        event.preventDefault();event.stopPropagation();
        if(!alive||busy||videoPreparation)return;
        if(files.length!==1){report("Выберите один файл.");return}
        selectVisualFile(files[0]);
      };
      panel.addEventListener("dragover",event=>{if(Array.from(event.dataTransfer?.types||[]).includes("Files")){event.preventDefault();event.dataTransfer.dropEffect=busy||videoPreparation?"none":"copy"}});
      panel.addEventListener("drop",receiveFiles);
      if(photoMode)panel.addEventListener("paste",receiveFiles);
    }
    videoResample.addEventListener("click",async()=>{
      if(!alive||busy||videoPreparation||!videoMode||!photoData)return;
      const start=videoStart.valueAsNumber,end=videoEnd.valueAsNumber,file=photoData.file;
      if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end>photoData.duration||end<=start){report("Укажите корректный интервал видео.");return}
      localVideo?.pause();const generation=++previewToken,prep=new AbortController();videoPreparation=prep;let preparationTimedOut=false;const preparationTimer=setTimeout(()=>{preparationTimedOut=true;prep.abort()},120000);run.disabled=true;videoAudio.disabled=true;cancel.hidden=false;syncVideoRange();report("Извлекаю кадры видео...");
      try{
        const sheet=await prepareVideoSheet(file,prep.signal,{start,end});
        if(!alive||generation!==previewToken||prep.signal.aborted)return;
        // Both independent results describe the approved interval. Never
        // combine the audio of a previous interval with new frames.
        if(sheet.start!==photoData.start||sheet.end!==photoData.end){
          videoResults=emptyVideoResults();reset();videoResultKind=null;
        }
        photoData={file,...sheet};photoPreview.src="data:image/jpeg;base64,"+sheet.data;refreshVideoCombine();report("Кадры готовы. Проверьте их перед отправкой.");
      }catch(error){if(alive&&generation===previewToken){videoStart.value=String(photoData.start);videoEnd.value=String(photoData.end);report(preparationTimedOut?"Превышено время ожидания запроса.":prep.signal.aborted?"Запрос отменён.":error?.message||"Не удалось прочитать видео в этом браузере.")}}
      finally{clearTimeout(preparationTimer);if(alive&&generation===previewToken){videoPreparation=null;cancel.hidden=true;syncVideoRange();refreshVideoCombine()}}
    });
    cancel.addEventListener("click",()=>{
      if(cancelPermission())return;
      if(recording&&!busy){
        // Invalidate pending final data before stopping. Retain the last
        // approved recording and transcript, even if onstop arrives later.
        recognizeOnStop=false;token++;try{stopRecord()}catch{}recording=null;restoreRecordControls();report("Запрос отменён.");return;
      }
      controller?.abort();videoPreparation?.abort();report("Запрос отменён.");
    });
    const runMedia=async(audioFromVideo=false)=>{
      if(!alive||busy||permissionPending||videoPreparation||recording)return;
      if(editMode){
        const instruction=prompt.value.trim();
        if(!photoData){report("Сначала выберите файл или запишите аудио.");return}
        if(promptRejected||!hasVisibleName(instruction)||instruction.includes("\0")||instruction.length>prompt.maxLength){report("Введите текст запроса.");return}
        editApproval={source:photoData,instruction};editReady.hidden=false;editSend.hidden=false;report("");return;
      }
      if(videoMode&&photoData&&videoRangeDirty()){report("Укажите корректный интервал видео.");return}
      if(audioFromVideo&&(!videoMode||videoAudio.disabled))return;
      const file=(kind==="photo"||videoMode)?(photoData?.file||input.files?.[0]):(recorded||input.files?.[0]),question=prompt.value.trim();
      const pdf=local&&/\.pdf$/i.test(file?.name||"");
      if((!local||pdf)&&!allowRemote()){report("В автономном предпросмотре ИИ недоступен.");return}
      if(kind!=="image"&&!file){report("Сначала выберите файл или запишите аудио.");return}
      if(!audioFromVideo&&(kind==="photo"||kind==="image"||videoMode)){if(promptRejected){report("Текст не помещается в сообщение. Сократите результат.");return}if(!hasVisibleName(question)||question.includes("\0")||question.length>prompt.maxLength){report("Введите текст запроса.");return}}
      if(videoMode)rememberVideo();
      localVideo?.pause();releaseSpeech();if(audioURL)audioPreview.pause();busy=true;syncVoiceReplay();run.disabled=true;videoAudio.disabled=true;record.disabled=true;input.disabled=true;prompt.disabled=true;discard.disabled=true;clearFile.disabled=true;
      // Keep the previous reviewed result until a replacement is validated.
      output.disabled=true;save.disabled=true;keep.disabled=true;insert.disabled=true;editResult.disabled=true;exportResult.disabled=true;audioSave.disabled=true;promptRestore.disabled=true;voiceSend.disabled=true;refreshSelection();refreshVideoCombine();syncVideoRange();
      const attempt=new AbortController();controller=attempt;let requestTimer=null,timedOut=false;cancel.hidden=false;report("Обработка...");
      try{
        // Include file conversion and decoding, not just the remote fetch.
        if(!local||pdf)requestTimer=setTimeout(()=>{timedOut=true;attempt.abort()},120000);
        if(local&&!pdf){
          let text;
          if(/\.docx$/i.test(file.name))text=await readWord(file,attempt.signal);
          else if(/\.xlsx$/i.test(file.name))text=await readExcel(file,attempt.signal);
          else {if(!/\.(txt|csv|md)$/i.test(file.name)||file.size>96000)throw Error("Поддерживаются TXT, CSV и MD до 96 КБ.");const bytes=await mediaAwait(file.arrayBuffer(),attempt.signal);try{text=new TextDecoder("utf-8",{fatal:true}).decode(bytes).replace(/\r\n?/g,"\n")}catch{throw Error("Требуется непустой текст UTF-8 до 24000 символов.")}}
          if(!text.trim()||text.includes("\0")||text.length>documentTextLimit)throw Error("Требуется непустой текст UTF-8 до 24000 символов.");
          if(!alive||attempt.signal.aborted)return;
          reset();output.value=text;output.hidden=false;insert.hidden=false;editResult.hidden=false;exportResult.hidden=false;
          resultEntry={label:titles[kind],prompt:file.name.slice(0,255),text};keep.hidden=false;
          report(text.length>8000?"Документ прочитан. Для длинного текста используйте редактор или сохранение в переписке.":"Файл прочитан. Проверьте текст перед вставкой.");return;
        }
        let body;
        if(pdf){
          if(!file.size||file.size>2*1024*1024)throw Error("PDF должен быть не больше 2 МБ.");
          const bytes=new Uint8Array(await mediaAwait(file.arrayBuffer(),attempt.signal));
          if(!/^%PDF-[12]\.[0-9]/.test(new TextDecoder("ascii").decode(bytes.subarray(0,8)))||
            !/%%EOF[\x00\t\n\f\r ]*$/.test(new TextDecoder("ascii").decode(bytes.subarray(Math.max(0,bytes.length-1024)))))
            throw Error("Некорректный PDF-файл.");
          body={kind:"pdf",data:mediaEncode(bytes)};
        }else if(kind==="image")body={kind,prompt:question};
        else if(audio||audioFromVideo)body={kind:"audio",data:await mediaAudio(file,attempt.signal,audioFromVideo?{start:photoData.start,end:photoData.end}:null)};
        else if(videoMode){
          if(!photoData||photoData.file!==file)throw Error("Сначала подготовьте кадры видео.");
          body={kind:"photo",prompt:"Analyze only the six timestamped sampled frames of this video, not its audio or unsampled events. Clearly state uncertainty; do not invent motion or speech. Frame timestamps: "+photoData.times.join(", ")+". Answer the user in their language. Question: "+question,data:photoData.data};
        }else{
          if(!photoData||photoData.file!==file)throw Error("Сначала выберите корректную фотографию.");
          body={kind:"photo",prompt:question,data:photoData.data};
        }
        if(!alive||attempt.signal.aborted)return;
        // A chooser selection is carried to the actual confirmed request,
        // rather than merely opening an existing dialog.
        const chosenMediaModel=({photo:"gemma-4",image:"flux-1-schnell",audio:"whisper-large-v3-turbo"})[body.kind];
        if(chosenMediaModel&&(initial?.model==="auto"||initial?.model===chosenMediaModel))body.model=initial.model;
        const response=await mediaAwait(fetch("/api/media",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:attempt.signal,cache:"no-store"}),attempt.signal);
        const result=await mediaResponse(response,attempt.signal);
        if(!alive||attempt.signal.aborted)return;
        if(!response.ok)throw Error(typeof result?.message==="string"?result.message:"Запрос не выполнен.");
        if(result?.kind!==body.kind)throw Error("Некорректный ответ.");
        if(kind==="image"){
          if(!["image/png","image/jpeg"].includes(result.mime)||typeof result.image!=="string"||result.image.length>5600000||!/^[A-Za-z0-9+/]+={0,2}$/.test(result.image))throw Error("Некорректное изображение.");
          const bytes=Uint8Array.from(atob(result.image),c=>c.charCodeAt(0));
          if(bytes.length>4*1024*1024||mediaImageMime(bytes)!==result.mime||mediaEncode(bytes)!==result.image)throw Error("Некорректное изображение.");
          const source="data:"+result.mime+";base64,"+result.image,probe=new Image();probe.src=source;await mediaAwait(probe.decode(),attempt.signal);
          if(!alive||attempt.signal.aborted)return;
          if(!probe.naturalWidth||!probe.naturalHeight||probe.naturalWidth>4096||probe.naturalHeight>4096)throw Error("Некорректное изображение.");
          reset();image={bytes,mime:result.mime};picture.src=source;picture.hidden=false;save.hidden=false;
          imageInfo.textContent=imageDetails(result.mime,probe.naturalWidth,probe.naturalHeight,bytes.length);imageInfo.hidden=false;
          resultEntry={label:titles[kind],prompt:question,image:{mime:result.mime,data:result.image}};promptRestore.hidden=false;keep.hidden=false;report("Изображение получено.");
        }else{
          if(typeof result.text!=="string"||result.text.length>24000||result.text.includes("\0")||(body.kind!=="audio"&&!hasVisibleName(result.text)))throw Error("Некорректный ответ.");
          if(body.kind==="audio"&&!result.text.trim()&&((audio&&!output.hidden&&output.value.trim())||(audioFromVideo&&videoResults.audio?.text.trim()))){report("Речь не распознана.");return}
          // Keep text entered before opening the microphone. A repeat
          // recognition of the same unedited recording replaces its own text.
          const priorVoice=voiceMode&&!output.hidden?output.value:"";
          const baseVoice=voiceMode&&voiceTranscript?.file===file&&voiceTranscript.merged===priorVoice?voiceTranscript.base:priorVoice;
          const voiceText=baseVoice.trim()&&result.text.trim()?baseVoice+(baseVoice.endsWith("\n")?"":"\n")+result.text:result.text;
          if(voiceMode&&voiceText.length>8000){report("Текст не помещается в сообщение. Сократите результат.");return}
          reset();
          if(videoMode)videoResultKind=audioFromVideo?"audio":"frames";
          output.value=voiceMode?voiceText:result.text;output.hidden=false;insert.hidden=voiceMode||!result.text.trim();
          if(voiceMode)voiceTranscript={file,base:baseVoice,merged:voiceText};
          if(voiceMode)voiceSend.disabled=!output.value.trim();
          if(!voiceMode&&result.text.trim()){editResult.hidden=false;exportResult.hidden=false}
          if(!dictation){resultEntry={label:audioFromVideo?"Расшифровка звука видео":titles[kind],prompt:audioFromVideo?(String(file?.name||"").slice(0,210)+" ["+photoData.start.toFixed(2)+"–"+photoData.end.toFixed(2)+" s]"):local||audio?String(file?.name||"").slice(0,255):question,text:result.text};keep.hidden=!result.text.trim()}
          if(kind==="photo")promptRestore.hidden=false;
          if(videoMode){rememberVideo();refreshVideoCombine()}
          report(voiceMode&&baseVoice.trim()&&result.text.trim()?"Распознанный текст добавлен к реплике.":pdf?"Файл прочитан. Проверьте текст перед вставкой.":audioFromVideo?(result.text.trim()?"Расшифровка звука видео получена.":"Речь не распознана."):videoMode?"Анализ выборочных кадров получен.":result.text.trim()?"Результат получен.":"Речь не распознана.");
        }
      }catch(error){if(alive)report(timedOut?"Превышено время ожидания запроса.":attempt.signal.aborted?"Запрос отменён.":error?.message||"Запрос не выполнен.")}
      finally{clearTimeout(requestTimer);if(alive){busy=false;controller=null;run.disabled=false;videoAudio.disabled=true;record.disabled=false;input.disabled=false;prompt.disabled=false;promptRestore.disabled=false;discard.disabled=false;clearFile.disabled=false;output.disabled=false;for(const control of [save,keep,insert,editResult,exportResult,audioSave])control.disabled=false;voiceSend.disabled=!voiceMode||output.hidden||!output.value.trim();cancel.hidden=true;refreshSelection();refreshVideoCombine();syncVideoRange();refreshVoices()}}
    };
    editSend.addEventListener("click",async()=>{
      if(!alive||!editMode||busy||videoPreparation||!editApproval||editSend.hidden)return;
      const approval=editApproval;
      if(approval.source!==photoData||approval.instruction!==prompt.value.trim()||promptRejected){invalidateEdit();return}
      if(!allowRemote()){report("В автономном предпросмотре ИИ недоступен.");return}
      const attempt=new AbortController();controller=attempt;busy=true;cancel.hidden=false;
      const controls=[run,editSend,input,prompt,clearFile,save,keep,promptRestore,nextEdit,restoreSource,downloadSource];
      for(const control of controls)control.disabled=true;
      report("Обработка...");
      const timer=setTimeout(()=>attempt.abort(),150000);
      try{
        const options={credentials:"same-origin",cache:"no-store",redirect:"error",signal:attempt.signal};
        const capability=await mediaAwait(fetch("/api/image/edit",{...options,headers:{accept:"application/json"}}),attempt.signal);
        if(!capability.ok||!/^application\/json(?:\s*;|$)/i.test(capability.headers.get("content-type")||""))throw Error("Unavailable");
        const enabled=await mediaResponse(capability,attempt.signal);
        if(enabled?.enabled!==true)throw Error("Unavailable");
        if(!alive||attempt.signal.aborted||editApproval!==approval||photoData!==approval.source||prompt.value.trim()!==approval.instruction)return;
        const response=await mediaAwait(fetch("/api/image/edit",{...options,method:"POST",headers:{accept:"application/json","content-type":"application/json"},body:JSON.stringify({confirmed:true,prompt:approval.instruction,data:approval.source.data})}),attempt.signal);
        if(!response.ok||!/^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type")||""))throw Error("Unavailable");
        const result=await mediaResponse(response,attempt.signal);
        if(!alive||attempt.signal.aborted||editApproval!==approval)return;
        if(!["image/png","image/jpeg"].includes(result?.mime)||typeof result.data!=="string"||result.data===approval.source.data||result.data.length>5600000||!/^[A-Za-z0-9+/]+={0,2}$/.test(result.data))throw Error("Invalid image");
        const bytes=Uint8Array.from(atob(result.data),c=>c.charCodeAt(0));
        if(bytes.length>4*1024*1024||mediaImageMime(bytes)!==result.mime||mediaEncode(bytes)!==result.data)throw Error("Invalid image");
        const source="data:"+result.mime+";base64,"+result.data,probe=new Image();probe.src=source;
        await mediaAwait(probe.decode(),attempt.signal);
        if(!alive||attempt.signal.aborted||editApproval!==approval)return;
        if(!probe.naturalWidth||!probe.naturalHeight||probe.naturalWidth>4096||probe.naturalHeight>4096)throw Error("Invalid image");
        reset();image={bytes,mime:result.mime};picture.src=source;picture.hidden=false;save.hidden=false;
        imageInfo.textContent=imageDetails(result.mime,probe.naturalWidth,probe.naturalHeight,bytes.length);imageInfo.hidden=false;
        resultEntry={label:titles[kind],prompt:approval.instruction,image:{mime:result.mime,data:result.data}};keep.hidden=false;nextEdit.hidden=false;promptRestore.hidden=false;
        invalidateEdit();report("Изображение получено.");
      }catch(error){if(alive)report(attempt.signal.aborted?"Запрос отменён.":error?.message==="Invalid image"?"Некорректное изображение.":"Запрос не выполнен.")}
      finally{clearTimeout(timer);if(controller===attempt){controller=null;if(alive){busy=false;cancel.hidden=true;for(const control of controls)control.disabled=false}}}
    });
    run.addEventListener("click",()=>runMedia());
    videoAudio.addEventListener("click",()=>runMedia(true));
    videoCombine.addEventListener("click",()=>{
      if(!alive||busy||videoCombine.hidden||videoCombine.disabled)return;
      rememberVideo();refreshVideoCombine();if(videoCombine.hidden)return;
      const text=uiText("Анализ кадров")+":\n"+videoResults.frames.text+"\n\n"+uiText("Расшифровка звука видео")+":\n"+videoResults.audio.text;
      if(text.length>24000){report("Текст результата должен содержать от 1 до 24000 символов.");return}
      reset();videoResultKind="combined";output.value=text;output.hidden=false;insert.hidden=false;editResult.hidden=false;exportResult.hidden=false;keep.hidden=false;
      resultEntry={label:titles[kind],prompt:(photoData.file.name||"").slice(0,210)+" ["+photoData.start.toFixed(2)+"–"+photoData.end.toFixed(2)+" s]",text};rememberVideo();refreshVideoCombine();refreshSelection();report("Результаты видео объединены.");
    });
    for(const [key,button] of Object.entries(videoViews))button.addEventListener("click",()=>{
      if(!alive||busy||button.disabled||button.hidden||!videoResults[key])return;
      rememberVideo();const entry=videoResults[key];reset();videoResultKind=key;resultEntry={...entry};output.value=entry.text;output.hidden=false;
      const usable=!!entry.text.trim();insert.hidden=editResult.hidden=exportResult.hidden=keep.hidden=!usable;
      refreshSelection();refreshVideoCombine();
    });

    // Explicit turn-taking: microphone is closed before recognition; the
    // transcript is editable and never sent to GPT-OSS without another click.
    // This separate conversation exists only as long as the dialog is open.
    const playVoiceAnswer=(text=lastSpoken)=>{
      if(!alive||busy||permissionPending||record.disabled||recording?.state==="recording"||!text||speechQueue.active)return;
      const voice=voices[Number(voiceSelect.value)];
      if(!voice){report("Ответ получен. Локальные голоса недоступны.");return}
      if(text.length>12000){report("Ответ слишком длинный для озвучивания. Прочитайте его в окне разговора.");return}
      voiceStop.disabled=false;
      const finish=ok=>{if(alive){voiceStop.disabled=true;syncVoiceReplay();report(ok?"Озвучивание завершено.":"Не удалось озвучить текст.")}};
      if(!speechQueue.speak(text,voice,finish))finish(false);
      syncVoiceReplay();
    };
    voiceStop.addEventListener("click",()=>{releaseSpeech();report("Озвучивание остановлено.")});
    voiceReplay.addEventListener("click",()=>playVoiceAnswer());
    voiceAuto.addEventListener("change",()=>{if(!voiceAuto.checked&&speechQueue.active)releaseSpeech()});
    voiceManual.addEventListener("click",()=>{
      if(!alive||busy||permissionPending||recording||voiceManual.disabled)return;
      releaseSpeech();if(audioURL)audioPreview.pause();output.hidden=false;output.disabled=false;voiceSend.disabled=!output.value.trim();syncVoiceReplay();output.focus();
    });
    voiceSend.addEventListener("click",async()=>{
      if(!alive||!voiceMode||busy||permissionPending||recording?.state==="recording"||voiceSend.disabled||abort||composerComposing||current!==owner||Boolean($("#sessionTemporary")?.checked)!==privacy||!allowRemote())return;
      const text=output.value.trim();
      if(!text||text.includes("\0")||text.length>8000||!hasVisibleName(text)){report("Текст не помещается в сообщение. Сократите результат.");return}
      const effort=state.reason,instructions=personalInstructions;
      const history=buildRequestHistory([...turns,{role:"user",content:text}],effort,instructions,null);
      if(!history){report("Запрос слишком большой. Сократите последнее сообщение.");return}
      releaseSpeech();if(audioURL)audioPreview.pause();busy=true;
      const attempt=new AbortController();controller=attempt;
      for(const control of [run,record,input,discard,voiceSend,output,voiceReplay,audioSave])control.disabled=true;syncVoiceReplay();
      cancel.hidden=false;report("Анализирую запрос…");
      let success=false,timedOut=false,requestTimer=null;
      try{
        requestTimer=setTimeout(()=>{timedOut=true;attempt.abort()},120000);
        requestsAttempted++;activeAttempts.add(attempt);window.KazInternalSettings?.refreshUsage?.();
        const response=await mediaAwait(fetch("/api/chat",{method:"POST",headers:{"content-type":"application/json","accept":"application/json"},credentials:"same-origin",signal:attempt.signal,cache:"no-store",body:JSON.stringify({messages:history,effort,instructions})}),attempt.signal);
        const result=await mediaAwait(readAIJson(response,attempt.signal),attempt.signal);
        if(!alive||attempt.signal.aborted)return;
        if(!response.ok)throw Error(typeof result?.message==="string"?result.message:"Запрос не выполнен.");
        if(!result||invalidAnswerEnvelope(result)||result.incomplete===true||incompleteAnswerMetadata(result)||result.effort!==effort||
          !["gpt-oss-120b","local-greeting"].includes(result.model)||typeof result.text!=="string"||!hasVisibleName(result.text)||result.text.includes("\0")||result.text.length>500000)throw Error("Некорректный или неполный ответ.");
        finishAttempt(attempt,"success");
        turns.push({role:"user",content:text},{role:"assistant",content:result.text});
        // Keep only six completed turns; no silent cross-chat injection.
        turns=turns.slice(-12);
        voiceHistory.replaceChildren();
        for(const turn of turns){
          const item=make("div","voice-turn");
          item.append(make("strong","",turn.role==="user"?uiText("Вы"):"Kaz AI"));
          const paragraph=make("p","voice-turn-content",turn.content);paragraph.dir="auto";item.append(paragraph);
          if(turn.role==="assistant"&&turn.content.length<=12000){const replay=ctrl("Повторить озвучивание");replay.dataset.voiceReplay="true";replay.disabled=true;replay.addEventListener("click",()=>playVoiceAnswer(turn.content));item.append(replay)}
          if(turn.role==="user"){
            const restore=ctrl("Вернуть реплику");restore.dataset.voiceRestore="true";restore.disabled=true;
            restore.addEventListener("click",()=>{
              if(!alive||busy||permissionPending||recording||restore.disabled||!turns.includes(turn)||(!output.hidden&&output.value.trim()))return;
              releaseSpeech();if(audioURL)audioPreview.pause();output.hidden=false;output.disabled=false;output.value=turn.content;
              output.dispatchEvent(new Event("input",{bubbles:true}));output.focus();
            });item.append(restore);
          }
          voiceHistory.append(item);
        }
        voiceHistory.scrollTop=voiceHistory.scrollHeight;
        lastSpoken=result.text;output.value="";output.hidden=true;recorded=null;voiceTranscript=null;clearAudioPreview();discard.hidden=true;success=true;
        report("Ответ получен.");
      }catch(error){if(alive)report(timedOut?"Превышено время ожидания запроса.":attempt.signal.aborted?"Запрос отменён.":error?.message||"Запрос не выполнен.")}
      finally{
        clearTimeout(requestTimer);
        finishAttempt(attempt,!timedOut&&attempt.signal.aborted?"stopped":"failed");
        if(alive){
          busy=false;controller=null;cancel.hidden=true;
          for(const control of [run,record,input,discard,output,audioSave])control.disabled=false;
          voiceSend.disabled=success||!output.value.trim();syncVoiceReplay();
          if(success&&voiceAuto.checked)playVoiceAnswer();
        }
      }
    });

    const insertIntoDraft=(value,atCaret=false)=>{
      if(!alive||busy||permissionPending||recording||videoPreparation||videoRangeDirty()||output.disabled||output.hidden||voiceMode||current!==owner||Boolean($("#sessionTemporary")?.checked)!==privacy||composeText()!==draft||composerComposing){report("Исходный черновик изменился. Скопируйте результат вручную.");return}
      const position=atCaret&&Number.isInteger(draftCaret)?Math.max(0,Math.min(draft.length,draftCaret)):draft.length;
      const before=draft.slice(0,position),after=draft.slice(position);
      const prefix=atCaret?(before&&!/\s$/.test(before)?" ":""):(draft?"\n\n":"");
      const suffix=atCaret&&after&&!/^\s/.test(after)?" ":"";
      const next=before+prefix+value+suffix+after;
      if(!value.trim()||next.length>8000||!latestFits(next)||rejectedComposerDrafts.has(current)){report("Текст не помещается в сообщение. Сократите результат.");return}
      const target=$("#messageInput");target.value=next;target.dispatchEvent(new Event("input",{bubbles:true}));showScreen(selected()?"chat":"welcome");closeModal();target.focus();if(atCaret)target.setSelectionRange(position+prefix.length+value.length,position+prefix.length+value.length);
    };
    insert.addEventListener("click",()=>insertIntoDraft(output.value.trim()));
    insertCaret.addEventListener("click",()=>insertIntoDraft(output.value.trim(),true));
    insertSelection.addEventListener("click",()=>insertIntoDraft(selectedText(output)));
    exportResult.addEventListener("click",()=>{
      if(!alive||busy||videoPreparation||videoRangeDirty()||exportResult.disabled||exportResult.hidden||current!==owner||Boolean($("#sessionTemporary")?.checked)!==privacy||composerComposing)return;
      const value=output.value;
      if(!value.trim()||value.length>24000){report("Текст результата должен содержать от 1 до 24000 символов.");return}
      openExportTool(value);
    });
    editResult.addEventListener("click",()=>{
      if(!alive||busy||videoPreparation||videoRangeDirty()||editResult.disabled||editResult.hidden||current!==owner||Boolean($("#sessionTemporary")?.checked)!==privacy||composerComposing)return;
      const value=output.value;
      if(!value.trim()||value.length>24000){report("Текст результата должен содержать от 1 до 24000 символов.");return}
      if(openSideEditor(undefined,value)){if(alive)closeModal();$("#chatEditorText")?.focus()}
    });
    save.addEventListener("click",()=>{if(alive&&!busy&&image&&resultEntry?.image)report(downloadStoredImage(resultEntry.image)?"Файл подготовлен.":"Не удалось подготовить файл для скачивания. Попробуйте ещё раз.")});
    keep.addEventListener("click",()=>{
      if(!alive||busy||videoPreparation||videoRangeDirty()||keep.disabled||!resultEntry)return;
      const entry=resultEntry.text!==undefined?{...resultEntry,text:output.value}:resultEntry;
      if(entry.text!==undefined&&(!entry.text.trim()||entry.text.length>24000)){report("Текст результата должен содержать от 1 до 24000 символов.");return}
      if(!saveMediaResult(entry,owner,privacy,draft))report("Не удалось сохранить результат в этой переписке.");
    });
    if((kind==="image"||photoMode)&&typeof initial?.prompt==="string"&&initial.prompt.length<=prompt.maxLength){prompt.value=initial.prompt;prompt.dispatchEvent(new Event("input",{bubbles:true}));prompt.focus()}
    if(photoMode&&initial?.file instanceof File)selectVisualFile(initial.file,kind==="photo"&&initial.resizeSaved===true);
  }

  // Local preparation and a future same-origin research transport.
  // A positive capability response is required before any question leaves
  // the tab. The current Worker has no research route, so it remains disabled.
  // Private account UI is intentionally dormant until the approved same-origin
  // endpoints exist. No persistent browser storage, background synchronization or auto-login.
  function accountSnapshotForSave(){
    const snapshot={version:1,projects:projects.map(({id,name})=>({id,name})),chats:[]};
    for(const chat of threads){
      if(chat.temporary!==false||!chat.messages.length)continue;
      snapshot.chats.push({id:chat.id,title:chat.title,pinned:chat.pinned,projectId:chat.projectId,temporary:false,messages:chat.messages.map(({id,role,content})=>({id,role,content}))});
    }
    return snapshot;
  }
  function validateAccountSnapshot(data){
    if(!data||data.version!==1||!Array.isArray(data.projects)||!Array.isArray(data.chats)||data.projects.length>100||data.chats.length>200)throw Error("Invalid history");
    const id=v=>typeof v==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
    const text=(v,max)=>typeof v==="string"&&v.length<=max&&!v.includes("\0")&&Boolean(v.trim());
    const pids=new Set(),cids=new Set(),mids=new Set();let chars=0;
    for(const p of data.projects){if(!id(p?.id)||pids.has(p.id)||!text(p.name,120))throw Error("Invalid project");pids.add(p.id)}
    for(const c of data.chats){
      if(!id(c?.id)||cids.has(c.id)||c.temporary!==false||!text(c.title,200)||typeof c.pinned!=="boolean"||(c.projectId!==null&&!pids.has(c.projectId))||!Array.isArray(c.messages)||c.messages.length>500)throw Error("Invalid chat");
      cids.add(c.id);chars+=c.title.length;
      for(const m of c.messages){if(!id(m?.id)||mids.has(m.id)||!["user","assistant"].includes(m.role)||!text(m.content,500000))throw Error("Invalid message");mids.add(m.id);chars+=m.content.length}
      if(chars>2000000)throw Error("History exceeds limit");
    }
    return data;
  }
  // Restore independent copies; do not overwrite local IDs, drafts or responses.
  function restoreAccountSnapshot(data,priorProjects=new Map()){
    validateAccountSnapshot(data);
    const ids=new Map(priorProjects),addedProjects=[];
    for(const p of data.projects){
      if(ids.has(p.id)&&projects.some(local=>local.id===ids.get(p.id)))continue;
      const id=nextId();ids.set(p.id,id);addedProjects.push({id,name:p.name});
    }
    const addedChats=data.chats.map(c=>({id:nextId(),title:c.title,pinned:c.pinned,
      projectId:c.projectId===null?null:ids.get(c.projectId),temporary:false,
      messages:c.messages.map(m=>({id:nextId(),role:m.role,content:m.content}))}));
    projects.push(...addedProjects);
    for(const chat of [...addedChats].reverse())touchChat(chat);
    threads.unshift(...addedChats);
    renderSessionHistory();renderSessionProjects();return ids;
  }
  function openAccountTool(kind="account"){
    if(mediaCleanup){const clean=mediaCleanup;mediaCleanup=null;clean()}
    featureModal(kind==="memory"?"Память ИИ":kind==="history"?"Постоянное хранение переписок":"Вход через Google",
      "Данные доступны только после подтверждённого входа. Автоматическое сохранение не включено.");
    const modal=$("#modalOverlay .feature-modal"),eyebrow=modal.querySelector(".eyebrow");eyebrow.textContent="Kaz AI";
    const panel=make("div","media-tool");panel.id="accountTool";
    const status=make("p","media-status");status.id="accountStatus";status.setAttribute("role","status");
    const content=make("div","media-tool");content.id="accountContent";
    const control=(id,label,action,parent=content)=>{const b=make("button","session-button",label);b.id=id;b.type="button";b.addEventListener("click",action);parent.append(b);return b};
    let alive=true,controller=null,context=null,record=null,authenticated=false,confirmation=null,memoryChatEnabled=false;
    const report=text=>{if(alive)status.textContent=uiText(text)};
    const clear=()=>{context=null;record=null;authenticated=false;confirmation=null;memoryChatEnabled=false;content.replaceChildren()};
    function busy(value){for(const el of panel.querySelectorAll("button,textarea,input"))el.disabled=value||el.dataset.accountUnavailable==="true"}
    async function request(path,method,signal,body,sessionContext){
      const headers={accept:"application/json"};
      if(body!==undefined)headers["content-type"]="application/json";
      if(sessionContext)headers["x-kaz-account-context"]=sessionContext;
      const response=await mediaAwait(fetch(path,{method,headers,credentials:"same-origin",cache:"no-store",redirect:"error",signal,...(body===undefined?{}:{body:JSON.stringify(body)})}),signal);
      if(!/^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type")||""))throw Error("ACCOUNT_UNAVAILABLE");
      const data=await mediaResponse(response,signal);
      if(!response.ok)throw Error(data?.code==="SESSION_CONTEXT_CHANGED"||response.status===401?"AUTH_REQUIRED":response.status===409?"REVISION_CONFLICT":response.status===413&&data?.code==="HISTORY_LIMIT"?"HISTORY_LIMIT":"ACCOUNT_UNAVAILABLE");
      return {data,context:response.headers.get("x-kaz-account-context")};
    }
    async function run(task){
      if(!alive||controller)return;
      if(!allowRemote()){report("В автономном предпросмотре ИИ недоступен.");return}
      const attempt=new AbortController();controller=attempt;busy(true);report("Обработка...");
      const timer=setTimeout(()=>attempt.abort(),30000);
      try{await task(attempt.signal)}
      catch(e){if(alive){
        if(e.message==="AUTH_REQUIRED"||e.message==="REVISION_CONFLICT"){nextChatMemory=null;clear();report(e.message==="AUTH_REQUIRED"?"Сессия изменилась. Проверьте вход заново.":"Данные изменились. Обновите их перед повтором.")}
        else report(attempt.signal.aborted?"Запрос отменён.":e.message==="HISTORY_LIMIT"?"Недостаточно места для объединения переписок.":"Аккаунт пока недоступен.");
      }}finally{clearTimeout(timer);if(controller===attempt){controller=null;if(alive)busy(false)}}
    }
    function confirm(label,task){
      // A second explicit click is required for changes; no hidden retry.
      confirmation?.remove();confirmation=make("div","media-tool");
      confirmation.append(make("p","media-status",label));
      const target=confirmation;
      control("accountConfirm","Подтвердить",()=>{if(confirmation!==target)return;confirmation=null;target.remove();run(task)},target);
      control("accountCancelConfirm","Отменить",()=>{target.remove();if(confirmation===target)confirmation=null},target);
      content.append(target);window.KazI18n?.translateRoot?.(target);
    }
    function checkedRecord(data){
      if(!Number.isSafeInteger(data?.revision)||data.revision<0)throw Error("Invalid revision");
      if(kind==="history"){validateAccountSnapshot(data.data);return data}
      if(typeof data.enabled!=="boolean"||!Array.isArray(data.items)||data.items.length>100||(!data.enabled&&data.items.length))throw Error("Invalid memory");
      const ids=new Set();for(const item of data.items){if(typeof item?.id!=="string"||!/^[A-Za-z0-9_-]{1,80}$/.test(item.id)||ids.has(item.id)||typeof item.text!=="string"||!item.text.trim()||item.text.length>2000||item.text.includes("\0"))throw Error("Invalid memory item");ids.add(item.id)}
      return data;
    }
    async function loadData(signal){
      const response=await request("/api/account/"+kind,"GET",signal,undefined,context);
      if(!alive||signal.aborted)return;
      record=checkedRecord(response.data);if(kind==="memory"&&(!record.enabled||!memoryChatEnabled||nextChatMemory&&nextChatMemory.revision!==record.revision))nextChatMemory=null;renderData();report("Данные получены.");
    }
    async function changeMemory(action,signal){
      const revision=record?.revision;
      if(!authenticated||!context||!Number.isSafeInteger(revision))throw Error("AUTH_REQUIRED");
      const response=await request("/api/account/memory","POST",signal,{revision,confirmed:true,action},context);
      if(!alive||signal.aborted)return;
      record=checkedRecord(response.data);nextChatMemory=null;renderData();report("Изменения сохранены.");
    }
    async function changeHistory(method,data,signal,merge=false,chatIds=null){
      if(!authenticated||!context||!Number.isSafeInteger(record?.revision))throw Error("AUTH_REQUIRED");
      const revision=record.revision;
      const response=await request("/api/account/history",method,signal,{revision,confirmed:true,...(method==="PUT"?{data,...(merge?{merge:true}:{})}:chatIds?{chatIds}:{})},context);
      if(!alive||signal.aborted)return;
      if(response.data?.revision!==revision+1)throw Error("Invalid revision");
      record=null;content.replaceChildren();
      await loadData(signal);if(alive)report("Изменения сохранены.");
    }
    function renderData(){
      confirmation=null;content.replaceChildren();
      if(!record)return;
      if(kind==="memory"){
        content.append(make("p","media-status",record.enabled?"Память включена.":"Память выключена."));
        control("memoryToggle",record.enabled?"Выключить память и очистить":"Включить память",()=>confirm(record.enabled?"Удалить все сохранённые записи памяти?":"Разрешить сохранение явно добавленных записей?",signal=>changeMemory({type:record.enabled?"disable":"enable"},signal)));
        if(record.enabled){
          if(memoryChatEnabled&&selected()&&!selected().temporary&&!$("#sessionTemporary")?.checked){
            const chat=selected();
            if(nextChatMemory?.chat===chat){
              control("memoryChatOnce","Не использовать память в следующем ответе",()=>{nextChatMemory=null;renderData();report("Изменения сохранены.")});
              const approved=make("div","media-tool");approved.id="memoryApprovedEntries";
              const entries=record.items.filter(item=>nextChatMemory.ids.includes(item.id));
              for(const item of entries){const line=make("p","memory-consent-text",item.text);line.dir="auto";approved.append(line)}
              content.append(approved);
            }else if(record.items.length)control("memoryChatOnce","Использовать память в следующем ответе",()=>{
              const snapshot=record,choices=[];
              const chosen=()=>choices.filter(({box})=>box.checked).map(({item})=>item);
              const withinLimit=items=>items.length>0&&items.length<=8&&requestEncoder.encode(JSON.stringify(items.map(item=>item.text))).byteLength<=4000;
              confirm("Передать сохранённые записи памяти ИИ для одного ответа?",async signal=>{
                const items=chosen();
                if(record!==snapshot||!withinLimit(items))throw Error("AUTH_REQUIRED");
                const checked=await request("/api/account/session","GET",signal);
                if(!alive||signal.aborted)return;
                if(checked.context!==context||checked.data?.authenticated!==true||checked.data?.memoryChatEnabled!==true||selected()!==chat||chat.temporary||$("#sessionTemporary")?.checked)throw Error("AUTH_REQUIRED");
                const latest=checkedRecord((await request("/api/account/memory","GET",signal,undefined,context)).data);
                if(!alive||signal.aborted)return;
                if(record!==snapshot||selected()!==chat||chat.temporary||$("#sessionTemporary")?.checked)throw Error("AUTH_REQUIRED");
                if(!latest.enabled||latest.revision!==snapshot.revision||items.some(item=>!latest.items.some(x=>x.id===item.id&&x.text===item.text)))throw Error("REVISION_CONFLICT");
                nextChatMemory={chat,context,revision:snapshot.revision,ids:items.map(item=>item.id)};
                renderData();report("Изменения сохранены.");
              });
              const target=confirmation,confirmButton=target.querySelector("#accountConfirm");
              const count=make("p","media-status");count.setAttribute("role","status");
              const refresh=()=>{
                const items=chosen(),bytes=requestEncoder.encode(JSON.stringify(items.map(item=>item.text))).byteLength;
                count.textContent=items.length+" / 8 · "+bytes+" / 4000 B";
                confirmButton.disabled=!withinLimit(items);
                confirmButton.dataset.accountUnavailable=String(confirmButton.disabled);
              };
              for(const item of snapshot.items){
                const label=make("label","media-status"),box=make("input","");
                box.type="checkbox";box.dataset.memoryConsentId=item.id;
                const value=make("span","memory-consent-text",item.text);value.dir="auto";
                label.append(box,value);target.insertBefore(label,confirmButton);
                choices.push({box,item});box.addEventListener("change",refresh);
              }
              target.insertBefore(count,confirmButton);refresh();
            });
          }
          const input=make("textarea","media-field");input.id="memoryInput";input.maxLength=2000;input.rows=3;input.dir="auto";input.placeholder="Новая запись памяти";input.setAttribute("aria-label",input.placeholder);
          content.append(input);
          const canWrite=()=>!selected()?.temporary&&!$("#sessionTemporary")?.checked;
          control("memoryAdd","Добавить запись",()=>{
            const value=input.value.trim();if(!value||value.length>2000||value.includes("\0")||!canWrite()){report("Временные чаты не сохраняются.");return}
            confirm("Сохранить эту запись памяти?",signal=>{if(!canWrite())throw Error("AUTH_REQUIRED");return changeMemory({type:"add",text:value,temporary:false},signal)});
          });
          for(const [index,item] of record.items.entries()){
            const row=make("div","media-tool"),field=make("textarea","media-field");field.value=item.text;field.maxLength=2000;field.rows=2;field.dir="auto";field.setAttribute("aria-label",uiText("Запись памяти")+" "+(index+1));row.append(field);
            control("memoryEdit"+index,"Сохранить",()=>{
              const value=field.value.trim();if(!value||value.length>2000||value.includes("\0")||!canWrite())return;
              confirm("Изменить эту запись памяти?",signal=>{if(!canWrite())throw Error("AUTH_REQUIRED");return changeMemory({type:"edit",id:item.id,text:value,temporary:false},signal)});
            },row);
            control("memoryRemove"+index,"Удалить",()=>confirm("Удалить эту запись памяти?",signal=>changeMemory({type:"remove",id:item.id},signal)),row);
            content.append(row);
          }
          if(record.items.length>1)control("memoryRemoveSelected","Удалить выбранные записи",()=>{
            const snapshot=record,sessionContext=context,choices=[];
            const chosen=()=>choices.filter(({box})=>box.checked).map(({item})=>item.id);
            confirm("Удалить выбранные записи памяти?",signal=>{
              if(record!==snapshot||context!==sessionContext)throw Error("REVISION_CONFLICT");
              const ids=chosen();if(!ids.length)return;
              return changeMemory({type:"removeMany",ids},signal);
            });
            const target=confirmation,button=target.querySelector("#accountConfirm"),count=make("p","media-status");
            count.setAttribute("role","status");
            const refresh=()=>{const n=chosen().length;count.textContent=n+" / "+choices.length;button.disabled=!n;button.dataset.accountUnavailable=String(!n)};
            for(const item of snapshot.items){
              const label=make("label","media-status"),box=make("input",""),value=make("span","memory-consent-text",item.text);
              box.type="checkbox";box.dataset.memoryRemoveId=item.id;value.dir="auto";
              label.append(box,value);target.insertBefore(label,button);
              choices.push({box,item});box.addEventListener("change",refresh);
            }
            target.insertBefore(count,button);refresh();
          });
          control("memoryClear","Очистить память",()=>confirm("Удалить все сохранённые записи памяти?",signal=>changeMemory({type:"clear"},signal)));
        }
      }else{
        const count=record.data.chats.length;
        content.append(make("p","media-status",uiText("Переписок в аккаунте:")+" "+count));
        for(const [index,chat] of record.data.chats.entries()){
          const row=make("div","media-tool"),title=make("p","media-status",chat.title);title.dir="auto";
          row.append(title);
          control("historyPreview"+index,"Просмотреть переписку",()=>{
            const existing=content.querySelector("#historyReadOnly");
            if(existing?.parentElement===row){existing.remove();return}
            existing?.remove();
            const snapshot=record,sessionContext=context;
            run(async signal=>{
              const latest=checkedRecord((await request("/api/account/history","GET",signal,undefined,sessionContext)).data);
              if(!alive||signal.aborted)return;
              if(record!==snapshot||context!==sessionContext||latest.revision!==snapshot.revision)throw Error("REVISION_CONFLICT");
              const current=latest.data.chats.find(x=>x.id===chat.id);
              if(!current)throw Error("REVISION_CONFLICT");
              const view=make("div","media-tool");view.id="historyReadOnly";
              const folder=latest.data.projects.find(x=>x.id===current.projectId);
              if(folder){const label=make("p","media-status",folder.name);label.dir="auto";view.append(label)}
              for(const message of current.messages){
                const block=make("div","media-tool");
                const text=make("pre","memory-consent-text",message.content);text.dir="auto";text.style.whiteSpace="pre-wrap";text.style.overflowWrap="anywhere";
                block.append(make("strong","",message.role==="user"?"Вы":"ИИ"),text);view.append(block);
              }
              control("historyClosePreview","Закрыть",()=>view.remove(),view);
              row.append(view);window.KazI18n?.translateRoot?.(view);report("Данные получены.");
            });
          },row);
          control("historyRemove"+index,"Удалить облачную переписку",()=>{
            const snapshot=record,sessionContext=context;
            confirm("Удалить выбранную облачную переписку? Текущая вкладка не изменится.",signal=>{
              if(record!==snapshot||context!==sessionContext)throw Error("REVISION_CONFLICT");
              return changeHistory("DELETE",undefined,signal,false,[chat.id]);
            });
            const name=make("p","memory-consent-text",chat.title);name.dir="auto";
            confirmation.insertBefore(name,confirmation.querySelector("#accountConfirm"));
          },row);
          content.append(row);
        }
        content.append(make("p","media-status","Сохраняются только завершённые текстовые сообщения и проекты. Черновики, временные чаты и медиа не отправляются."));
        control("historySave","Сохранить текущие переписки",()=>{
          if(abort){report("Дождитесь завершения текущего запроса.");return}
          let data;try{data=validateAccountSnapshot(accountSnapshotForSave())}catch{report("Не удалось подготовить историю.");return}
          if(!data.chats.length&&!data.projects.length){report("Нет переписок для сохранения.");return}
          confirm("Заменить облачную историю текущими текстовыми переписками?",signal=>changeHistory("PUT",data,signal));
        });
        control("historyMerge","Добавить переписки без замены",()=>{
          if(abort||dictationJob){report("Дождитесь завершения текущего запроса.");return}
          let data;try{data=validateAccountSnapshot(accountSnapshotForSave())}catch{report("Не удалось подготовить историю.");return}
          if(!data.chats.length&&!data.projects.length){report("Нет переписок для сохранения.");return}
          const choices=[];
          const selectedData=()=>{
            const chats=choices.filter(({box})=>box.checked).map(({chat})=>chat);
            const all=chats.length===data.chats.length;
            const projectIds=new Set(chats.map(chat=>chat.projectId));
            return {...data,chats,projects:all?data.projects:data.projects.filter(project=>projectIds.has(project.id))};
          };
          confirm("Добавить новые переписки, сохранив облачную историю?",signal=>{
            if(abort||dictationJob){report("Дождитесь завершения текущего запроса.");return}
            const snapshot=selectedData();
            if(!snapshot.chats.length&&!snapshot.projects.length)return;
            return changeHistory("PUT",snapshot,signal,true);
          });
          const target=confirmation,confirmButton=target.querySelector("#accountConfirm");
          const count=make("p","media-status");count.setAttribute("role","status");
          const refresh=()=>{
            const snapshot=selectedData();
            count.textContent=snapshot.chats.length+" / "+data.chats.length;
            confirmButton.disabled=!snapshot.chats.length&&!snapshot.projects.length;
            confirmButton.dataset.accountUnavailable=String(confirmButton.disabled);
          };
          for(const chat of data.chats){
            const label=make("label","media-status"),box=make("input","");
            box.type="checkbox";box.checked=true;box.dataset.historyMergeId=chat.id;
            const title=make("span","",chat.title);title.dir="auto";
            label.append(box,title);target.insertBefore(label,confirmButton);
            choices.push({box,chat});box.addEventListener("change",refresh);
          }
          target.insertBefore(count,confirmButton);refresh();
        });
        const restoreKey=context+":"+record.revision;
        const restored=restoredAccountSnapshots.get(restoreKey);
        const remaining=record.data.chats.filter(chat=>!restored?.chats.has(chat.id));
        const remainingProjects=record.data.projects.filter(project=>!restored?.projects.has(project.id));
        const restore=control("historyRestore","Восстановить переписки",()=>{
          const revision=record?.revision,sessionContext=context;
          if(!authenticated||!sessionContext||!Number.isSafeInteger(revision)||(!remaining.length&&!remainingProjects.length))return;
          const choices=[];
          const selectedIds=()=>choices.filter(({box})=>box.checked).map(({chat})=>chat.id);
          const selectedProjects=()=>projectChoices.filter(({box})=>box.checked).map(({project})=>project.id);
          const projectChoices=[];
          confirm("Добавить копии облачных переписок, не изменяя текущие?",async signal=>{
            if(abort||dictationJob){report("Дождитесь завершения текущего запроса.");return}
            const ids=new Set(selectedIds()),extraProjects=new Set(selectedProjects());
            if(!ids.size&&!extraProjects.size)return;
            const response=await request("/api/account/history","GET",signal,undefined,sessionContext);
            if(!alive||signal.aborted)return;
            if(!authenticated||context!==sessionContext)throw Error("AUTH_REQUIRED");
            const latest=checkedRecord(response.data);
            if(latest.revision!==revision)throw Error("REVISION_CONFLICT");
            const key=sessionContext+":"+revision,prior=restoredAccountSnapshots.get(key)||{chats:new Set(),projects:new Map()};
            const chats=latest.data.chats.filter(chat=>ids.has(chat.id)&&!prior.chats.has(chat.id));
            if(chats.length!==ids.size)throw Error("REVISION_CONFLICT");
            const projectIds=new Set([...extraProjects,...chats.map(chat=>chat.projectId).filter(Boolean)]);
            const selected={...latest.data,chats,projects:latest.data.projects.filter(project=>projectIds.has(project.id))};
            if([...projectIds].some(id=>!selected.projects.some(project=>project.id===id)))throw Error("REVISION_CONFLICT");
            if(abort||dictationJob){report("Дождитесь завершения текущего запроса.");return}
            const projectMap=restoreAccountSnapshot(selected,prior.projects);
            restoredAccountSnapshots.set(key,{chats:new Set([...prior.chats,...ids]),projects:projectMap});
            record=latest;renderData();report("Переписки восстановлены.");
          });
          const target=confirmation,confirmButton=target.querySelector("#accountConfirm");
          const count=make("p","media-status");count.setAttribute("role","status");
          const refresh=()=>{
            const n=selectedIds().length,p=selectedProjects().length;
            count.textContent=n+" / "+remaining.length+" · "+p+" / "+projectChoices.length;
            confirmButton.disabled=n===0&&p===0;confirmButton.dataset.accountUnavailable=String(confirmButton.disabled);
          };
          const addChoice=(item,attribute,collection,key)=>{
            const label=make("label","media-status"),box=make("input","");
            box.type="checkbox";box.checked=true;box.dataset[attribute]=item.id;
            const title=make("span","",item.title??item.name);title.dir="auto";
            label.append(box,title);target.insertBefore(label,confirmButton);
            collection.push({box,[key]:item});box.addEventListener("change",refresh);
          };
          for(const chat of remaining)addChoice(chat,"historyRestoreId",choices,"chat");
          // Projects with pending chats are restored automatically only when
          // a corresponding chat is selected. Empty folders are independent.
          const linked=new Set(remaining.map(chat=>chat.projectId));
          for(const project of remainingProjects)if(!linked.has(project.id))addChoice(project,"historyRestoreProjectId",projectChoices,"project");
          target.insertBefore(count,confirmButton);refresh();
        });
        restore.disabled=!remaining.length&&!remainingProjects.length;
        restore.dataset.accountUnavailable=String(restore.disabled);
        control("historyDelete","Удалить облачную историю",()=>confirm("Удалить сохранённую историю аккаунта? Текущая вкладка не изменится.",signal=>changeHistory("DELETE",undefined,signal)));
      }
      window.KazI18n?.translateRoot?.(content);
    }
    async function checkSession(signal){
      clear();
      const result=await request("/api/account/session","GET",signal);
      if(!alive||signal.aborted)return;
      if(result.data?.authenticated===true&&/^[A-Za-z0-9_-]{43}$/.test(result.context||"")){
        context=result.context;authenticated=true;memoryChatEnabled=result.data.memoryChatEnabled===true;
        if(nextChatMemory&&(!memoryChatEnabled||nextChatMemory.context!==context))nextChatMemory=null;
        if(kind!=="account"){await loadData(signal);return}
        report("Вход подтверждён.");
        control("accountMemory","Память ИИ",()=>openAccountTool("memory"));
        control("accountHistory","Постоянное хранение переписок",()=>openAccountTool("history"));
        control("accountLogout","Выйти",()=>confirm("Выйти из аккаунта?",async s=>{
          const checked=await request("/api/account/session","GET",s);
          if(checked.context!==context||checked.data?.authenticated!==true)throw Error("AUTH_REQUIRED");
          const result=await request("/api/account/logout","POST",s,undefined,context);
          if(!alive||s.aborted)return;
          if(result.data?.authenticated!==false)throw Error("ACCOUNT_UNAVAILABLE");
          nextChatMemory=null;clear();report("Вы вышли из аккаунта.");
        }));
      }else if(result.data?.authenticated===false){
        nextChatMemory=null;report("Войдите через Google.");
        control("accountLogin","Продолжить с Google",()=>confirm("При переходе к Google несохранённые данные вкладки могут быть потеряны.",async s=>{
          const result=await request("/api/account/google/start","POST",s);
          const target=new URL(result.data?.url);
          if(target.origin!=="https://accounts.google.com"||target.pathname!=="/o/oauth2/v2/auth"||target.username||target.password)throw Error("ACCOUNT_UNAVAILABLE");
          if(alive&&!s.aborted)location.assign(target.href);
        }));
      }else throw Error("ACCOUNT_UNAVAILABLE");
      window.KazI18n?.translateRoot?.(content);
    }
    control("accountRefresh","Проверить вход",()=>run(checkSession),panel);
    panel.append(status,content);modal.insertBefore(panel,modal.querySelector(".modal-ok"));
    mediaCleanup=()=>{alive=false;controller?.abort();clear();panel.remove();eyebrow.textContent="В ПЛАНЕ РАЗРАБОТКИ"};
    window.KazI18n?.translateRoot?.(panel);
  }

  function researchReportText(result,labels){
    const lines=[labels.question+": "+result.question,labels.status+": "+labels[result.status]];
    if(result.synthesisUnavailable)lines.push(labels.synthesisUnavailable);
    for(const step of result.steps)lines.push("",labels.query+": "+step.query,labels[step.status]+" ("+step.count+") "+step.sourceIds.map(id=>"["+id+"]").join(" "));
    for(const claim of result.claims)lines.push("",labels[claim.kind]+": "+claim.text+" "+claim.sourceIds.map(id=>"["+id+"]").join(" "));
    for(const source of result.sources)lines.push("","["+source.id+"] "+source.title,source.url,source.snippet);
    return lines.join("\n")+"\n";
  }
  function openResearchTool(mode,initialQuestion=""){
    if(mediaCleanup){const clean=mediaCleanup;mediaCleanup=null;clean()}
    const title=mode==="research"?"Глубокое исследование":mode==="sources"?"Источники информации":"Поиск в интернете";
    const wireMode=mode==="research"?"research":"search";
    featureModal(title,"Подготовьте вопрос и до трёх поисковых запросов. Отправка только после подтверждения и доступности сервиса.");
    const modal=$("#modalOverlay .feature-modal"),eyebrow=modal.querySelector(".eyebrow");eyebrow.textContent="Kaz AI";
    const panel=make("div","media-tool");panel.id="researchTool";
    const field=(id,label,max)=>{
      const el=make("textarea","media-field");el.id=id;el.rows=2;el.maxLength=max;el.dir="auto";el.placeholder=label;el.setAttribute("aria-label",label);return el;
    };
    const question=field("researchQuestion","Вопрос для исследования",2000);
    if(typeof initialQuestion==="string"&&initialQuestion.length<=question.maxLength)question.value=initialQuestion;
    const queryFields=Array.from({length:3},(_,i)=>field("researchQuery"+(i+1),"Поисковый запрос "+(i+1),500));
    const control=(id,label)=>{const el=make("button","session-button",label);el.id=id;el.type="button";return el};
    const prepare=control("researchPrepare","Подтвердить план поиска"),send=control("researchSend","Выполнить поиск"),cancel=control("researchCancel","Отменить");
    const review=make("div","media-status");review.id="researchReview";review.hidden=true;
    const status=make("p","media-status");status.id="researchStatus";status.setAttribute("role","status");
    const results=make("div","media-tool");results.id="researchResults";
    const saveReport=control("researchDownload","Скачать отчёт"),retryFailed=control("researchRetryFailed","Подготовить повтор неудачных запросов");
    const switchReport=control("researchSwitchReport","Предыдущий отчёт");
    const reportView=make("p","media-status");reportView.id="researchReportView";reportView.hidden=true;
    saveReport.hidden=retryFailed.hidden=switchReport.hidden=true;
    send.disabled=true;cancel.hidden=true;
    panel.append(question,...queryFields,prepare,review,send,cancel,status,reportView,results,saveReport,switchReport,retryFailed);
    modal.insertBefore(panel,modal.querySelector(".modal-ok"));
    let alive=true,approval=null,controller=null,lastReport=null,lastRetry=null,previousReport=null,displayedReport=null;
    function displayReport(entry){
      displayedReport=entry;
      results.replaceChildren(...entry.nodes);
      saveReport.hidden=!entry.data.sources.length&&!entry.data.steps.length;
      switchReport.hidden=!previousReport;
      reportView.hidden=!previousReport;
      const older=entry===previousReport;
      switchReport.textContent=uiText(older?"Последний отчёт":"Предыдущий отчёт");
      reportView.textContent=uiText(older?"Предыдущий отчёт":"Последний отчёт")+" · "+uiText(entry.data.synthesisUnavailable?synthesisLabel:statusLabels[entry.data.status]);
    }
    switchReport.addEventListener("click",()=>{
      if(!alive||controller||!lastReport||!previousReport)return;
      displayReport(displayedReport===previousReport?lastReport:previousReport);
    });
    const report=text=>{if(alive)status.textContent=uiText(text)};
    const statusLabels={complete:"Поиск завершён.",partial:"Получен частичный результат.",empty:"Источники не найдены.",unavailable:"Поиск пока недоступен.",ok:"Поиск завершён."};
    const claimLabels={finding:"Вывод",agreement:"Согласие источников",disagreement:"Расхождение источников",uncertainty:"Неопределённость"};
    const synthesisLabel="Синтез отчёта недоступен. Сохранены найденные источники.";
    const reset=()=>{approval=null;review.hidden=true;review.replaceChildren();send.disabled=true;report("")};
    saveReport.addEventListener("click",()=>{
      if(!alive||controller||!displayedReport)return;
      const labels=Object.fromEntries(Object.entries({...statusLabels,...claimLabels,question:"Вопрос для исследования",query:"Поисковый запрос",status:"Статус",synthesisUnavailable:synthesisLabel}).map(([key,value])=>[key,uiText(value)]));
      download(displayedReport===previousReport?"kaz-ai-research-previous.txt":"kaz-ai-research.txt",researchReportText(displayedReport.data,labels),"text/plain;charset=utf-8");
    });
    retryFailed.addEventListener("click",()=>{
      if(!alive||controller||!lastRetry)return;
      const queries=lastRetry.steps.filter(step=>step.status==="unavailable").map(step=>step.query);
      if(!queries.length)return;
      question.value=lastRetry.question;
      queryFields.forEach((field,index)=>{field.value=queries[index]||""});
      reset();question.focus();
    });
    for(const el of [question,...queryFields])el.addEventListener("input",reset);
    function readPlan(){
      const q=question.value.trim();
      if(!q||q.length>2000||q.includes("\0"))return null;
      const queries=[],seen=new Set();
      for(const field of queryFields){
        const value=field.value.trim();if(!value)continue;
        if(value.length>500||/[\x00-\x1f\x7f]/.test(value))return null;
        const key=value.toLowerCase();if(!seen.has(key)){seen.add(key);queries.push(value)}
      }
      return queries.length?{mode:wireMode,question:q,queries,confirmed:true}:null;
    }
    function setBusy(busy){
      for(const el of [question,...queryFields,prepare])el.disabled=busy;
      send.disabled=busy||!approval;cancel.hidden=!busy;saveReport.disabled=retryFailed.disabled=switchReport.disabled=busy;
    }
    // Render only validated source links and plain text, never provider HTML.
    function renderResult(data,plan){
      if(!data||!["complete","partial","empty","unavailable"].includes(data.status)||!Array.isArray(data.sources)||data.sources.length>12)throw Error("Invalid research result");
      if(wireMode==="research"&&!Array.isArray(data.claims))throw Error("Invalid research result");
      const sources=new Map(),fragment=document.createDocumentFragment(),checkedSteps=[],checkedClaims=[];
      const summary=make("p","media-status");summary.id="researchResultQuestion";summary.dir="auto";
      summary.textContent=plan.question;fragment.append(summary);
      for(const item of data.sources){
        if(!item||typeof item.id!=="string"||!/^S(?:[1-9]|1[0-2])$/.test(item.id)||sources.has(item.id)||typeof item.title!=="string"||!item.title.trim()||item.title.length>300||typeof item.snippet!=="string"||item.snippet.length>2000||typeof item.url!=="string"||item.url.length>2048)throw Error("Invalid source");
        let url;try{url=new URL(item.url)}catch{throw Error("Invalid source")}
        if(!["https:","http:"].includes(url.protocol)||url.username||url.password)throw Error("Invalid source");
        sources.set(item.id,{...item,url:url.href});
      }
      const sourceButtons=(ids,attribute)=>{
        const buttons=make("span","");
        for(const id of ids){
          const button=make("button","session-button","["+id+"]");button.type="button";button.dataset[attribute]=id;
          button.setAttribute("aria-label","["+id+"] "+sources.get(id).title);
          button.addEventListener("click",()=>{
            if(!alive||!button.isConnected)return;
            const target=results.querySelector('[data-research-source="'+id+'"]');
            if(target){target.focus({preventScroll:true});target.scrollIntoView({block:"nearest"})}
          });
          buttons.append(button,document.createTextNode(" "));
        }
        return buttons;
      };
      // Show the outcome of each confirmed query, never provider HTML.
      if(data.steps!==undefined){
        if(!Array.isArray(data.steps)||data.steps.length!==plan.queries.length)throw Error("Invalid research steps");
        const labels={ok:"Поиск завершён.",empty:"Источники не найдены.",unavailable:"Поиск пока недоступен."};
        for(const [index,step] of data.steps.entries()){
          if(!step||step.query!==plan.queries[index]||!Object.hasOwn(labels,step.status)||!Number.isInteger(step.count)||step.count<0||step.count>8||(step.status==="ok")!==(step.count>0))throw Error("Invalid research step");
          const row=make("div","media-status");
          row.dataset.researchStep=step.status;
          row.append(make("p","",step.query),make("span","",uiText(labels[step.status])+" ("+step.count+")"));
          if(step.sourceIds!==undefined){
            if(!Array.isArray(step.sourceIds)||step.sourceIds.length>step.count||new Set(step.sourceIds).size!==step.sourceIds.length||step.sourceIds.some(id=>!sources.has(id)))throw Error("Invalid research step sources");
            row.append(sourceButtons(step.sourceIds,"researchQuerySource"));
          }
          checkedSteps.push({query:step.query,status:step.status,count:step.count,sourceIds:[...(step.sourceIds||[])]});
          fragment.append(row);
        }
      }
      const claims=data.claims??[];
      if(!Array.isArray(claims)||claims.length>30)throw Error("Invalid research claims");
      if((data.status==="empty"||data.status==="unavailable")&&(sources.size||claims.length))throw Error("Invalid research status");
      for(const claim of claims){
        if(!claim||typeof claim.text!=="string"||!claim.text.trim()||claim.text.length>2000||!["finding","agreement","disagreement","uncertainty"].includes(claim.kind)||!Array.isArray(claim.sourceIds)||!claim.sourceIds.length||claim.sourceIds.length>12||claim.sourceIds.some(id=>!sources.has(id)))throw Error("Invalid research claim");
        const unique=[...new Set(claim.sourceIds)];
        if(["agreement","disagreement"].includes(claim.kind)&&unique.length<2)throw Error("Invalid comparison");
        const row=make("div","media-status");
        row.dataset.researchClaim=claim.kind;
        row.append(make("p","",uiText(claimLabels[claim.kind])),make("p","chat-media-content",claim.text),sourceButtons(unique,"researchCitation"));fragment.append(row);
        checkedClaims.push({kind:claim.kind,text:claim.text,sourceIds:unique});
      }
      for(const [id,source] of sources){
        const row=make("div","media-status"),link=make("a","", "["+id+"] "+source.title);
        link.href=source.url;link.target="_blank";link.rel="noopener noreferrer";link.referrerPolicy="no-referrer";
        row.dataset.researchSource=id;row.tabIndex=-1;
        row.append(link,make("p","chat-media-content",source.snippet));fragment.append(row);
      }
      const synthesisUnavailable=data.code==="SYNTHESIS_UNAVAILABLE"&&data.status==="partial";
      lastRetry={question:plan.question,steps:checkedSteps};
      retryFailed.hidden=!checkedSteps.some(step=>step.status==="unavailable");
      // A failed retry must not erase previously verified evidence or its export.
      if(data.status==="unavailable"&&(lastReport?.data.sources.length||previousReport?.data.sources.length)){
        report("Поиск недоступен. Предыдущий отчёт сохранён.");
        return;
      }
      const checked={question:plan.question,status:data.status,steps:checkedSteps,claims:checkedClaims,sources:[...sources.values()],synthesisUnavailable};
      // Keep one earlier evidence-bearing report independently of the latest.
      // Source IDs are scoped to their own DOM and export, never merged.
      if(lastReport?.data.sources.length&&JSON.stringify(lastReport.data)!==JSON.stringify(checked))previousReport=lastReport;
      lastReport={data:checked,nodes:Array.from(fragment.childNodes)};
      displayReport(lastReport);
      report(synthesisUnavailable?synthesisLabel:statusLabels[data.status]);
    }
    prepare.addEventListener("click",()=>{
      if(!alive||controller)return;
      approval=readPlan();
      if(!approval){reset();report("Введите вопрос и хотя бы один поисковый запрос.");return}
      review.replaceChildren(make("p","",approval.question),...approval.queries.map(q=>make("p","",q)));
      review.hidden=false;send.disabled=false;
      report("План подтверждён. Данные пока не отправлены.");
    });
    cancel.addEventListener("click",()=>controller?.abort());
    send.addEventListener("click",async()=>{
      if(!alive||controller||!approval)return;
      const plan=readPlan();if(!plan||JSON.stringify(plan)!==JSON.stringify(approval)){reset();return}
      if(!allowRemote()){report("В автономном предпросмотре ИИ недоступен.");return}
      const attempt=new AbortController();controller=attempt;setBusy(true);report("Обработка...");
      let timer=setTimeout(()=>attempt.abort(),150000);
      try{
        // GET sends no user content. A missing route, HTML, or a negative
        // capability response must never result in a POST with private text.
        const capabilities=await mediaAwait(fetch("/api/research",{method:"GET",credentials:"same-origin",cache:"no-store",redirect:"error",headers:{accept:"application/json"},signal:attempt.signal}),attempt.signal);
        if(!capabilities.ok||!/^application\/json(?:\s*;|$)/i.test(capabilities.headers.get("content-type")||"")){report("Поиск пока недоступен.");return}
        const enabled=await mediaResponse(capabilities,attempt.signal);
        if(enabled?.enabled!==true||!Array.isArray(enabled.modes)||!enabled.modes.includes(wireMode)){report("Поиск пока недоступен.");return}
        if(!alive||attempt.signal.aborted||controller!==attempt)return;
        const response=await mediaAwait(fetch("/api/research",{method:"POST",credentials:"same-origin",cache:"no-store",redirect:"error",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify(plan),signal:attempt.signal}),attempt.signal);
        if(!/^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type")||""))throw Error("Invalid response");
        const data=await mediaResponse(response,attempt.signal);
        if(!alive||attempt.signal.aborted||controller!==attempt)return;
        if(!response.ok&&!(response.status===502&&data?.code==="SYNTHESIS_UNAVAILABLE"&&data.status==="partial")&&!(response.status===503&&data?.status==="unavailable"))throw Error("Research unavailable");
        renderResult(data,plan);
      }catch{if(alive)report(attempt.signal.aborted?"Запрос отменён.":"Поиск пока недоступен.")}
      finally{clearTimeout(timer);if(controller===attempt){controller=null;if(alive)setBusy(false)}}
    });
    mediaCleanup=()=>{alive=false;controller?.abort();approval=null;lastReport=null;lastRetry=null;previousReport=null;displayedReport=null;question.value="";for(const el of queryFields)el.value="";results.replaceChildren();panel.remove();eyebrow.textContent="В ПЛАНЕ РАЗРАБОТКИ"};
    window.KazI18n?.translateRoot?.(panel);
  }

  // Local conservative recommendation only. Multiple matching actions require
  // explicit selection; a recommendation never starts inference or uploads.
  function recommendTask(text){
    const raw=String(text).normalize("NFKC").toLocaleLowerCase().trim();
    if(!raw||raw.length>2000)return null;
    // Quoted examples are not commands. Negated tool
    // instructions need an explicit choice rather than a guessed recommendation.
    const q=raw.replace(/«[^»]*»|“[^”]*”|"[^"]*"|`[^`]*`/gu," ");
    if(/(?:^|[^\p{L}\p{N}])(?:не\s+(?:надо\s+|нужно\s+)?(?:нарисуй|рисуй|создавай|сгенерируй|генерируй|отредактируй|редактируй|анализируй|расшифровывай|ищи|поищи|проводи|найди|подбирай)|(?:don't|do not|never)\s+(?:draw|create|generate|edit|modify|analy[sz]e|transcribe|search|conduct|find)|(?:сурет\s+салма|суретті\s+өңдеме|интернеттен\s+іздеме|терең\s+зерттеу\s+жасама|дереккөздерді\s+таппа))(?=$|[^\p{L}\p{N}])/u.test(q))return null;
    const matches=[];
    if(/(?:^|[^\p{L}\p{N}])(?:нарисуй|сгенерируй\s+(?:изображение|картинку|иллюстрацию)|создай\s+(?:изображение|картинку)|draw\s+(?:an?\s+)?(?:image|picture|illustration)|(?:generate|create)\s+(?:an?\s+)?(?:image|picture|illustration|photo)|сурет\s+сал|сурет\s+жаса)(?=$|[^\p{L}\p{N}])/u.test(q))matches.push("image");
    if(/(?:^|[^\p{L}\p{N}])(?:проанализируй\s+(?:фото|фотографию|изображение)|опиши\s+(?:фото|фотографию|изображение)|analy[sz]e\s+(?:(?:this|the|an?)\s+)?(?:photo|image|picture)|describe\s+(?:(?:this|the|an?)\s+)?(?:photo|image|picture)|суретті\s+талда|фотосуретті\s+сипатта)(?=$|[^\p{L}\p{N}])/u.test(q))matches.push("photo");
    if(/(?:^|[^\p{L}\p{N}])(?:расшифруй\s+(?:аудио|запись|речь)|аудио\s+в\s+текст|transcribe\s+(?:(?:this|the|an?)\s+)?(?:audio|recording|speech)|speech\s+to\s+text|аудионы\s+мәтінге\s+айналдыр|дыбысты\s+мәтінге\s+айналдыр)(?=$|[^\p{L}\p{N}])/u.test(q))matches.push("audio");
    if(/(?:^|[^\p{L}\p{N}])(?:отредактируй\s+(?:фото|фотографию|изображение|картинку)|измени\s+(?:фото|фотографию|изображение|картинку)|edit\s+(?:(?:this|the|an?)\s+)?(?:photo|image|picture)|modify\s+(?:(?:this|the|an?)\s+)?(?:photo|image|picture)|суретті\s+өңде|фотосуретті\s+өзгерт)(?=$|[^\p{L}\p{N}])/u.test(q))matches.push("edit");
    if(/(?:^|[^\p{L}\p{N}])(?:найди\s+в\s+интернете|поищи\s+в\s+интернете|search\s+(?:the\s+)?(?:web|internet)|интернеттен\s+ізде)(?=$|[^\p{L}\p{N}])/u.test(q))matches.push("search");
    if(/(?:^|[^\p{L}\p{N}])(?:проведи\s+глубокое\s+исследование|сделай\s+глубокое\s+исследование|(?:conduct|do)\s+(?:a\s+)?deep\s+research|терең\s+зерттеу\s+жаса)(?=$|[^\p{L}\p{N}])/u.test(q))matches.push("research");
    if(/(?:^|[^\p{L}\p{N}])(?:найди\s+источники|подбери\s+источники|find\s+(?:reliable\s+)?sources|дереккөздерді\s+тап)(?=$|[^\p{L}\p{N}])/u.test(q))matches.push("sources");
    return matches.length===1?matches[0]:matches.length>1?null:"chat";
  }
  function openModelChooser(automatic){
    if(mediaCleanup){const clean=mediaCleanup;mediaCleanup=null;clean()}
    featureModal(automatic?"Автоматический выбор ИИ":"Выбор модели ИИ",automatic?
      "Выберите тип задачи. Подходящая модель назначается автоматически; запрос отправляется только после вашего подтверждения.":
      "Выберите одну из уже подключённых моделей для подходящей задачи. Для обычного чата доступна одна текстовая модель.");
    const modal=$("#modalOverlay .feature-modal"),eyebrow=modal.querySelector(".eyebrow");eyebrow.textContent="Kaz AI";
    const panel=make("div","media-tool");panel.id="modelChooser";
    let alive=true;
    const models=[
      ["chat","GPT-OSS 120B","Обычный чат с GPT-OSS",null],
      ["photo","Gemma 4","Прикрепить фотографию","photo"],
      ["image","FLUX.1 schnell","Создать изображение","image"],
      ["audio","Whisper large-v3 turbo","Аудиозапись","audio"]
    ];
    if(automatic)models.push(["edit",null,"Подготовить редактирование","edit"],["search",null,"Поиск в интернете","search"],["research",null,"Глубокое исследование","research"],["sources",null,"Источники информации","sources"]);
    if(!automatic){
      const active=make("p","media-status");active.id="activeTextModel";active.setAttribute("role","status");
      active.textContent=uiText("Текущая модель чата:")+" "+(selectedTextModel==="gpt-oss-120b"?"GPT-OSS 120B":uiText("Авто")+" · GPT-OSS 120B");
      const resetModel=make("button","session-button","Авто");resetModel.id="resetTextModel";resetModel.type="button";resetModel.disabled=selectedTextModel!=="gpt-oss-120b";
      resetModel.addEventListener("click",()=>{if(!alive||!resetModel.isConnected)return;selectedTextModel="auto";active.textContent=uiText("Текущая модель чата:")+" "+uiText("Авто")+" · GPT-OSS 120B";resetModel.disabled=true});
      panel.append(active,resetModel);
    }
    let taskInput=null,recommendation=null;
    if(automatic){
      taskInput=make("textarea","media-field");taskInput.id="autoTaskInput";taskInput.rows=3;taskInput.maxLength=2000;taskInput.dir="auto";
      taskInput.placeholder=uiText("Введите текст запроса.");taskInput.setAttribute("aria-label",taskInput.placeholder);
      const draft=composeText();if(draft.length<=2000)taskInput.value=draft;
      const hint=make("p","media-status");hint.id="autoTaskRecommendation";hint.setAttribute("role","status");
      const refresh=()=>{
        recommendation=recommendTask(taskInput.value);
        const model=models.find(row=>row[0]===recommendation);
        hint.textContent=model?(model[1]?uiText("Рекомендуемая модель:")+" "+model[1]:uiText(model[2])):uiText("Выберите тип задачи.");
        for(const button of panel.querySelectorAll("[data-model-task]")){
          if(button.dataset.modelTask===recommendation)button.setAttribute("aria-describedby",hint.id);
          else button.removeAttribute("aria-describedby");
        }
      };
      taskInput.addEventListener("input",refresh);panel.append(taskInput,hint);
      // The choice remains explicit; initial text is never submitted.
      queueMicrotask(()=>{if(alive)refresh()});
    }
    for(const [task,name,label,kind] of models){
      const button=make("button","session-button");button.type="button";button.dataset.modelTask=task;
      const first=make("strong","",automatic?label:name);button.append(first);
      if(name){const second=make("span","",automatic?name:label);button.append(document.createTextNode(" · "),second)}
      button.addEventListener("click",()=>{
        if(!alive||!button.isConnected)return;
        const draft=automatic?taskInput?.value:composeText();
        const suggestedText=typeof draft==="string"&&draft.length<=2000&&task===recommendTask(draft)?draft:"";
        closeModal();
        const model=automatic?"auto":({chat:"gpt-oss-120b",photo:"gemma-4",image:"flux-1-schnell",audio:"whisper-large-v3-turbo"})[task];
        if(kind==="search"||kind==="research"||kind==="sources"){openResearchTool(kind,suggestedText||"");return}
        if(kind){openMediaTool(kind,{model,...(["image","photo","edit"].includes(task)&&suggestedText?{prompt:suggestedText}:{})});return}
        selectedTextModel=model;
        showScreen(selected()?"chat":"welcome");
        const composer=$("#messageInput");
        if(suggestedText&&!composer.value){composer.value=suggestedText;composer.dispatchEvent(new Event("input",{bubbles:true}))}
        composer.focus();
      });
      panel.append(button);
    }
    modal.insertBefore(panel,modal.querySelector(".modal-ok"));
    mediaCleanup=()=>{alive=false;panel.remove();eyebrow.textContent="В ПЛАНЕ РАЗРАБОТКИ"};
    window.KazI18n?.translateRoot?.(panel);
  }
  showFeature=function(key){
    if(key==="mic"||key==="tool-32"){void toggleComposerDictation();return}
    cancelComposerDictation();
    if(["memory","tool-39","tool-51","tool-52"].includes(key)){openAccountTool(key==="tool-52"?"history":key==="tool-51"?"account":"memory");return}
    if(["tool-17","tool-18","tool-19"].includes(key)){openResearchTool(key==="tool-19"?"research":key==="tool-18"?"sources":"search");return}
    if(key==="tool-20"||key==="tool-21"){openModelChooser(key==="tool-21");return}
    const mediaKind=({file:"file",photo:"photo","image-create":"image",audio:"audio","tool-27":"file","tool-28":"photo","tool-29":"image","tool-30":"edit","tool-34":"voice","tool-35":"audio","tool-36":"video"})[key];
    if(key==="tool-31"){openImageDownloads();return}
    if(mediaKind){openMediaTool(mediaKind);return}
    if(key==="tool-37"){openExportTool();return}
    if(key==="tool-33"){openSpeechTool();return}
    if(key==="tool-38"){openSideEditor();return}
    if(key.startsWith("tool-")){
      const number=Number(key.slice(5)),chat=selected();
      if(number===1){sessionNewChat();return}
      if(number===2||number===3){showScreen("history");if(number===3)$("#historySearch").focus();return}
      if([4,5,6,9,13].includes(number)){
        if(!chat){showScreen("history");notify("Сначала создайте чат.");return}
        const lastAssistant=[...chat.messages].reverse().find(m=>m.role==="assistant");
        if(number===4){
          if(!chat.temporary)revealHistoryAction(chat,"rename-chat");
          return handle("rename-chat",chat.id);
        }
        if(number===5)return handle("delete-chat",chat.id);
        if(number===6){
          if(chat.temporary){notify(uiText("Временные чаты нельзя закреплять в истории."));return}
          // A Tools card must show the result of its action: the pin changes
          // inside History, which was otherwise hidden behind Tools.
          revealHistoryAction(chat,"pin-chat");
          handle("pin-chat",chat.id);
          return;
        }
        if(number===9){
          showScreen("chat");
          if(composerComposing){$("#messageInput").focus();return}
          if(abort){
            notify(uiText("Дождитесь завершения текущего запроса."));
            $("#sessionStop").focus({preventScroll:true});
            return;
          }
          if(chat.messages.at(-1)?.role==="user")return handle("retry-request");
          if(lastAssistant&&!lastAssistant.localGreeting)return handle("retry-answer",lastAssistant.id);
          notify(lastAssistant?"Нет ответа ИИ для повторной генерации.":"Сначала напишите сообщение.");return;
        }
        if(number===13){
          showScreen("chat");
          const up=Array.from(document.querySelectorAll('#chatMessages [data-session="rate-up"]')).at(-1);
          if(!up){
            notify(uiText("Пока нет ответа ИИ для оценки."));
            $("#messageInput").focus();
            return;
          }
          // Reopen the selected rating when one already exists; do not imply a new vote.
          const target=up.parentElement.querySelector('[aria-pressed="true"]')||up;
          target.scrollIntoView({block:"center",behavior:"instant"});
          target.focus({preventScroll:true});
          return;
        }
        notify("Сначала напишите сообщение.");return;
      }
      if(number===7){showScreen("projects");return}
      if(number===10){
        if(abort){
          // Reveal the conversation before cancelling so Retry and status are visible.
          showScreen(selected()?"chat":"welcome");
          stopActiveRequest();
        }else notify("Сейчас нет активного ответа.");
        return;
      }
      if(number===15){sessionNewChat(false);return}
      if(number===16){
        // The reasoning menu lives in the composer, hidden on the Tools screen.
        // Reveal the current conversation (or new-chat composer) before opening it.
        showScreen(selected()?"chat":"welcome");
        togglePopover("reason");
        $("#reasonToggle").focus();
        return;
      }
      if([22,23,24].includes(number)){openTextHelper(number);return}
      if(number===25){showCalculator();return}
      if(number===40)return handle("instructions");
      if(number===41){window.KazInternalSettings?.open("general");$("#sessionTemporary").focus();return}
      if(number===42){toggleTheme();return}
      if(number===43){
        // The tool card becomes hidden behind a menu. Focus the visible trigger.
        togglePopover("language",$("#languageToggle"));
        $("#languageToggle").focus();
        return;
      }
      if(number===44){
        window.KazInternalSettings?.open("appearance");
        togglePopover("font");
        $("#fontToggle").focus();
        return;
      }
      if(number===45)return handle("export");
    }
    if(key==="tool-25"){showCalculator();return}
    if(key==="export"){handle("export");return}
    if(key==="instructions"){handle("instructions");return}
    if(key==="projects"){showScreen("projects");handle("new-project");return}
    baseShowFeature(key);
  };
  showScreen=function(name){
    if(name!==state.screen)cancelComposerDictation();
    if(name!=="chat")rememberReadingPosition();
    const viewport=$("#mainContent");
    if(state.screen==="history"||state.screen==="projects")listPositions.set(state.screen,viewport.scrollTop);
    if(mediaCleanup&&name!==state.screen)closeModal();
    if(!["chat","welcome"].includes(name)||name!==state.screen&&editorOpen)closeSideEditor();
    baseShowScreen(name);
    updateComposerViewport();
    // The composer may have been measured while hidden in settings/tools.
    // Restore the actual visible dimensions, then the conversation position.
    if(name==="chat"||name==="welcome"){resizeInput();measureLongPrompts()}
    // Status and Retry belong to the current conversation, not Settings or Projects.
    const banner=$("#statusBanner"),retry=$("#sessionRetry");
    // Restore the current chat's status even when it is informational and has
    // no Retry button (for example the offline standalone preview notice).
    if(name==="chat")banner.hidden=!banner.textContent;
    if(retry)retry.hidden=name!=="chat"||!statusRetryable;
    if(name==="chat")restoreReadingPosition();
    if(name==="projects")renderSessionProjects();
    if(listPositions.has(name))viewport.scrollTop=listPositions.get(name);
  };
  const previousAccountAction=handleAction;
  handleAction=function(action,trigger){
    if(action==="open-profile"||action==="google-demo")cancelComposerDictation();
    if(action==="google-demo"&&allowRemote()){closeGoogle();openAccountTool("account");return}
    return previousAccountAction(action,trigger);
  };
  newChat=function(){sessionNewChat(false)};
  submitMessage=sendMessage;
  renderHistory();renderChat();renderTools();
  setup();renderComposerDictation();
  window.KazSession={dictationTiming:()=>lastDictationTiming?{...lastDictationTiming}:null,usageSnapshot:()=>({requestsAttempted,requestsSucceeded,requestsFailed,requestsStopped}),snapshot:()=>({
    threads:threads.map(c=>({id:c.id,title:c.title,messages:c.messages.length,pinned:c.pinned,temporary:c.temporary,projectId:c.projectId})),
    projects:projects.map(p=>({id:p.id,name:p.name})),active:current,draftCount:drafts.size
  }),compute,sendMessage,captureTextLayout,refreshTextLayout,preserveSidebarReading,refreshRequestBudget:()=>{refreshSessionDialog();refreshRetryControls()},refreshLocale:()=>{
    renderComposerDictation();
    renderHistory();
    renderSessionProjects();
    // The Stop/Retry and temporary-chat controls are created after the
    // initial i18n pass. Update them in place, never rerender the AI stream.
    for(const [selector,key] of [["#sessionStop","Остановить"],["#sessionRetry","Повторить запрос"]]){
      const control=$(selector);if(control)control.textContent=uiText(key);
    }
    // Merged settings text is owned by the i18n walker; do not replace its original labels.
    refreshExportSummary();refreshInstructionsSummary();refreshSessionDialog();
    for(const group of document.querySelectorAll("#chatMessages .session-message-actions")){
      group.setAttribute("aria-label",uiText("Действия с ответом"));
      group.setAttribute("aria-description",uiText("Оценки действуют только в этой вкладке."));
    }
    for(const [action,key] of [["rate-up","Положительная оценка ответа"],["rate-down","Отрицательная оценка ответа"]]){
      for(const control of document.querySelectorAll('#chatMessages [data-session="'+action+'"]')){
        control.setAttribute("aria-label",uiText(key));control.title=uiText(key);
      }
    }
    for(const control of document.querySelectorAll('#chatMessages [data-session="retry-answer"]')){
      control.textContent=uiText("Повторить ответ");
    }
    refreshRetryControls();
    for(const [action,label] of [["copy-answer","Скопировать текст"],["download-answer","Скачать ответ"],["speak-answer","Озвучить ответ"],["edit-side-answer","Открыть в редакторе"],["refine-tool-answer","Уточнить результат"]])
      for(const control of document.querySelectorAll('#chatMessages [data-session="'+action+'"]'))control.textContent=uiText(label);
    for(const level of document.querySelectorAll("#chatMessages .session-answer-effort")){
      const reason=REASONS[level.dataset.effort];if(reason)level.textContent=uiText("Выбранный уровень рассуждения")+": "+uiText(reason.name);
    }
    const editor=editorOpen?.panel;
    if(editor){editor.setAttribute("aria-label",uiText("Редактор рядом с чатом"));editor.querySelector("h2").textContent=uiText("Редактор рядом с чатом");editor.querySelector("#chatEditorClose").textContent=uiText("Закрыть");editor.querySelector("#chatEditorApply").textContent=uiText("Вставить в сообщение");editor.querySelector("#chatEditorDownload").textContent=uiText("Скачать");editor.querySelector("#chatEditorExport").textContent=uiText("Экспорт документа");editor.querySelector("#chatEditorText").setAttribute("aria-label",uiText("Текст редактора"));editor.querySelector(".chat-editor-hint").textContent=uiText("Черновик хранится только в этой вкладке. Исходный ответ не изменяется.");const load=editor.querySelector("#chatEditorLoad");if(load)load.textContent=uiText("Заменить черновик выбранным ответом")}
    renderMediaResults(selected());
    refreshIncompleteNotice(incompleteBubble);
    // Existing long prompts retain their expansion and original text while
    // Show more / Show less follows the newly selected interface language.
    updateLongPromptButtons();
    for(const control of document.querySelectorAll("#chatMessages .answer-code-copy"))control.refreshCopyLabel?.();
    window.KazFormat?.refreshLabels?.($("#chatMessages"));
  }};
})();
