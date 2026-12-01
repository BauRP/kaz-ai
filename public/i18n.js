
"use strict";
/* Kaz AI session-only localization. No translation of user content. */
(function(){
  const dictionary={
    "Не удалось подготовить файл для скачивания. Попробуйте ещё раз.": {"en":"Could not prepare the download. Please try again.","kk":"Жүктеп алу файлын дайындау мүмкін болмады. Қайталап көріңіз."},
  "Показать полностью": {"en":"Show more","kk":"Толық көрсету","pt":"Mostrar mais","es":"Mostrar más","fr":"Afficher plus","ar":"عرض المزيد","zh":"显示更多","ko":"더 보기","ja":"もっと見る","de":"Mehr anzeigen","it":"Mostra altro","tr":"Daha fazla göster","pl":"Pokaż więcej","hi":"और दिखाएँ","vi":"Xem thêm","id":"Tampilkan selengkapnya"},
  "Свернуть": {"en":"Show less","kk":"Жасыру","pt":"Mostrar menos","es":"Mostrar menos","fr":"Afficher moins","ar":"عرض أقل","zh":"收起","ko":"접기","ja":"折りたたむ","de":"Weniger anzeigen","it":"Mostra meno","tr":"Daha az göster","pl":"Pokaż mniej","hi":"कम दिखाएँ","vi":"Thu gọn","id":"Tampilkan lebih sedikit"},
  "Переписок в текущей вкладке:": {"en":"Chats in this tab:","kk":"Осы қойындыдағы чаттар:","pt":"Conversas nesta aba:","es":"Conversaciones en esta pestaña:","fr":"Conversations dans cet onglet :","ar":"المحادثات في علامة التبويب هذه:","zh":"此标签页中的聊天：","ko":"이 탭의 대화:","ja":"このタブのチャット:","de":"Chats in diesem Tab:","it":"Chat in questa scheda:","tr":"Bu sekmedeki sohbetler:","pl":"Czaty w tej karcie:","hi":"इस टैब में चैट:","vi":"Cuộc trò chuyện trong thẻ này:","id":"Obrolan di tab ini:"},
  "Найдено переписок:": {"en":"Chats found:","kk":"Табылған чаттар:","pt":"Conversas encontradas:","es":"Conversaciones encontradas:","fr":"Conversations trouvées :","ar":"المحادثات التي تم العثور عليها:","zh":"找到的聊天：","ko":"검색된 대화:","ja":"見つかったチャット:","de":"Gefundene Chats:","it":"Chat trovate:","tr":"Bulunan sohbetler:","pl":"Znalezione czaty:","hi":"मिली चैट:","vi":"Cuộc trò chuyện tìm thấy:","id":"Obrolan ditemukan:"},
  "Закрыть окно": {"en":"Close dialog","kk":"Терезені жабу"},
  "Добавить чат": {"en":"Add chat","kk":"Чат қосу"},
  "Язык перевода": {"en":"Translation language","kk":"Аударма тілі"},
  "Текст для перевода": {"en":"Text to translate","kk":"Аударылатын мәтін"},
  "Задача по программированию": {"en":"Programming task","kk":"Бағдарламалау тапсырмасы"},
  "Описание документа": {"en":"Document description","kk":"Құжаттың сипаттамасы"},
  "Текстовый ИИ": {"en":"Text AI","kk":"Мәтіндік ЖИ"},
  "GPT-OSS 120B доступен при наличии лимита Cloudflare.": {"en":"GPT-OSS 120B is available while Cloudflare quota remains.","kk":"GPT-OSS 120B Cloudflare лимиті бар кезде қолжетімді."},

  "Новый чат": {
    "en": "New chat",
    "kk": "Жаңа чат"
  },
  "Чаты": {
    "en": "Chats",
    "kk": "Чаттар"
  },
  "Проекты": {
    "en": "Projects",
    "kk": "Жобалар"
  },
  "Инструменты": {
    "en": "Tools",
    "kk": "Құралдар"
  },
  "Настройки": {
    "en": "Settings",
    "kk": "Баптаулар"
  },
  "О проекте": {
    "en": "About",
    "kk": "Жоба туралы"
  },
  "Что такое Kaz AI": {"en":"What is Kaz AI","kk":"Kaz AI дегеніміз не"},
  "ИИ для текста и изображений": {"en":"AI for text and images","kk":"Мәтін және сурет ЖИ"},
  "Помощь пользователям": {"en":"User help","kk":"Пайдаланушыларға көмек"},
  "Вернуться к переписке": {"en":"Return to conversation","kk":"Әңгімеге оралу"},
  "ИНФОРМАЦИЯ О ПРОЕКТЕ": {"en":"ABOUT THE PROJECT","kk":"ЖОБА ТУРАЛЫ АҚПАРАТ"},
  "НЕДАВНИЕ ЧАТЫ": {
    "en": "RECENT CHATS",
    "kk": "СОҢҒЫ ЧАТТАР"
  },
  "Здесь появятся ваши разговоры": {
    "en": "Your conversations will appear here",
    "kk": "Әңгімелеріңіз осы жерде пайда болады"
  },
  "Войти через Google": {
    "en": "Sign in with Google",
    "kk": "Google арқылы кіру"
  },
  "Предварительный интерфейс": {
    "en": "Interface preview",
    "kk": "Интерфейс үлгісі"
  },
  "Демо оболочки": {
    "en": "Interface demo",
    "kk": "Интерфейс үлгісі"
  },
  "Русский": {
    "en": "Русский",
    "kk": "Русский"
  },
  "Русский язык": {
    "en": "Russian language",
    "kk": "Орыс тілі"
  },
  "Язык интерфейса": {
    "en": "Interface language",
    "kk": "Интерфейс тілі"
  },
  "Пока меняется только выбранный язык. Полный перевод будет добавлен позже.": {
    "en": "The selected language changes the site interface.",
    "kk": "Таңдалған тіл сайт интерфейсін өзгертеді."
  },
  "Уровень рассуждения": {
    "en": "Reasoning level",
    "kk": "Ойлау деңгейі"
  },
  "Усилие рассуждения": {
    "en": "Reasoning effort",
    "kk": "Ойлау деңгейі"
  },
  "Низкий": {
    "en": "Low",
    "kk": "Төмен"
  },
  "Средний": {
    "en": "Medium",
    "kk": "Орташа"
  },
  "Высокий": {
    "en": "High",
    "kk": "Жоғары"
  },
  "Углублённый": {
    "en": "Deep",
    "kk": "Терең"
  },
  "Быстрые ответы": {
    "en": "Fast answers",
    "kk": "Жылдам жауаптар"
  },
  "Баланс скорости и анализа": {
    "en": "Balanced speed and analysis",
    "kk": "Жылдамдық пен талдау тепе-теңдігі"
  },
  "Подробные рассуждения": {
    "en": "Detailed reasoning",
    "kk": "Толық талдау"
  },
  "Максимально глубокий анализ": {
    "en": "Deep analysis",
    "kk": "Терең талдау"
  },
  "Прикрепить файл": {
    "en": "Attach file",
    "kk": "Файл тіркеу"
  },
  "Прикрепить фото": {
    "en": "Attach photo",
    "kk": "Фото тіркеу"
  },
  "Создать картинку": {
    "en": "Create image",
    "kk": "Сурет жасау"
  },
  "Аудиозапись": {
    "en": "Audio recording",
    "kk": "Аудиожазба"
  },
  "Позже": {
    "en": "Later",
    "kk": "Кейін"
  },
  "История чатов": {
    "en": "Chat history",
    "kk": "Чаттар тарихы"
  },
  "Все разговоры будут отображаться здесь.": {
    "en": "Your conversations appear here.",
    "kk": "Әңгімелеріңіз осы жерде көрсетіледі."
  },
  "Поиск по перепискам": {
    "en": "Search chats",
    "kk": "Чаттардан іздеу"
  },
  "Пока нет разговоров": {
    "en": "No conversations yet",
    "kk": "Әзірге әңгімелер жоқ"
  },
  "Начните новый чат, чтобы увидеть, как будет выглядеть история.": {
    "en": "Start a new chat to see your history.",
    "kk": "Тарихты көру үшін жаңа чат бастаңыз."
  },
  "ПЕРЕПИСКИ": {
    "en": "CONVERSATIONS",
    "kk": "ӘҢГІМЕЛЕР"
  },
  "ПРОСТРАНСТВО ДЛЯ ИДЕЙ": {
    "en": "IDEAS AND PROJECTS",
    "kk": "ИДЕЯЛАР МЕН ЖОБАЛАР"
  },
  "В будущем здесь будут папки для группировки разговоров.": {
    "en": "Organize conversations into projects.",
    "kk": "Әңгімелерді жобаларға топтастырыңыз."
  },
  "КАРТА ВОЗМОЖНОСТЕЙ": {
    "en": "FEATURE CATALOG",
    "kk": "МҮМКІНДІКТЕР ТІЗІМІ"
  },
  "Инструменты Kaz AI": {
    "en": "Kaz AI tools",
    "kk": "Kaz AI құралдары"
  },
  "Все запланированные возможности собраны здесь. Пока это только оболочка: функции будут подключаться поэтапно.": {
    "en": "Browse planned tools. Features are being connected step by step.",
    "kk": "Жоспарланған құралдар осы жерде. Функциялар кезең-кезеңімен қосылады."
  },
  "Найти функцию": {
    "en": "Find a feature",
    "kk": "Функцияны іздеу"
  },
  "ЛИЧНОЕ ПРОСТРАНСТВО": {
    "en": "YOUR SPACE",
    "kk": "ЖЕКЕ КЕҢІСТІК"
  },
  "Основные параметры вашего будущего Kaz AI.": {
    "en": "Customize your Kaz AI experience.",
    "kk": "Kaz AI интерфейсін баптаңыз."
  },
  "Оформление": {
    "en": "Appearance",
    "kk": "Көрініс"
  },
  "Светлая или тёмная тема": {
    "en": "Light or dark theme",
    "kk": "Ашық немесе қараңғы тақырып"
  },
  "Тёмная": {
    "en": "Dark",
    "kk": "Қараңғы"
  },
  "Светлая": {
    "en": "Light",
    "kk": "Ашық"
  },
  "Размер текста": {
    "en": "Text size",
    "kk": "Мәтін өлшемі"
  },
  "Удобное чтение на любом экране": {
    "en": "Comfortable reading on any screen",
    "kk": "Кез келген экранда ыңғайлы оқу"
  },
  "Компактный": {
    "en": "Compact",
    "kk": "Ықшам"
  },
  "Обычный": {
    "en": "Normal",
    "kk": "Қалыпты"
  },
  "Крупный": {
    "en": "Large",
    "kk": "Үлкен"
  },
  "Личные инструкции": {
    "en": "Custom instructions",
    "kk": "Жеке нұсқаулар"
  },
  "Как ИИ должен отвечать именно вам": {
    "en": "How AI should respond to you",
    "kk": "ЖИ сізге қалай жауап беруі керек"
  },
  "Настроить": {
    "en": "Configure",
    "kk": "Баптау"
  },
  "Память ИИ": {
    "en": "AI memory",
    "kk": "ЖИ жады"
  },
  "Запоминание предпочтений — позже": {
    "en": "Saving preferences will come later",
    "kk": "Таңдауларды сақтау кейін қосылады"
  },
  "Скоро": {
    "en": "Coming soon",
    "kk": "Жақында"
  },
  "Экспорт истории": {
    "en": "Export chat history",
    "kk": "Чат тарихын экспорттау"
  },
  "Скачать свои переписки — позже": {
    "en": "Download chats from this tab",
    "kk": "Осы қойындыдағы чаттарды жүктеп алу"
  },
  "Аккаунт": {
    "en": "Account",
    "kk": "Тіркелгі"
  },
  "Вход через Google будет подключён позже": {
    "en": "Google sign-in will be available later",
    "kk": "Google арқылы кіру кейін қосылады"
  },
  "Войти": {
    "en": "Sign in",
    "kk": "Кіру"
  },
  "Временный чат": {
    "en": "Temporary chat",
    "kk": "Уақытша чат"
  },
  "Без добавления в историю текущей вкладки": {
    "en": "Not added to this tab's chat history",
    "kk": "Осы қойындының чат тарихына қосылмайды"
  },
  "Включить": {
    "en": "Enable",
    "kk": "Қосу"
  },
  "Доступ к текстовому ИИ": {
    "en": "Access to text AI",
    "kk": "Мәтіндік ЖИ-ге қолжетімділік"
  },
  "GPT-OSS 120B. Для личного тестирования на Cloudflare нужен защитный ключ.": {
    "en": "GPT-OSS 120B requires a private Cloudflare access key.",
    "kk": "GPT-OSS 120B үшін Cloudflare жеке қолжетімділік кілті қажет."
  },
  "Настроить ключ": {
    "en": "Configure key",
    "kk": "Кілтті баптау"
  },
  "Напишите сообщение...": {
    "en": "Type a message...",
    "kk": "Хабарлама жазыңыз..."
  },
  "Демо интерфейса. ИИ, Google-вход и сохранение истории пока не подключены.": {
    "en": "Interface preview. AI and Google sign-in require setup; chat history is temporary.",
    "kk": "Интерфейс үлгісі. ЖИ мен Google кіруін баптау қажет; чат тарихы уақытша."
  },
  "Добро пожаловать в Kaz AI": {
    "en": "Welcome to Kaz AI",
    "kk": "Kaz AI-ге қош келдіңіз"
  },
  "Войдите, чтобы в будущем сохранять свои переписки и настройки.": {
    "en": "Sign in to save chats and settings in the future.",
    "kk": "Болашақта чаттар мен баптауларды сақтау үшін кіріңіз."
  },
  "Продолжить с Google": {
    "en": "Continue with Google",
    "kk": "Google арқылы жалғастыру"
  },
  "Вернуться к сайту": {
    "en": "Return to site",
    "kk": "Сайтқа оралу"
  },
  "Это только макет окна входа. Мы не запрашиваем данные Google и ничего не отправляем.": {
    "en": "This is a sign-in preview. No Google data is requested or transmitted.",
    "kk": "Бұл кіру терезесінің үлгісі. Google деректері сұралмайды немесе жіберілмейді."
  },
  "Готово": {
    "en": "Done",
    "kk": "Дайын"
  },
  "Понятно": {
    "en": "OK",
    "kk": "Түсінікті"
  },
  "Закрыть": {
    "en": "Close",
    "kk": "Жабу"
  },
  "Ничего не найдено": {
    "en": "No results found",
    "kk": "Ештеңе табылмады"
  },
  "Чаты и переписки": {
    "en": "Chats and conversations",
    "kk": "Чаттар мен әңгімелер"
  },
  "Интеллектуальные возможности": {
    "en": "AI capabilities",
    "kk": "ЖИ мүмкіндіктері"
  },
  "Изображения, файлы и голос": {
    "en": "Images, files and voice",
    "kk": "Суреттер, файлдар және дауыс"
  },
  "Настройки и дополнительные возможности": {
    "en": "Settings and more",
    "kk": "Баптаулар және қосымша мүмкіндіктер"
  },
  "В плане": {
    "en": "Planned",
    "kk": "Жоспарда"
  },
  "Работает": {
    "en": "Working",
    "kk": "Жұмыс істейді"
  },
  "Нет чатов": {
    "en": "No chats",
    "kk": "Чаттар жоқ"
  },
  "Нет временной истории": {
    "en": "No chat history",
    "kk": "Чаттар тарихы жоқ"
  },
  "Пока нет проектов": {
    "en": "No projects yet",
    "kk": "Әзірге жобалар жоқ"
  },
  "Без проекта": {
    "en": "No project",
    "kk": "Жобасыз"
  },
  "Пока нет чатов в этом проекте.": {
    "en": "No chats in this project yet.",
    "kk": "Бұл жобада әзірге чат жоқ."
  },
  "Название": {
    "en": "Rename",
    "kk": "Атау"
  },
  "Закрепить": {
    "en": "Pin",
    "kk": "Бекіту"
  },
  "Открепить": {
    "en": "Unpin",
    "kk": "Бекітуден шығару"
  },
  "Проект": {
    "en": "Project",
    "kk": "Жоба"
  },
  "Удалить": {
    "en": "Delete",
    "kk": "Жою"
  },
  "Переименовать": {
    "en": "Rename",
    "kk": "Қайта атау"
  },
  "Удалить проект": {
    "en": "Delete project",
    "kk": "Жобаны жою"
  },
  "Создать проект": {
    "en": "Create project",
    "kk": "Жоба жасау"
  },
  "Переименовать чат": {
    "en": "Rename chat",
    "kk": "Чатты қайта атау"
  },
  "Удалить чат?": {
    "en": "Delete this chat?",
    "kk": "Бұл чатты жою керек пе?"
  },
  "Изменить": {
    "en": "Edit",
    "kk": "Өзгерту"
  },
  "Копировать": {
    "en": "Copy",
    "kk": "Көшіру"
  },
  "Ответвить": {
    "en": "Branch",
    "kk": "Тармақтау"
  },
  "Повторить ответ": {"en":"Retry answer","kk":"Жауапты қайталау","pt":"Gerar resposta novamente","es":"Regenerar respuesta","fr":"Régénérer la réponse","ar":"إعادة إنشاء الإجابة","zh":"重新生成回答","ko":"답변 다시 생성","ja":"回答を再生成","de":"Antwort neu erstellen","it":"Rigenera la risposta","tr":"Yanıtı yeniden oluştur","pl":"Wygeneruj odpowiedź ponownie","hi":"उत्तर फिर से बनाएँ","vi":"Tạo lại câu trả lời","id":"Buat ulang jawaban"},
  "Сохранить": {
    "en": "Save",
    "kk": "Сақтау"
  },
  "Применить": {
    "en": "Apply",
    "kk": "Қолдану"
  },
  "Отменить": {
    "en": "Cancel",
    "kk": "Болдырмау"
  },
  "Мои разработки": {
    "en": "My projects",
    "kk": "Менің жобаларым"
  },
  "Новый проект": {
    "en": "New project",
    "kk": "Жаңа жоба"
  },
  "Скопировать текст": {
    "en": "Copy text",
    "kk": "Мәтінді көшіру"
  },
  "Остановить": {"en":"Stop","kk":"Тоқтату","pt":"Parar","es":"Detener","fr":"Arrêter","ar":"إيقاف","zh":"停止","ko":"중지","ja":"停止","de":"Stoppen","it":"Interrompi","tr":"Durdur","pl":"Zatrzymaj","hi":"रोकें","vi":"Dừng","id":"Hentikan"},
  "Простой калькулятор": {
    "en": "Simple calculator",
    "kk": "Қарапайым калькулятор"
  },
  "Рассчитать": {
    "en": "Calculate",
    "kk": "Есептеу"
  },
  "Результат появится здесь": {
    "en": "The result appears here",
    "kk": "Нәтиже осында шығады"
  },
  "Выбран язык": {
    "en": "Language selected",
    "kk": "Тіл таңдалды"
  },
  "Функция появится позже": {
    "en": "Feature coming later",
    "kk": "Функция кейін қосылады"
  },
  "Переписка": {
    "en": "Conversation",
    "kk": "Әңгіме"
  },
  "Разговоры доступны до обновления вкладки.": {
    "en": "Chats are available until you refresh the tab.",
    "kk": "Чаттар қойынды жаңартылғанша қолжетімді."
  },
  "Создавайте простые папки и объединяйте переписки по темам.": {
    "en": "Create folders and organize your conversations by topic.",
    "kk": "Қалталар жасап, әңгімелерді тақырып бойынша топтастырыңыз."
  },
  "Часть инструментов уже работает. Остальные подключаются поэтапно.": {
    "en": "Some tools already work. Others will be added step by step.",
    "kk": "Кейбір құралдар жұмыс істейді. Қалғандары кезең-кезеңімен қосылады."
  },
  "Скачать историю текущей вкладки": {
    "en": "Download chats from this tab",
    "kk": "Осы қойындыдағы чаттарды жүктеп алу"
  },
  "Скачать": {
    "en": "Download",
    "kk": "Жүктеп алу"
  },
  "История временная. Настоящие ответы ИИ требуют настройки защищённого Cloudflare.": {
    "en": "Chat history is temporary. Real AI replies require protected Cloudflare setup.",
    "kk": "Чат тарихы уақытша. Нақты ЖИ жауаптары үшін қорғалған Cloudflare баптауы қажет."
  },
  "Переведены основные элементы сайта. Остальные тексты добавляются поэтапно.": {
    "en": "Core site controls are translated. Other texts are being added.",
    "kk": "Сайттың негізгі басқару элементтері аударылды. Қалған мәтіндер кейін қосылады."
  },
  "Частично": {
    "en": "Partly working",
    "kk": "Ішінара"
  },
  "Сейчас нет активного ответа.": {
    "en": "No response in progress.",
    "kk": "Қазір жауап жасалып жатқан жоқ."
  },
  "Переводчик": {"en":"Translator","kk":"Аудармашы"},
  "Помощь с программированием": {"en":"Programming help","kk":"Бағдарламалау көмегі"},
  "Помощь с документами": {"en":"Document writing help","kk":"Құжат дайындау көмегі"},
  "Вставьте текст и выберите язык перевода. Отправка произойдёт только после вашего подтверждения.": {"en":"Paste text and choose a language. Nothing is sent without your confirmation.","kk":"Мәтінді енгізіп, аударма тілін таңдаңыз. Сіз растамайынша ештеңе жіберілмейді."},
  "Опишите задачу или вставьте код. Kaz AI подготовит вопрос для текстовой модели.": {"en":"Describe the task or paste code. Kaz AI will prepare a prompt for the text model.","kk":"Тапсырманы сипаттаңыз немесе кодты қойыңыз. Kaz AI мәтіндік модельге сұрау дайындайды."},
  "Опишите, какой текст необходимо составить. Файлы Word и PDF здесь пока не создаются.": {"en":"Describe the text you need. Word and PDF files are not generated yet.","kk":"Қандай мәтін қажет екенін сипаттаңыз. Word және PDF файлдары әзірге жасалмайды."},
  "Подготовить запрос": {"en":"Prepare prompt","kk":"Сұрауды дайындау"},
  "Введите текст для перевода": {"en":"Enter text to translate","kk":"Аударатын мәтінді енгізіңіз"},
  "Что нужно исправить или написать?": {"en":"What needs to be fixed or written?","kk":"Не жазу немесе түзету керек?"},
  "Например: деловое письмо о встрече": {"en":"For example: a meeting invitation email","kk":"Мысалы: кездесуге шақыру хаты"},
  "＋ Добавить чат": {"en":"＋ Add chat","kk":"＋ Чат қосу"},
  "Убрать": {"en":"Remove","kk":"Алып тастау"},
  "Очистить": {"en":"Clear","kk":"Тазалау"},
  "Подключить": {"en":"Connect","kk":"Қосу"},
  "Повторить запрос": {"en":"Retry request","kk":"Сұрауды қайталау","pt":"Tentar novamente","es":"Reintentar solicitud","fr":"Réessayer la demande","ar":"إعادة المحاولة","zh":"重试请求","ko":"요청 다시 시도","ja":"リクエストを再試行","de":"Anfrage wiederholen","it":"Riprova la richiesta","tr":"İsteği yeniden dene","pl":"Ponów żądanie","hi":"अनुरोध फिर से करें","vi":"Thử lại yêu cầu","id":"Coba lagi"},
  "Нет переписок": {"en":"No chats","kk":"Чаттар жоқ"},
  "Пока нет чатов": {"en":"No chats yet","kk":"Әзірше чаттар жоқ"},
  "Совпадений не найдено": {"en":"No matches","kk":"Сәйкестіктер табылмады"},
  "Анализирую запрос…": {"en":"Processing your request…","kk":"Сұрауыңызды өңдеп жатырмын…"},
  "Генерация ответа остановлена.": {"en":"Response generation stopped.","kk":"Жауапты құрастыру тоқтатылды.","pt":"A geração da resposta foi interrompida.","es":"Se detuvo la generación de la respuesta.","fr":"La génération de la réponse a été arrêtée.","ar":"تم إيقاف توليد الرد.","zh":"回答生成已停止。","ko":"답변 생성이 중지되었습니다.","ja":"回答の生成を停止しました。","de":"Die Antwortgenerierung wurde gestoppt.","it":"La generazione della risposta è stata interrotta.","tr":"Yanıt oluşturma durduruldu.","pl":"Generowanie odpowiedzi zostało zatrzymane.","hi":"उत्तर बनाना रोक दिया गया है।","vi":"Đã dừng tạo câu trả lời.","id":"Pembuatan jawaban dihentikan."},
  "Генерация ответа остановлена. Текст выше неполный и не сохранён.": {"en":"Response generation stopped. The text above is incomplete and was not saved.","kk":"Жауапты құрастыру тоқтатылды. Жоғарыдағы мәтін толық емес және сақталмады.","pt":"A geração da resposta foi interrompida. O texto acima está incompleto e não foi guardado.","es":"Se detuvo la generación. El texto anterior está incompleto y no se ha guardado.","fr":"La génération a été arrêtée. Le texte ci-dessus est incomplet et n’a pas été enregistré.","ar":"تم إيقاف توليد الرد. النص أعلاه غير مكتمل ولم يُحفظ.","zh":"回答生成已停止。上方文本不完整，未保存。","ko":"답변 생성이 중지되었습니다. 위 텍스트는 불완전하며 저장되지 않았습니다.","ja":"回答の生成を停止しました。上のテキストは未完成で保存されていません。","de":"Die Antwortgenerierung wurde gestoppt. Der Text oben ist unvollständig und wurde nicht gespeichert.","it":"La generazione è stata interrotta. Il testo sopra è incompleto e non è stato salvato.","tr":"Yanıt oluşturma durduruldu. Yukarıdaki metin eksik ve kaydedilmedi.","pl":"Generowanie zatrzymano. Powyższy tekst jest niepełny i nie został zapisany.","hi":"उत्तर बनाना रोक दिया गया है। ऊपर का पाठ अधूरा है और सहेजा नहीं गया।","vi":"Đã dừng tạo câu trả lời. Văn bản trên chưa hoàn chỉnh và chưa được lưu.","id":"Pembuatan jawaban dihentikan. Teks di atas belum lengkap dan tidak disimpan."},
  "⚠️ Ответ прервался. Текст выше неполный и не сохранён. Нажмите «Повторить запрос».": {"en":"⚠️ The response was interrupted. The text above is incomplete and was not saved. Select Retry request.","kk":"⚠️ Жауап үзілді. Жоғарыдағы мәтін толық емес және сақталмады. Сұрауды қайталаңыз."},
  "Код ошибки:": {"en":"Error ID:","kk":"Қате коды:"},
  "ИИ не ответил за 45 секунд. Попробуйте повторить запрос.": {"en":"AI did not respond within 45 seconds. Try again.","kk":"ЖИ 45 секунд ішінде жауап бермеді. Қайталап көріңіз."},
  "Не удалось получить ответ ИИ. Проверьте подключение или повторите позже.": {"en":"Could not get an AI response. Check your connection or try again later.","kk":"ЖИ жауабын алу мүмкін болмады. Қосылымды тексеріңіз немесе кейінірек қайталаңыз."},
  "Слишком много запросов за короткое время. Попробуйте позднее.": {"en":"Too many requests in a short time. Try again later.","kk":"Қысқа уақытта тым көп сұрау жіберілді. Кейінірек қайталаңыз."},
  "Дневной лимит ИИ исчерпан. Попробуйте после его обновления.": {"en":"Daily AI quota exhausted. Try after it resets.","kk":"ЖИ-дің күндік лимиті таусылды. Жаңартылғаннан кейін қайталаңыз."},
  "Ключ доступа не принят или ИИ на сервере ещё не настроен.": {"en":"Access key rejected or AI is not configured on the server yet.","kk":"Қолжетімділік кілті қабылданбады немесе серверде ЖИ әлі бапталмаған."},
  "Ключ доступа не принят. Введите новый ключ и повторите запрос.": {"en":"Access key rejected. Enter a new key and retry the request.","kk":"Қолжетімділік кілті қабылданбады. Жаңа кілтті енгізіп, сұрауды қайталаңыз."},
  "Серверный ИИ ещё не настроен. Повторите запрос после настройки сервера.": {"en":"AI is not configured on the server yet. Retry after server setup.","kk":"Серверде ЖИ әлі бапталмаған. Сервер бапталғаннан кейін сұрауды қайталаңыз."},
  "Для подключения ИИ укажи приватный ключ доступа.": {"en":"Enter a private access key to connect AI.","kk":"ЖИ-ді қосу үшін жеке қолжетімділік кілтін енгізіңіз."},
  "Предпросмотр: настоящий GPT-OSS 120B ещё не подключён. Сообщения никуда не отправляются.": {"en":"Preview: GPT-OSS 120B is not connected. No messages are sent.","kk":"Алдын ала қарау: GPT-OSS 120B қосылмаған. Хабарламалар жіберілмейді."},
  "Cloudflare превысил время обработки ответа. Можно повторить запрос.": {"en":"Cloudflare took too long to respond. You can retry.","kk":"Cloudflare жауап беру уақытынан асып кетті. Сұрауды қайталауға болады.","de":"Cloudflare hat zu lange gebraucht. Sie können die Anfrage wiederholen.","es":"Cloudflare tardó demasiado en responder. Puedes volver a intentarlo.","fr":"Cloudflare a mis trop de temps à répondre. Vous pouvez réessayer."},
  "Получены повреждённые данные ответа. Часть текста могла не дойти.": {"en":"Invalid response data received. Some text may be missing.","kk":"Жауап деректері бүлінген. Мәтіннің бір бөлігі келмеуі мүмкін.","de":"Ungültige Antwortdaten empfangen. Ein Teil des Textes fehlt möglicherweise.","es":"Se recibieron datos de respuesta dañados. Puede faltar parte del texto.","fr":"Les données de réponse sont endommagées. Une partie du texte peut manquer."},
  "Нейросеть не вернула текст решения.": {"en":"The AI returned no answer text.","kk":"ЖИ жауап мәтінін қайтармады.","de":"Die KI hat keinen Antworttext geliefert.","es":"La IA no devolvió texto de respuesta.","fr":"L’IA n’a renvoyé aucun texte de réponse."},
  "Уточнение не помещается вместе с исходной задачей. Сократите текст или подготовьте новый запрос.": {"en":"The revision and its original task do not fit together. Shorten the text or prepare a new request.","kk":"Нақтылау мен бастапқы тапсырма бірге сыймайды. Мәтінді қысқартыңыз немесе жаңа сұрау дайындаңыз."},
  "Запрос слишком большой. Сократите последнее сообщение.": {"en":"Request is too large. Shorten your latest message.","kk":"Сұрау тым ұзын. Соңғы хабарламаны қысқартыңыз."},
  "Не найден вопрос для повторной отправки.": {"en":"No question found to retry.","kk":"Қайталау үшін сұрақ табылмады."},
  "Запрос подготовлен. Проверьте текст и нажмите отправку.": {"en":"Draft prepared. Review it and press Send.","kk":"Сұрау дайын. Мәтінді тексеріп, Жіберу түймесін басыңыз."},
  "Переписка скачана в текстовый файл.": {"en":"Conversation downloaded as text.","kk":"Сөйлесу мәтіндік файл ретінде жүктелді."},
  "Переписки проекта скачаны. Временные чаты не включены.": {"en":"Project conversations downloaded. Temporary chats excluded.","kk":"Жоба сөйлесулері жүктелді. Уақытша чаттар енгізілген жоқ."},
  "Временный чат не будет добавлен в историю.": {"en":"Temporary chat will not be added to history.","kk":"Уақытша чат тарихқа қосылмайды."},
  "История текущей вкладки скачана. Временные чаты не включены.": {"en":"This tab's chat history downloaded. Temporary chats excluded.","kk":"Қойындыдағы чат тарихы жүктелді. Уақытша чаттар енгізілмеді."},
  "Папки группируют чаты. Общей памяти, файлов и облачного хранения у них пока нет.": {"en":"Folders organize chats. They do not share memory, files or cloud storage yet.","kk":"Қалталар чаттарды топтастырады. Әзірге ортақ жады, файлдар және бұлттық сақтау жоқ."},
  "＋ Новый проект": {"en":"＋ New project","kk":"＋ Жаңа жоба"},
  "Создайте папку, чтобы сгруппировать переписки текущего сеанса.": {"en":"Create a folder to organize this tab's conversations.","kk":"Осы қойындыдағы әңгімелерді топтастыру үшін қалта жасаңыз."},
  "Скачать чаты": {"en":"Download chats","kk":"Чаттарды жүктеу"},
  "Попробуйте другое слово. Недавние чаты слева остаются доступны.": {"en":"Try a different search term. Recent chats remain available on the left.","kk":"Басқа сөзді іздеп көріңіз. Соңғы чаттар сол жақта қалады."},
  "История доступна, пока открыта эта вкладка. После обновления страницы разговоры исчезнут.": {"en":"History is available while this tab remains open. Refreshing clears the conversations.","kk":"Тарих тек осы қойынды ашық тұрғанда қолжетімді. Бетті жаңартқанда әңгімелер жойылады."},
  "Сообщения будут удалены из текущей вкладки.": {"en":"Messages will be deleted from this tab.","kk":"Хабарламалар осы қойындыдан жойылады."},
  "Выберите проект для переписки.": {"en":"Select a project for this conversation.","kk":"Бұл әңгімеге жоба таңдаңыз."},
  "Сначала создайте проект в разделе «Проекты».": {"en":"First create a project in Projects.","kk":"Алдымен «Жобалар» бөлімінде жоба жасаңыз."},
  "Проект чата изменён.": {"en":"Chat project changed.","kk":"Чаттың жобасы өзгертілді."},
  "Чат перемещён в «Без проекта».": {"en":"Chat moved to No project.","kk":"Чат «Жобасыз» бөліміне ауыстырылды."},
  "Чат добавлен в проект.": {"en":"Chat added to project.","kk":"Чат жобаға қосылды."},
  "Создайте проект в разделе «Проекты».": {"en":"Create a project in Projects.","kk":"«Жобалар» бөлімінде жоба жасаңыз."},
  "Нет других чатов для добавления.": {"en":"No other chats to add.","kk":"Қосатын басқа чаттар жоқ."},
  "В этом проекте пока нет переписок для скачивания.": {"en":"No conversations in this project to download yet.","kk":"Бұл жобада жүктейтін әңгімелер жоқ."},
  "Сначала создайте чат.": {"en":"Create a chat first.","kk":"Алдымен чат жасаңыз."},
  "Нет ответа ИИ для повторной генерации.": {"en":"There is no AI response to regenerate.","kk":"Қайта жасайтын ЖИ жауабы жоқ."},
  "Сначала напишите сообщение.": {"en":"Write a message first.","kk":"Алдымен хабарлама жазыңыз."},
  "Удалить проект?": {"en":"Delete project?","kk":"Жобаны жою керек пе?"},
  "Чаты не удалятся, они перейдут в раздел «Без проекта».": {"en":"Chats will be moved to No project, not deleted.","kk":"Чаттар жойылмайды, «Жобасыз» бөліміне көшіріледі."},
  "Название проекта": {"en":"Project name","kk":"Жоба атауы"},
  "Проект с таким названием уже существует.": {"en":"A project with this name already exists.","kk":"Мұндай атауы бар жоба бұрыннан бар."},
  "Введите название.": {"en":"Enter a name.","kk":"Атау енгізіңіз.","pt":"Introduza um nome.","es":"Introduce un nombre.","fr":"Saisissez un nom.","ar":"أدخل اسمًا.","zh":"请输入名称。","ko":"이름을 입력하세요.","ja":"名前を入力してください。","de":"Gib einen Namen ein.","it":"Inserisci un nome.","tr":"Bir ad girin.","pl":"Wpisz nazwę.","hi":"नाम दर्ज करें।","vi":"Nhập tên.","id":"Masukkan nama."},
  "Восстановить применённые инструкции": {"en":"Restore applied instructions","kk":"Қолданылған нұсқауларды қалпына келтіру"},
  "Личные инструкции не должны превышать 2000 символов.": {"en":"Personal instructions must not exceed 2000 characters.","kk":"Жеке нұсқаулар 2000 таңбадан аспауы керек.",pt:"As instruções pessoais não podem exceder 2000 caracteres.",es:"Las instrucciones personales no pueden superar los 2000 caracteres.",fr:"Les instructions personnelles ne doivent pas dépasser 2 000 caractères.",ar:"يجب ألا تتجاوز التعليمات الشخصية 2000 حرف.",zh:"个人指令不得超过 2000 个字符。",ko:"개인 지침은 2000자를 초과할 수 없습니다.",ja:"個人用指示は2000文字以内にしてください。",de:"Persönliche Anweisungen dürfen 2000 Zeichen nicht überschreiten.",it:"Le istruzioni personali non possono superare 2000 caratteri.",tr:"Kişisel talimatlar 2000 karakteri aşmamalıdır.",pl:"Instrukcje osobiste nie mogą przekraczać 2000 znaków.",hi:"व्यक्तिगत निर्देश 2000 वर्णों से अधिक नहीं होने चाहिए।",vi:"Hướng dẫn cá nhân không được vượt quá 2000 ký tự.",id:"Instruksi pribadi tidak boleh melebihi 2000 karakter."},
  "Инструкции применены на текущий сеанс.": {"en":"Instructions applied for this session.","kk":"Нұсқаулар осы сеансқа қолданылды."},
  "Для экспорта пока нет переписок.": {"en":"No conversations to export yet.","kk":"Экспорттауға әзірше әңгімелер жоқ."},
  "Переместить в проект": {"en":"Move to project","kk":"Жобаға көшіру"},
  "Добавить чат в проект": {"en":"Add chat to project","kk":"Чатты жобаға қосу"},
  "Доступ к GPT-OSS 120B": {"en":"GPT-OSS 120B access","kk":"GPT-OSS 120B-ке қол жеткізу"},
  "Защитный ключ задаётся владельцем в Cloudflare. Он действует только в этой открытой вкладке и не сохраняется на устройстве.": {"en":"The owner sets the access key in Cloudflare. It works only in this tab and is not stored on the device.","kk":"Қорғау кілтін иесі Cloudflare-де орнатады. Ол тек осы қойындыда жұмыс істейді және құрылғыда сақталмайды."},
  "Можно выбрать чат без проекта или перенести из другого проекта.": {"en":"Choose an ungrouped chat or move one from another project.","kk":"Жобасыз чатты таңдаңыз немесе оны басқа жобадан ауыстырыңыз."},
  "Название не должно превышать 100 символов.": {"en":"The name must not exceed 100 characters.","kk":"Атау 100 таңбадан аспауы керек.","pt":"O nome não pode exceder 100 caracteres.","es":"El nombre no debe superar los 100 caracteres.","fr":"Le nom ne doit pas dépasser 100 caractères.","ar":"يجب ألا يتجاوز الاسم 100 حرف.","zh":"名称不能超过100个字符。","ko":"이름은 100자를 초과할 수 없습니다.","ja":"名前は100文字以内にしてください。","de":"Der Name darf höchstens 100 Zeichen lang sein.","it":"Il nome non può superare 100 caratteri.","tr":"Ad 100 karakteri geçmemelidir.","pl":"Nazwa nie może przekraczać 100 znaków.","hi":"नाम 100 वर्णों से अधिक नहीं होना चाहिए।","vi":"Tên không được vượt quá 100 ký tự.","id":"Nama tidak boleh melebihi 100 karakter."},
  "Пока нет ответа ИИ для оценки.": {"en":"There is no AI response to rate yet.","kk":"Әзірге бағалайтын ЖИ жауабы жоқ.","pt":"Ainda não há uma resposta de IA para avaliar.","es":"Todavía no hay una respuesta de IA que valorar.","fr":"Aucune réponse de l’IA à évaluer pour le moment.","ar":"لا يوجد رد من الذكاء الاصطناعي لتقييمه بعد.","zh":"暂时没有可评价的 AI 回答。","ko":"아직 평가할 AI 답변이 없습니다.","ja":"まだ評価できるAIの回答がありません。","de":"Es gibt noch keine KI-Antwort zum Bewerten.","it":"Non c’è ancora una risposta dell’IA da valutare.","tr":"Henüz değerlendirilecek bir yapay zekâ yanıtı yok.","pl":"Nie ma jeszcze odpowiedzi AI do oceny.","hi":"अभी मूल्यांकन के लिए कोई AI उत्तर नहीं है।","vi":"Chưa có câu trả lời AI để đánh giá.","id":"Belum ada jawaban AI untuk dinilai."},
  "Оценка сохранена в текущей вкладке.": {"en":"Rating saved in this tab.","kk":"Баға осы қойындыда сақталды.","pt":"Avaliação guardada neste separador.","es":"Valoración guardada en esta pestaña.","fr":"Évaluation enregistrée dans cet onglet.","ar":"تم حفظ التقييم في علامة التبويب الحالية.","zh":"评价已保存在当前标签页。","ko":"평가가 현재 탭에 저장되었습니다.","ja":"評価はこのタブに保存されました。","de":"Bewertung in diesem Tab gespeichert.","it":"Valutazione salvata in questa scheda.","tr":"Değerlendirme bu sekmede kaydedildi.","pl":"Ocena została zapisana w tej karcie.","hi":"रेटिंग इस टैब में सहेजी गई है।","vi":"Đánh giá đã được lưu trong thẻ này.","id":"Penilaian disimpan di tab ini."},
  "Сначала получите полный ответ. Черновик уточнения сохранён.": {"en":"Get a complete answer first. Your revision draft has been kept.","kk":"Алдымен толық жауап алыңыз. Нақтылау нобайы сақталды.","pt":"Obtenha primeiro uma resposta completa. O rascunho da revisão foi mantido.","es":"Obtén primero una respuesta completa. Se ha conservado el borrador de la revisión.","fr":"Obtenez d’abord une réponse complète. Le brouillon de modification est conservé.","ar":"احصل أولاً على إجابة كاملة. تم الاحتفاظ بمسودة التعديل.","zh":"请先获取完整回答。修改草稿已保留。","ko":"먼저 완전한 답변을 받으세요. 수정 초안은 보존되었습니다.","ja":"先に完全な回答を取得してください。修正の下書きは保持されています。","de":"Rufen Sie zuerst eine vollständige Antwort ab. Ihr Änderungsentwurf bleibt erhalten.","it":"Ottieni prima una risposta completa. La bozza di revisione è stata conservata.","tr":"Önce tam bir yanıt alın. Düzenleme taslağınız korundu.","pl":"Najpierw uzyskaj pełną odpowiedź. Szkic poprawki został zachowany.","hi":"पहले पूरा उत्तर प्राप्त करें। संशोधन का मसौदा सुरक्षित है।","vi":"Hãy nhận câu trả lời đầy đủ trước. Bản nháp chỉnh sửa đã được giữ lại.","id":"Dapatkan jawaban lengkap terlebih dahulu. Draf revisi Anda tetap tersimpan."},
  "Временные чаты нельзя закреплять в истории.": {"en":"Temporary chats cannot be pinned in history.","kk":"Уақытша чаттарды тарихқа бекітуге болмайды.","pt":"Não é possível fixar conversas temporárias no histórico.","es":"No se pueden fijar chats temporales en el historial.","fr":"Les chats temporaires ne peuvent pas être épinglés dans l’historique.","ar":"لا يمكن تثبيت المحادثات المؤقتة في السجل.","zh":"临时聊天无法固定到历史记录。","ko":"임시 채팅은 기록에 고정할 수 없습니다.","ja":"一時チャットは履歴に固定できません。","de":"Temporäre Chats können nicht im Verlauf angeheftet werden.","it":"Le chat temporanee non possono essere fissate nella cronologia.","tr":"Geçici sohbetler geçmişe sabitlenemez.","pl":"Czatów tymczasowych nie można przypinać w historii.","hi":"अस्थायी चैट को इतिहास में पिन नहीं किया जा सकता।","vi":"Không thể ghim cuộc trò chuyện tạm thời trong lịch sử.","id":"Chat sementara tidak dapat disematkan dalam riwayat."},
  "Оценка снята.": {"en":"Rating removed.","kk":"Баға алынды.","pt":"Avaliação removida.","es":"Valoración eliminada.","fr":"Évaluation retirée.","ar":"تمت إزالة التقييم.","zh":"评价已取消。","ko":"평가가 취소되었습니다.","ja":"評価を取り消しました。","de":"Bewertung entfernt.","it":"Valutazione rimossa.","tr":"Değerlendirme kaldırıldı.","pl":"Ocena została usunięta.","hi":"रेटिंग हटा दी गई।","vi":"Đã xóa đánh giá.","id":"Penilaian dihapus."},
  "Прокручиваемая таблица": {"en":"Scrollable table","kk":"Айналдырылатын кесте"},
  "Код": {"en":"Code","kk":"Код"},
  "Положительная оценка ответа": {"en":"Positive response rating","kk":"Жауапқа оң баға","pt":"Avaliação positiva da resposta","es":"Valoración positiva de la respuesta","fr":"Évaluation positive de la réponse","ar":"تقييم إيجابي للرد","zh":"正面评价回答","ko":"답변 긍정 평가","ja":"回答を高く評価","de":"Positive Antwortbewertung","it":"Valutazione positiva della risposta","tr":"Olumlu yanıt değerlendirmesi","pl":"Pozytywna ocena odpowiedzi","hi":"उत्तर का सकारात्मक मूल्यांकन","vi":"Đánh giá tích cực câu trả lời","id":"Penilaian positif jawaban"},
  "Отрицательная оценка ответа": {"en":"Negative response rating","kk":"Жауапқа теріс баға","pt":"Avaliação negativa da resposta","es":"Valoración negativa de la respuesta","fr":"Évaluation négative de la réponse","ar":"تقييم سلبي للرد","zh":"负面评价回答","ko":"답변 부정 평가","ja":"回答を低く評価","de":"Negative Antwortbewertung","it":"Valutazione negativa della risposta","tr":"Olumsuz yanıt değerlendirmesi","pl":"Negatywna ocena odpowiedzi","hi":"उत्तर का नकारात्मक मूल्यांकन","vi":"Đánh giá tiêu cực câu trả lời","id":"Penilaian negatif jawaban"},
  "Сначала введите текст или описание задачи.": {"en":"Enter a text or task description first.","kk":"Алдымен мәтінді немесе тапсырма сипаттамасын енгізіңіз.",pt:"Insira primeiro o texto ou a descrição da tarefa.",es:"Introduce primero el texto o la descripción de la tarea.",fr:"Saisissez d’abord le texte ou la description de la tâche.",ar:"أدخل النص أو وصف المهمة أولاً.",zh:"请先输入文本或任务描述。",ko:"먼저 텍스트 또는 작업 설명을 입력하세요.",ja:"先にテキストまたはタスクの説明を入力してください。",de:"Geben Sie zuerst Text oder eine Aufgabenbeschreibung ein.",it:"Inserisci prima il testo o la descrizione dell’attività.",tr:"Önce metni veya görev açıklamasını girin.",pl:"Najpierw wpisz tekst lub opis zadania.",hi:"पहले पाठ या कार्य का विवरण दर्ज करें।",vi:"Trước tiên hãy nhập văn bản hoặc mô tả nhiệm vụ.",id:"Masukkan teks atau deskripsi tugas terlebih dahulu."},
  "В поле сообщения есть черновик. Сначала отправьте или очистите его.": {"en":"You already have a draft. Send or clear it first.","kk":"Хабарлама өрісінде аяқталмаған мәтін бар. Алдымен оны жіберіңіз немесе тазалаңыз.","pt":"Já existe um rascunho. Envie-o ou limpe-o primeiro.","es":"Ya tienes un borrador. Envíalo o bórralo primero.","fr":"Vous avez déjà un brouillon. Envoyez-le ou effacez-le d’abord.","ar":"لديك مسودة بالفعل. أرسلها أو امسحها أولاً.","zh":"已有草稿，请先发送或清除。","ko":"이미 작성 중인 내용이 있습니다. 먼저 보내거나 지우세요.","ja":"下書きがあります。先に送信または消去してください。","de":"Es gibt bereits einen Entwurf. Sende oder lösche ihn zuerst.","it":"Hai già una bozza. Inviala o cancellala prima.","tr":"Zaten bir taslağın var. Önce gönder veya temizle.","pl":"Masz już szkic. Najpierw go wyślij lub wyczyść.","hi":"एक मसौदा पहले से है। पहले उसे भेजें या साफ करें।","vi":"Bạn đã có bản nháp. Hãy gửi hoặc xóa trước.","id":"Sudah ada draf. Kirim atau kosongkan dahulu."},
  "Вернуться к черновику": {"en":"Return to draft","kk":"Нобайға оралу","pt":"Voltar ao rascunho","es":"Volver al borrador","fr":"Revenir au brouillon","ar":"العودة إلى المسودة","zh":"返回草稿","ko":"작성 중인 내용으로 돌아가기","ja":"下書きに戻る","de":"Zum Entwurf zurückkehren","it":"Torna alla bozza","tr":"Taslağa dön","pl":"Wróć do szkicu","hi":"मसौदे पर लौटें","vi":"Quay lại bản nháp","id":"Kembali ke draf"},
  "Текст слишком длинный. Сократите описание.": {"en":"Text is too long. Shorten the description.","kk":"Мәтін тым ұзын. Сипаттаманы қысқартыңыз.",pt:"O texto é demasiado longo. Encurte a descrição.",es:"El texto es demasiado largo. Acorta la descripción.",fr:"Le texte est trop long. Raccourcissez la description.",ar:"النص طويل جداً. اختصر الوصف.",zh:"文本过长，请缩短描述。",ko:"텍스트가 너무 깁니다. 설명을 줄이세요.",ja:"テキストが長すぎます。説明を短くしてください。",de:"Der Text ist zu lang. Kürzen Sie die Beschreibung.",it:"Il testo è troppo lungo. Accorcia la descrizione.",tr:"Metin çok uzun. Açıklamayı kısaltın.",pl:"Tekst jest zbyt długi. Skróć opis.",hi:"पाठ बहुत लंबा है। विवरण छोटा करें।",vi:"Văn bản quá dài. Hãy rút ngắn mô tả.",id:"Teks terlalu panjang. Persingkat deskripsi."},
  "Проект с таким названием уже есть.": {"en":"A project with this name already exists.","kk":"Мұндай атауы бар жоба бұрыннан бар."},
  "Повторить можно только последний ответ.": {"en":"Only the latest response can be retried.","kk":"Тек соңғы жауапты қайта сұрауға болады."},
  "Не удалось определить вопрос для повторного ответа.": {"en":"Could not find the original question to retry.","kk":"Жауапты қайталау үшін бастапқы сұрақ табылмады."},
  "Сообщение длиннее 8000 символов. Сократите его перед отправкой.": {"en":"The message is over 8,000 characters. Shorten it before sending.","kk":"Хабарлама 8000 таңбадан ұзын. Жібермес бұрын қысқартыңыз."},
  "Введите ключ не короче 24 символов.": {"en":"Enter an access key of at least 24 characters.","kk":"Кемінде 24 таңбадан тұратын қол жеткізу кілтін енгізіңіз."},
  "Этот чат уже недоступен.": {"en":"This chat is no longer available.","kk":"Бұл чат енді қолжетімді емес."},
  "Дождитесь завершения предыдущего запроса.": {"en":"Wait for the previous request to finish.","kk":"Алдыңғы сұраудың аяқталуын күтіңіз."},
  "Дождитесь завершения текущего запроса.": {"en":"Wait for the current request to finish.","kk":"Ағымдағы сұраудың аяқталуын күтіңіз."},
  "Завершите предыдущий запрос.": {"en":"Finish the previous request first.","kk":"Алдымен алдыңғы сұрауды аяқтаңыз."},
  "Ключ принят для текущей вкладки. Проверка происходит при запросе.": {"en":"Key entered for this tab. It will be checked on the next request.","kk":"Кілт осы қойынды үшін енгізілді. Ол келесі сұрауда тексеріледі."},
  "Открыть чат": {"en":"Open chat","kk":"Чатты ашу"},
  "Закреплённый чат": {"en":"Pinned chat","kk":"Бекітілген чат"},
  "Убрать из проекта": {"en":"Remove from project","kk":"Жобадан алып тастау"},
  "Выбран размер текста для предпросмотра.": {"en":"Text size updated.","kk":"Мәтін өлшемі өзгертілді.","pt":"Tamanho do texto atualizado.","es":"Tamaño del texto actualizado.","fr":"Taille du texte mise à jour.","ar":"تم تحديث حجم النص.","zh":"文字大小已更新。","ko":"글자 크기가 변경되었습니다.","ja":"文字サイズを変更しました。","de":"Textgröße aktualisiert.","it":"Dimensione del testo aggiornata.","tr":"Metin boyutu güncellendi.","pl":"Rozmiar tekstu został zmieniony.","hi":"टेक्स्ट का आकार बदल दिया गया है।","vi":"Đã cập nhật cỡ chữ.","id":"Ukuran teks diperbarui."},
  "Ответ ИИ сейчас недоступен. Попробуйте позже.": {"en":"AI response is unavailable. Try again later.","kk":"ЖИ жауабы қазір қолжетімсіз. Кейінірек қайталаңыз."},
  "Очистить поиск переписок": {"en":"Clear chat search","kk":"Чат іздеуін тазалау"},
  "Боковое меню": {"en":"Sidebar","kk":"Бүйірлік мәзір"},
  "На главную Kaz AI": {"en":"Kaz AI home","kk":"Kaz AI басты беті"},
  "Закрыть меню": {"en":"Close menu","kk":"Мәзірді жабу"},
  "Разделы": {"en":"Sections","kk":"Бөлімдер"},
  "Открыть меню": {"en":"Open menu","kk":"Мәзірді ашу"},
  "Переключить тему": {"en":"Toggle theme","kk":"Тақырыпты ауыстыру"},
  "Выбор языка интерфейса": {"en":"Interface language","kk":"Интерфейс тілі"},
  "Главная Kaz AI": {"en":"Kaz AI home","kk":"Kaz AI басты беті"},
  "Добавить файл или изображение": {"en":"Add file or image","kk":"Файл немесе сурет қосу"},
  "Голосовой ввод — позже": {"en":"Voice input — coming later","kk":"Дауыспен енгізу — кейінірек"},
  "Отправить сообщение": {"en":"Send message","kk":"Хабарлама жіберу"},
  "Закрыть окно входа": {"en":"Close sign-in window","kk":"Кіру терезесін жабу"},
  "Ключ доступа": {"en":"Access key","kk":"Қол жеткізу кілті"},
  "Ключ доступа слишком длинный. Максимум 1000 символов.": {"en":"Access key too long. Maximum 1,000 characters.","kk":"Қол жеткізу кілті тым ұзын. Ең көбі 1000 таңба."},
  "Начать новую переписку": {"en":"Start a new conversation","kk":"Жаңа әңгіме бастау"},
  "Вернуться к предыдущим разговорам": {"en":"Return to previous conversations","kk":"Алдыңғы әңгімелерге оралу"},
  "Найти разговор по словам": {"en":"Find a conversation by keywords","kk":"Сөздер бойынша әңгімені табу"},
  "Изменить название переписки": {"en":"Change a conversation title","kk":"Әңгіме атауын өзгерту"},
  "Удалить чат": {"en":"Delete chat","kk":"Чатты жою"},
  "Убрать ненужную переписку": {"en":"Remove an unwanted conversation","kk":"Қажетсіз әңгімені жою"},
  "Закрепить чат": {"en":"Pin chat","kk":"Чатты бекіту"},
  "Держать важное наверху": {"en":"Keep important chats at the top","kk":"Маңызды чаттарды жоғарыда ұстау"},
  "Папки и проекты": {"en":"Folders and projects","kk":"Қалталар мен жобалар"},
  "Группировать разговоры": {"en":"Organize conversations into groups","kk":"Әңгімелерді топтарға бөлу"},
  "Попросить ответ заново": {"en":"Ask for an answer again","kk":"Жауапты қайта сұрау"},
  "Остановить ответ": {"en":"Stop response","kk":"Жауапты тоқтату"},
  "Прервать генерацию": {"en":"Stop response generation","kk":"Жауап жасауды тоқтату"},
  "Оценка ответа": {"en":"Rate answer","kk":"Жауапты бағалау"},
  "Лайк или дизлайк": {"en":"Like or dislike an answer","kk":"Жауапты ұнату немесе ұнатпау"},
  "Обычный чат": {"en":"Standard AI chat","kk":"Кәдімгі ЖИ чаты"},
  "Разговор с GPT-OSS 120B": {"en":"Chat with GPT-OSS 120B","kk":"GPT-OSS 120B-пен сөйлесу"},
  "Уровни рассуждения": {"en":"Reasoning levels","kk":"Ойлау деңгейлері"},
  "Низкий, средний, высокий и углублённый": {"en":"Low, medium, high and deep","kk":"Төмен, орташа, жоғары және терең"},
  "Переводить между языками": {"en":"Translate between languages","kk":"Тілдер арасында аудару"},
  "Программирование": {"en":"Programming","kk":"Бағдарламалау"},
  "Помощь с кодом и ошибками": {"en":"Help with code and errors","kk":"Код пен қателер бойынша көмек"},
  "Работа с документами": {"en":"Work with documents","kk":"Құжаттармен жұмыс"},
  "Подготовка текстов и документов": {"en":"Draft texts and documents","kk":"Мәтіндер мен құжаттарды дайындау"},
  "Правила общения с ИИ": {"en":"Set rules for AI conversations","kk":"ЖИ-мен сөйлесу ережелері"},
  "Переписка без постоянной истории": {"en":"Chat without permanent history","kk":"Тұрақты тарихсыз әңгіме"},
  "Светлая и тёмная тема": {"en":"Light and dark themes","kk":"Ашық және қараңғы тақырып"},
  "Два варианта оформления": {"en":"Two appearance options","kk":"Екі көрініс нұсқасы"},
  "Русский, казахский, английский": {"en":"Russian, Kazakh, English","kk":"Орыс, қазақ, ағылшын"},
  "Удобное чтение": {"en":"Comfortable reading","kk":"Ыңғайлы оқу"},
  "Скачать свои разговоры": {"en":"Download your conversations","kk":"Әңгімелеріңізді жүктеп алу"}
};
  Object.assign(dictionary,{
    "Загрузить текстовый файл":{en:"Load text file",kk:"Мәтіндік файлды жүктеу",pt:"Carregar arquivo de texto",es:"Cargar archivo de texto",fr:"Charger un fichier texte",ar:"تحميل ملف نصي",zh:"加载文本文件",ko:"텍스트 파일 불러오기",ja:"テキストファイルを読み込む",de:"Textdatei laden",it:"Carica file di testo",tr:"Metin dosyası yükle",pl:"Wczytaj plik tekstowy",hi:"टेक्स्ट फ़ाइल लोड करें",vi:"Tải tệp văn bản",id:"Muat file teks"},
    "Выберите один текстовый файл.":{en:"Choose one text file.",kk:"Бір мәтіндік файлды таңдаңыз.",pt:"Escolha um ficheiro de texto.",es:"Selecciona un archivo de texto.",fr:"Choisissez un fichier texte.",ar:"اختر ملفاً نصياً واحداً.",zh:"请选择一个文本文件。",ko:"텍스트 파일 하나를 선택하세요.",ja:"テキストファイルを1つ選択してください。",de:"Wählen Sie eine Textdatei aus.",it:"Seleziona un file di testo.",tr:"Bir metin dosyası seçin.",pl:"Wybierz jeden plik tekstowy.",hi:"एक टेक्स्ट फ़ाइल चुनें।",vi:"Chọn một tệp văn bản.",id:"Pilih satu file teks."},
    "Можно также перетащить текстовый файл в поле.":{en:"You can also drop a text file into the field.",kk:"Мәтіндік файлды өріске сүйреп апаруға болады."},
    "Сначала очистите поле текста.":{en:"Clear the text field first.",kk:"Алдымен мәтін өрісін тазалаңыз.",pt:"Limpe primeiro o campo de texto.",es:"Vacía primero el campo de texto.",fr:"Effacez d’abord le champ de texte.",ar:"امسح حقل النص أولاً.",zh:"请先清空文本框。",ko:"먼저 텍스트 필드를 비우세요.",ja:"先にテキスト欄を空にしてください。",de:"Leeren Sie zuerst das Textfeld.",it:"Svuota prima il campo di testo.",tr:"Önce metin alanını temizleyin.",pl:"Najpierw wyczyść pole tekstowe.",hi:"पहले टेक्स्ट फ़ील्ड खाली करें।",vi:"Trước tiên hãy xóa nội dung ô văn bản.",id:"Kosongkan kolom teks terlebih dahulu."},
    "Текст загружен. Проверьте его перед отправкой.":{en:"Text loaded. Review it before sending.",kk:"Мәтін жүктелді. Жібермес бұрын тексеріңіз."},
    "Текстовый файл слишком большой.":{en:"The text file is too large.",kk:"Мәтіндік файл тым үлкен.",pt:"O ficheiro de texto é demasiado grande.",es:"El archivo de texto es demasiado grande.",fr:"Le fichier texte est trop volumineux.",ar:"الملف النصي كبير جداً.",zh:"文本文件过大。",ko:"텍스트 파일이 너무 큽니다.",ja:"テキストファイルが大きすぎます。",de:"Die Textdatei ist zu groß.",it:"Il file di testo è troppo grande.",tr:"Metin dosyası çok büyük.",pl:"Plik tekstowy jest zbyt duży.",hi:"टेक्स्ट फ़ाइल बहुत बड़ी है।",vi:"Tệp văn bản quá lớn.",id:"File teks terlalu besar."},
    "Текстовый файл пуст.":{en:"The text file is empty.",kk:"Мәтіндік файл бос.",pt:"O ficheiro de texto está vazio.",es:"El archivo de texto está vacío.",fr:"Le fichier texte est vide.",ar:"الملف النصي فارغ.",zh:"文本文件为空。",ko:"텍스트 파일이 비어 있습니다.",ja:"テキストファイルが空です。",de:"Die Textdatei ist leer.",it:"Il file di testo è vuoto.",tr:"Metin dosyası boş.",pl:"Plik tekstowy jest pusty.",hi:"टेक्स्ट फ़ाइल खाली है।",vi:"Tệp văn bản trống.",id:"File teks kosong."},
    "Не удалось прочитать текстовый файл UTF-8.":{en:"Could not read the UTF-8 text file.",kk:"UTF-8 мәтіндік файлын оқу мүмкін болмады.",pt:"Não foi possível ler o ficheiro de texto UTF-8.",es:"No se pudo leer el archivo de texto UTF-8.",fr:"Impossible de lire le fichier texte UTF-8.",ar:"تعذّرت قراءة الملف النصي UTF-8.",zh:"无法读取 UTF-8 文本文件。",ko:"UTF-8 텍스트 파일을 읽을 수 없습니다.",ja:"UTF-8テキストファイルを読み込めませんでした。",de:"Die UTF-8-Textdatei konnte nicht gelesen werden.",it:"Impossibile leggere il file di testo UTF-8.",tr:"UTF-8 metin dosyası okunamadı.",pl:"Nie udało się odczytać pliku tekstowego UTF-8.",hi:"UTF-8 टेक्स्ट फ़ाइल नहीं पढ़ी जा सकी।",vi:"Không thể đọc tệp văn bản UTF-8.",id:"Tidak dapat membaca file teks UTF-8."},
    "Выбранный уровень рассуждения":{en:"Selected reasoning level",kk:"Таңдалған ойлау деңгейі",pt:"Nível de raciocínio selecionado",es:"Nivel de razonamiento seleccionado",fr:"Niveau de raisonnement sélectionné",ar:"مستوى الاستدلال المحدد",zh:"所选推理级别",ko:"선택한 추론 수준",ja:"選択した推論レベル",de:"Gewählte Schlussfolgerungsstufe",it:"Livello di ragionamento selezionato",tr:"Seçilen akıl yürütme düzeyi",pl:"Wybrany poziom rozumowania",hi:"चुना गया तर्क स्तर",vi:"Mức suy luận đã chọn",id:"Tingkat penalaran yang dipilih"},
    "Скачать ответ":{en:"Download answer",kk:"Жауапты жүктеу",pt:"Baixar resposta",es:"Descargar respuesta",fr:"Télécharger la réponse",ar:"تنزيل الإجابة",zh:"下载回答",ko:"답변 다운로드",ja:"回答をダウンロード",de:"Antwort herunterladen",it:"Scarica risposta",tr:"Yanıtı indir",pl:"Pobierz odpowiedź",hi:"उत्तर डाउनलोड करें",vi:"Tải câu trả lời",id:"Unduh jawaban"},
    "Скачать код":{en:"Download code",kk:"Кодты жүктеу",pt:"Baixar código",es:"Descargar código",fr:"Télécharger le code",ar:"تنزيل الرمز",zh:"下载代码",ko:"코드 다운로드",ja:"コードをダウンロード",de:"Code herunterladen",it:"Scarica codice",tr:"Kodu indir",pl:"Pobierz kod",hi:"कोड डाउनलोड करें",vi:"Tải mã",id:"Unduh kode"},
    "Файл кода подготовлен.":{en:"Code file prepared.",kk:"Код файлы дайын.",pt:"Arquivo de código preparado.",es:"Archivo de código preparado.",fr:"Fichier de code préparé.",ar:"تم تجهيز ملف الرمز.",zh:"代码文件已准备好。",ko:"코드 파일이 준비되었습니다。",ja:"コードファイルが準備されました。",de:"Codedatei vorbereitet.",it:"File di codice preparato.",tr:"Kod dosyası hazırlandı.",pl:"Plik kodu przygotowany.",hi:"कोड फ़ाइल तैयार है।",vi:"Đã chuẩn bị tệp mã.",id:"Berkas kode siap."},
    "Файл ответа подготовлен.":{en:"Answer file prepared.",kk:"Жауап файлы дайын.",pt:"Arquivo da resposta preparado.",es:"Archivo de respuesta preparado.",fr:"Fichier de réponse préparé.",ar:"تم تجهيز ملف الإجابة.",zh:"回答文件已准备好。",ko:"답변 파일이 준비되었습니다.",ja:"回答ファイルを準備しました。",de:"Antwortdatei vorbereitet.",it:"File della risposta preparato.",tr:"Yanıt dosyası hazırlandı.",pl:"Plik odpowiedzi przygotowany.",hi:"उत्तर फ़ाइल तैयार है।",vi:"Đã chuẩn bị tệp câu trả lời.",id:"Berkas jawaban siap."},
    "Применённые инструкции:":{en:"Applied instructions:",kk:"Қолданылған нұсқаулар:",pt:"Instruções aplicadas:",es:"Instrucciones aplicadas:",fr:"Instructions appliquées :",ar:"التعليمات المطبقة:",zh:"已应用的指令：",ko:"적용된 지침:",ja:"適用済みの指示：",de:"Angewendete Anweisungen:",it:"Istruzioni applicate:",tr:"Uygulanan talimatlar:",pl:"Zastosowane instrukcje:",hi:"लागू निर्देश:",vi:"Hướng dẫn đã áp dụng:",id:"Instruksi yang diterapkan:"},
    "Есть неприменённые изменения":{en:"Unapplied changes",kk:"Қолданылмаған өзгерістер бар",pt:"Alterações não aplicadas",es:"Cambios sin aplicar",fr:"Modifications non appliquées",ar:"تغييرات غير مطبقة",zh:"有未应用的更改",ko:"적용되지 않은 변경 사항",ja:"未適用の変更があります",de:"Nicht angewendete Änderungen",it:"Modifiche non applicate",tr:"Uygulanmamış değişiklikler",pl:"Niezastosowane zmiany",hi:"लागू न किए गए बदलाव",vi:"Có thay đổi chưa áp dụng",id:"Perubahan belum diterapkan"},
    "Восстановить текст":{en:"Restore text",kk:"Мәтінді қалпына келтіру",pt:"Restaurar texto",es:"Restaurar texto",fr:"Restaurer le texte",ar:"استعادة النص",zh:"恢复文本",ko:"텍스트 복원",ja:"テキストを復元",de:"Text wiederherstellen",it:"Ripristina testo",tr:"Metni geri yükle",pl:"Przywróć tekst",hi:"पाठ पुनर्स्थापित करें",vi:"Khôi phục văn bản",id:"Pulihkan teks"},
    "Переписок для экспорта:":{en:"Conversations to export:",kk:"Экспортталатын чаттар:"},
    "Сообщений:":{en:"Messages:",kk:"Хабарламалар:"},
    "Текст скопирован.":{en:"Text copied.",kk:"Мәтін көшірілді.",pt:"Texto copiado.",es:"Texto copiado.",fr:"Texte copié.",ar:"تم نسخ النص.",zh:"文本已复制。",ko:"텍스트를 복사했습니다.",ja:"テキストをコピーしました。",de:"Text kopiert.",it:"Testo copiato.",tr:"Metin kopyalandı.",pl:"Tekst skopiowany.",hi:"पाठ कॉपी हो गया।",vi:"Đã sao chép văn bản.",id:"Teks disalin."},
    "Не удалось скопировать текст.":{en:"Could not copy text.",kk:"Мәтінді көшіру мүмкін болмады.",pt:"Não foi possível copiar o texto.",es:"No se pudo copiar el texto.",fr:"Impossible de copier le texte.",ar:"تعذر نسخ النص.",zh:"无法复制文本。",ko:"텍스트를 복사하지 못했습니다.",ja:"テキストをコピーできませんでした。",de:"Text konnte nicht kopiert werden.",it:"Impossibile copiare il testo.",tr:"Metin kopyalanamadı.",pl:"Nie udało się skopiować tekstu.",hi:"पाठ कॉपी नहीं हो सका।",vi:"Không thể sao chép văn bản.",id:"Tidak dapat menyalin teks."},
    "Мой профиль":{en:"My profile",kk:"Менің профилім",pt:"Meu perfil",es:"Mi perfil",fr:"Mon profil",ar:"ملفي الشخصي",zh:"我的个人资料",ko:"내 프로필",ja:"マイプロフィール",de:"Mein Profil",it:"Il mio profilo",tr:"Profilim",pl:"Mój profil",hi:"मेरी प्रोफ़ाइल",vi:"Hồ sơ của tôi",id:"Profil saya"},
    "Назад":{en:"Back",kk:"Артқа",pt:"Voltar",es:"Atrás",fr:"Retour",ar:"رجوع",zh:"返回",ko:"뒤로",ja:"戻る",de:"Zurück",it:"Indietro",tr:"Geri",pl:"Wstecz",hi:"वापस",vi:"Quay lại",id:"Kembali"},
    "Свернуть меню":{en:"Collapse sidebar",kk:"Мәзірді жинау",pt:"Recolher menu",es:"Contraer menú",fr:"Réduire le menu",ar:"طي القائمة",zh:"收起侧栏",ko:"사이드바 접기",ja:"サイドバーを折りたたむ",de:"Menü einklappen",it:"Comprimi menu",tr:"Menüyü daralt",pl:"Zwiń menu",hi:"मेनू समेटें",vi:"Thu gọn menu",id:"Ciutkan menu"},
    "Развернуть меню":{en:"Expand sidebar",kk:"Мәзірді ашу",pt:"Expandir menu",es:"Expandir menú",fr:"Développer le menu",ar:"توسيع القائمة",zh:"展开侧栏",ko:"사이드바 펼치기",ja:"サイドバーを展開",de:"Menü ausklappen",it:"Espandi menu",tr:"Menüyü genişlet",pl:"Rozwiń menu",hi:"मेनू फैलाएँ",vi:"Mở rộng menu",id:"Perluas menu"}
  });
  // Arabic shell labels retain their original control locations.
  for(const [key,ar] of Object.entries({
  "ЛИЧНОЕ ПРОСТРАНСТВО":"مساحتك الشخصية",
  "Временный чат":"محادثة مؤقتة",
  "Без добавления в историю текущей вкладки":"لا تُضاف إلى سجل المحادثات في التبويبة الحالية",
  "Включить":"تفعيل",
  "История временная. GPT-OSS 120B доступен при наличии лимита Cloudflare..":"السجل مؤقت. يتوفر GPT-OSS 120B ضمن حصة Cloudflare.",
  "Настройки": "الإعدادات",
  "Основные параметры вашего будущего Kaz AI.": "خصص تجربة استخدام Kaz AI.",
  "Напишите сообщение...": "اكتب رسالة...",
  "Средний": "متوسط",
  "Низкий": "منخفض",
  "Высокий": "مرتفع",
  "Войти через Google": "تسجيل الدخول عبر Google",
  "Язык интерфейса": "لغة الواجهة",
  "Выбор языка интерфейса": "اختيار لغة الواجهة",
  "Переведены основные элементы сайта. Остальные тексты добавляются поэтапно.": "تُرجمت عناصر الموقع الأساسية وتُضاف بقية النصوص تدريجيًا.",
  "Главная Kaz AI": "الصفحة الرئيسية لـ Kaz AI",
  "Переключить тему": "تبديل السمة",
  "История временная. GPT-OSS 120B доступен при наличии лимита Cloudflare.": "السجل مؤقت. يتوفر GPT-OSS 120B ضمن حصة Cloudflare.",
  "История временная. Настоящие ответы ИИ требуют настройки защищённого Cloudflare.": "سجل المحادثات مؤقت. تتطلب الردود الفعلية إعداد Cloudflare الآمن.",
  "Чаты": "المحادثات",
  "Переписка": "المحادثة",
  "Проекты": "المشاريع",
  "Инструменты": "الأدوات",
  "О проекте": "حول المشروع",
  "Текстовый ИИ": "ذكاء اصطناعي نصي",
  "Боковое меню": "القائمة الجانبية",
  "Автоматически": "تلقائي",
  "Новый чат": "محادثة جديدة",
  "Отправить": "إرسال",
  "Прикрепить файл": "إرفاق ملف",
  "Голосовой ввод": "الإدخال الصوتي",
  "Уровень рассуждения": "مستوى الاستدلال",
  "Остановить": "إيقاف",
  "Повторить запрос": "إعادة المحاولة"
}))dictionary[key]={...dictionary[key],ar};
  // Native navigation and request status labels; user content is not translated.
  for(const [key,values] of Object.entries({
  "Переписка": {
    "pt": "Conversa",
    "es": "Conversación",
    "fr": "Conversation",
    "zh": "对话",
    "ko": "대화",
    "ja": "会話",
    "de": "Unterhaltung",
    "it": "Conversazione",
    "tr": "Sohbet",
    "pl": "Rozmowa",
    "hi": "बातचीत",
    "vi": "Cuộc trò chuyện",
    "id": "Percakapan"
  },
  "Чаты": {
    "pt": "Conversas",
    "es": "Chats",
    "fr": "Discussions",
    "zh": "聊天",
    "ko": "채팅",
    "ja": "チャット",
    "de": "Chats",
    "it": "Chat",
    "tr": "Sohbetler",
    "pl": "Czaty",
    "hi": "चैट",
    "vi": "Trò chuyện",
    "id": "Obrolan"
  },
  "Проекты": {
    "pt": "Projetos",
    "es": "Proyectos",
    "fr": "Projets",
    "zh": "项目",
    "ko": "프로젝트",
    "ja": "プロジェクト",
    "de": "Projekte",
    "it": "Progetti",
    "tr": "Projeler",
    "pl": "Projekty",
    "hi": "प्रोजेक्ट",
    "vi": "Dự án",
    "id": "Proyek"
  },
  "Инструменты": {
    "pt": "Ferramentas",
    "es": "Herramientas",
    "fr": "Outils",
    "zh": "工具",
    "ko": "도구",
    "ja": "ツール",
    "de": "Werkzeuge",
    "it": "Strumenti",
    "tr": "Araçlar",
    "pl": "Narzędzia",
    "hi": "उपकरण",
    "vi": "Công cụ",
    "id": "Alat"
  },
  "Настройки": {
    "pt": "Configurações",
    "es": "Configuración",
    "fr": "Paramètres",
    "zh": "设置",
    "ko": "설정",
    "ja": "設定",
    "de": "Einstellungen",
    "it": "Impostazioni",
    "tr": "Ayarlar",
    "pl": "Ustawienia",
    "hi": "सेटिंग्स",
    "vi": "Cài đặt",
    "id": "Pengaturan"
  },
  "О проекте": {
    "pt": "Sobre o projeto",
    "es": "Acerca del proyecto",
    "fr": "À propos du projet",
    "zh": "关于项目",
    "ko": "프로젝트 정보",
    "ja": "プロジェクトについて",
    "de": "Über das Projekt",
    "it": "Informazioni sul progetto",
    "tr": "Proje hakkında",
    "pl": "O projekcie",
    "hi": "प्रोजेक्ट के बारे में",
    "vi": "Giới thiệu dự án",
    "id": "Tentang proyek"
  },
  "Анализирую запрос…": {
    "pt": "A processar o pedido…",
    "es": "Procesando la solicitud…",
    "fr": "Traitement de la demande…",
    "ar": "جارٍ معالجة الطلب…",
    "zh": "正在处理请求…",
    "ko": "요청 처리 중…",
    "ja": "リクエストを処理中…",
    "de": "Anfrage wird verarbeitet…",
    "it": "Elaborazione della richiesta…",
    "tr": "İstek işleniyor…",
    "pl": "Przetwarzanie żądania…",
    "hi": "अनुरोध संसाधित हो रहा है…",
    "vi": "Đang xử lý yêu cầu…",
    "id": "Memproses permintaan…"
  },
  "Дождитесь завершения текущего запроса.": {
    "pt": "Aguarde a conclusão do pedido atual.",
    "es": "Espera a que termine la solicitud actual.",
    "fr": "Attendez la fin de la demande en cours.",
    "ar": "انتظر حتى ينتهي الطلب الحالي.",
    "zh": "请等待当前请求完成。",
    "ko": "현재 요청이 끝날 때까지 기다려 주세요.",
    "ja": "現在のリクエストが終わるまでお待ちください。",
    "de": "Warten Sie, bis die aktuelle Anfrage abgeschlossen ist.",
    "it": "Attendi il completamento della richiesta corrente.",
    "tr": "Mevcut isteğin tamamlanmasını bekleyin.",
    "pl": "Poczekaj na zakończenie bieżącego żądania.",
    "hi": "मौजूदा अनुरोध पूरा होने तक प्रतीक्षा करें।",
    "vi": "Hãy đợi yêu cầu hiện tại hoàn tất.",
    "id": "Tunggu hingga permintaan saat ini selesai."
  },
  "Cloudflare не разрешает использовать выбранную модель в этом аккаунте.": {
    "en": "Cloudflare does not permit this account to use the selected model.",
    "kk": "Cloudflare бұл аккаунтқа таңдалған модельді пайдалануға рұқсат бермейді.",
    "pt": "A Cloudflare não permite usar o modelo selecionado nesta conta.",
    "es": "Cloudflare no permite usar el modelo seleccionado en esta cuenta.",
    "fr": "Cloudflare n’autorise pas ce compte à utiliser le modèle sélectionné.",
    "ar": "لا يسمح Cloudflare لهذا الحساب باستخدام النموذج المحدد.",
    "zh": "Cloudflare 不允许此账户使用所选模型。",
    "ko": "Cloudflare에서 이 계정의 선택한 모델 사용을 허용하지 않습니다.",
    "ja": "Cloudflare はこのアカウントで選択したモデルの使用を許可していません。",
    "de": "Cloudflare erlaubt diesem Konto die Nutzung des gewählten Modells nicht.",
    "it": "Cloudflare non consente a questo account di usare il modello selezionato.",
    "tr": "Cloudflare bu hesabın seçilen modeli kullanmasına izin vermiyor.",
    "pl": "Cloudflare nie zezwala temu kontu na użycie wybranego modelu.",
    "hi": "Cloudflare इस खाते को चुना गया मॉडल उपयोग करने की अनुमति नहीं देता।",
    "vi": "Cloudflare không cho phép tài khoản này sử dụng mô hình đã chọn.",
    "id": "Cloudflare tidak mengizinkan akun ini menggunakan model yang dipilih."
  },
  "Модель сейчас недоступна в Cloudflare. Попробуйте позже.": {
    "en": "The model is currently unavailable in Cloudflare. Try again later.",
    "kk": "Модель Cloudflare жүйесінде қазір қолжетімсіз. Кейінірек қайталаңыз.",
    "pt": "O modelo está indisponível na Cloudflare. Tente mais tarde.",
    "es": "El modelo no está disponible en Cloudflare. Inténtalo más tarde.",
    "fr": "Le modèle est indisponible sur Cloudflare. Réessayez plus tard.",
    "ar": "النموذج غير متاح حاليًا في Cloudflare. حاول لاحقًا.",
    "zh": "Cloudflare 中的模型暂不可用。请稍后重试。",
    "ko": "현재 Cloudflare에서 모델을 사용할 수 없습니다. 나중에 다시 시도하세요.",
    "ja": "現在 Cloudflare でモデルを利用できません。後でもう一度お試しください。",
    "de": "Das Modell ist derzeit bei Cloudflare nicht verfügbar. Versuchen Sie es später erneut.",
    "it": "Il modello non è disponibile su Cloudflare. Riprova più tardi.",
    "tr": "Model şu anda Cloudflare’da kullanılamıyor. Daha sonra tekrar deneyin.",
    "pl": "Model jest obecnie niedostępny w Cloudflare. Spróbuj później.",
    "hi": "मॉडल अभी Cloudflare पर उपलब्ध नहीं है। बाद में फिर प्रयास करें।",
    "vi": "Mô hình hiện không khả dụng trên Cloudflare. Hãy thử lại sau.",
    "id": "Model saat ini tidak tersedia di Cloudflare. Coba lagi nanti."
  }
}))dictionary[key]={...dictionary[key],...values};
  // Existing text-tool and answer controls have native labels in all interface languages.
  for(const [key,values] of Object.entries({
  "Язык перевода": {
    "en": "Translation language",
    "kk": "Аударма тілі",
    "pt": "Idioma da tradução",
    "es": "Idioma de traducción",
    "fr": "Langue de traduction",
    "ar": "لغة الترجمة",
    "zh": "翻译语言",
    "ko": "번역 언어",
    "ja": "翻訳先の言語",
    "de": "Zielsprache",
    "it": "Lingua di traduzione",
    "tr": "Çeviri dili",
    "pl": "Język tłumaczenia",
    "hi": "अनुवाद की भाषा",
    "vi": "Ngôn ngữ dịch",
    "id": "Bahasa terjemahan"
  },
  "Текст для перевода": {
    "en": "Text to translate",
    "kk": "Аударылатын мәтін",
    "pt": "Texto a traduzir",
    "es": "Texto para traducir",
    "fr": "Texte à traduire",
    "ar": "النص المراد ترجمته",
    "zh": "待翻译文本",
    "ko": "번역할 텍스트",
    "ja": "翻訳するテキスト",
    "de": "Zu übersetzender Text",
    "it": "Testo da tradurre",
    "tr": "Çevrilecek metin",
    "pl": "Tekst do tłumaczenia",
    "hi": "अनुवाद के लिए पाठ",
    "vi": "Văn bản cần dịch",
    "id": "Teks untuk diterjemahkan"
  },
  "Описание документа": {
    "en": "Document description",
    "kk": "Құжаттың сипаттамасы",
    "pt": "Descrição do documento",
    "es": "Descripción del documento",
    "fr": "Description du document",
    "ar": "وصف المستند",
    "zh": "文档描述",
    "ko": "문서 설명",
    "ja": "文書の説明",
    "de": "Dokumentbeschreibung",
    "it": "Descrizione del documento",
    "tr": "Belge açıklaması",
    "pl": "Opis dokumentu",
    "hi": "दस्तावेज़ का विवरण",
    "vi": "Mô tả tài liệu",
    "id": "Deskripsi dokumen"
  },
  "Подготовить запрос": {
    "en": "Prepare prompt",
    "kk": "Сұрауды дайындау",
    "pt": "Preparar pedido",
    "es": "Preparar solicitud",
    "fr": "Préparer la demande",
    "ar": "إعداد الطلب",
    "zh": "准备请求",
    "ko": "요청 준비",
    "ja": "リクエストを準備",
    "de": "Anfrage vorbereiten",
    "it": "Prepara richiesta",
    "tr": "İsteği hazırla",
    "pl": "Przygotuj zapytanie",
    "hi": "अनुरोध तैयार करें",
    "vi": "Chuẩn bị yêu cầu",
    "id": "Siapkan permintaan"
  },
  "Введите текст для перевода": {
    "en": "Enter text to translate",
    "kk": "Аударатын мәтінді енгізіңіз",
    "pt": "Introduza o texto a traduzir",
    "es": "Introduce el texto para traducir",
    "fr": "Saisissez le texte à traduire",
    "ar": "أدخل النص المراد ترجمته",
    "zh": "输入待翻译文本",
    "ko": "번역할 텍스트 입력",
    "ja": "翻訳するテキストを入力",
    "de": "Zu übersetzenden Text eingeben",
    "it": "Inserisci il testo da tradurre",
    "tr": "Çevrilecek metni girin",
    "pl": "Wpisz tekst do tłumaczenia",
    "hi": "अनुवाद के लिए पाठ दर्ज करें",
    "vi": "Nhập văn bản cần dịch",
    "id": "Masukkan teks untuk diterjemahkan"
  },
  "Размер текста": {
    "en": "Text size",
    "kk": "Мәтін өлшемі",
    "pt": "Tamanho do texto",
    "es": "Tamaño del texto",
    "fr": "Taille du texte",
    "ar": "حجم النص",
    "zh": "文字大小",
    "ko": "글자 크기",
    "ja": "文字サイズ",
    "de": "Textgröße",
    "it": "Dimensione del testo",
    "tr": "Metin boyutu",
    "pl": "Rozmiar tekstu",
    "hi": "टेक्स्ट का आकार",
    "vi": "Cỡ chữ",
    "id": "Ukuran teks"
  },
  "Личные инструкции": {
    "en": "Custom instructions",
    "kk": "Жеке нұсқаулар",
    "pt": "Instruções pessoais",
    "es": "Instrucciones personales",
    "fr": "Instructions personnelles",
    "ar": "التعليمات الشخصية",
    "zh": "个人指令",
    "ko": "개인 지침",
    "ja": "個人用指示",
    "de": "Persönliche Anweisungen",
    "it": "Istruzioni personali",
    "tr": "Kişisel talimatlar",
    "pl": "Instrukcje osobiste",
    "hi": "व्यक्तिगत निर्देश",
    "vi": "Chỉ dẫn cá nhân",
    "id": "Instruksi pribadi"
  },
  "Светлая и тёмная тема": {
    "en": "Light and dark themes",
    "kk": "Ашық және қараңғы тақырып",
    "pt": "Tema claro e escuro",
    "es": "Tema claro y oscuro",
    "fr": "Thème clair et sombre",
    "ar": "المظهر الفاتح والداكن",
    "zh": "浅色和深色主题",
    "ko": "밝은 테마와 어두운 테마",
    "ja": "ライト・ダークテーマ",
    "de": "Helles und dunkles Design",
    "it": "Tema chiaro e scuro",
    "tr": "Açık ve koyu tema",
    "pl": "Jasny i ciemny motyw",
    "hi": "हल्की और गहरी थीम",
    "vi": "Giao diện sáng và tối",
    "id": "Tema terang dan gelap"
  },
  "Оценка ответа": {
    "en": "Rate answer",
    "kk": "Жауапты бағалау",
    "pt": "Avaliar resposta",
    "es": "Valorar respuesta",
    "fr": "Évaluer la réponse",
    "ar": "تقييم الرد",
    "zh": "评价回答",
    "ko": "답변 평가",
    "ja": "回答を評価",
    "de": "Antwort bewerten",
    "it": "Valuta risposta",
    "tr": "Yanıtı değerlendir",
    "pl": "Oceń odpowiedź",
    "hi": "उत्तर का मूल्यांकन",
    "vi": "Đánh giá câu trả lời",
    "id": "Nilai jawaban"
  },
  "Скопировать текст": {
    "en": "Copy text",
    "kk": "Мәтінді көшіру",
    "pt": "Copiar texto",
    "es": "Copiar texto",
    "fr": "Copier le texte",
    "ar": "نسخ النص",
    "zh": "复制文本",
    "ko": "텍스트 복사",
    "ja": "テキストをコピー",
    "de": "Text kopieren",
    "it": "Copia testo",
    "tr": "Metni kopyala",
    "pl": "Kopiuj tekst",
    "hi": "टेक्स्ट कॉपी करें",
    "vi": "Sao chép văn bản",
    "id": "Salin teks"
  },
  "Код ошибки:": {
    "en": "Error ID:",
    "kk": "Қате коды:",
    "pt": "Código de erro:",
    "es": "Código de error:",
    "fr": "Code d’erreur :",
    "ar": "رمز الخطأ:",
    "zh": "错误编号：",
    "ko": "오류 코드:",
    "ja": "エラー ID：",
    "de": "Fehler-ID:",
    "it": "Codice di errore:",
    "tr": "Hata kodu:",
    "pl": "Kod błędu:",
    "hi": "त्रुटि कोड:",
    "vi": "Mã lỗi:",
    "id": "Kode kesalahan:"
  },
  "Действия с ответом": {
    "en": "Answer actions",
    "kk": "Жауап әрекеттері",
    "pt": "Ações da resposta",
    "es": "Acciones de la respuesta",
    "fr": "Actions de la réponse",
    "ar": "إجراءات الرد",
    "zh": "回答操作",
    "ko": "답변 작업",
    "ja": "回答の操作",
    "de": "Antwortaktionen",
    "it": "Azioni della risposta",
    "tr": "Yanıt işlemleri",
    "pl": "Działania odpowiedzi",
    "hi": "उत्तर की कार्रवाइयाँ",
    "vi": "Thao tác với câu trả lời",
    "id": "Tindakan jawaban"
  },
  "Не удалось прочитать текстовый файл UTF-8 или UTF-16 с BOM.": {
    "en": "Could not read UTF-8 or BOM-marked UTF-16 text.",
    "kk": "UTF-8 немесе BOM белгісі бар UTF-16 мәтінін оқу мүмкін болмады.",
    "pt": "Não foi possível ler texto UTF-8 ou UTF-16 com BOM.",
    "es": "No se pudo leer el texto UTF-8 o UTF-16 con BOM.",
    "fr": "Impossible de lire le texte UTF-8 ou UTF-16 avec BOM.",
    "ar": "تعذّرت قراءة نص UTF-8 أو UTF-16 مع BOM.",
    "zh": "无法读取 UTF-8 或带 BOM 的 UTF-16 文本。",
    "ko": "UTF-8 또는 BOM이 있는 UTF-16 텍스트를 읽을 수 없습니다.",
    "ja": "UTF-8 または BOM 付き UTF-16 のテキストを読み込めませんでした。",
    "de": "UTF-8- oder UTF-16-Text mit BOM konnte nicht gelesen werden.",
    "it": "Impossibile leggere testo UTF-8 o UTF-16 con BOM.",
    "tr": "UTF-8 veya BOM içeren UTF-16 metni okunamadı.",
    "pl": "Nie można odczytać tekstu UTF-8 lub UTF-16 z BOM.",
    "hi": "UTF-8 या BOM वाले UTF-16 पाठ को नहीं पढ़ा जा सका।",
    "vi": "Không đọc được văn bản UTF-8 hoặc UTF-16 có BOM.",
    "id": "Tidak dapat membaca teks UTF-8 atau UTF-16 dengan BOM."
  },
  "Восстановить применённые инструкции": {
    "en": "Restore applied instructions",
    "kk": "Қолданылған нұсқауларды қалпына келтіру",
    "pt": "Restaurar instruções aplicadas",
    "es": "Restaurar instrucciones aplicadas",
    "fr": "Restaurer les instructions appliquées",
    "ar": "استعادة التعليمات المطبقة",
    "zh": "恢复已应用的指令",
    "ko": "적용된 지침 복원",
    "ja": "適用済みの指示を復元",
    "de": "Angewendete Anweisungen wiederherstellen",
    "it": "Ripristina istruzioni applicate",
    "tr": "Uygulanan talimatları geri yükle",
    "pl": "Przywróć zastosowane instrukcje",
    "hi": "लागू निर्देश बहाल करें",
    "vi": "Khôi phục chỉ dẫn đã áp dụng",
    "id": "Pulihkan instruksi yang diterapkan"
  },
  "Инструкции применены на текущий сеанс.": {
    "en": "Instructions applied for this session.",
    "kk": "Нұсқаулар осы сеансқа қолданылды.",
    "pt": "Instruções aplicadas nesta sessão.",
    "es": "Instrucciones aplicadas a esta sesión.",
    "fr": "Instructions appliquées à cette session.",
    "ar": "طُبّقت التعليمات لهذه الجلسة.",
    "zh": "指令已应用于当前会话。",
    "ko": "현재 세션에 지침이 적용되었습니다.",
    "ja": "このセッションに指示が適用されました。",
    "de": "Anweisungen für diese Sitzung übernommen.",
    "it": "Istruzioni applicate a questa sessione.",
    "tr": "Talimatlar bu oturuma uygulandı.",
    "pl": "Instrukcje zastosowano w tej sesji.",
    "hi": "इस सत्र के लिए निर्देश लागू किए गए।",
    "vi": "Chỉ dẫn đã được áp dụng cho phiên này.",
    "id": "Instruksi diterapkan untuk sesi ini."
  },
  "Сейчас нет активного ответа.": {
    "en": "No response in progress.",
    "kk": "Қазір жауап жасалып жатқан жоқ.",
    "pt": "Não há resposta ativa.",
    "es": "No hay ninguna respuesta activa.",
    "fr": "Aucune réponse en cours.",
    "ar": "لا توجد إجابة قيد الإنشاء.",
    "zh": "当前没有正在生成的回答。",
    "ko": "진행 중인 답변이 없습니다.",
    "ja": "生成中の回答はありません。",
    "de": "Keine Antwort wird gerade erstellt.",
    "it": "Nessuna risposta in corso.",
    "tr": "Etkin yanıt yok.",
    "pl": "Brak aktywnej odpowiedzi.",
    "hi": "कोई उत्तर तैयार नहीं हो रहा है।",
    "vi": "Không có câu trả lời đang được tạo.",
    "id": "Tidak ada jawaban aktif."
  },
  "Повторить можно только последний ответ.": {
    "en": "Only the latest response can be retried.",
    "kk": "Тек соңғы жауапты қайта сұрауға болады.",
    "pt": "Só a última resposta pode ser regenerada.",
    "es": "Solo se puede regenerar la última respuesta.",
    "fr": "Seule la dernière réponse peut être régénérée.",
    "ar": "يمكن إعادة إنشاء الرد الأخير فقط.",
    "zh": "只能重新生成最新回答。",
    "ko": "마지막 답변만 다시 생성할 수 있습니다.",
    "ja": "最新の回答のみ再生成できます。",
    "de": "Nur die letzte Antwort kann neu generiert werden.",
    "it": "È possibile rigenerare solo l’ultima risposta.",
    "tr": "Yalnızca son yanıt yeniden oluşturulabilir.",
    "pl": "Można ponownie wygenerować tylko ostatnią odpowiedź.",
    "hi": "केवल अंतिम उत्तर फिर से बनाया जा सकता है।",
    "vi": "Chỉ có thể tạo lại câu trả lời cuối cùng.",
    "id": "Hanya jawaban terakhir yang dapat dibuat ulang."
  },
  "Нет ответа ИИ для повторной генерации.": {
    "en": "There is no AI response to regenerate.",
    "kk": "Қайта жасайтын ЖИ жауабы жоқ.",
    "pt": "Não há resposta de IA para regenerar.",
    "es": "No hay una respuesta de IA que regenerar.",
    "fr": "Aucune réponse IA à régénérer.",
    "ar": "لا يوجد رد للذكاء الاصطناعي لإعادة إنشائه.",
    "zh": "没有可重新生成的 AI 回答。",
    "ko": "다시 생성할 AI 답변이 없습니다.",
    "ja": "再生成できる AI 回答がありません。",
    "de": "Keine KI-Antwort zum erneuten Generieren vorhanden.",
    "it": "Nessuna risposta IA da rigenerare.",
    "tr": "Yeniden oluşturulacak yapay zekâ yanıtı yok.",
    "pl": "Brak odpowiedzi AI do ponownego wygenerowania.",
    "hi": "फिर से बनाने के लिए कोई AI उत्तर नहीं है।",
    "vi": "Không có câu trả lời AI để tạo lại.",
    "id": "Tidak ada jawaban AI untuk dibuat ulang."
  }
}))dictionary[key]={...dictionary[key],...values};
  // Native settings, tool labels and bounded AI progress stages.
  for(const [key,values] of Object.entries({
  "Низкий": {
    "en": "Low",
    "kk": "Төмен",
    "pt": "Baixo",
    "es": "Bajo",
    "fr": "Faible",
    "ar": "منخفض",
    "zh": "低",
    "ko": "낮음",
    "ja": "低",
    "de": "Niedrig",
    "it": "Basso",
    "tr": "Düşük",
    "pl": "Niski",
    "hi": "कम",
    "vi": "Thấp",
    "id": "Rendah"
  },
  "Средний": {
    "en": "Medium",
    "kk": "Орташа",
    "pt": "Médio",
    "es": "Medio",
    "fr": "Moyen",
    "ar": "متوسط",
    "zh": "中",
    "ko": "중간",
    "ja": "中",
    "de": "Mittel",
    "it": "Medio",
    "tr": "Orta",
    "pl": "Średni",
    "hi": "मध्यम",
    "vi": "Trung bình",
    "id": "Sedang"
  },
  "Высокий": {
    "en": "High",
    "kk": "Жоғары",
    "pt": "Alto",
    "es": "Alto",
    "fr": "Élevé",
    "ar": "مرتفع",
    "zh": "高",
    "ko": "높음",
    "ja": "高",
    "de": "Hoch",
    "it": "Alto",
    "tr": "Yüksek",
    "pl": "Wysoki",
    "hi": "उच्च",
    "vi": "Cao",
    "id": "Tinggi"
  },
  "Компактный": {
    "en": "Compact",
    "kk": "Ықшам",
    "pt": "Compacto",
    "es": "Compacto",
    "fr": "Compact",
    "ar": "مضغوط",
    "zh": "紧凑",
    "ko": "작게",
    "ja": "コンパクト",
    "de": "Kompakt",
    "it": "Compatto",
    "tr": "Kompakt",
    "pl": "Kompaktowy",
    "hi": "संक्षिप्त",
    "vi": "Gọn",
    "id": "Ringkas"
  },
  "Обычный": {
    "en": "Normal",
    "kk": "Қалыпты",
    "pt": "Normal",
    "es": "Normal",
    "fr": "Normal",
    "ar": "عادي",
    "zh": "普通",
    "ko": "보통",
    "ja": "標準",
    "de": "Normal",
    "it": "Normale",
    "tr": "Normal",
    "pl": "Normalny",
    "hi": "सामान्य",
    "vi": "Bình thường",
    "id": "Normal"
  },
  "Крупный": {
    "en": "Large",
    "kk": "Үлкен",
    "pt": "Grande",
    "es": "Grande",
    "fr": "Grand",
    "ar": "كبير",
    "zh": "大",
    "ko": "크게",
    "ja": "大",
    "de": "Groß",
    "it": "Grande",
    "tr": "Büyük",
    "pl": "Duży",
    "hi": "बड़ा",
    "vi": "Lớn",
    "id": "Besar"
  },
  "Переводчик": {
    "en": "Translator",
    "kk": "Аудармашы",
    "pt": "Tradutor",
    "es": "Traductor",
    "fr": "Traducteur",
    "ar": "مترجم",
    "zh": "翻译器",
    "ko": "번역기",
    "ja": "翻訳",
    "de": "Übersetzer",
    "it": "Traduttore",
    "tr": "Çevirmen",
    "pl": "Tłumacz",
    "hi": "अनुवादक",
    "vi": "Trình dịch",
    "id": "Penerjemah"
  },
  "Помощь с программированием": {
    "en": "Programming help",
    "kk": "Бағдарламалау көмегі",
    "pt": "Ajuda de programação",
    "es": "Ayuda con programación",
    "fr": "Aide à la programmation",
    "ar": "مساعدة في البرمجة",
    "zh": "编程帮助",
    "ko": "프로그래밍 도움",
    "ja": "プログラミング支援",
    "de": "Programmierhilfe",
    "it": "Aiuto con la programmazione",
    "tr": "Programlama yardımı",
    "pl": "Pomoc w programowaniu",
    "hi": "प्रोग्रामिंग सहायता",
    "vi": "Hỗ trợ lập trình",
    "id": "Bantuan pemrograman"
  },
  "Помощь с документами": {
    "en": "Document writing help",
    "kk": "Құжат дайындау көмегі",
    "pt": "Ajuda com documentos",
    "es": "Ayuda con documentos",
    "fr": "Aide aux documents",
    "ar": "مساعدة في المستندات",
    "zh": "文档帮助",
    "ko": "문서 작성 도움",
    "ja": "文書作成支援",
    "de": "Dokumentenhilfe",
    "it": "Aiuto con i documenti",
    "tr": "Belge yardımı",
    "pl": "Pomoc z dokumentami",
    "hi": "दस्तावेज़ सहायता",
    "vi": "Hỗ trợ tài liệu",
    "id": "Bantuan dokumen"
  },
  "Код": {
    "en": "Code",
    "kk": "Код",
    "pt": "Código",
    "es": "Código",
    "fr": "Code",
    "ar": "الكود",
    "zh": "代码",
    "ko": "코드",
    "ja": "コード",
    "de": "Code",
    "it": "Codice",
    "tr": "Kod",
    "pl": "Kod",
    "hi": "कोड",
    "vi": "Mã",
    "id": "Kode"
  },
  "Ответ ИИ сейчас недоступен. Попробуйте позже.": {
    "en": "AI response is unavailable. Try again later.",
    "kk": "ЖИ жауабы қазір қолжетімсіз. Кейінірек қайталаңыз.",
    "pt": "A resposta da IA não está disponível. Tente mais tarde.",
    "es": "La respuesta de IA no está disponible. Inténtalo más tarde.",
    "fr": "La réponse IA est indisponible. Réessayez plus tard.",
    "ar": "رد الذكاء الاصطناعي غير متاح الآن. حاول لاحقًا.",
    "zh": "AI 回答暂不可用，请稍后重试。",
    "ko": "AI 답변을 사용할 수 없습니다. 나중에 다시 시도하세요.",
    "ja": "AI の回答は現在利用できません。後でもう一度お試しください。",
    "de": "Die KI-Antwort ist derzeit nicht verfügbar. Versuchen Sie es später erneut.",
    "it": "La risposta IA non è disponibile. Riprova più tardi.",
    "tr": "Yapay zekâ yanıtı şu anda kullanılamıyor. Daha sonra tekrar deneyin.",
    "pl": "Odpowiedź AI jest niedostępna. Spróbuj ponownie później.",
    "hi": "AI उत्तर अभी उपलब्ध नहीं है। बाद में फिर प्रयास करें।",
    "vi": "Câu trả lời AI hiện không khả dụng. Hãy thử lại sau.",
    "id": "Jawaban AI tidak tersedia. Coba lagi nanti."
  },
  "Готовлю решение": {
    "en": "Preparing a solution",
    "kk": "Шешімді дайындап жатырмын",
    "pt": "A preparar uma solução",
    "es": "Preparando una solución",
    "fr": "Préparation d’une solution",
    "ar": "جارٍ إعداد الحل",
    "zh": "正在准备解答",
    "ko": "해결책 준비 중",
    "ja": "解答を準備中",
    "de": "Lösung wird vorbereitet",
    "it": "Preparazione della soluzione",
    "tr": "Çözüm hazırlanıyor",
    "pl": "Przygotowywanie rozwiązania",
    "hi": "समाधान तैयार हो रहा है",
    "vi": "Đang chuẩn bị lời giải",
    "id": "Menyiapkan solusi"
  },
  "Проверяю решение": {
    "en": "Checking the solution",
    "kk": "Шешімді тексеріп жатырмын",
    "pt": "A verificar a solução",
    "es": "Comprobando la solución",
    "fr": "Vérification de la solution",
    "ar": "جارٍ التحقق من الحل",
    "zh": "正在检查解答",
    "ko": "해결책 확인 중",
    "ja": "解答を確認中",
    "de": "Lösung wird geprüft",
    "it": "Verifica della soluzione",
    "tr": "Çözüm kontrol ediliyor",
    "pl": "Sprawdzanie rozwiązania",
    "hi": "समाधान की जाँच हो रही है",
    "vi": "Đang kiểm tra lời giải",
    "id": "Memeriksa solusi"
  },
  "ИИ отвечает": {
    "en": "AI is responding",
    "kk": "ЖИ жауап беріп жатыр",
    "pt": "A IA está a responder",
    "es": "La IA está respondiendo",
    "fr": "L’IA répond",
    "ar": "الذكاء الاصطناعي يرد",
    "zh": "AI 正在回答",
    "ko": "AI 응답 중",
    "ja": "AI が回答中",
    "de": "KI antwortet",
    "it": "L’IA sta rispondendo",
    "tr": "Yapay zekâ yanıtlıyor",
    "pl": "AI odpowiada",
    "hi": "AI उत्तर दे रहा है",
    "vi": "AI đang trả lời",
    "id": "AI sedang menjawab"
  },
  "Проверяю доказательство": {
    "en": "Checking the proof",
    "kk": "Дәлелді тексеріп жатырмын",
    "pt": "A verificar a demonstração",
    "es": "Comprobando la demostración",
    "fr": "Vérification de la démonstration",
    "ar": "جارٍ التحقق من البرهان",
    "zh": "正在检查证明",
    "ko": "증명 확인 중",
    "ja": "証明を確認中",
    "de": "Beweis wird geprüft",
    "it": "Verifica della dimostrazione",
    "tr": "İspat kontrol ediliyor",
    "pl": "Sprawdzanie dowodu",
    "hi": "प्रमाण की जाँच हो रही है",
    "vi": "Đang kiểm tra chứng minh",
    "id": "Memeriksa pembuktian"
  },
  "Готовлю решение и проверяю все этапы": {
    "en": "Preparing a solution and checking all steps",
    "kk": "Шешімді дайындап, барлық қадамды тексеріп жатырмын",
    "pt": "A preparar a solução e a verificar todos os passos",
    "es": "Preparando la solución y comprobando todos los pasos",
    "fr": "Préparation de la solution et vérification de toutes les étapes",
    "ar": "جارٍ إعداد الحل والتحقق من جميع الخطوات",
    "zh": "正在准备解答并检查所有步骤",
    "ko": "해결책을 준비하고 모든 단계 확인 중",
    "ja": "解答を準備し、すべての手順を確認中",
    "de": "Lösung wird vorbereitet und alle Schritte werden geprüft",
    "it": "Preparazione della soluzione e verifica di tutti i passaggi",
    "tr": "Çözüm hazırlanıyor ve tüm adımlar kontrol ediliyor",
    "pl": "Przygotowywanie rozwiązania i sprawdzanie wszystkich kroków",
    "hi": "समाधान तैयार हो रहा है और सभी चरणों की जाँच हो रही है",
    "vi": "Đang chuẩn bị lời giải và kiểm tra mọi bước",
    "id": "Menyiapkan solusi dan memeriksa semua langkah"
  },
  "Остановить ответ": {
    "en": "Stop response",
    "kk": "Жауапты тоқтату",
    "pt": "Parar resposta",
    "es": "Detener respuesta",
    "fr": "Arrêter la réponse",
    "ar": "إيقاف الرد",
    "zh": "停止回答",
    "ko": "응답 중지",
    "ja": "回答を停止",
    "de": "Antwort stoppen",
    "it": "Interrompi risposta",
    "tr": "Yanıtı durdur",
    "pl": "Zatrzymaj odpowiedź",
    "hi": "उत्तर रोकें",
    "vi": "Dừng trả lời",
    "id": "Hentikan jawaban"
  },
  "Попросить ответ заново": {
    "en": "Ask for an answer again",
    "kk": "Жауапты қайта сұрау",
    "pt": "Gerar nova resposta",
    "es": "Volver a generar respuesta",
    "fr": "Régénérer la réponse",
    "ar": "إعادة إنشاء الرد",
    "zh": "重新生成回答",
    "ko": "답변 다시 생성",
    "ja": "回答を再生成",
    "de": "Antwort neu generieren",
    "it": "Rigenera risposta",
    "tr": "Yanıtı yeniden oluştur",
    "pl": "Wygeneruj odpowiedź ponownie",
    "hi": "उत्तर फिर बनाएँ",
    "vi": "Tạo lại câu trả lời",
    "id": "Buat ulang jawaban"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Native appearance controls and text-tool instructions.
  for(const [key,values] of Object.entries({
  "Режим": {
    "en": "Mode",
    "kk": "Режим",
    "pt": "Modo",
    "es": "Modo",
    "fr": "Mode",
    "ar": "الوضع",
    "zh": "模式",
    "ko": "모드",
    "ja": "モード",
    "de": "Modus",
    "it": "Modalità",
    "tr": "Mod",
    "pl": "Tryb",
    "hi": "मोड",
    "vi": "Chế độ",
    "id": "Mode"
  },
  "Системный, светлый или тёмный": {
    "en": "System, light or dark",
    "kk": "Жүйелік, ашық немесе күңгірт",
    "pt": "Sistema, claro ou escuro",
    "es": "Sistema, claro u oscuro",
    "fr": "Système, clair ou sombre",
    "ar": "النظام أو فاتح أو داكن",
    "zh": "跟随系统、浅色或深色",
    "ko": "시스템, 밝게 또는 어둡게",
    "ja": "システム、ライト、ダーク",
    "de": "System, hell oder dunkel",
    "it": "Sistema, chiaro o scuro",
    "tr": "Sistem, açık veya koyu",
    "pl": "Systemowy, jasny lub ciemny",
    "hi": "सिस्टम, हल्का या गहरा",
    "vi": "Hệ thống, sáng hoặc tối",
    "id": "Sistem, terang atau gelap"
  },
  "Авто": {
    "en": "Auto",
    "kk": "Авто",
    "pt": "Automático",
    "es": "Automático",
    "fr": "Auto",
    "ar": "تلقائي",
    "zh": "自动",
    "ko": "자동",
    "ja": "自動",
    "de": "Automatisch",
    "it": "Automatico",
    "tr": "Otomatik",
    "pl": "Automatyczny",
    "hi": "स्वचालित",
    "vi": "Tự động",
    "id": "Otomatis"
  },
  "Светлый": {
    "en": "Light",
    "kk": "Ашық",
    "pt": "Claro",
    "es": "Claro",
    "fr": "Clair",
    "ar": "فاتح",
    "zh": "浅色",
    "ko": "밝게",
    "ja": "ライト",
    "de": "Hell",
    "it": "Chiaro",
    "tr": "Açık",
    "pl": "Jasny",
    "hi": "हल्का",
    "vi": "Sáng",
    "id": "Terang"
  },
  "Тёмный": {
    "en": "Dark",
    "kk": "Күңгірт",
    "pt": "Escuro",
    "es": "Oscuro",
    "fr": "Sombre",
    "ar": "داكن",
    "zh": "深色",
    "ko": "어둡게",
    "ja": "ダーク",
    "de": "Dunkel",
    "it": "Scuro",
    "tr": "Koyu",
    "pl": "Ciemny",
    "hi": "गहरा",
    "vi": "Tối",
    "id": "Gelap"
  },
  "Тема": {
    "en": "Theme",
    "kk": "Тақырып",
    "pt": "Tema",
    "es": "Tema",
    "fr": "Thème",
    "ar": "السمة",
    "zh": "主题",
    "ko": "테마",
    "ja": "テーマ",
    "de": "Design",
    "it": "Tema",
    "tr": "Tema",
    "pl": "Motyw",
    "hi": "थीम",
    "vi": "Chủ đề",
    "id": "Tema"
  },
  "10 вариантов цветов и стиля": {
    "en": "10 color and style presets",
    "kk": "10 түс пен стиль нұсқасы",
    "pt": "10 opções de cores e estilo",
    "es": "10 opciones de color y estilo",
    "fr": "10 préréglages de couleurs et de style",
    "ar": "10 خيارات للألوان والنمط",
    "zh": "10 种颜色和样式预设",
    "ko": "색상 및 스타일 프리셋 10개",
    "ja": "10 種類の配色とスタイル",
    "de": "10 Farb- und Stilvorlagen",
    "it": "10 preimpostazioni di colore e stile",
    "tr": "10 renk ve stil ön ayarı",
    "pl": "10 ustawień kolorów i stylu",
    "hi": "रंग और शैली के 10 विकल्प",
    "vi": "10 mẫu màu và phong cách",
    "id": "10 prasetel warna dan gaya"
  },
  "Акцентный цвет": {
    "en": "Accent color",
    "kk": "Ерекшелеу түсі",
    "pt": "Cor de destaque",
    "es": "Color de acento",
    "fr": "Couleur d’accentuation",
    "ar": "لون التمييز",
    "zh": "强调色",
    "ko": "강조 색상",
    "ja": "アクセントカラー",
    "de": "Akzentfarbe",
    "it": "Colore di risalto",
    "tr": "Vurgu rengi",
    "pl": "Kolor akcentu",
    "hi": "एक्सेंट रंग",
    "vi": "Màu nhấn",
    "id": "Warna aksen"
  },
  "Фон": {
    "en": "Background",
    "kk": "Фон",
    "pt": "Fundo",
    "es": "Fondo",
    "fr": "Arrière-plan",
    "ar": "الخلفية",
    "zh": "背景",
    "ko": "배경",
    "ja": "背景",
    "de": "Hintergrund",
    "it": "Sfondo",
    "tr": "Arka plan",
    "pl": "Tło",
    "hi": "पृष्ठभूमि",
    "vi": "Nền",
    "id": "Latar belakang"
  },
  "Цвет переднего плана": {
    "en": "Foreground color",
    "kk": "Алдыңғы жоспар түсі",
    "pt": "Cor de primeiro plano",
    "es": "Color de primer plano",
    "fr": "Couleur de premier plan",
    "ar": "لون المقدمة",
    "zh": "前景色",
    "ko": "전경 색상",
    "ja": "前景色",
    "de": "Vordergrundfarbe",
    "it": "Colore in primo piano",
    "tr": "Ön plan rengi",
    "pl": "Kolor pierwszego planu",
    "hi": "अग्रभूमि का रंग",
    "vi": "Màu tiền cảnh",
    "id": "Warna latar depan"
  },
  "Сбросить оформление": {
    "en": "Reset appearance",
    "kk": "Көріністі қалпына келтіру",
    "pt": "Repor aparência",
    "es": "Restablecer apariencia",
    "fr": "Réinitialiser l’apparence",
    "ar": "إعادة ضبط المظهر",
    "zh": "重置外观",
    "ko": "모양 초기화",
    "ja": "外観をリセット",
    "de": "Erscheinungsbild zurücksetzen",
    "it": "Ripristina aspetto",
    "tr": "Görünümü sıfırla",
    "pl": "Resetuj wygląd",
    "hi": "दिखावट रीसेट करें",
    "vi": "Đặt lại giao diện",
    "id": "Atur ulang tampilan"
  },
  "Оформление сброшено": {
    "en": "Appearance reset.",
    "kk": "Көрініс қалпына келтірілді.",
    "pt": "Aparência reposta.",
    "es": "Apariencia restablecida.",
    "fr": "Apparence réinitialisée.",
    "ar": "تمت إعادة ضبط المظهر.",
    "zh": "外观已重置。",
    "ko": "모양이 초기화되었습니다.",
    "ja": "外観をリセットしました。",
    "de": "Erscheinungsbild zurückgesetzt.",
    "it": "Aspetto ripristinato.",
    "tr": "Görünüm sıfırlandı.",
    "pl": "Wygląd zresetowany.",
    "hi": "दिखावट रीसेट हो गई।",
    "vi": "Đã đặt lại giao diện.",
    "id": "Tampilan diatur ulang."
  },
  "Оценки действуют только в этой вкладке.": {
    "en": "Ratings apply only to this tab.",
    "kk": "Бағалар тек осы қойындыда қолданылады.",
    "pt": "As avaliações aplicam-se apenas a este separador.",
    "es": "Las valoraciones solo se aplican a esta pestaña.",
    "fr": "Les évaluations s’appliquent uniquement à cet onglet.",
    "ar": "تسري التقييمات في علامة التبويب هذه فقط.",
    "zh": "评价仅在当前标签页有效。",
    "ko": "평가는 현재 탭에서만 적용됩니다.",
    "ja": "評価はこのタブ内でのみ有効です。",
    "de": "Bewertungen gelten nur in diesem Tab.",
    "it": "Le valutazioni valgono solo in questa scheda.",
    "tr": "Değerlendirmeler yalnızca bu sekmede geçerlidir.",
    "pl": "Oceny obowiązują tylko w tej karcie.",
    "hi": "मूल्यांकन केवल इस टैब में लागू होते हैं।",
    "vi": "Đánh giá chỉ áp dụng trong tab này.",
    "id": "Penilaian hanya berlaku di tab ini."
  },
  "Можно перетащить или вставить текстовый файл из буфера обмена.": {
    "en": "You can drop or paste a text file from the clipboard.",
    "kk": "Мәтіндік файлды сүйреп әкелуге немесе алмасу буферінен қоюға болады.",
    "pt": "Pode arrastar ou colar um ficheiro de texto da área de transferência.",
    "es": "Puedes arrastrar o pegar un archivo de texto desde el portapapeles.",
    "fr": "Vous pouvez déposer ou coller un fichier texte depuis le presse-papiers.",
    "ar": "يمكنك سحب ملف نصي أو لصقه من الحافظة.",
    "zh": "可以拖放或从剪贴板粘贴文本文件。",
    "ko": "텍스트 파일을 끌어 놓거나 클립보드에서 붙여넣을 수 있습니다.",
    "ja": "テキストファイルをドラッグするか、クリップボードから貼り付けられます。",
    "de": "Sie können eine Textdatei ablegen oder aus der Zwischenablage einfügen.",
    "it": "Puoi trascinare o incollare un file di testo dagli appunti.",
    "tr": "Metin dosyasını sürükleyebilir veya panodan yapıştırabilirsiniz.",
    "pl": "Możesz przeciągnąć lub wkleić plik tekstowy ze schowka.",
    "hi": "आप टेक्स्ट फ़ाइल खींचकर या क्लिपबोर्ड से चिपका सकते हैं।",
    "vi": "Bạn có thể kéo thả hoặc dán tệp văn bản từ bảng nhớ tạm.",
    "id": "Anda dapat menyeret atau menempelkan berkas teks dari papan klip."
  },
  "Вставьте текст и выберите язык перевода. Отправка произойдёт только после вашего подтверждения.": {
    "en": "Paste text and choose a language. Nothing is sent without your confirmation.",
    "kk": "Мәтінді енгізіп, аударма тілін таңдаңыз. Сіз растамайынша ештеңе жіберілмейді.",
    "pt": "Introduza o texto e escolha o idioma de tradução. O pedido só é enviado após a sua confirmação.",
    "es": "Introduce el texto y elige el idioma de traducción. La solicitud se envía solo tras tu confirmación.",
    "fr": "Saisissez le texte et choisissez la langue de traduction. La demande est envoyée uniquement après confirmation.",
    "ar": "أدخل النص واختر لغة الترجمة. لا يُرسل الطلب إلا بعد تأكيدك.",
    "zh": "输入文本并选择翻译语言。确认后才会发送请求。",
    "ko": "텍스트를 입력하고 번역 언어를 선택하세요. 확인한 후에만 요청을 전송합니다.",
    "ja": "テキストを入力して翻訳先を選択してください。確認後にのみリクエストが送信されます。",
    "de": "Geben Sie Text ein und wählen Sie die Zielsprache. Die Anfrage wird erst nach Ihrer Bestätigung gesendet.",
    "it": "Inserisci il testo e scegli la lingua di traduzione. La richiesta viene inviata solo dopo la conferma.",
    "tr": "Metni girin ve çeviri dilini seçin. İstek yalnızca onayınızdan sonra gönderilir.",
    "pl": "Wprowadź tekst i wybierz język tłumaczenia. Zapytanie zostanie wysłane dopiero po potwierdzeniu.",
    "hi": "टेक्स्ट दर्ज करें और अनुवाद की भाषा चुनें। पुष्टि करने के बाद ही अनुरोध भेजा जाएगा।",
    "vi": "Nhập văn bản và chọn ngôn ngữ dịch. Yêu cầu chỉ được gửi sau khi bạn xác nhận.",
    "id": "Masukkan teks dan pilih bahasa terjemahan. Permintaan hanya dikirim setelah konfirmasi."
  },
  "Опишите задачу или вставьте код. Kaz AI подготовит вопрос для текстовой модели.": {
    "en": "Describe the task or paste code. Kaz AI will prepare a prompt for the text model.",
    "kk": "Тапсырманы сипаттаңыз немесе кодты қойыңыз. Kaz AI мәтіндік модельге сұрау дайындайды.",
    "pt": "Descreva a tarefa ou cole código. Kaz AI prepara um pedido para o modelo de texto.",
    "es": "Describe la tarea o pega código. Kaz AI prepara una solicitud para el modelo de texto.",
    "fr": "Décrivez la tâche ou collez du code. Kaz AI prépare une demande pour le modèle de texte.",
    "ar": "صِف المهمة أو الصق الكود. يُعد Kaz AI طلبًا للنموذج النصي.",
    "zh": "描述任务或粘贴代码。Kaz AI 将为文本模型准备请求。",
    "ko": "작업을 설명하거나 코드를 붙여넣으세요. Kaz AI가 텍스트 모델용 요청을 준비합니다.",
    "ja": "課題を説明するかコードを貼り付けてください。Kaz AI がテキストモデルへのリクエストを準備します。",
    "de": "Beschreiben Sie die Aufgabe oder fügen Sie Code ein. Kaz AI bereitet eine Anfrage für das Textmodell vor.",
    "it": "Descrivi l’attività o incolla il codice. Kaz AI prepara una richiesta per il modello di testo.",
    "tr": "Görevi açıklayın veya kodu yapıştırın. Kaz AI metin modeli için bir istek hazırlar.",
    "pl": "Opisz zadanie lub wklej kod. Kaz AI przygotuje zapytanie do modelu tekstowego.",
    "hi": "कार्य का वर्णन करें या कोड चिपकाएँ। Kaz AI टेक्स्ट मॉडल के लिए अनुरोध तैयार करेगा।",
    "vi": "Mô tả nhiệm vụ hoặc dán mã. Kaz AI chuẩn bị yêu cầu cho mô hình văn bản.",
    "id": "Jelaskan tugas atau tempel kode. Kaz AI menyiapkan permintaan untuk model teks."
  },
  "Опишите, какой текст необходимо составить. Файлы Word и PDF здесь пока не создаются.": {
    "en": "Describe the text you need. Word and PDF files are not generated yet.",
    "kk": "Қандай мәтін қажет екенін сипаттаңыз. Word және PDF файлдары әзірге жасалмайды.",
    "pt": "Descreva o texto necessário. Ainda não são criados ficheiros Word ou PDF aqui.",
    "es": "Describe el texto que necesitas. Aquí todavía no se crean archivos Word ni PDF.",
    "fr": "Décrivez le texte nécessaire. Les fichiers Word et PDF ne sont pas encore créés ici.",
    "ar": "صِف النص المطلوب. لا تُنشأ ملفات Word وPDF هنا بعد.",
    "zh": "描述需要的文本。目前此处尚不生成 Word 或 PDF 文件。",
    "ko": "필요한 텍스트를 설명하세요. 아직 Word 및 PDF 파일은 생성하지 않습니다.",
    "ja": "必要な文章を説明してください。ここではまだ Word や PDF ファイルは作成されません。",
    "de": "Beschreiben Sie den benötigten Text. Word- und PDF-Dateien werden hier noch nicht erstellt.",
    "it": "Descrivi il testo necessario. Qui non vengono ancora creati file Word o PDF.",
    "tr": "Gerekli metni açıklayın. Henüz burada Word veya PDF dosyaları oluşturulmaz.",
    "pl": "Opisz potrzebny tekst. Pliki Word i PDF nie są tutaj jeszcze tworzone.",
    "hi": "ज़रूरी टेक्स्ट का वर्णन करें। यहाँ अभी Word या PDF फ़ाइलें नहीं बनाई जातीं।",
    "vi": "Mô tả văn bản cần thiết. Hiện chưa tạo tệp Word hoặc PDF tại đây.",
    "id": "Jelaskan teks yang dibutuhkan. Berkas Word dan PDF belum dibuat di sini."
  }
}))dictionary[key]={...dictionary[key],...values};
  // Native request validation and source editor labels.
  for(const [key,values] of Object.entries({
  "Сообщение длиннее 8000 символов. Сократите его перед отправкой.": {
    "pt": "A mensagem tem mais de 8000 caracteres. Encurte-a antes de enviar.",
    "es": "El mensaje supera los 8000 caracteres. Acórtalo antes de enviarlo.",
    "fr": "Le message dépasse 8 000 caractères. Raccourcissez-le avant de l’envoyer.",
    "ar": "تتجاوز الرسالة 8000 حرف. اختصرها قبل الإرسال.",
    "zh": "消息超过 8000 个字符，请缩短后再发送。",
    "ko": "메시지가 8000자를 초과합니다. 보내기 전에 줄여 주세요.",
    "ja": "メッセージが8000文字を超えています。短くしてから送信してください。",
    "de": "Die Nachricht ist länger als 8000 Zeichen. Kürzen Sie sie vor dem Senden.",
    "it": "Il messaggio supera 8000 caratteri. Accorcialo prima di inviarlo.",
    "tr": "Mesaj 8000 karakteri aşıyor. Göndermeden önce kısaltın.",
    "pl": "Wiadomość przekracza 8000 znaków. Skróć ją przed wysłaniem.",
    "hi": "संदेश 8000 वर्णों से लंबा है। भेजने से पहले छोटा करें।",
    "vi": "Tin nhắn dài hơn 8000 ký tự. Hãy rút ngắn trước khi gửi.",
    "id": "Pesan melebihi 8000 karakter. Persingkat sebelum mengirim."
  },
  "Запрос слишком большой. Сократите последнее сообщение.": {
    "pt": "O pedido é demasiado grande. Encurte a última mensagem.",
    "es": "La solicitud es demasiado grande. Acorta el último mensaje.",
    "fr": "La demande est trop volumineuse. Raccourcissez votre dernier message.",
    "ar": "الطلب كبير جدًا. اختصر رسالتك الأخيرة.",
    "zh": "请求过大，请缩短最后一条消息。",
    "ko": "요청이 너무 큽니다. 마지막 메시지를 줄여 주세요.",
    "ja": "リクエストが大きすぎます。最後のメッセージを短くしてください。",
    "de": "Die Anfrage ist zu groß. Kürzen Sie Ihre letzte Nachricht.",
    "it": "La richiesta è troppo grande. Accorcia l’ultimo messaggio.",
    "tr": "İstek çok büyük. Son mesajınızı kısaltın.",
    "pl": "Zapytanie jest za duże. Skróć ostatnią wiadomość.",
    "hi": "अनुरोध बहुत बड़ा है। अपना पिछला संदेश छोटा करें।",
    "vi": "Yêu cầu quá lớn. Hãy rút ngắn tin nhắn cuối cùng.",
    "id": "Permintaan terlalu besar. Persingkat pesan terakhir."
  },
  "Запрос подготовлен. Проверьте текст и нажмите отправку.": {
    "pt": "Pedido preparado. Reveja o texto e prima Enviar.",
    "es": "Solicitud preparada. Revisa el texto y pulsa Enviar.",
    "fr": "Demande préparée. Relisez le texte et appuyez sur Envoyer.",
    "ar": "تم إعداد الطلب. راجع النص واضغط إرسال.",
    "zh": "请求已准备好，请检查文本并点击发送。",
    "ko": "요청이 준비되었습니다. 내용을 확인하고 전송을 누르세요.",
    "ja": "リクエストを準備しました。内容を確認して送信を押してください。",
    "de": "Anfrage vorbereitet. Prüfen Sie den Text und klicken Sie auf Senden.",
    "it": "Richiesta preparata. Controlla il testo e premi Invia.",
    "tr": "İstek hazırlandı. Metni kontrol edin ve Gönder'e basın.",
    "pl": "Zapytanie przygotowane. Sprawdź tekst i naciśnij Wyślij.",
    "hi": "अनुरोध तैयार है। टेक्स्ट जाँचें और भेजें दबाएँ।",
    "vi": "Yêu cầu đã sẵn sàng. Kiểm tra văn bản và nhấn Gửi.",
    "id": "Permintaan siap. Periksa teks dan tekan Kirim."
  },
  "Текст загружен. Проверьте его перед отправкой.": {
    "pt": "Texto carregado. Reveja-o antes de enviar.",
    "es": "Texto cargado. Revísalo antes de enviarlo.",
    "fr": "Texte chargé. Relisez-le avant l’envoi.",
    "ar": "تم تحميل النص. راجعه قبل الإرسال.",
    "zh": "文本已加载，请检查后再发送。",
    "ko": "텍스트를 불러왔습니다. 전송 전에 확인하세요.",
    "ja": "テキストを読み込みました。送信前に確認してください。",
    "de": "Text geladen. Prüfen Sie ihn vor dem Senden.",
    "it": "Testo caricato. Controllalo prima di inviarlo.",
    "tr": "Metin yüklendi. Göndermeden önce kontrol edin.",
    "pl": "Tekst wczytany. Sprawdź go przed wysłaniem.",
    "hi": "टेक्स्ट लोड हो गया है। भेजने से पहले जाँचें।",
    "vi": "Đã tải văn bản. Hãy kiểm tra trước khi gửi.",
    "id": "Teks dimuat. Periksa sebelum mengirim."
  },
  "Не удалось определить вопрос для повторного ответа.": {
    "pt": "Não foi possível encontrar a pergunta original para repetir a resposta.",
    "es": "No se pudo encontrar la pregunta original para volver a responder.",
    "fr": "Impossible de retrouver la question initiale pour régénérer la réponse.",
    "ar": "تعذّر العثور على السؤال الأصلي لإعادة إنشاء الرد.",
    "zh": "找不到用于重新生成回答的原始问题。",
    "ko": "답변을 다시 생성할 원래 질문을 찾을 수 없습니다.",
    "ja": "回答を再生成するための元の質問が見つかりません。",
    "de": "Die ursprüngliche Frage für die erneute Antwort wurde nicht gefunden.",
    "it": "Impossibile trovare la domanda originale per rigenerare la risposta.",
    "tr": "Yanıtı yeniden oluşturmak için asıl soru bulunamadı.",
    "pl": "Nie znaleziono pierwotnego pytania do ponownego wygenerowania odpowiedzi.",
    "hi": "उत्तर फिर बनाने के लिए मूल प्रश्न नहीं मिला।",
    "vi": "Không tìm thấy câu hỏi gốc để tạo lại câu trả lời.",
    "id": "Pertanyaan asli untuk membuat ulang jawaban tidak ditemukan."
  },
  "Слишком много запросов за короткое время. Попробуйте позднее.": {
    "pt": "Demasiados pedidos em pouco tempo. Tente mais tarde.",
    "es": "Demasiadas solicitudes en poco tiempo. Inténtalo más tarde.",
    "fr": "Trop de demandes en peu de temps. Réessayez plus tard.",
    "ar": "طلبات كثيرة في وقت قصير. حاول لاحقًا.",
    "zh": "短时间内请求过多，请稍后重试。",
    "ko": "짧은 시간에 요청이 너무 많습니다. 나중에 다시 시도하세요.",
    "ja": "短時間にリクエストが多すぎます。後でもう一度お試しください。",
    "de": "Zu viele Anfragen in kurzer Zeit. Versuchen Sie es später erneut.",
    "it": "Troppe richieste in poco tempo. Riprova più tardi.",
    "tr": "Kısa sürede çok fazla istek gönderildi. Daha sonra tekrar deneyin.",
    "pl": "Za dużo zapytań w krótkim czasie. Spróbuj później.",
    "hi": "कम समय में बहुत अधिक अनुरोध। बाद में फिर प्रयास करें।",
    "vi": "Quá nhiều yêu cầu trong thời gian ngắn. Hãy thử lại sau.",
    "id": "Terlalu banyak permintaan dalam waktu singkat. Coba lagi nanti."
  },
  "Задача по программированию": {
    "pt": "Tarefa de programação",
    "es": "Tarea de programación",
    "fr": "Tâche de programmation",
    "ar": "مهمة البرمجة",
    "zh": "编程任务",
    "ko": "프로그래밍 작업",
    "ja": "プログラミング課題",
    "de": "Programmieraufgabe",
    "it": "Attività di programmazione",
    "tr": "Programlama görevi",
    "pl": "Zadanie programistyczne",
    "hi": "प्रोग्रामिंग कार्य",
    "vi": "Nhiệm vụ lập trình",
    "id": "Tugas pemrograman"
  },
  "Что нужно исправить или написать?": {
    "pt": "O que precisa de corrigir ou escrever?",
    "es": "¿Qué necesitas corregir o escribir?",
    "fr": "Que faut-il corriger ou écrire ?",
    "ar": "ما الذي تريد إصلاحه أو كتابته؟",
    "zh": "需要修复或编写什么？",
    "ko": "무엇을 수정하거나 작성해야 하나요?",
    "ja": "何を修正または作成しますか？",
    "de": "Was soll korrigiert oder geschrieben werden?",
    "it": "Cosa bisogna correggere o scrivere?",
    "tr": "Neyi düzeltmek veya yazmak gerekiyor?",
    "pl": "Co należy poprawić lub napisać?",
    "hi": "क्या ठीक करना या लिखना है?",
    "vi": "Cần sửa hoặc viết gì?",
    "id": "Apa yang perlu diperbaiki atau ditulis?"
  },
  "Например: деловое письмо о встрече": {
    "pt": "Por exemplo: uma carta comercial sobre uma reunião",
    "es": "Por ejemplo: una carta comercial sobre una reunión",
    "fr": "Par exemple : une lettre professionnelle concernant une réunion",
    "ar": "مثال: خطاب عمل بشأن اجتماع",
    "zh": "例如：关于会议的商务信函",
    "ko": "예: 회의에 관한 업무 서신",
    "ja": "例：会議に関するビジネス文書",
    "de": "Zum Beispiel: ein Geschäftsbrief zu einem Treffen",
    "it": "Ad esempio: una lettera commerciale su una riunione",
    "tr": "Örneğin: toplantı hakkında bir iş mektubu",
    "pl": "Na przykład: pismo biznesowe dotyczące spotkania",
    "hi": "उदाहरण: बैठक के बारे में व्यावसायिक पत्र",
    "vi": "Ví dụ: thư công việc về một cuộc họp",
    "id": "Contoh: surat bisnis tentang rapat"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Localized context-limit and interrupted-response messages.
  for(const [key,values] of Object.entries({
  "Уточнение не помещается вместе с исходной задачей. Сократите текст или подготовьте новый запрос.": {
    "pt": "A revisão e a tarefa original não cabem juntas. Encurte o texto ou prepare um novo pedido.",
    "es": "La revisión y la tarea original no caben juntas. Acorta el texto o prepara una nueva solicitud.",
    "fr": "La modification et la tâche initiale ne tiennent pas ensemble. Raccourcissez le texte ou préparez une nouvelle demande.",
    "ar": "لا يتسع الطلب للتعديل والمهمة الأصلية معًا. اختصر النص أو أعد طلبًا جديدًا.",
    "zh": "修改要求与原始任务无法同时容纳。请缩短文本或准备新请求。",
    "ko": "수정 요청과 원래 작업을 함께 담을 수 없습니다. 텍스트를 줄이거나 새 요청을 준비하세요.",
    "ja": "修正指示と元の課題を同時に収められません。文章を短くするか、新しいリクエストを準備してください。",
    "de": "Überarbeitung und ursprüngliche Aufgabe passen nicht zusammen in die Anfrage. Kürzen Sie den Text oder erstellen Sie eine neue Anfrage.",
    "it": "La modifica e l’attività originale non rientrano insieme nella richiesta. Accorcia il testo o prepara una nuova richiesta.",
    "tr": "Düzeltme ve özgün görev isteğe birlikte sığmıyor. Metni kısaltın veya yeni istek hazırlayın.",
    "pl": "Poprawka i pierwotne zadanie nie mieszczą się razem w zapytaniu. Skróć tekst lub przygotuj nowe zapytanie.",
    "hi": "संशोधन और मूल कार्य एक साथ अनुरोध में नहीं समा रहे हैं। टेक्स्ट छोटा करें या नया अनुरोध तैयार करें।",
    "vi": "Yêu cầu chỉnh sửa và nhiệm vụ gốc không thể cùng nằm trong giới hạn. Hãy rút ngắn văn bản hoặc chuẩn bị yêu cầu mới.",
    "id": "Revisi dan tugas asli tidak muat bersama dalam permintaan. Persingkat teks atau siapkan permintaan baru."
  },
  "⚠️ Ответ прервался. Текст выше неполный и не сохранён. Нажмите «Повторить запрос».": {
    "pt": "⚠️ A resposta foi interrompida. O texto acima está incompleto e não foi guardado. Prima «Repetir pedido».",
    "es": "⚠️ La respuesta se interrumpió. El texto anterior está incompleto y no se ha guardado. Pulsa «Repetir solicitud».",
    "fr": "⚠️ La réponse a été interrompue. Le texte ci-dessus est incomplet et n’a pas été enregistré. Cliquez sur « Réessayer ».",
    "ar": "⚠️ انقطع الرد. النص أعلاه غير مكتمل ولم يُحفظ. اضغط «إعادة المحاولة».",
    "zh": "⚠️ 回答已中断。以上文本不完整且未保存。请点击“重试请求”。",
    "ko": "⚠️ 답변이 중단되었습니다. 위 텍스트는 불완전하며 저장되지 않았습니다. 요청 다시 시도를 누르세요.",
    "ja": "⚠️ 回答が中断されました。上の文章は未完了で保存されていません。リクエストを再試行してください。",
    "de": "⚠️ Die Antwort wurde unterbrochen. Der Text oben ist unvollständig und wurde nicht gespeichert. Wählen Sie „Anfrage wiederholen“.",
    "it": "⚠️ La risposta è stata interrotta. Il testo sopra è incompleto e non è stato salvato. Premi «Riprova richiesta».",
    "tr": "⚠️ Yanıt kesildi. Yukarıdaki metin tamamlanmadı ve kaydedilmedi. İsteği yeniden deneyin.",
    "pl": "⚠️ Odpowiedź została przerwana. Powyższy tekst jest niepełny i nie został zapisany. Ponów zapytanie.",
    "hi": "⚠️ उत्तर बीच में रुक गया। ऊपर का टेक्स्ट अधूरा है और सहेजा नहीं गया। अनुरोध फिर से करें।",
    "vi": "⚠️ Câu trả lời bị gián đoạn. Văn bản trên chưa hoàn chỉnh và chưa được lưu. Hãy thử lại yêu cầu.",
    "id": "⚠️ Jawaban terputus. Teks di atas belum lengkap dan tidak disimpan. Coba lagi permintaan."
  },
  "Дождитесь завершения предыдущего запроса.": {
    "pt": "Aguarde a conclusão do pedido anterior.",
    "es": "Espera a que termine la solicitud anterior.",
    "fr": "Attendez la fin de la demande précédente.",
    "ar": "انتظر اكتمال الطلب السابق.",
    "zh": "请等待上一个请求完成。",
    "ko": "이전 요청이 끝날 때까지 기다려 주세요.",
    "ja": "前のリクエストが完了するまでお待ちください。",
    "de": "Warten Sie, bis die vorherige Anfrage abgeschlossen ist.",
    "it": "Attendi il completamento della richiesta precedente.",
    "tr": "Önceki isteğin bitmesini bekleyin.",
    "pl": "Poczekaj na zakończenie poprzedniego zapytania.",
    "hi": "पिछला अनुरोध पूरा होने तक प्रतीक्षा करें।",
    "vi": "Hãy đợi yêu cầu trước hoàn tất.",
    "id": "Tunggu hingga permintaan sebelumnya selesai."
  }
}))dictionary[key]={...dictionary[key],...values};
  // Complete high-priority chat, reasoning and accessibility labels without replacing existing translations.
  for(const [key,values] of Object.entries({
  "Не удалось подготовить файл для скачивания. Попробуйте ещё раз.": {
    "pt": "Não foi possível preparar o arquivo para download. Tente novamente.",
    "es": "No se pudo preparar el archivo para descargar. Inténtalo de nuevo.",
    "fr": "Impossible de préparer le fichier à télécharger. Réessayez.",
    "ar": "تعذر تجهيز الملف للتنزيل. حاول مرة أخرى.",
    "zh": "无法准备下载文件。请重试。",
    "ko": "다운로드할 파일을 준비하지 못했습니다. 다시 시도하세요.",
    "ja": "ダウンロード用のファイルを準備できませんでした。もう一度お試しください。",
    "de": "Die Datei konnte nicht zum Download vorbereitet werden. Versuche es erneut.",
    "it": "Impossibile preparare il file per il download. Riprova.",
    "tr": "Dosya indirilmeye hazırlanamadı. Tekrar deneyin.",
    "pl": "Nie udało się przygotować pliku do pobrania. Spróbuj ponownie.",
    "hi": "डाउनलोड के लिए फ़ाइल तैयार नहीं हो सकी। फिर कोशिश करें।",
    "vi": "Không thể chuẩn bị tệp tải xuống. Hãy thử lại.",
    "id": "File tidak dapat disiapkan untuk diunduh. Coba lagi."
  },
  "Уровень рассуждения": {
    "pt": "Nível de raciocínio",
    "es": "Nivel de razonamiento",
    "fr": "Niveau de raisonnement",
    "zh": "推理级别",
    "ko": "추론 수준",
    "ja": "推論レベル",
    "de": "Schlussfolgerungsstufe",
    "it": "Livello di ragionamento",
    "tr": "Akıl yürütme düzeyi",
    "pl": "Poziom rozumowania",
    "hi": "तर्क का स्तर",
    "vi": "Mức độ suy luận",
    "id": "Tingkat penalaran"
  },
  "Усилие рассуждения": {
    "pt": "Esforço de raciocínio",
    "es": "Esfuerzo de razonamiento",
    "fr": "Effort de raisonnement",
    "ar": "جهد الاستدلال",
    "zh": "推理强度",
    "ko": "추론 노력",
    "ja": "推論の強度",
    "de": "Schlussfolgerungsaufwand",
    "it": "Impegno di ragionamento",
    "tr": "Akıl yürütme çabası",
    "pl": "Nakład rozumowania",
    "hi": "तर्क का प्रयास",
    "vi": "Mức nỗ lực suy luận",
    "id": "Upaya penalaran"
  },
  "Быстрые ответы": {
    "pt": "Respostas rápidas",
    "es": "Respuestas rápidas",
    "fr": "Réponses rapides",
    "ar": "إجابات سريعة",
    "zh": "快速回答",
    "ko": "빠른 답변",
    "ja": "すばやい回答",
    "de": "Schnelle Antworten",
    "it": "Risposte rapide",
    "tr": "Hızlı yanıtlar",
    "pl": "Szybkie odpowiedzi",
    "hi": "त्वरित उत्तर",
    "vi": "Trả lời nhanh",
    "id": "Jawaban cepat"
  },
  "Баланс скорости и анализа": {
    "pt": "Equilíbrio entre velocidade e análise",
    "es": "Equilibrio entre velocidad y análisis",
    "fr": "Équilibre entre rapidité et analyse",
    "ar": "توازن السرعة والتحليل",
    "zh": "平衡速度与分析",
    "ko": "속도와 분석의 균형",
    "ja": "速度と分析のバランス",
    "de": "Ausgewogenheit von Tempo und Analyse",
    "it": "Equilibrio tra velocità e analisi",
    "tr": "Hız ve analiz dengesi",
    "pl": "Równowaga szybkości i analizy",
    "hi": "गति और विश्लेषण का संतुलन",
    "vi": "Cân bằng tốc độ và phân tích",
    "id": "Keseimbangan kecepatan dan analisis"
  },
  "Подробные рассуждения": {
    "pt": "Raciocínio detalhado",
    "es": "Razonamiento detallado",
    "fr": "Raisonnement détaillé",
    "ar": "استدلال مفصل",
    "zh": "详细推理",
    "ko": "상세한 추론",
    "ja": "詳細な推論",
    "de": "Ausführliche Schlussfolgerungen",
    "it": "Ragionamento dettagliato",
    "tr": "Ayrıntılı akıl yürütme",
    "pl": "Szczegółowe rozumowanie",
    "hi": "विस्तृत तर्क",
    "vi": "Suy luận chi tiết",
    "id": "Penalaran terperinci"
  },
  "Cloudflare превысил время обработки ответа. Можно повторить запрос.": {
    "pt": "O tempo de processamento da resposta no Cloudflare expirou. Você pode repetir a solicitação.",
    "ar": "انتهت مهلة معالجة الرد في Cloudflare. يمكنك إعادة الطلب.",
    "zh": "Cloudflare 处理响应超时。可以重试请求。",
    "ko": "Cloudflare 응답 처리 시간이 초과되었습니다. 요청을 다시 시도할 수 있습니다.",
    "ja": "Cloudflare の応答処理がタイムアウトしました。リクエストを再試行できます。",
    "it": "Il tempo di elaborazione della risposta su Cloudflare è scaduto. Puoi ripetere la richiesta.",
    "tr": "Cloudflare yanıt işleme zaman aşımına uğradı. İsteği yeniden deneyebilirsiniz.",
    "pl": "Upłynął limit czasu przetwarzania odpowiedzi przez Cloudflare. Możesz ponowić żądanie.",
    "hi": "Cloudflare में उत्तर संसाधित करने का समय समाप्त हो गया। आप अनुरोध फिर भेज सकते हैं।",
    "vi": "Cloudflare đã hết thời gian xử lý phản hồi. Bạn có thể gửi lại yêu cầu.",
    "id": "Waktu pemrosesan respons Cloudflare habis. Anda dapat mengulangi permintaan."
  },
  "Получены повреждённые данные ответа. Часть текста могла не дойти.": {
    "pt": "Foram recebidos dados de resposta corrompidos. Parte do texto pode não ter chegado.",
    "ar": "تم استلام بيانات رد تالفة. ربما لم يصل جزء من النص.",
    "zh": "收到损坏的响应数据。部分文本可能未送达。",
    "ko": "손상된 응답 데이터를 받았습니다. 일부 텍스트가 누락되었을 수 있습니다.",
    "ja": "破損した応答データを受信しました。一部のテキストが届いていない可能性があります。",
    "it": "Sono stati ricevuti dati di risposta danneggiati. Parte del testo potrebbe mancare.",
    "tr": "Bozuk yanıt verileri alındı. Metnin bir kısmı ulaşmamış olabilir.",
    "pl": "Odebrano uszkodzone dane odpowiedzi. Część tekstu mogła nie dotrzeć.",
    "hi": "उत्तर का क्षतिग्रस्त डेटा मिला। कुछ पाठ छूट गया हो सकता है।",
    "vi": "Đã nhận dữ liệu phản hồi bị lỗi. Một phần văn bản có thể chưa đến.",
    "id": "Data respons yang rusak diterima. Sebagian teks mungkin belum sampai."
  },
  "Нейросеть не вернула текст решения.": {
    "pt": "A IA não retornou o texto da solução.",
    "ar": "لم يُرجع الذكاء الاصطناعي نص الحل.",
    "zh": "AI 未返回解答文本。",
    "ko": "AI가 해결 결과 텍스트를 반환하지 않았습니다.",
    "ja": "AI が解答テキストを返しませんでした。",
    "it": "L’IA non ha restituito il testo della soluzione.",
    "tr": "Yapay zekâ çözüm metnini döndürmedi.",
    "pl": "AI nie zwróciła tekstu rozwiązania.",
    "hi": "एआई ने समाधान का पाठ नहीं लौटाया।",
    "vi": "AI không trả về văn bản lời giải.",
    "id": "AI tidak mengembalikan teks solusi."
  },
  "Не найден вопрос для повторной отправки.": {
    "pt": "Não foi encontrada uma pergunta para reenviar.",
    "es": "No se encontró una pregunta para reenviar.",
    "fr": "Aucune question à renvoyer n’a été trouvée.",
    "ar": "لم يتم العثور على سؤال لإعادة إرساله.",
    "zh": "未找到可重新发送的问题。",
    "ko": "다시 보낼 질문을 찾지 못했습니다.",
    "ja": "再送信する質問が見つかりませんでした。",
    "de": "Keine Frage zum erneuten Senden gefunden.",
    "it": "Nessuna domanda da inviare di nuovo.",
    "tr": "Yeniden gönderilecek soru bulunamadı.",
    "pl": "Nie znaleziono pytania do ponownego wysłania.",
    "hi": "दोबारा भेजने के लिए कोई प्रश्न नहीं मिला।",
    "vi": "Không tìm thấy câu hỏi để gửi lại.",
    "id": "Tidak ditemukan pertanyaan untuk dikirim ulang."
  },
  "Сначала напишите сообщение.": {
    "pt": "Escreva uma mensagem primeiro.",
    "es": "Escribe primero un mensaje.",
    "fr": "Écrivez d’abord un message.",
    "ar": "اكتب رسالة أولًا.",
    "zh": "请先输入消息。",
    "ko": "먼저 메시지를 작성하세요.",
    "ja": "先にメッセージを入力してください。",
    "de": "Schreibe zuerst eine Nachricht.",
    "it": "Scrivi prima un messaggio.",
    "tr": "Önce bir mesaj yazın.",
    "pl": "Najpierw napisz wiadomość.",
    "hi": "पहले एक संदेश लिखें।",
    "vi": "Hãy viết tin nhắn trước.",
    "id": "Tulis pesan terlebih dahulu."
  },
  "Завершите предыдущий запрос.": {
    "pt": "Conclua a solicitação anterior.",
    "es": "Finaliza la solicitud anterior.",
    "fr": "Terminez la requête précédente.",
    "ar": "أكمل الطلب السابق.",
    "zh": "请先完成上一个请求。",
    "ko": "이전 요청을 완료하세요.",
    "ja": "前のリクエストを完了してください。",
    "de": "Schließe die vorherige Anfrage ab.",
    "it": "Completa la richiesta precedente.",
    "tr": "Önceki isteği tamamlayın.",
    "pl": "Zakończ poprzednie żądanie.",
    "hi": "पिछला अनुरोध पूरा करें।",
    "vi": "Hoàn tất yêu cầu trước.",
    "id": "Selesaikan permintaan sebelumnya."
  },
  "Отправить сообщение": {
    "pt": "Enviar mensagem",
    "es": "Enviar mensaje",
    "fr": "Envoyer un message",
    "ar": "إرسال رسالة",
    "zh": "发送消息",
    "ko": "메시지 보내기",
    "ja": "メッセージを送信",
    "de": "Nachricht senden",
    "it": "Invia messaggio",
    "tr": "Mesaj gönder",
    "pl": "Wyślij wiadomość",
    "hi": "संदेश भेजें",
    "vi": "Gửi tin nhắn",
    "id": "Kirim pesan"
  },
  "Переключить тему": {
    "pt": "Alternar tema",
    "es": "Cambiar tema",
    "fr": "Changer de thème",
    "zh": "切换主题",
    "ko": "테마 전환",
    "ja": "テーマを切り替える",
    "de": "Design wechseln",
    "it": "Cambia tema",
    "tr": "Temayı değiştir",
    "pl": "Przełącz motyw",
    "hi": "थीम बदलें",
    "vi": "Chuyển giao diện",
    "id": "Ganti tema"
  },
  "Удобное чтение на любом экране": {
    "pt": "Leitura confortável em qualquer tela",
    "es": "Lectura cómoda en cualquier pantalla",
    "fr": "Lecture confortable sur tous les écrans",
    "ar": "قراءة مريحة على أي شاشة",
    "zh": "在任何屏幕上舒适阅读",
    "ko": "모든 화면에서 편안하게 읽기",
    "ja": "どの画面でも快適に読める",
    "de": "Angenehmes Lesen auf jedem Bildschirm",
    "it": "Lettura comoda su qualsiasi schermo",
    "tr": "Her ekranda rahat okuma",
    "pl": "Wygodne czytanie na każdym ekranie",
    "hi": "हर स्क्रीन पर आरामदायक पढ़ना",
    "vi": "Đọc thoải mái trên mọi màn hình",
    "id": "Nyaman dibaca di layar apa pun"
  },
  "Выбор языка интерфейса": {
    "pt": "Selecionar idioma da interface",
    "es": "Seleccionar idioma de la interfaz",
    "fr": "Choisir la langue de l’interface",
    "zh": "选择界面语言",
    "ko": "인터페이스 언어 선택",
    "ja": "インターフェース言語の選択",
    "de": "Oberflächensprache auswählen",
    "it": "Seleziona la lingua dell’interfaccia",
    "tr": "Arayüz dilini seç",
    "pl": "Wybierz język interfejsu",
    "hi": "इंटरफ़ेस की भाषा चुनें",
    "vi": "Chọn ngôn ngữ giao diện",
    "id": "Pilih bahasa antarmuka"
  },
  "Уровни рассуждения": {
    "pt": "Níveis de raciocínio",
    "es": "Niveles de razonamiento",
    "fr": "Niveaux de raisonnement",
    "ar": "مستويات الاستدلال",
    "zh": "推理级别",
    "ko": "추론 수준",
    "ja": "推論レベル",
    "de": "Schlussfolgerungsstufen",
    "it": "Livelli di ragionamento",
    "tr": "Akıl yürütme düzeyleri",
    "pl": "Poziomy rozumowania",
    "hi": "तर्क के स्तर",
    "vi": "Các mức suy luận",
    "id": "Tingkat penalaran"
  },
  "Подготовка текстов и документов": {
    "pt": "Preparação de textos e documentos",
    "es": "Preparación de textos y documentos",
    "fr": "Préparation de textes et de documents",
    "ar": "إعداد النصوص والمستندات",
    "zh": "准备文本和文档",
    "ko": "텍스트 및 문서 작성",
    "ja": "テキストと文書の作成",
    "de": "Texte und Dokumente erstellen",
    "it": "Preparazione di testi e documenti",
    "tr": "Metin ve belge hazırlama",
    "pl": "Przygotowywanie tekstów i dokumentów",
    "hi": "पाठ और दस्तावेज़ तैयार करना",
    "vi": "Soạn thảo văn bản và tài liệu",
    "id": "Menyiapkan teks dan dokumen"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Complete common controls and release-facing labels while preserving existing wording.
  for(const [key,values] of Object.entries({
  "Закрыть окно": {
    "pt": "Fechar janela",
    "es": "Cerrar ventana",
    "fr": "Fermer la fenêtre",
    "ar": "إغلاق النافذة",
    "zh": "关闭窗口",
    "ko": "창 닫기",
    "ja": "ウィンドウを閉じる",
    "de": "Fenster schließen",
    "it": "Chiudi finestra",
    "tr": "Pencereyi kapat",
    "pl": "Zamknij okno",
    "hi": "विंडो बंद करें",
    "vi": "Đóng cửa sổ",
    "id": "Tutup jendela"
  },
  "Новый чат": {
    "pt": "Nova conversa",
    "es": "Nuevo chat",
    "fr": "Nouvelle discussion",
    "zh": "新建聊天",
    "ko": "새 채팅",
    "ja": "新しいチャット",
    "de": "Neuer Chat",
    "it": "Nuova chat",
    "tr": "Yeni sohbet",
    "pl": "Nowy czat",
    "hi": "नई चैट",
    "vi": "Cuộc trò chuyện mới",
    "id": "Obrolan baru"
  },
  "Язык интерфейса": {
    "pt": "Idioma da interface",
    "es": "Idioma de la interfaz",
    "fr": "Langue de l’interface",
    "zh": "界面语言",
    "ko": "인터페이스 언어",
    "ja": "インターフェース言語",
    "de": "Oberflächensprache",
    "it": "Lingua dell’interfaccia",
    "tr": "Arayüz dili",
    "pl": "Język interfejsu",
    "hi": "इंटरफ़ेस की भाषा",
    "vi": "Ngôn ngữ giao diện",
    "id": "Bahasa antarmuka"
  },
  "Тёмная": {
    "pt": "Escuro",
    "es": "Oscuro",
    "fr": "Sombre",
    "ar": "داكن",
    "zh": "深色",
    "ko": "어두운 테마",
    "ja": "ダーク",
    "de": "Dunkel",
    "it": "Scuro",
    "tr": "Koyu",
    "pl": "Ciemny",
    "hi": "गहरा",
    "vi": "Tối",
    "id": "Gelap"
  },
  "Светлая": {
    "pt": "Claro",
    "es": "Claro",
    "fr": "Clair",
    "ar": "فاتح",
    "zh": "浅色",
    "ko": "밝은 테마",
    "ja": "ライト",
    "de": "Hell",
    "it": "Chiaro",
    "tr": "Açık",
    "pl": "Jasny",
    "hi": "हल्का",
    "vi": "Sáng",
    "id": "Terang"
  },
  "Углублённый": {
    "pt": "Aprofundado",
    "es": "Profundo",
    "fr": "Approfondi",
    "ar": "متعمق",
    "zh": "深度",
    "ko": "심층",
    "ja": "深い",
    "de": "Vertieft",
    "it": "Approfondito",
    "tr": "Derinlemesine",
    "pl": "Pogłębiony",
    "hi": "गहन",
    "vi": "Chuyên sâu",
    "id": "Mendalam"
  },
  "Максимально глубокий анализ": {
    "pt": "Análise aprofundada",
    "es": "Análisis en profundidad",
    "fr": "Analyse approfondie",
    "ar": "تحليل معمق",
    "zh": "深度分析",
    "ko": "심층 분석",
    "ja": "深い分析",
    "de": "Vertiefte Analyse",
    "it": "Analisi approfondita",
    "tr": "Derinlemesine analiz",
    "pl": "Pogłębiona analiza",
    "hi": "गहन विश्लेषण",
    "vi": "Phân tích chuyên sâu",
    "id": "Analisis mendalam"
  },
  "Напишите сообщение...": {
    "pt": "Digite uma mensagem...",
    "es": "Escribe un mensaje...",
    "fr": "Écrivez un message...",
    "zh": "输入消息...",
    "ko": "메시지를 입력하세요...",
    "ja": "メッセージを入力...",
    "de": "Nachricht eingeben...",
    "it": "Scrivi un messaggio...",
    "tr": "Mesaj yazın...",
    "pl": "Wpisz wiadomość...",
    "hi": "संदेश लिखें...",
    "vi": "Nhập tin nhắn...",
    "id": "Tulis pesan..."
  },
  "Сохранить": {
    "pt": "Salvar",
    "es": "Guardar",
    "fr": "Enregistrer",
    "ar": "حفظ",
    "zh": "保存",
    "ko": "저장",
    "ja": "保存",
    "de": "Speichern",
    "it": "Salva",
    "tr": "Kaydet",
    "pl": "Zapisz",
    "hi": "सहेजें",
    "vi": "Lưu",
    "id": "Simpan"
  },
  "Применить": {
    "pt": "Aplicar",
    "es": "Aplicar",
    "fr": "Appliquer",
    "ar": "تطبيق",
    "zh": "应用",
    "ko": "적용",
    "ja": "適用",
    "de": "Anwenden",
    "it": "Applica",
    "tr": "Uygula",
    "pl": "Zastosuj",
    "hi": "लागू करें",
    "vi": "Áp dụng",
    "id": "Terapkan"
  },
  "Отменить": {
    "pt": "Cancelar",
    "es": "Cancelar",
    "fr": "Annuler",
    "ar": "إلغاء",
    "zh": "取消",
    "ko": "취소",
    "ja": "キャンセル",
    "de": "Abbrechen",
    "it": "Annulla",
    "tr": "İptal et",
    "pl": "Anuluj",
    "hi": "रद्द करें",
    "vi": "Hủy",
    "id": "Batalkan"
  },
  "Очистить": {
    "pt": "Limpar",
    "es": "Limpiar",
    "fr": "Effacer",
    "ar": "مسح",
    "zh": "清空",
    "ko": "지우기",
    "ja": "クリア",
    "de": "Leeren",
    "it": "Svuota",
    "tr": "Temizle",
    "pl": "Wyczyść",
    "hi": "साफ़ करें",
    "vi": "Xóa",
    "id": "Kosongkan"
  },
  "Закрыть": {
    "pt": "Fechar",
    "es": "Cerrar",
    "fr": "Fermer",
    "ar": "إغلاق",
    "zh": "关闭",
    "ko": "닫기",
    "ja": "閉じる",
    "de": "Schließen",
    "it": "Chiudi",
    "tr": "Kapat",
    "pl": "Zamknij",
    "hi": "बंद करें",
    "vi": "Đóng",
    "id": "Tutup"
  },
  "Серверный ИИ ещё не настроен. Повторите запрос после настройки сервера.": {
    "pt": "A IA ainda não está configurada no servidor. Repita a solicitação após a configuração.",
    "es": "La IA aún no está configurada en el servidor. Repite la solicitud tras configurarlo.",
    "fr": "L’IA n’est pas encore configurée sur le serveur. Réessayez après sa configuration.",
    "ar": "لم يُضبط الذكاء الاصطناعي على الخادم بعد. أعد الطلب بعد إعداده.",
    "zh": "服务器上的 AI 尚未配置。请在服务器配置完成后重试。",
    "ko": "서버의 AI가 아직 설정되지 않았습니다. 서버 설정 후 다시 시도하세요.",
    "ja": "サーバーの AI はまだ設定されていません。設定後に再試行してください。",
    "de": "Die KI ist auf dem Server noch nicht eingerichtet. Wiederhole die Anfrage nach der Einrichtung.",
    "it": "L’IA non è ancora configurata sul server. Riprova dopo la configurazione.",
    "tr": "Sunucudaki yapay zekâ henüz yapılandırılmadı. Yapılandırmadan sonra tekrar deneyin.",
    "pl": "AI nie jest jeszcze skonfigurowana na serwerze. Ponów żądanie po konfiguracji.",
    "hi": "सर्वर पर एआई अभी कॉन्फ़िगर नहीं है। कॉन्फ़िगरेशन के बाद फिर कोशिश करें।",
    "vi": "AI chưa được cấu hình trên máy chủ. Hãy thử lại sau khi cấu hình.",
    "id": "AI belum dikonfigurasi di server. Ulangi permintaan setelah konfigurasi."
  },
  "Оформление": {
    "pt": "Aparência",
    "es": "Apariencia",
    "fr": "Apparence",
    "ar": "المظهر",
    "zh": "外观",
    "ko": "모양",
    "ja": "外観",
    "de": "Erscheinungsbild",
    "it": "Aspetto",
    "tr": "Görünüm",
    "pl": "Wygląd",
    "hi": "दिखावट",
    "vi": "Giao diện",
    "id": "Tampilan"
  },
  "Настроить": {
    "pt": "Configurar",
    "es": "Configurar",
    "fr": "Configurer",
    "ar": "إعداد",
    "zh": "设置",
    "ko": "설정",
    "ja": "設定",
    "de": "Konfigurieren",
    "it": "Configura",
    "tr": "Yapılandır",
    "pl": "Skonfiguruj",
    "hi": "कॉन्फ़िगर करें",
    "vi": "Cấu hình",
    "id": "Konfigurasikan"
  },
  "Помощь с кодом и ошибками": {
    "pt": "Ajuda com código e erros",
    "es": "Ayuda con el código y los errores",
    "fr": "Aide avec le code et les erreurs",
    "ar": "مساعدة في البرمجة والأخطاء",
    "zh": "代码和错误处理帮助",
    "ko": "코드 및 오류 해결 도움",
    "ja": "コードとエラーの解決を支援",
    "de": "Hilfe bei Code und Fehlern",
    "it": "Aiuto con codice ed errori",
    "tr": "Kod ve hatalarla ilgili yardım",
    "pl": "Pomoc z kodem i błędami",
    "hi": "कोड और त्रुटियों में सहायता",
    "vi": "Hỗ trợ mã và lỗi",
    "id": "Bantuan kode dan kesalahan"
  },
  "Переводить между языками": {
    "pt": "Traduzir entre idiomas",
    "es": "Traducir entre idiomas",
    "fr": "Traduire entre les langues",
    "ar": "الترجمة بين اللغات",
    "zh": "语言间翻译",
    "ko": "언어 간 번역",
    "ja": "言語間の翻訳",
    "de": "Zwischen Sprachen übersetzen",
    "it": "Tradurre tra lingue",
    "tr": "Diller arasında çeviri",
    "pl": "Tłumaczenie między językami",
    "hi": "भाषाओं के बीच अनुवाद",
    "vi": "Dịch giữa các ngôn ngữ",
    "id": "Menerjemahkan antarbahasa"
  },
  "Правила общения с ИИ": {
    "pt": "Regras para conversar com a IA",
    "es": "Reglas para conversar con la IA",
    "fr": "Règles de conversation avec l’IA",
    "ar": "قواعد المحادثة مع الذكاء الاصطناعي",
    "zh": "AI 对话规则",
    "ko": "AI 대화 규칙",
    "ja": "AI との会話ルール",
    "de": "Regeln für KI-Unterhaltungen",
    "it": "Regole per le conversazioni con l’IA",
    "tr": "Yapay zekâyla konuşma kuralları",
    "pl": "Zasady rozmów z AI",
    "hi": "एआई से बातचीत के नियम",
    "vi": "Quy tắc trò chuyện với AI",
    "id": "Aturan percakapan dengan AI"
  },
  "Лайк или дизлайк": {
    "pt": "Gostar ou não da resposta",
    "es": "Me gusta o no me gusta una respuesta",
    "fr": "Apprécier ou non une réponse",
    "ar": "الإعجاب بالرد أو عدم الإعجاب",
    "zh": "赞同或不赞同回答",
    "ko": "답변에 좋아요 또는 싫어요",
    "ja": "回答を高評価または低評価",
    "de": "Antwort positiv oder negativ bewerten",
    "it": "Valuta positivamente o negativamente una risposta",
    "tr": "Yanıtı beğen veya beğenme",
    "pl": "Polub lub oceń negatywnie odpowiedź",
    "hi": "उत्तर पसंद या नापसंद करें",
    "vi": "Thích hoặc không thích câu trả lời",
    "id": "Sukai atau tidak sukai jawaban"
  },
  "Прервать генерацию": {
    "pt": "Interromper a geração",
    "es": "Detener la generación",
    "fr": "Arrêter la génération",
    "ar": "إيقاف التوليد",
    "zh": "停止生成",
    "ko": "생성 중지",
    "ja": "生成を停止",
    "de": "Generierung stoppen",
    "it": "Interrompi generazione",
    "tr": "Üretimi durdur",
    "pl": "Zatrzymaj generowanie",
    "hi": "उत्तर बनाना रोकें",
    "vi": "Dừng tạo câu trả lời",
    "id": "Hentikan pembuatan jawaban"
  },
  "Два варианта оформления": {
    "pt": "Duas opções de aparência",
    "es": "Dos opciones de apariencia",
    "fr": "Deux options d’apparence",
    "ar": "خياران للمظهر",
    "zh": "两种外观选项",
    "ko": "두 가지 테마 옵션",
    "ja": "2つの外観オプション",
    "de": "Zwei Erscheinungsbildoptionen",
    "it": "Due opzioni di aspetto",
    "tr": "İki görünüm seçeneği",
    "pl": "Dwa warianty wyglądu",
    "hi": "दिखावट के दो विकल्प",
    "vi": "Hai tùy chọn giao diện",
    "id": "Dua pilihan tampilan"
  },
  "Удобное чтение": {
    "pt": "Leitura confortável",
    "es": "Lectura cómoda",
    "fr": "Lecture confortable",
    "ar": "قراءة مريحة",
    "zh": "舒适阅读",
    "ko": "편안한 읽기",
    "ja": "快適な読書",
    "de": "Angenehmes Lesen",
    "it": "Lettura comoda",
    "tr": "Rahat okuma",
    "pl": "Wygodne czytanie",
    "hi": "आरामदायक पठन",
    "vi": "Đọc thoải mái",
    "id": "Nyaman dibaca"
  },
  "Найти функцию": {
    "pt": "Encontrar função",
    "es": "Buscar función",
    "fr": "Rechercher une fonctionnalité",
    "ar": "البحث عن ميزة",
    "zh": "查找功能",
    "ko": "기능 찾기",
    "ja": "機能を検索",
    "de": "Funktion suchen",
    "it": "Trova funzione",
    "tr": "Özellik bul",
    "pl": "Znajdź funkcję",
    "hi": "सुविधा खोजें",
    "vi": "Tìm tính năng",
    "id": "Cari fitur"
  },
  "Выбран язык": {
    "pt": "Idioma selecionado",
    "es": "Idioma seleccionado",
    "fr": "Langue sélectionnée",
    "ar": "تم اختيار اللغة",
    "zh": "已选择语言",
    "ko": "언어 선택됨",
    "ja": "言語が選択されました",
    "de": "Sprache ausgewählt",
    "it": "Lingua selezionata",
    "tr": "Dil seçildi",
    "pl": "Wybrano język",
    "hi": "भाषा चुनी गई",
    "vi": "Đã chọn ngôn ngữ",
    "id": "Bahasa dipilih"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Release-facing availability, settings and tool discovery labels.
  for(const [key,values] of Object.entries({
  "Дневной лимит ИИ исчерпан. Попробуйте после его обновления.": {
    "pt": "O limite diário de IA foi atingido. Tente novamente após a renovação.",
    "es": "Se agotó el límite diario de IA. Inténtalo después de que se restablezca.",
    "fr": "La limite quotidienne de l’IA est atteinte. Réessayez après sa réinitialisation.",
    "ar": "تم بلوغ الحد اليومي للذكاء الاصطناعي. حاول مجددًا بعد تجديده.",
    "zh": "AI 每日额度已用完。请在额度重置后重试。",
    "ko": "AI 일일 한도에 도달했습니다. 한도가 갱신된 후 다시 시도하세요.",
    "ja": "AI の1日の上限に達しました。更新後に再試行してください。",
    "de": "Das tägliche KI-Limit ist erreicht. Versuche es nach der Erneuerung erneut.",
    "it": "Il limite giornaliero dell’IA è esaurito. Riprova dopo il ripristino.",
    "tr": "Günlük yapay zekâ sınırına ulaşıldı. Yenilendikten sonra tekrar deneyin.",
    "pl": "Dzienny limit AI został wyczerpany. Spróbuj ponownie po jego odnowieniu.",
    "hi": "एआई की दैनिक सीमा समाप्त हो गई है। रीसेट होने के बाद फिर प्रयास करें।",
    "vi": "Đã hết hạn mức AI hằng ngày. Hãy thử lại sau khi hạn mức được làm mới.",
    "id": "Batas harian AI telah habis. Coba lagi setelah batas diperbarui."
  },
  "Предпросмотр: настоящий GPT-OSS 120B ещё не подключён. Сообщения никуда не отправляются.": {
    "pt": "Prévia: o GPT-OSS 120B real ainda não está conectado. As mensagens não são enviadas.",
    "es": "Vista previa: GPT-OSS 120B aún no está conectado. No se envía ningún mensaje.",
    "fr": "Aperçu : GPT-OSS 120B n’est pas encore connecté. Aucun message n’est envoyé.",
    "ar": "معاينة: لم يُربط GPT-OSS 120B الحقيقي بعد. لا تُرسل الرسائل.",
    "zh": "预览：尚未连接实际的 GPT-OSS 120B。消息不会发送。",
    "ko": "미리 보기: 실제 GPT-OSS 120B가 아직 연결되지 않았습니다. 메시지는 전송되지 않습니다.",
    "ja": "プレビュー：実際の GPT-OSS 120B は未接続です。メッセージは送信されません。",
    "de": "Vorschau: Das echte GPT-OSS 120B ist noch nicht verbunden. Nachrichten werden nicht gesendet.",
    "it": "Anteprima: GPT-OSS 120B non è ancora collegato. I messaggi non vengono inviati.",
    "tr": "Önizleme: Gerçek GPT-OSS 120B henüz bağlı değil. Mesajlar gönderilmez.",
    "pl": "Podgląd: GPT-OSS 120B nie jest jeszcze połączony. Wiadomości nie są wysyłane.",
    "hi": "पूर्वावलोकन: वास्तविक GPT-OSS 120B अभी जुड़ा नहीं है। संदेश कहीं नहीं भेजे जाते।",
    "vi": "Bản xem trước: GPT-OSS 120B thực chưa được kết nối. Tin nhắn không được gửi đi.",
    "id": "Pratinjau: GPT-OSS 120B yang sebenarnya belum terhubung. Pesan tidak dikirim."
  },
  "GPT-OSS 120B доступен при наличии лимита Cloudflare.": {
    "pt": "GPT-OSS 120B está disponível enquanto houver cota da Cloudflare.",
    "es": "GPT-OSS 120B está disponible mientras quede cuota de Cloudflare.",
    "fr": "GPT-OSS 120B est disponible tant que le quota Cloudflare le permet.",
    "ar": "يتوفر GPT-OSS 120B ما دامت حصة Cloudflare متاحة.",
    "zh": "Cloudflare 额度充足时可使用 GPT-OSS 120B。",
    "ko": "Cloudflare 할당량이 남아 있으면 GPT-OSS 120B를 사용할 수 있습니다.",
    "ja": "Cloudflare の利用枠が残っている間は GPT-OSS 120B を利用できます。",
    "de": "GPT-OSS 120B ist verfügbar, solange Cloudflare-Kontingent vorhanden ist.",
    "it": "GPT-OSS 120B è disponibile finché resta quota Cloudflare.",
    "tr": "Cloudflare kotası olduğu sürece GPT-OSS 120B kullanılabilir.",
    "pl": "GPT-OSS 120B jest dostępny, dopóki pozostaje limit Cloudflare.",
    "hi": "Cloudflare का कोटा उपलब्ध होने तक GPT-OSS 120B उपलब्ध है।",
    "vi": "GPT-OSS 120B khả dụng khi còn hạn mức Cloudflare.",
    "id": "GPT-OSS 120B tersedia selama kuota Cloudflare masih ada."
  },
  "Светлая или тёмная тема": {
    "pt": "Tema claro ou escuro",
    "es": "Tema claro u oscuro",
    "fr": "Thème clair ou sombre",
    "ar": "مظهر فاتح أو داكن",
    "zh": "浅色或深色主题",
    "ko": "밝은 또는 어두운 테마",
    "ja": "ライトまたはダークテーマ",
    "de": "Helles oder dunkles Design",
    "it": "Tema chiaro o scuro",
    "tr": "Açık veya koyu tema",
    "pl": "Jasny lub ciemny motyw",
    "hi": "हल्की या गहरी थीम",
    "vi": "Giao diện sáng hoặc tối",
    "id": "Tema terang atau gelap"
  },
  "Как ИИ должен отвечать именно вам": {
    "pt": "Como a IA deve responder a você",
    "es": "Cómo debe responderte la IA",
    "fr": "Comment l’IA doit vous répondre",
    "ar": "كيف يجب أن يجيبك الذكاء الاصطناعي",
    "zh": "AI 应如何回复您",
    "ko": "AI가 나에게 응답하는 방식",
    "ja": "AI にどのように答えてほしいか",
    "de": "Wie die KI dir antworten soll",
    "it": "Come deve risponderti l’IA",
    "tr": "Yapay zekâ size nasıl yanıt vermeli",
    "pl": "Jak AI ma ci odpowiadać",
    "hi": "एआई आपको कैसे जवाब दे",
    "vi": "AI nên trả lời bạn như thế nào",
    "id": "Bagaimana AI seharusnya menjawab Anda"
  },
  "Текстовый ИИ": {
    "pt": "IA de texto",
    "es": "IA de texto",
    "fr": "IA textuelle",
    "zh": "文本 AI",
    "ko": "텍스트 AI",
    "ja": "テキスト AI",
    "de": "Text-KI",
    "it": "IA testuale",
    "tr": "Metin yapay zekâsı",
    "pl": "Tekstowa AI",
    "hi": "पाठ एआई",
    "vi": "AI văn bản",
    "id": "AI teks"
  },
  "Ничего не найдено": {
    "pt": "Nenhum resultado encontrado",
    "es": "No se encontró nada",
    "fr": "Aucun résultat",
    "ar": "لم يُعثر على نتائج",
    "zh": "未找到结果",
    "ko": "검색 결과가 없습니다",
    "ja": "見つかりませんでした",
    "de": "Keine Ergebnisse gefunden",
    "it": "Nessun risultato trovato",
    "tr": "Sonuç bulunamadı",
    "pl": "Nie znaleziono wyników",
    "hi": "कुछ नहीं मिला",
    "vi": "Không tìm thấy kết quả",
    "id": "Tidak ada hasil"
  },
  "Совпадений не найдено": {
    "pt": "Nenhuma correspondência",
    "es": "No se encontraron coincidencias",
    "fr": "Aucune correspondance",
    "ar": "لم يُعثر على تطابق",
    "zh": "未找到匹配项",
    "ko": "일치하는 결과가 없습니다",
    "ja": "一致する結果はありません",
    "de": "Keine Übereinstimmungen",
    "it": "Nessuna corrispondenza",
    "tr": "Eşleşme bulunamadı",
    "pl": "Nie znaleziono dopasowań",
    "hi": "कोई मिलान नहीं मिला",
    "vi": "Không tìm thấy kết quả phù hợp",
    "id": "Tidak ditemukan kecocokan"
  },
  "Настройки и дополнительные возможности": {
    "pt": "Configurações e recursos adicionais",
    "es": "Ajustes y funciones adicionales",
    "fr": "Paramètres et fonctionnalités supplémentaires",
    "ar": "الإعدادات والميزات الإضافية",
    "zh": "设置和其他功能",
    "ko": "설정 및 추가 기능",
    "ja": "設定と追加機能",
    "de": "Einstellungen und Zusatzfunktionen",
    "it": "Impostazioni e funzionalità aggiuntive",
    "tr": "Ayarlar ve ek özellikler",
    "pl": "Ustawienia i dodatkowe funkcje",
    "hi": "सेटिंग्स और अतिरिक्त सुविधाएँ",
    "vi": "Cài đặt và tính năng bổ sung",
    "id": "Pengaturan dan fitur tambahan"
  },
  "Интеллектуальные возможности": {
    "pt": "Recursos de IA",
    "es": "Funciones de IA",
    "fr": "Fonctionnalités d’IA",
    "ar": "ميزات الذكاء الاصطناعي",
    "zh": "AI 功能",
    "ko": "AI 기능",
    "ja": "AI 機能",
    "de": "KI-Funktionen",
    "it": "Funzionalità IA",
    "tr": "Yapay zekâ özellikleri",
    "pl": "Funkcje AI",
    "hi": "एआई की सुविधाएँ",
    "vi": "Tính năng AI",
    "id": "Fitur AI"
  },
  "Частично": {
    "pt": "Parcialmente",
    "es": "Parcialmente",
    "fr": "Partiellement",
    "ar": "جزئيًا",
    "zh": "部分可用",
    "ko": "부분 지원",
    "ja": "一部対応",
    "de": "Teilweise",
    "it": "Parzialmente",
    "tr": "Kısmen",
    "pl": "Częściowo",
    "hi": "आंशिक",
    "vi": "Một phần",
    "id": "Sebagian"
  },
  "В плане": {
    "pt": "Planejado",
    "es": "Planificado",
    "fr": "Prévu",
    "ar": "مخطط له",
    "zh": "计划中",
    "ko": "계획 중",
    "ja": "計画中",
    "de": "Geplant",
    "it": "Pianificato",
    "tr": "Planlandı",
    "pl": "W planach",
    "hi": "योजनाबद्ध",
    "vi": "Đã lên kế hoạch",
    "id": "Direncanakan"
  },
  "Работает": {
    "pt": "Funciona",
    "es": "Funciona",
    "fr": "Fonctionne",
    "ar": "يعمل",
    "zh": "可用",
    "ko": "작동함",
    "ja": "利用可能",
    "de": "Funktioniert",
    "it": "Funziona",
    "tr": "Çalışıyor",
    "pl": "Działa",
    "hi": "कार्यरत",
    "vi": "Đang hoạt động",
    "id": "Berfungsi"
  },
  "Готово": {
    "pt": "Concluído",
    "es": "Listo",
    "fr": "Terminé",
    "ar": "تم",
    "zh": "完成",
    "ko": "완료",
    "ja": "完了",
    "de": "Fertig",
    "it": "Fatto",
    "tr": "Tamam",
    "pl": "Gotowe",
    "hi": "पूर्ण",
    "vi": "Hoàn tất",
    "id": "Selesai"
  },
  "Понятно": {
    "pt": "Entendi",
    "es": "Entendido",
    "fr": "Compris",
    "ar": "حسنًا",
    "zh": "知道了",
    "ko": "알겠습니다",
    "ja": "了解",
    "de": "Verstanden",
    "it": "Capito",
    "tr": "Anladım",
    "pl": "Rozumiem",
    "hi": "समझ गया",
    "vi": "Đã hiểu",
    "id": "Mengerti"
  },
  "Инструменты Kaz AI": {
    "pt": "Ferramentas do Kaz AI",
    "es": "Herramientas de Kaz AI",
    "fr": "Outils Kaz AI",
    "ar": "أدوات Kaz AI",
    "zh": "Kaz AI 工具",
    "ko": "Kaz AI 도구",
    "ja": "Kaz AI ツール",
    "de": "Kaz AI-Werkzeuge",
    "it": "Strumenti Kaz AI",
    "tr": "Kaz AI araçları",
    "pl": "Narzędzia Kaz AI",
    "hi": "Kaz AI उपकरण",
    "vi": "Công cụ Kaz AI",
    "id": "Alat Kaz AI"
  },
  "Помощь пользователям": {
    "pt": "Ajuda ao usuário",
    "es": "Ayuda para usuarios",
    "fr": "Aide aux utilisateurs",
    "ar": "مساعدة المستخدمين",
    "zh": "用户帮助",
    "ko": "사용자 도움말",
    "ja": "ユーザーヘルプ",
    "de": "Benutzerhilfe",
    "it": "Aiuto per gli utenti",
    "tr": "Kullanıcı yardımı",
    "pl": "Pomoc dla użytkowników",
    "hi": "उपयोगकर्ता सहायता",
    "vi": "Trợ giúp người dùng",
    "id": "Bantuan pengguna"
  },
  "Добавить файл или изображение": {
    "pt": "Adicionar arquivo ou imagem",
    "es": "Añadir archivo o imagen",
    "fr": "Ajouter un fichier ou une image",
    "ar": "إضافة ملف أو صورة",
    "zh": "添加文件或图片",
    "ko": "파일 또는 이미지 추가",
    "ja": "ファイルまたは画像を追加",
    "de": "Datei oder Bild hinzufügen",
    "it": "Aggiungi file o immagine",
    "tr": "Dosya veya görsel ekle",
    "pl": "Dodaj plik lub obraz",
    "hi": "फ़ाइल या चित्र जोड़ें",
    "vi": "Thêm tệp hoặc hình ảnh",
    "id": "Tambahkan file atau gambar"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Explicit translations for common navigation, settings and text-tool labels.
  for(const [key,values] of Object.entries({
  "Вернуться к переписке": {
    "pt": "Voltar à conversa",
    "es": "Volver a la conversación",
    "fr": "Revenir à la discussion",
    "ar": "العودة إلى المحادثة",
    "zh": "返回对话",
    "ko": "대화로 돌아가기",
    "ja": "会話に戻る",
    "de": "Zum Chat zurückkehren",
    "it": "Torna alla conversazione",
    "tr": "Sohbete dön",
    "pl": "Wróć do rozmowy",
    "hi": "बातचीत पर लौटें",
    "vi": "Quay lại cuộc trò chuyện",
    "id": "Kembali ke percakapan"
  },
  "НЕДАВНИЕ ЧАТЫ": {
    "pt": "CONVERSAS RECENTES",
    "es": "CHATS RECIENTES",
    "fr": "DISCUSSIONS RÉCENTES",
    "ar": "المحادثات الأخيرة",
    "zh": "最近的聊天",
    "ko": "최근 채팅",
    "ja": "最近のチャット",
    "de": "LETZTE CHATS",
    "it": "CHAT RECENTI",
    "tr": "SON SOHBETLER",
    "pl": "OSTATNIE CZATY",
    "hi": "हाल की चैट",
    "vi": "CUỘC TRÒ CHUYỆN GẦN ĐÂY",
    "id": "OBROLAN TERBARU"
  },
  "Здесь появятся ваши разговоры": {
    "pt": "Suas conversas aparecerão aqui",
    "es": "Tus conversaciones aparecerán aquí",
    "fr": "Vos discussions apparaîtront ici",
    "ar": "ستظهر محادثاتك هنا",
    "zh": "您的对话将显示在这里",
    "ko": "대화가 여기에 표시됩니다",
    "ja": "ここに会話が表示されます",
    "de": "Deine Unterhaltungen erscheinen hier",
    "it": "Le tue conversazioni appariranno qui",
    "tr": "Sohbetleriniz burada görünecek",
    "pl": "Twoje rozmowy pojawią się tutaj",
    "hi": "आपकी बातचीत यहाँ दिखाई देगी",
    "vi": "Các cuộc trò chuyện của bạn sẽ xuất hiện ở đây",
    "id": "Percakapan Anda akan muncul di sini"
  },
  "ЛИЧНОЕ ПРОСТРАНСТВО": {
    "pt": "ESPAÇO PESSOAL",
    "es": "ESPACIO PERSONAL",
    "fr": "ESPACE PERSONNEL",
    "zh": "个人空间",
    "ko": "개인 공간",
    "ja": "パーソナルスペース",
    "de": "PERSÖNLICHER BEREICH",
    "it": "SPAZIO PERSONALE",
    "tr": "KİŞİSEL ALAN",
    "pl": "PRZESTRZEŃ OSOBISTA",
    "hi": "निजी स्थान",
    "vi": "KHÔNG GIAN CÁ NHÂN",
    "id": "RUANG PRIBADI"
  },
  "Аккаунт": {
    "pt": "Conta",
    "es": "Cuenta",
    "fr": "Compte",
    "ar": "الحساب",
    "zh": "账户",
    "ko": "계정",
    "ja": "アカウント",
    "de": "Konto",
    "it": "Account",
    "tr": "Hesap",
    "pl": "Konto",
    "hi": "खाता",
    "vi": "Tài khoản",
    "id": "Akun"
  },
  "Войти": {
    "pt": "Entrar",
    "es": "Iniciar sesión",
    "fr": "Se connecter",
    "ar": "تسجيل الدخول",
    "zh": "登录",
    "ko": "로그인",
    "ja": "ログイン",
    "de": "Anmelden",
    "it": "Accedi",
    "tr": "Oturum aç",
    "pl": "Zaloguj się",
    "hi": "साइन इन करें",
    "vi": "Đăng nhập",
    "id": "Masuk"
  },
  "Временный чат": {
    "pt": "Conversa temporária",
    "es": "Chat temporal",
    "fr": "Discussion temporaire",
    "zh": "临时聊天",
    "ko": "임시 채팅",
    "ja": "一時チャット",
    "de": "Temporärer Chat",
    "it": "Chat temporanea",
    "tr": "Geçici sohbet",
    "pl": "Czat tymczasowy",
    "hi": "अस्थायी चैट",
    "vi": "Cuộc trò chuyện tạm thời",
    "id": "Obrolan sementara"
  },
  "Без добавления в историю текущей вкладки": {
    "pt": "Sem adicionar ao histórico desta aba",
    "es": "Sin añadir al historial de esta pestaña",
    "fr": "Sans ajout à l’historique de cet onglet",
    "zh": "不添加到当前标签页的历史记录",
    "ko": "현재 탭의 기록에 추가하지 않음",
    "ja": "現在のタブの履歴に追加しない",
    "de": "Ohne Eintrag im Verlauf dieses Tabs",
    "it": "Senza aggiunta alla cronologia della scheda corrente",
    "tr": "Geçerli sekmenin geçmişine eklemeden",
    "pl": "Bez dodawania do historii tej karty",
    "hi": "इस टैब के इतिहास में जोड़े बिना",
    "vi": "Không thêm vào lịch sử của thẻ hiện tại",
    "id": "Tanpa menambahkan ke riwayat tab saat ini"
  },
  "Включить": {
    "pt": "Ativar",
    "es": "Activar",
    "fr": "Activer",
    "zh": "启用",
    "ko": "활성화",
    "ja": "有効にする",
    "de": "Aktivieren",
    "it": "Attiva",
    "tr": "Etkinleştir",
    "pl": "Włącz",
    "hi": "सक्षम करें",
    "vi": "Bật",
    "id": "Aktifkan"
  },
  "Память ИИ": {
    "pt": "Memória da IA",
    "es": "Memoria de IA",
    "fr": "Mémoire de l’IA",
    "ar": "ذاكرة الذكاء الاصطناعي",
    "zh": "AI 记忆",
    "ko": "AI 메모리",
    "ja": "AI メモリ",
    "de": "KI-Gedächtnis",
    "it": "Memoria IA",
    "tr": "Yapay zekâ belleği",
    "pl": "Pamięć AI",
    "hi": "एआई मेमोरी",
    "vi": "Bộ nhớ AI",
    "id": "Memori AI"
  },
  "Скоро": {
    "pt": "Em breve",
    "es": "Próximamente",
    "fr": "Bientôt",
    "ar": "قريبًا",
    "zh": "即将推出",
    "ko": "곧 제공",
    "ja": "近日対応",
    "de": "Demnächst",
    "it": "Presto",
    "tr": "Yakında",
    "pl": "Wkrótce",
    "hi": "जल्द",
    "vi": "Sắp ra mắt",
    "id": "Segera"
  },
  "Позже": {
    "pt": "Mais tarde",
    "es": "Más tarde",
    "fr": "Plus tard",
    "ar": "لاحقًا",
    "zh": "稍后",
    "ko": "나중에",
    "ja": "後で",
    "de": "Später",
    "it": "Più tardi",
    "tr": "Daha sonra",
    "pl": "Później",
    "hi": "बाद में",
    "vi": "Sau",
    "id": "Nanti"
  },
  "Прикрепить файл": {
    "pt": "Anexar arquivo",
    "es": "Adjuntar archivo",
    "fr": "Joindre un fichier",
    "zh": "附加文件",
    "ko": "파일 첨부",
    "ja": "ファイルを添付",
    "de": "Datei anhängen",
    "it": "Allega file",
    "tr": "Dosya ekle",
    "pl": "Załącz plik",
    "hi": "फ़ाइल संलग्न करें",
    "vi": "Đính kèm tệp",
    "id": "Lampirkan file"
  },
  "Прикрепить фото": {
    "pt": "Anexar foto",
    "es": "Adjuntar foto",
    "fr": "Joindre une photo",
    "ar": "إرفاق صورة",
    "zh": "附加照片",
    "ko": "사진 첨부",
    "ja": "写真を添付",
    "de": "Foto anhängen",
    "it": "Allega foto",
    "tr": "Fotoğraf ekle",
    "pl": "Załącz zdjęcie",
    "hi": "फ़ोटो संलग्न करें",
    "vi": "Đính kèm ảnh",
    "id": "Lampirkan foto"
  },
  "Создать картинку": {
    "pt": "Criar imagem",
    "es": "Crear imagen",
    "fr": "Créer une image",
    "ar": "إنشاء صورة",
    "zh": "创建图像",
    "ko": "이미지 만들기",
    "ja": "画像を作成",
    "de": "Bild erstellen",
    "it": "Crea immagine",
    "tr": "Görsel oluştur",
    "pl": "Utwórz obraz",
    "hi": "चित्र बनाएँ",
    "vi": "Tạo hình ảnh",
    "id": "Buat gambar"
  },
  "Аудиозапись": {
    "pt": "Gravação de áudio",
    "es": "Grabación de audio",
    "fr": "Enregistrement audio",
    "ar": "تسجيل صوتي",
    "zh": "录音",
    "ko": "오디오 녹음",
    "ja": "音声録音",
    "de": "Audioaufnahme",
    "it": "Registrazione audio",
    "tr": "Ses kaydı",
    "pl": "Nagranie audio",
    "hi": "ऑडियो रिकॉर्डिंग",
    "vi": "Ghi âm",
    "id": "Rekaman audio"
  },
  "Обычный чат": {
    "pt": "Conversa normal",
    "es": "Chat normal",
    "fr": "Discussion normale",
    "ar": "محادثة عادية",
    "zh": "普通聊天",
    "ko": "일반 채팅",
    "ja": "通常のチャット",
    "de": "Normaler Chat",
    "it": "Chat normale",
    "tr": "Normal sohbet",
    "pl": "Zwykły czat",
    "hi": "सामान्य चैट",
    "vi": "Trò chuyện thông thường",
    "id": "Obrolan biasa"
  },
  "Разговор с GPT-OSS 120B": {
    "pt": "Converse com GPT-OSS 120B",
    "es": "Conversa con GPT-OSS 120B",
    "fr": "Discutez avec GPT-OSS 120B",
    "ar": "محادثة مع GPT-OSS 120B",
    "zh": "与 GPT-OSS 120B 对话",
    "ko": "GPT-OSS 120B와 대화",
    "ja": "GPT-OSS 120B と会話",
    "de": "Unterhaltung mit GPT-OSS 120B",
    "it": "Conversazione con GPT-OSS 120B",
    "tr": "GPT-OSS 120B ile sohbet",
    "pl": "Rozmowa z GPT-OSS 120B",
    "hi": "GPT-OSS 120B से बातचीत",
    "vi": "Trò chuyện với GPT-OSS 120B",
    "id": "Percakapan dengan GPT-OSS 120B"
  },
  "Программирование": {
    "pt": "Programação",
    "es": "Programación",
    "fr": "Programmation",
    "ar": "البرمجة",
    "zh": "编程",
    "ko": "프로그래밍",
    "ja": "プログラミング",
    "de": "Programmierung",
    "it": "Programmazione",
    "tr": "Programlama",
    "pl": "Programowanie",
    "hi": "प्रोग्रामिंग",
    "vi": "Lập trình",
    "id": "Pemrograman"
  },
  "Работа с документами": {
    "pt": "Trabalho com documentos",
    "es": "Trabajo con documentos",
    "fr": "Travail sur des documents",
    "ar": "العمل مع المستندات",
    "zh": "文档处理",
    "ko": "문서 작업",
    "ja": "文書作成",
    "de": "Dokumentarbeit",
    "it": "Lavoro con documenti",
    "tr": "Belge işlemleri",
    "pl": "Praca z dokumentami",
    "hi": "दस्तावेज़ों पर काम",
    "vi": "Làm việc với tài liệu",
    "id": "Pekerjaan dokumen"
  },
  "Сначала создайте чат.": {
    "pt": "Crie uma conversa primeiro.",
    "es": "Crea primero un chat.",
    "fr": "Créez d’abord une discussion.",
    "ar": "أنشئ محادثة أولًا.",
    "zh": "请先创建聊天。",
    "ko": "먼저 채팅을 생성하세요.",
    "ja": "先にチャットを作成してください。",
    "de": "Erstelle zuerst einen Chat.",
    "it": "Crea prima una chat.",
    "tr": "Önce bir sohbet oluşturun.",
    "pl": "Najpierw utwórz czat.",
    "hi": "पहले चैट बनाएँ।",
    "vi": "Hãy tạo cuộc trò chuyện trước.",
    "id": "Buat obrolan terlebih dahulu."
  },
  "Прокручиваемая таблица": {
    "pt": "Tabela rolável",
    "es": "Tabla desplazable",
    "fr": "Tableau défilant",
    "ar": "جدول قابل للتمرير",
    "zh": "可滚动表格",
    "ko": "스크롤 가능한 표",
    "ja": "スクロール可能な表",
    "de": "Scrollbare Tabelle",
    "it": "Tabella scorrevole",
    "tr": "Kaydırılabilir tablo",
    "pl": "Przewijana tabela",
    "hi": "स्क्रॉल करने योग्य तालिका",
    "vi": "Bảng có thể cuộn",
    "id": "Tabel yang dapat digulir"
  },
  "Открыть меню": {
    "pt": "Abrir menu",
    "es": "Abrir menú",
    "fr": "Ouvrir le menu",
    "ar": "فتح القائمة",
    "zh": "打开菜单",
    "ko": "메뉴 열기",
    "ja": "メニューを開く",
    "de": "Menü öffnen",
    "it": "Apri menu",
    "tr": "Menüyü aç",
    "pl": "Otwórz menu",
    "hi": "मेनू खोलें",
    "vi": "Mở menu",
    "id": "Buka menu"
  },
  "Закрыть меню": {
    "pt": "Fechar menu",
    "es": "Cerrar menú",
    "fr": "Fermer le menu",
    "ar": "إغلاق القائمة",
    "zh": "关闭菜单",
    "ko": "메뉴 닫기",
    "ja": "メニューを閉じる",
    "de": "Menü schließen",
    "it": "Chiudi menu",
    "tr": "Menüyü kapat",
    "pl": "Zamknij menu",
    "hi": "मेनू बंद करें",
    "vi": "Đóng menu",
    "id": "Tutup menu"
  },
  "Голосовой ввод — позже": {
    "pt": "Entrada por voz — mais tarde",
    "es": "Entrada de voz — más adelante",
    "fr": "Saisie vocale — plus tard",
    "ar": "الإدخال الصوتي — لاحقًا",
    "zh": "语音输入 — 稍后推出",
    "ko": "음성 입력 — 추후 제공",
    "ja": "音声入力 — 今後対応",
    "de": "Spracheingabe — später",
    "it": "Input vocale — più avanti",
    "tr": "Sesli giriş — daha sonra",
    "pl": "Wprowadzanie głosowe — później",
    "hi": "वॉइस इनपुट — बाद में",
    "vi": "Nhập bằng giọng nói — sau",
    "id": "Input suara — nanti"
  },
  "Отправить": {
    "en": "Send",
    "kk": "Жіберу",
    "pt": "Enviar",
    "es": "Enviar",
    "fr": "Envoyer",
    "zh": "发送",
    "ko": "보내기",
    "ja": "送信",
    "de": "Senden",
    "it": "Invia",
    "tr": "Gönder",
    "pl": "Wyślij",
    "hi": "भेजें",
    "vi": "Gửi",
    "id": "Kirim"
  },
  "Боковое меню": {
    "pt": "Menu lateral",
    "es": "Menú lateral",
    "fr": "Menu latéral",
    "zh": "侧边菜单",
    "ko": "사이드 메뉴",
    "ja": "サイドメニュー",
    "de": "Seitenmenü",
    "it": "Menu laterale",
    "tr": "Yan menü",
    "pl": "Menu boczne",
    "hi": "साइड मेनू",
    "vi": "Menu bên",
    "id": "Menu samping"
  },
  "Главная Kaz AI": {
    "pt": "Início do Kaz AI",
    "es": "Inicio de Kaz AI",
    "fr": "Accueil Kaz AI",
    "zh": "Kaz AI 首页",
    "ko": "Kaz AI 홈",
    "ja": "Kaz AI ホーム",
    "de": "Kaz AI-Startseite",
    "it": "Home di Kaz AI",
    "tr": "Kaz AI ana sayfası",
    "pl": "Strona główna Kaz AI",
    "hi": "Kaz AI का होम",
    "vi": "Trang chủ Kaz AI",
    "id": "Beranda Kaz AI"
  },
  "На главную Kaz AI": {
    "pt": "Ir para o início do Kaz AI",
    "es": "Ir al inicio de Kaz AI",
    "fr": "Aller à l’accueil Kaz AI",
    "ar": "الانتقال إلى الصفحة الرئيسية لـ Kaz AI",
    "zh": "前往 Kaz AI 首页",
    "ko": "Kaz AI 홈으로 이동",
    "ja": "Kaz AI ホームへ",
    "de": "Zur Kaz AI-Startseite",
    "it": "Vai alla home di Kaz AI",
    "tr": "Kaz AI ana sayfasına git",
    "pl": "Przejdź do strony głównej Kaz AI",
    "hi": "Kaz AI के होम पर जाएँ",
    "vi": "Về trang chủ Kaz AI",
    "id": "Ke beranda Kaz AI"
  },
  "Разделы": {
    "pt": "Seções",
    "es": "Secciones",
    "fr": "Sections",
    "ar": "الأقسام",
    "zh": "栏目",
    "ko": "섹션",
    "ja": "セクション",
    "de": "Bereiche",
    "it": "Sezioni",
    "tr": "Bölümler",
    "pl": "Sekcje",
    "hi": "अनुभाग",
    "vi": "Các mục",
    "id": "Bagian"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Complete interface labels while keeping all previous translations.
  for(const [key,values] of Object.entries({
  "Можно также перетащить текстовый файл в поле.": {
    "pt": "Também pode arrastar um arquivo de texto para o campo.",
    "es": "También puedes arrastrar un archivo de texto al campo.",
    "fr": "Vous pouvez aussi déposer un fichier texte dans le champ.",
    "ar": "يمكنك أيضًا سحب ملف نصي إلى الحقل.",
    "zh": "也可以将文本文件拖入输入框。",
    "ko": "텍스트 파일을 입력란에 끌어다 놓을 수도 있습니다.",
    "ja": "テキストファイルを入力欄にドラッグすることもできます。",
    "de": "Du kannst auch eine Textdatei in das Feld ziehen.",
    "it": "Puoi anche trascinare un file di testo nel campo.",
    "tr": "Metin dosyasını alana sürükleyebilirsiniz.",
    "pl": "Możesz też przeciągnąć plik tekstowy do pola.",
    "hi": "आप पाठ फ़ाइल को फ़ील्ड में खींच भी सकते हैं।",
    "vi": "Bạn cũng có thể kéo tệp văn bản vào trường.",
    "id": "Anda juga dapat menyeret file teks ke kolom."
  },
  "Низкий, средний, высокий и углублённый": {
    "pt": "Baixo, médio, alto e aprofundado",
    "es": "Bajo, medio, alto y profundo",
    "fr": "Faible, moyen, élevé et approfondi",
    "ar": "منخفض ومتوسط ومرتفع ومتعمق",
    "zh": "低、中、高和深度",
    "ko": "낮음, 중간, 높음, 심층",
    "ja": "低、中、高、深い",
    "de": "Niedrig, mittel, hoch und vertieft",
    "it": "Basso, medio, alto e approfondito",
    "tr": "Düşük, orta, yüksek ve derinlemesine",
    "pl": "Niski, średni, wysoki i pogłębiony",
    "hi": "कम, मध्यम, उच्च और गहन",
    "vi": "Thấp, trung bình, cao và chuyên sâu",
    "id": "Rendah, sedang, tinggi, dan mendalam"
  },
  "История временная. GPT-OSS 120B доступен при наличии лимита Cloudflare.": {
    "en": "History is temporary. GPT-OSS 120B is available while Cloudflare quota remains.",
    "kk": "Тарих уақытша. Cloudflare лимиті бар кезде GPT-OSS 120B қолжетімді.",
    "pt": "O histórico é temporário. GPT-OSS 120B está disponível enquanto houver cota da Cloudflare.",
    "es": "El historial es temporal. GPT-OSS 120B está disponible mientras quede cuota de Cloudflare.",
    "fr": "L’historique est temporaire. GPT-OSS 120B est disponible tant que le quota Cloudflare le permet.",
    "zh": "历史记录是临时的。Cloudflare 额度充足时可使用 GPT-OSS 120B。",
    "ko": "기록은 임시입니다. Cloudflare 할당량이 남아 있으면 GPT-OSS 120B를 사용할 수 있습니다.",
    "ja": "履歴は一時的です。Cloudflare の利用枠が残っている間は GPT-OSS 120B を利用できます。",
    "de": "Der Verlauf ist temporär. GPT-OSS 120B ist verfügbar, solange Cloudflare-Kontingent vorhanden ist.",
    "it": "La cronologia è temporanea. GPT-OSS 120B è disponibile finché resta quota Cloudflare.",
    "tr": "Geçmiş geçicidir. Cloudflare kotası olduğu sürece GPT-OSS 120B kullanılabilir.",
    "pl": "Historia jest tymczasowa. GPT-OSS 120B jest dostępny, dopóki pozostaje limit Cloudflare.",
    "hi": "इतिहास अस्थायी है। Cloudflare का कोटा उपलब्ध होने तक GPT-OSS 120B उपलब्ध है।",
    "vi": "Lịch sử là tạm thời. GPT-OSS 120B khả dụng khi còn hạn mức Cloudflare.",
    "id": "Riwayat bersifat sementara. GPT-OSS 120B tersedia selama kuota Cloudflare masih ada."
  },
  "Автоматически": {
    "en": "Automatic",
    "kk": "Автоматты түрде",
    "pt": "Automático",
    "es": "Automático",
    "fr": "Automatique",
    "zh": "自动",
    "ko": "자동",
    "ja": "自動",
    "de": "Automatisch",
    "it": "Automatico",
    "tr": "Otomatik",
    "pl": "Automatycznie",
    "hi": "स्वचालित",
    "vi": "Tự động",
    "id": "Otomatis"
  },
  "Русский, казахский, английский": {
    "pt": "Russo, cazaque, inglês",
    "es": "Ruso, kazajo, inglés",
    "fr": "Russe, kazakh, anglais",
    "ar": "الروسية والكازاخية والإنجليزية",
    "zh": "俄语、哈萨克语、英语",
    "ko": "러시아어, 카자흐어, 영어",
    "ja": "ロシア語、カザフ語、英語",
    "de": "Russisch, Kasachisch, Englisch",
    "it": "Russo, kazako, inglese",
    "tr": "Rusça, Kazakça, İngilizce",
    "pl": "Rosyjski, kazachski, angielski",
    "hi": "रूसी, कज़ाख, अंग्रेज़ी",
    "vi": "Tiếng Nga, Kazakhstan, Anh",
    "id": "Rusia, Kazakh, Inggris"
  },
  "Переписок для экспорта:": {
    "pt": "Conversas para exportar:",
    "es": "Conversaciones para exportar:",
    "fr": "Discussions à exporter :",
    "ar": "المحادثات للتصدير:",
    "zh": "可导出的对话：",
    "ko": "내보낼 대화:",
    "ja": "エクスポートする会話：",
    "de": "Zu exportierende Unterhaltungen:",
    "it": "Conversazioni da esportare:",
    "tr": "Dışa aktarılacak sohbetler:",
    "pl": "Rozmowy do eksportu:",
    "hi": "निर्यात के लिए बातचीत:",
    "vi": "Cuộc trò chuyện để xuất:",
    "id": "Percakapan untuk diekspor:"
  },
  "Сообщений:": {
    "pt": "Mensagens:",
    "es": "Mensajes:",
    "fr": "Messages :",
    "ar": "الرسائل:",
    "zh": "消息：",
    "ko": "메시지:",
    "ja": "メッセージ：",
    "de": "Nachrichten:",
    "it": "Messaggi:",
    "tr": "Mesajlar:",
    "pl": "Wiadomości:",
    "hi": "संदेश:",
    "vi": "Tin nhắn:",
    "id": "Pesan:"
  },
  "Голосовой ввод": {
    "en": "Voice input",
    "kk": "Дауыспен енгізу",
    "pt": "Entrada por voz",
    "es": "Entrada de voz",
    "fr": "Saisie vocale",
    "zh": "语音输入",
    "ko": "음성 입력",
    "ja": "音声入力",
    "de": "Spracheingabe",
    "it": "Input vocale",
    "tr": "Sesli giriş",
    "pl": "Wprowadzanie głosowe",
    "hi": "वॉइस इनपुट",
    "vi": "Nhập bằng giọng nói",
    "id": "Input suara"
  },
  "Простой калькулятор": {
    "pt": "Calculadora simples",
    "es": "Calculadora sencilla",
    "fr": "Calculatrice simple",
    "ar": "آلة حاسبة بسيطة",
    "zh": "简单计算器",
    "ko": "간단한 계산기",
    "ja": "シンプルな電卓",
    "de": "Einfacher Rechner",
    "it": "Calcolatrice semplice",
    "tr": "Basit hesap makinesi",
    "pl": "Prosty kalkulator",
    "hi": "सरल कैलकुलेटर",
    "vi": "Máy tính đơn giản",
    "id": "Kalkulator sederhana"
  },
  "Рассчитать": {
    "pt": "Calcular",
    "es": "Calcular",
    "fr": "Calculer",
    "ar": "احسب",
    "zh": "计算",
    "ko": "계산",
    "ja": "計算",
    "de": "Berechnen",
    "it": "Calcola",
    "tr": "Hesapla",
    "pl": "Oblicz",
    "hi": "गणना करें",
    "vi": "Tính toán",
    "id": "Hitung"
  },
  "Скачать": {
    "pt": "Baixar",
    "es": "Descargar",
    "fr": "Télécharger",
    "ar": "تنزيل",
    "zh": "下载",
    "ko": "다운로드",
    "ja": "ダウンロード",
    "de": "Herunterladen",
    "it": "Scarica",
    "tr": "İndir",
    "pl": "Pobierz",
    "hi": "डाउनलोड करें",
    "vi": "Tải xuống",
    "id": "Unduh"
  },
  "Копировать": {
    "pt": "Copiar",
    "es": "Copiar",
    "fr": "Copier",
    "ar": "نسخ",
    "zh": "复制",
    "ko": "복사",
    "ja": "コピー",
    "de": "Kopieren",
    "it": "Copia",
    "tr": "Kopyala",
    "pl": "Kopiuj",
    "hi": "कॉपी करें",
    "vi": "Sao chép",
    "id": "Salin"
  },
  "Изменить": {
    "pt": "Editar",
    "es": "Editar",
    "fr": "Modifier",
    "ar": "تعديل",
    "zh": "编辑",
    "ko": "편집",
    "ja": "編集",
    "de": "Bearbeiten",
    "it": "Modifica",
    "tr": "Düzenle",
    "pl": "Edytuj",
    "hi": "संपादित करें",
    "vi": "Chỉnh sửa",
    "id": "Edit"
  },
  "Переписка без постоянной истории": {
    "pt": "Conversa sem histórico permanente",
    "es": "Chat sin historial permanente",
    "fr": "Discussion sans historique permanent",
    "ar": "محادثة دون سجل دائم",
    "zh": "无永久历史记录的聊天",
    "ko": "영구 기록 없는 채팅",
    "ja": "永続履歴のないチャット",
    "de": "Chat ohne dauerhaften Verlauf",
    "it": "Chat senza cronologia permanente",
    "tr": "Kalıcı geçmişi olmayan sohbet",
    "pl": "Czat bez trwałej historii",
    "hi": "स्थायी इतिहास के बिना चैट",
    "vi": "Trò chuyện không lưu lịch sử vĩnh viễn",
    "id": "Obrolan tanpa riwayat permanen"
  },
  "Функция появится позже": {
    "pt": "A função estará disponível mais tarde",
    "es": "La función estará disponible más adelante",
    "fr": "Cette fonctionnalité sera disponible plus tard",
    "ar": "ستتوفر الميزة لاحقًا",
    "zh": "此功能将稍后推出",
    "ko": "기능은 추후 제공됩니다",
    "ja": "機能は後日追加されます",
    "de": "Die Funktion wird später verfügbar sein",
    "it": "La funzione sarà disponibile più avanti",
    "tr": "Özellik daha sonra sunulacak",
    "pl": "Funkcja będzie dostępna później",
    "hi": "यह सुविधा बाद में उपलब्ध होगी",
    "vi": "Tính năng sẽ có sau",
    "id": "Fitur akan tersedia nanti"
  },
  "Название": {
    "pt": "Nome",
    "es": "Nombre",
    "fr": "Nom",
    "ar": "الاسم",
    "zh": "名称",
    "ko": "이름",
    "ja": "名前",
    "de": "Name",
    "it": "Nome",
    "tr": "Ad",
    "pl": "Nazwa",
    "hi": "नाम",
    "vi": "Tên",
    "id": "Nama"
  },
  "Закрыть окно входа": {
    "pt": "Fechar janela de login",
    "es": "Cerrar ventana de inicio de sesión",
    "fr": "Fermer la fenêtre de connexion",
    "ar": "إغلاق نافذة تسجيل الدخول",
    "zh": "关闭登录窗口",
    "ko": "로그인 창 닫기",
    "ja": "ログイン画面を閉じる",
    "de": "Anmeldefenster schließen",
    "it": "Chiudi finestra di accesso",
    "tr": "Oturum açma penceresini kapat",
    "pl": "Zamknij okno logowania",
    "hi": "साइन-इन विंडो बंद करें",
    "vi": "Đóng cửa sổ đăng nhập",
    "id": "Tutup jendela masuk"
  },
  "Что такое Kaz AI": {
    "pt": "O que é Kaz AI",
    "es": "Qué es Kaz AI",
    "fr": "Qu’est-ce que Kaz AI",
    "ar": "ما هو Kaz AI",
    "zh": "什么是 Kaz AI",
    "ko": "Kaz AI란",
    "ja": "Kaz AI とは",
    "de": "Was ist Kaz AI",
    "it": "Cos’è Kaz AI",
    "tr": "Kaz AI nedir",
    "pl": "Czym jest Kaz AI",
    "hi": "Kaz AI क्या है",
    "vi": "Kaz AI là gì",
    "id": "Apa itu Kaz AI"
  },
  "Чаты и переписки": {
    "pt": "Chats e conversas",
    "es": "Chats y conversaciones",
    "fr": "Chats et discussions",
    "ar": "الدردشات والمحادثات",
    "zh": "聊天与对话",
    "ko": "채팅과 대화",
    "ja": "チャットと会話",
    "de": "Chats und Unterhaltungen",
    "it": "Chat e conversazioni",
    "tr": "Sohbetler ve konuşmalar",
    "pl": "Czaty i rozmowy",
    "hi": "चैट और बातचीत",
    "vi": "Chat và cuộc trò chuyện",
    "id": "Chat dan percakapan"
  },
  "Изображения, файлы и голос": {
    "pt": "Imagens, arquivos e voz",
    "es": "Imágenes, archivos y voz",
    "fr": "Images, fichiers et voix",
    "ar": "الصور والملفات والصوت",
    "zh": "图像、文件和语音",
    "ko": "이미지, 파일 및 음성",
    "ja": "画像、ファイル、音声",
    "de": "Bilder, Dateien und Sprache",
    "it": "Immagini, file e voce",
    "tr": "Görseller, dosyalar ve ses",
    "pl": "Obrazy, pliki i głos",
    "hi": "चित्र, फ़ाइलें और आवाज़",
    "vi": "Hình ảnh, tệp và giọng nói",
    "id": "Gambar, file, dan suara"
  }
}))dictionary[key]={...dictionary[key],...values};
  const selectors=[
    ".primary-nav", ".sidebar-header", ".new-chat-button",".sidebar-footer",".sidebar-recent-header",
    "#view-about",
    ".topbar", "#view-history .panel-heading","#view-history .search-bar",
    "#view-projects .panel-heading","#projectsWorkspace","#historyList","#recentChats","#view-tools .panel-heading",
    "#view-tools .search-bar","#view-settings .panel-heading",
    '[data-is-panel="general"] .merged-settings-list','[data-is-panel="appearance"] .merged-settings-list','[data-is-panel="personal"] .merged-settings-list','[data-is-panel="export"] .merged-settings-list','[data-is-panel="account"] .merged-settings-list', "#toolGroups",
    "#attachMenu","#reasonMenu","#fontMenu","#languageMenu",
    "#modalOverlay","#googleOverlay",".composer-region","#sessionOverlay","#statusBanner","#sessionRetry","#toast"
  ];
  const captured=new WeakMap();
  // Preserve authored accessible names across RU/EN/KK switches. A dynamic
  // label containing a chat title remains untouched unless it is an exact key.
  const originalAria=new WeakMap();
  let language="ru";
  function shouldSkip(node){
    const parent=node.parentElement;
    return !parent||Boolean(parent.closest("input,textarea,option,script,style,[data-session='open-chat'],.session-project-title,.session-project-chat,.session-chat-name,.session-chat-label,.session-search-snippet,.session-recent,.session-calc-output,.session-chat-ops [data-id] .session-user-label"));
  }
  function translateNode(node){
    if(shouldSkip(node))return;
    const value=node.nodeValue||"";
    if(!value.trim()){captured.delete(node);return}
    // Distinguish a translation we wrote from a later authored in-place update.
    const previous=captured.get(node);
    const original=previous&&value===previous.rendered?previous.original:value;
    const key=original.trim();
    const translated=translateFor(language,key);
    const prefix=original.match(/^\s*/)?.[0]||"";
    const suffix=original.match(/\s*$/)?.[0]||"";
    const output=prefix+translated+suffix;
    captured.set(node,{original,rendered:output});
    if(value!==output)node.nodeValue=output;
  }
  function translateText(root){
    if(!root||!root.isConnected)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;while((node=walker.nextNode()))translateNode(node);
    for(const element of [root,...root.querySelectorAll("input[placeholder],textarea[placeholder],[aria-label]")]){
      if(element.hasAttribute?.("placeholder")){
        if(!element.dataset.originalPlaceholder)element.dataset.originalPlaceholder=element.getAttribute("placeholder");
        const original=element.dataset.originalPlaceholder;
        const translated=language==="ru"?original:(dictionary[original]?.[language]||dictionary[original]?.en||original);
        if(element.placeholder!==translated)element.placeholder=translated;
      }
      if(!element.hasAttribute?.("aria-label"))continue;
      const value=element.getAttribute("aria-label");
      let original=originalAria.get(element);
      // Controls can change labels themselves. Treat unexpected new values as
      // fresh authored text instead of restoring an outdated cached label.
      if(original&&![original,...Object.values(dictionary[original]||{})].includes(value))original=null;
      if(!original){original=value;originalAria.set(element,original)}
      const translated=language==="ru"?original:(dictionary[original]?.[language]||dictionary[original]?.en||original);
      if(value!==translated)element.setAttribute("aria-label",translated);
    }
  }
  function refresh(){
    for(const selector of selectors){
      const root=document.querySelector(selector);
      if(root)translateText(root);
    }
    const labels={welcome:"Kaz AI",chat:"Переписка",history:"Чаты",projects:"Проекты",tools:"Инструменты",settings:"Настройки",about:"О проекте"};
    const title=document.querySelector("#pageTitle");
    if(title&&typeof state!=="undefined"&&state.screen){const key=labels[state.screen]||"Kaz AI";const next=language==="ru"?key:(dictionary[key]?.[language]||dictionary[key]?.en||key);if(title.textContent!==next)title.textContent=next}
    // These region labels are outside the translated controls. Update only
    // their accessible names: never walk through chat messages or user drafts.
    for(const [selector,original] of [["#sidebar","Боковое меню"],
      ["#view-welcome","Главная Kaz AI"],["#view-chat","Переписка"]]){
      const region=document.querySelector(selector);
      if(!region)continue;
      const translated=language==="ru"?original:(dictionary[original]?.[language]||dictionary[original]?.en||original);
      if(region.getAttribute("aria-label")!==translated)region.setAttribute("aria-label",translated);
    }
    document.documentElement.lang=language;
  }
  // Translate only changed UI roots; no full-page walk on every search
  // keystroke, project update or streaming status update.
  const observedRoots=[];
  const dirtyRoots=new Set();
  let refreshQueued=false;
  const observer=new MutationObserver(changes=>{
    for(const change of changes){
      if(change.type==="characterData"){
        // A direct text update only needs its own node. Our own mutations
        // settle immediately because translateNode remembers the rendered value.
        translateNode(change.target);continue;
      }
      if(change.type!=="childList")continue;
      const root=observedRoots.find(el=>el===change.target||el.contains(change.target));
      if(root)dirtyRoots.add(root);
    }
    if(refreshQueued||!dirtyRoots.size)return;
    refreshQueued=true;
    queueMicrotask(()=>{
      refreshQueued=false;
      const roots=[...dirtyRoots];dirtyRoots.clear();
      for(const root of roots)translateText(root);
      // The shell updates page titles when changing screens.
      if(roots.some(root=>root.matches(".topbar")))refresh();
    });
  });
  function set(next){
    if(!["en","ru","kk","pt","es","fr","ar","zh","ko","ja","de","it","tr","pl","hi","vi","id"].includes(next))return;
    language=next;refresh();
  }
  // Read-only translations for language-independent tool discovery.
  // Never change the selected language while indexing names.
  const translateFor=(lang,value)=>{
    if(lang==="ru")return value;
    const exact=dictionary[value]?.[lang]||dictionary[value]?.en;
    if(exact)return exact;
    // The Worker emits only these known stages and an optional elapsed time.
    // Preserve unknown strings and user text; never interpret arbitrary numbers.
    const progress=typeof value==="string"&&/^(Готовлю решение и проверяю все этапы|Готовлю решение|Проверяю решение|Проверяю доказательство|ИИ отвечает)…(?: (\d{1,7}) с)?$/u.exec(value);
    if(progress){
      const stage=dictionary[progress[1]]?.[lang]||dictionary[progress[1]]?.en||progress[1];
      if(progress[2]===undefined)return stage+"…";
      let elapsed=progress[2]+" s";
      try{elapsed=new Intl.NumberFormat(lang,{style:"unit",unit:"second",unitDisplay:"short",useGrouping:false}).format(Number(progress[2]))}catch{}
      return stage+"… "+elapsed;
    }
    return value;
  };
  window.KazI18n={set,refresh,translate:value=>translateFor(language,value),
    translateFor,get language(){return language}};
  window.addEventListener("DOMContentLoaded",()=>{
    refresh();
    for(const selector of selectors){
      const root=document.querySelector(selector);
      if(root){observedRoots.push(root);observer.observe(root,{childList:true,characterData:true,subtree:true})}
    }
  },{once:true});
})();
