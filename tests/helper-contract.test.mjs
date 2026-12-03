import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Pure client/Worker contract regressions moved unchanged from browser suite.
test('client and Worker use the same text task revision classifier',()=>{
  const server=readFileSync('src/index.js','utf8');
  const client=readFileSync('public/session.js','utf8');
  const extract=(source,end)=>source.slice(source.indexOf('function helperKind(question)'),source.indexOf(end)).trim().split('\n').map(line=>line.trim()).join('\n');
  assert.equal(extract(client,'const isExplicitTextTask='),extract(server,'function missingHelperResult(messages)'));
  const guard=(source,end)=>source.slice(source.indexOf('function missingHelperResult(messages)'),source.indexOf(end)).trim().split('\n').map(line=>line.trim()).join('\n');
  assert.equal(guard(client,'function buildRequestHistory(messages'),guard(server,'function auditKind(input)'));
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

test('explicit tool-specific edits accept detailed instructions in all 17 languages without resurrecting an abandoned task',()=>{
  const prefixes={"translation":["revise the translation","исправь перевод","аударманы түзет","revise a tradução","corrige la traducción","corrige la traduction","صحح الترجمة","修改译文","번역을 수정해","翻訳を修正して","korrigiere die übersetzung","correggi la traduzione","çeviriyi düzelt","popraw tłumaczenie","अनुवाद सुधारो","sửa bản dịch","perbaiki terjemahan"],"programming":["fix the code","исправь код","кодты түзет","corrija o código","corrige el código","corrige le code","صحح الكود","修正代码","코드를 수정해","コードを修正して","korrigiere den code","correggi il codice","kodu düzelt","popraw kod","कोड सुधारो","sửa mã","perbaiki kode"],"document":["revise the document","исправь документ","құжатты түзет","revise o documento","corrige el documento","corrige le document","صحح المستند","修改文档","문서를 수정해","文書を修正して","überarbeite das dokument","correggi il documento","belgeyi düzelt","popraw dokument","दस्तावेज़ सुधारो","sửa tài liệu","perbaiki dokumen"]};
  const headers={translation:"Translate the following text into Kazakh. Preserve meaning, names, and formatting. Return only the translation.",programming:"Help with programming. Ask for missing details. Explain simply and format code clearly. Task:",document:"Draft the document text. Structure it. Use the description language unless specified otherwise. Leave placeholders for unknown details. Return only the document. Description:"};
  for(const [file,end] of [['public/session.js','function buildRequestHistory(messages'],['src/index.js','function auditKind(input)']]){
    const source=readFileSync(file,'utf8'),lib=new Function(source.slice(source.indexOf('function isProgrammingHelper(question)'),source.indexOf(end))+'\nreturn {isHelperRevision,missingHelperResult,resolveHelperMode};')();
    for(const [kind,values] of Object.entries(prefixes))for(const prefix of values){
      for(const separator of [':','：']){
        const edit=prefix+separator+' Details 123',task={role:'user',content:headers[kind]+'\n\nOriginal source'},answer={role:'assistant',content:'Exact prior result'},revision={role:'user',content:edit};
        assert.equal(lib.isHelperRevision(edit,kind),true);
        assert.equal(lib.isHelperRevision(prefix+separator,kind),false);
        assert.equal(lib.isHelperRevision(prefix+separator+' \u200b',kind),false);
        for(const other of Object.keys(prefixes).filter(x=>x!==kind))assert.equal(lib.isHelperRevision(edit,other),false);
        assert.equal(lib.missingHelperResult([task,revision]),true);
        assert.equal(lib.resolveHelperMode([task,answer,revision]),kind);
        assert.equal(lib.resolveHelperMode([task,answer,{role:'user',content:'Unrelated new topic'},answer,revision]),null);
      }
    }
  }
});

test('all localized refinement prefixes use the same recognized syntax and reject punctuation-only input',()=>{
  const client=readFileSync('public/session.js','utf8'),server=readFileSync('src/index.js','utf8');
  const ui=client.slice(client.indexOf('  const revisionLocaleOrder='),client.indexOf('  const resultOptions='));
  const get=(source,end)=>new Function(source.slice(source.indexOf('function isProgrammingHelper(question)'),source.indexOf(end))+'\n'+ui+'\nreturn {revisionLocaleOrder,toolRevisionPrefix,emptyToolRevision,isHelperRevision};')();
  const c=get(client,'function buildRequestHistory(messages'),s=get(server,'function auditKind(input)');
  assert.equal(c.revisionLocaleOrder.length,17);
  for(const kind of ['translation','programming','document'])for(const locale of c.revisionLocaleOrder){
    const prefix=c.toolRevisionPrefix(kind,locale);
    assert.ok(prefix.endsWith(':'));
    assert.equal(prefix,s.toolRevisionPrefix(kind,locale));
    for(const empty of ['', ' ', '...','？','\u200b']){
      assert.equal(c.emptyToolRevision(prefix+empty),true,prefix+empty);
      assert.equal(c.emptyToolRevision(prefix.replace(':','：')+empty),true,prefix+empty);
    }
    assert.equal(c.emptyToolRevision(prefix+' Keep values'),false);
    assert.equal(c.isHelperRevision(prefix+' Keep values',kind),true);
    assert.equal(s.isHelperRevision(prefix+' Keep values',kind),true);
  }
});
