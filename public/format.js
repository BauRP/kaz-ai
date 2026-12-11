"use strict";
/* Kaz AI rich-answer parser. Build DOM nodes, never execute model-provided HTML. */
(function(){
  const bt=String.fromCharCode(96);
  const node=(tag,css="")=>{const el=document.createElement(tag);if(css)el.className=css;return el};
  const text=(p,v)=>p.append(document.createTextNode(v));
  function safeUrl(href){
    try{
      const url=new URL(href,location.href);
      return href.startsWith("//")||!["https:","http:"].includes(url.protocol)?null:url.href;
    }catch{return null}
  }
  function linkDestination(source,start){
    let depth=0,value="";
    const limit=Math.min(source.length,start+700);
    for(let i=start;i<limit;i++){
      const ch=source[i];
      if(ch==="\\"&&"()\\".includes(source[i+1]||"")&&i+1<limit){value+=source[++i];continue}
      if(ch==="("){depth++;value+=ch;continue}
      if(ch===")"){if(depth===0)return {value:value.trim(),end:i};depth--;value+=ch;continue}
      value+=ch;
    }
    return null;
  }
  function mathValue(input){
    const map={cdot:"·",times:"×",div:"÷",leq:"≤",geq:"≥",neq:"≠",approx:"≈",
      infty:"∞",pi:"π",alpha:"α",beta:"β",theta:"θ",sum:"∑",prod:"∏",
      to:"→",Rightarrow:"⇒",ldots:"…",in:"∈"};
    const sup={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","n":"ⁿ","i":"ⁱ","+":"⁺","-":"⁻"};
    const sub={"0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","i":"ᵢ","n":"ₙ"};
    return String(input).trim()
      .replace(/\\(?:displaystyle|textstyle|scriptstyle|scriptscriptstyle)\b\s*/g,"")
      .replace(/\\(?:dfrac|tfrac|frac)\s*\{\s*([+-]?\d+)\s*\}\s*\{\s*([+-]?\d+)\s*\}/g,"$1/$2")
      .replace(/\\(?:dfrac|tfrac|frac)\s*\{([^{}]{1,100})\}\s*\{([^{}]{1,100})\}/g,"($1) ⁄ ($2)")
      .replace(/\\sqrt\s*\{([^{}]{1,100})\}/g,"√($1)")
      .replace(/\\([A-Za-z]+)/g,(v,k)=>map[k]||v)
      .replace(/\^\{([0-9+ni-]{1,12})\}|\^([0-9+ni-])/g,(m,a,b)=>[...(a||b)].map(x=>sup[x]||x).join(""))
      .replace(/_\{([0-9in]{1,12})\}|_([0-9in])/g,(m,a,b)=>[...(a||b)].map(x=>sub[x]||x).join(""))
      .replace(/\\[,;!]/g," ");
  }
  function math(s,display=false){const el=node(display?"div":"span",display?"answer-math answer-math-block":"answer-math");el.textContent=mathValue(s);el.title=s;return el}
  function inline(p,s,depth=0){
    s=String(s);let i=0,plain="";
    // Cache the next closing delimiter, including an absent delimiter. A long
    // run of unmatched openers must not rescan the remaining text each time.
    let nextLink=-2,nextMath=-2;
    const flush=()=>{if(plain){text(p,plain);plain=""}};
    function pair(open,close,tag){
      if(!s.startsWith(open,i))return false;
      const end=s.indexOf(close,i+open.length);
      if(end<0||end===i+open.length)return false;
      flush();const el=node(tag);
      if(depth<3)inline(el,s.slice(i+open.length,end),depth+1);
      else el.textContent=s.slice(i+open.length,end);
      p.append(el);i=end+close.length;return true;
    }
    while(i<s.length){
      if(s.startsWith("\\(",i)){
        if(nextMath!==-1&&nextMath<i+2)nextMath=s.indexOf("\\)",i+2);
        const end=nextMath;
        if(end>i+2){flush();p.append(math(s.slice(i+2,end)));i=end+2;continue}
      }
      if(s[i]==="$"&&s[i+1]!=="$"&&!/\s/u.test(s[i+1]||" ")){
        let end=i+1;
        while((end=s.indexOf("$",end))>=0){
          let slashes=0;for(let j=end-1;j>=0&&s[j]==="\\";j--)slashes++;
          if(slashes%2===0)break;end++;
        }
        // Currency such as "$10 and $20" is ordinary text, not a formula.
        if(end>i+1&&end-i<1600&&!/\s/u.test(s[end-1])&&!/\d/u.test(s[end+1]||"")&&!/^\d[\d.,]*(?:\s|$)/u.test(s.slice(i+1,end))){flush();p.append(math(s.slice(i+1,end)));i=end+1;continue}
      }
      if(s[i]===bt){
        // Match the entire delimiter, so code containing a literal backtick
        // can be represented by a longer Markdown delimiter.
        let openEnd=i+1;
        while(s[openEnd]===bt)openEnd++;
        const length=openEnd-i;
        let end=s.indexOf(bt,openEnd);
        while(end>=0){
          let closeEnd=end+1;
          while(s[closeEnd]===bt)closeEnd++;
          if(closeEnd-end===length){
            flush();const c=node("code","answer-inline-code");
            let value=s.slice(openEnd,end);
            if(value.startsWith(" ")&&value.endsWith(" ")&&value.trim())value=value.slice(1,-1);
            c.textContent=value;p.append(c);i=closeEnd;break;
          }
          end=s.indexOf(bt,closeEnd);
        }
        if(end>=0)continue;
        plain+=s.slice(i,openEnd);i=openEnd;continue;
      }
      if(s[i]==="["&&depth<3){
        if(nextLink!==-1&&nextLink<i+1)nextLink=s.indexOf("](",i+1);
        const m=nextLink,destination=m>i+1&&m-i<700?linkDestination(s,m+2):null;
        if(destination?.value&&destination.end-i<700){
          const url=safeUrl(destination.value);
          if(url){flush();const a=node("a");a.href=url;a.target="_blank";a.rel="noopener noreferrer nofollow";inline(a,s.slice(i+1,m),depth+1);p.append(a);i=destination.end+1;continue}
        }
      }
      if(pair("**","**","strong")||pair("~~","~~","del")||pair("*","*","em"))continue;
      if(s[i]==="\\"&&i+1<s.length&&"*_[]()\\$`~!#".includes(s[i+1])){plain+=s[i+1];i+=2;continue}
      plain+=s[i++];
    }
    flush();
  }
  const head=l=>/^\s{0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/.exec(l);
  const fence=l=>{
    const match=new RegExp("^ {0,3}("+bt+"{3,}|~{3,})(.*)$").exec(l);
    return match&&(match[1][0]!==bt||!match[2].includes(bt))?match:null;
  };
  const rule=l=>/^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(l);
  const item=l=>/^\s{0,6}(?:[-*+]\s+|\d+[.)]\s+)/.test(l);
  function cells(l){
    const x=l.trim(),values=[];
    let value="",startBoundary=false,endBoundary=false;
    // A backslash escapes a pipe only when it is not itself escaped.
    // Preserve literal pipes inside matched inline-code delimiters as well.
    for(let i=0;i<x.length;){
      if(x[i]==="\\"){
        let end=i+1;while(x[end]==="\\")end++;
        const count=end-i;
        if(x[end]==="|"&&count%2===1){
          value+="\\".repeat(count-1)+"|";i=end+1;continue;
        }
        value+=x.slice(i,end);i=end;continue;
      }
      if(x[i]===bt){
        let end=i+1;while(x[end]===bt)end++;
        const length=end-i;let close=x.indexOf(bt,end),matched=false;
        while(close>=0){
          let after=close+1;while(x[after]===bt)after++;
          if(after-close===length){
            value+=x.slice(i,after);i=after;matched=true;break;
          }
          close=x.indexOf(bt,after);
        }
        if(matched)continue;
        value+=x.slice(i,end);i=end;continue;
      }
      if(x[i]==="|"){
        if(i===0)startBoundary=true;
        if(i===x.length-1)endBoundary=true;
        values.push(value.trim());value="";i++;continue;
      }
      value+=x[i++];
    }
    values.push(value.trim());
    if(startBoundary)values.shift();
    if(endBoundary)values.pop();
    return values;
  }
  function separator(l){const c=cells(l);return c.length>=2&&c.every(x=>/^:?-{3,}:?$/.test(x))}
  function code(lang,value,options,closed){
    const section=node("section","answer-code-block"),bar=node("div","answer-code-toolbar"),title=node("span"),button=node("button","answer-code-copy");
    title.textContent=lang||window.KazI18n?.translate?.("Код")||"Код";button.type="button";
    if(!lang)title.dataset.formatLabel="Код";
    const copyLabels=()=>({
      en:["Copy code","Copied","Unavailable","Copy failed"],
      kk:["Кодты көшіру","Көшірілді","Қолжетімсіз","Көшіру қатесі"],
      ru:["Копировать код","Скопировано","Недоступно","Ошибка копирования"],
      pt:["Copiar código","Copiado","Indisponível","Falha ao copiar"],
      es:["Copiar código","Copiado","No disponible","Error al copiar"],
      fr:["Copier le code","Copié","Indisponible","Échec de la copie"],
      ar:["نسخ الرمز","تم النسخ","غير متاح","فشل النسخ"],
      zh:["复制代码","已复制","不可用","复制失败"],
      ko:["코드 복사","복사됨","사용할 수 없음","복사 실패"],
      ja:["コードをコピー","コピーしました","利用不可","コピー失敗"],
      de:["Code kopieren","Kopiert","Nicht verfügbar","Kopieren fehlgeschlagen"],
      it:["Copia codice","Copiato","Non disponibile","Copia non riuscita"],
      tr:["Kodu kopyala","Kopyalandı","Kullanılamıyor","Kopyalama başarısız"],
      pl:["Kopiuj kod","Skopiowano","Niedostępne","Błąd kopiowania"],
      hi:["कोड कॉपी करें","कॉपी हुआ","उपलब्ध नहीं","कॉपी विफल"],
      vi:["Sao chép mã","Đã sao chép","Không khả dụng","Sao chép thất bại"],
      id:["Salin kode","Disalin","Tidak tersedia","Gagal menyalin"]
    })[window.KazI18n?.language||"ru"]||["Copy code","Copied","Unavailable","Copy failed"];
    let copyState=0,copyPending=false;
    const refreshCopy=()=>{button.textContent=copyLabels()[copyState];button.setAttribute("aria-label",copyLabels()[copyState])};
    button.refreshCopyLabel=refreshCopy;
    refreshCopy();
    const canCopy=()=>button.isConnected&&section.contains(button)&&(typeof options.canCopy!=="function"||options.canCopy());
    button.addEventListener("click",async()=>{
      if(copyPending||!canCopy())return;
      if(!navigator.clipboard?.writeText){copyState=2;refreshCopy();return}
      copyPending=true;button.setAttribute("aria-busy","true");
      try{await navigator.clipboard.writeText(value);if(canCopy())copyState=1}
      catch{if(canCopy())copyState=3}
      finally{copyPending=false;button.removeAttribute("aria-busy");if(canCopy())refreshCopy()}
    });
    bar.append(title,button);
    if(closed&&typeof options.downloadCode==="function"){
      const save=node("button","answer-code-copy answer-code-download");
      save.type="button";save.dataset.formatLabel="Скачать код";
      save.textContent=window.KazI18n?.translate?.("Скачать код")||"Скачать код";
      const index=++options.codeIndex;
      save.addEventListener("click",()=>{if(save.isConnected&&section.contains(save)&&(typeof options.canCopy!=="function"||options.canCopy()))options.downloadCode(lang,value,index)});
      bar.append(save);
    }
    section.append(bar);
    const pre=node("pre"),inside=node("code");
    // Give keyboard users access to the horizontal scroll without altering code.
    pre.tabIndex=0;pre.setAttribute("role","region");
    pre.dataset.formatAria="Код";pre.setAttribute("aria-label",window.KazI18n?.translate?.("Код")||"Код");
    inside.textContent=value;pre.append(inside);section.append(pre);return section;
  }
  function table(lines){
    const scroll=node("div","answer-table-scroll");scroll.tabIndex=0;
    scroll.setAttribute("role","region");
    scroll.dataset.formatAria="Прокручиваемая таблица";
    scroll.setAttribute("aria-label",window.KazI18n?.translate?.(scroll.dataset.formatAria)||scroll.dataset.formatAria);
    const t=node("table","answer-table"),thead=node("thead"),tbody=node("tbody"),row=node("tr"),headers=cells(lines[0]),aligns=cells(lines[1]);
    const bodyCells=lines.slice(2).map(cells);
    const columnCount=Math.max(headers.length,aligns.length,...bodyCells.map(values=>values.length));
    // Avoid silently dropping data when a model emits extra columns. Bound
    // the DOM for malformed tables and preserve the complete literal text.
    if(columnCount>64||bodyCells.length>300||columnCount*(bodyCells.length+1)>12000){
      const literal=node("pre","answer-plain-fallback");
      literal.tabIndex=0;literal.setAttribute("role","region");
      literal.dataset.formatAria="Прокручиваемая таблица";
      literal.setAttribute("aria-label",window.KazI18n?.translate?.(literal.dataset.formatAria)||literal.dataset.formatAria);
      literal.textContent=lines.join("\n");return literal;
    }
    while(headers.length<columnCount)headers.push("");
    headers.forEach((h,i)=>{const th=node("th");th.scope="col";
      if(aligns[i]?.startsWith(":")&&aligns[i]?.endsWith(":"))th.style.textAlign="center";
      else if(aligns[i]?.endsWith(":"))th.style.textAlign="right";
      inline(th,h);row.append(th);
    });
    thead.append(row);t.append(thead);
    for(const values of bodyCells){
      const r=node("tr");
      for(let i=0;i<headers.length;i++){
        const td=node("td");
        if(aligns[i]?.startsWith(":")&&aligns[i]?.endsWith(":"))td.style.textAlign="center";
        else if(aligns[i]?.endsWith(":"))td.style.textAlign="right";
        inline(td,values[i]||"");r.append(td);
      }
      tbody.append(r);
    }
    t.append(tbody);scroll.append(t);return scroll;
  }
  function blocks(root,body,depth=0,options={}){
    const ls=String(body).replace(/\r\n?/g,"\n").split("\n");
    if(ls.length>4500){root.classList.add("answer-plain-fallback");root.textContent=body;return}
    let i=0;
    const special=l=>!l.trim()||head(l)||fence(l)||rule(l)||item(l)||/^\s*>/.test(l)||/^\s*(?:\$\$|\\\[)/.test(l);
    while(i<ls.length){
      const line=ls[i];if(!line.trim()){
        // A single empty line separates paragraphs; extra document lines can
        // represent an intentional writing/signature area.
        const start=i;while(i<ls.length&&!ls[i].trim())i++;
        if(options.preserveLines&&start>0&&i<ls.length&&i-start>1){
          const space=node("div","answer-document-space");space.setAttribute("aria-hidden","true");
          space.textContent="\n".repeat(i-start-1);root.append(space);
        }
        continue;
      }
      const f=fence(line);
      if(f){
        const marker=f[1],label=f[2].trim().split(/\s/)[0].slice(0,32),body=[];
        i++;
        // An indented fence inside source code is content, not a closing marker.
        const closing=new RegExp("^ {0,3}"+marker[0]+"{"+marker.length+",}[ \\t]*$");
        while(i<ls.length&&!closing.test(ls[i]))body.push(ls[i++]);
        const closed=i<ls.length;
        if(closed)i++;
        root.append(code(label,body.join("\n"),options,closed));continue;
      }
      const trimmed=line.trim();
      // Some models emit a standalone TeX style command without delimiters.
      // Recognize only an entire numeric fraction, never arbitrary prose or code.
      const bareFraction=/^\\(?:displaystyle|textstyle)\s+(?:\\(?:dfrac|tfrac|frac)\s*\{\s*[+-]?\d+\s*\}\s*\{\s*[+-]?\d+\s*\}|\(?[+-]?\d+\)?\s*[/⁄]\s*\(?[+-]?\d+\)?)\s*$/.exec(trimmed);
      if(bareFraction){
        const value=mathValue(trimmed).replace(/^\(?([+-]?\d+)\)?\s*[/⁄]\s*\(?([+-]?\d+)\)?$/,"$1/$2");
        const el=math(value,true);el.title=trimmed;root.append(el);i++;continue;
      }
      if(trimmed.startsWith("$$")||trimmed.startsWith("\\[")){
        const start=trimmed.startsWith("$$")?"$$":"\\[",end=start==="$$"?"$$":"\\]",body=[];
        let part=trimmed.slice(start.length),next=i+1;
        while(!part.includes(end)&&next<ls.length){
          const candidate=ls[next];
          if(head(candidate)||fence(candidate)||rule(candidate)||/^\s*>/.test(candidate))break;
          body.push(part);part=candidate;next++;
        }
        const closeAt=part.indexOf(end);
        if(closeAt<0){
          // Preserve the literal opener and parse subsequent blocks normally.
          const paragraph=node("p","answer-paragraph");
          paragraph.textContent=line;
          root.append(paragraph);i++;continue;
        }
        i=next;
        body.push(part.slice(0,closeAt));root.append(math(body.join(" "),true));
        // Keep ALL text following a closed block formula on the same line.
        const remainder=part.slice(closeAt+end.length);
        if(remainder.trim())ls.splice(i,0,remainder);
        continue;
      }
      const under=options.preserveLines&&!special(line)&&ls[i+1]&&/^ {0,3}(=+|-{3,})[ \t]*$/.exec(ls[i+1]);
      if(under){const title=node(under[1][0]==="="?"h1":"h2","answer-heading");inline(title,line.trim());root.append(title);i+=2;continue}
      const h=head(line);
      if(h){const title=node("h"+h[1].length,"answer-heading");inline(title,h[2]);root.append(title);i++;continue}
      if(rule(line)){root.append(node("hr","answer-divider"));i++;continue}
      if(/^\s*>/.test(line)){
        const group=[];while(i<ls.length&&/^\s*>/.test(ls[i]))group.push(ls[i++].replace(/^\s*>\s?/,""));
        const quote=node("blockquote","answer-quote");
        if(depth<2)blocks(quote,group.join("\n"),depth+1,options);
        else{const p=node("p","answer-plain-fallback");p.textContent=group.join("\n");quote.append(p)}
        root.append(quote);continue;
      }
      if(line.includes("|")&&ls[i+1]&&separator(ls[i+1])){
        const rows=[line,ls[i+1]];i+=2;
        // Consume the complete contiguous table, including rows beyond the old 100-row limit.
        // Do not absorb a following heading, code fence, list or quotation containing a pipe.
        while(i<ls.length&&ls[i].trim().includes("|")&&!special(ls[i]))rows.push(ls[i++]);
        root.append(table(rows));continue;
      }
      if(item(line)){
        const stack=[];
        while(i<ls.length){
          if(!item(ls[i])){
            const continuation=/^( +)(\S.*)$/.exec(ls[i]);
            if(!continuation||special(ls[i]))break;
            // A continuation after a nested list may belong to its ancestor.
            const index=stack.findLastIndex(level=>level.last&&continuation[1].length>level.indent);
            if(index<0)break;
            stack.length=index+1;
            const paragraph=node("p","answer-list-continuation");inline(paragraph,continuation[2]);stack[index].last.append(paragraph);i++;continue;
          }
          const source=ls[i++],match=/^( {0,6}|\s{0,6})([-*+]|\d+[.)])\s+(.*)$/.exec(source);
          if(!match){const literal=node("p","answer-paragraph");literal.textContent=source;root.append(literal);continue}
          const indent=match[1].length,ordered=/^\d/.test(match[2]);
          while(stack.length&&stack.at(-1).indent>indent)stack.pop();
          let level=stack.at(-1);
          if(level&&level.indent===indent&&level.ordered!==ordered){stack.pop();level=stack.at(-1)}
          if(!level||level.indent!==indent){
            const list=node(ordered?"ol":"ul","answer-list");
            const parent=level?.last||root;
            parent.append(list);
            level={indent,ordered,list,last:null,expected:null};stack.push(level);
          }
          const li=node("li");
          if(ordered){
            const number=Number(match[2].slice(0,-1));
            if(Number.isSafeInteger(number)&&number>=0&&number<=2147483647){
              if(level.expected===null)level.list.start=number;
              else if(number!==level.expected)li.value=number;
              level.expected=number+1;
            }
          }
          const task=/^\[([ xX])\]\s+(.*)$/.exec(match[3]);
          if(task&&!ordered){
            li.classList.add("answer-task-item");
            const marker=node("input","answer-task-marker");marker.type="checkbox";marker.checked=task[1].toLowerCase()==="x";marker.disabled=true;
            const label=node("label","answer-task-label");label.append(marker);const caption=node("span");inline(caption,task[2]);label.append(caption);li.append(label);
          }else inline(li,match[3]);
          level.list.append(li);level.last=li;
        }
        continue;
      }
      const para=[line];i++;
      while(i<ls.length&&!special(ls[i])&&!(ls[i].includes("|")&&ls[i+1]&&separator(ls[i+1]))&&!(options.preserveLines&&ls[i+1]&&/^ {0,3}(=+|-{3,})[ \t]*$/.test(ls[i+1])))para.push(ls[i++]);
      const p=node("p","answer-paragraph");
      // Markdown hard breaks are meaningful in translations, addresses and
      // document signatures. Ordinary wrapped prose still forms one paragraph.
      let part="";
      for(let j=0;j<para.length;j++){
        const line=para[j],explicitBreak=j<para.length-1&&(/ {2,}$/u.test(line)||line.endsWith("\\"));
        const hard=explicitBreak||(options.preserveLines&&j<para.length-1);
        part+=explicitBreak&&!options.preserveLines?line.replace(/(?: {2,}|\\)$/u,""):line;
        if(hard){inline(p,part);p.append(node("br"));part=""}
        else if(j<para.length-1)part+=" ";
      }
      if(part)inline(p,part);
      root.append(p);
    }
  }
  function render(value,options={}){
    const result=node("div","rich-answer"),input=String(value??"");
    if(options.literal)result.classList.add("answer-translation");
    else if(options.preserveLines)result.classList.add("answer-document");
    if(options.literal||input.length>240000){result.classList.add("answer-plain-fallback");result.textContent=input;return result}
    try{blocks(result,input,0,{...options,codeIndex:0})}catch{result.classList.add("answer-plain-fallback");result.replaceChildren(document.createTextNode(input))}
    return result;
  }
  const refreshLabels=root=>{
    for(const el of root?.querySelectorAll("[data-format-label]")||[])
      el.textContent=window.KazI18n?.translate?.(el.dataset.formatLabel)||el.dataset.formatLabel;
    for(const el of root?.querySelectorAll("[data-format-aria]")||[])
      el.setAttribute("aria-label",window.KazI18n?.translate?.(el.dataset.formatAria)||el.dataset.formatAria);
  };
  window.KazFormat={render,refreshLabels};
})();