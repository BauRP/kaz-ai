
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
    "Изменить подготовленный запрос":{en:"Edit prepared prompt",kk:"Дайын сұрауды өңдеу",pt:"Editar solicitação preparada",es:"Editar solicitud preparada",fr:"Modifier la demande préparée",ar:"تعديل الطلب المُعدّ",zh:"编辑已准备的请求",ko:"준비된 요청 수정",ja:"準備したリクエストを編集",de:"Vorbereitete Anfrage bearbeiten",it:"Modifica richiesta preparata",tr:"Hazırlanan isteği düzenle",pl:"Edytuj przygotowane zapytanie",hi:"तैयार अनुरोध संपादित करें",vi:"Chỉnh sửa yêu cầu đã chuẩn bị",id:"Edit permintaan yang disiapkan"},
    "Уточнить результат":{en:"Refine result",kk:"Нәтижені нақтылау",pt:"Refinar resultado",es:"Ajustar resultado",fr:"Affiner le résultat",ar:"تنقيح النتيجة",zh:"完善结果",ko:"결과 수정",ja:"結果を修正",de:"Ergebnis präzisieren",it:"Perfeziona risultato",tr:"Sonucu düzenle",pl:"Dopracuj wynik",hi:"परिणाम सुधारें",vi:"Tinh chỉnh kết quả",id:"Sempurnakan hasil"},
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
  // Complete common navigation and temporary-session labels.
  for(const [key,values] of Object.entries({
  "Добавить чат": {
    "pt": "Adicionar conversa",
    "es": "Añadir chat",
    "fr": "Ajouter une discussion",
    "ar": "إضافة محادثة",
    "zh": "添加聊天",
    "ko": "채팅 추가",
    "ja": "チャットを追加",
    "de": "Chat hinzufügen",
    "it": "Aggiungi chat",
    "tr": "Sohbet ekle",
    "pl": "Dodaj czat",
    "hi": "चैट जोड़ें",
    "vi": "Thêm cuộc trò chuyện",
    "id": "Tambah obrolan"
  },
  "История чатов": {
    "pt": "Histórico de conversas",
    "es": "Historial de chats",
    "fr": "Historique des discussions",
    "ar": "سجل المحادثات",
    "zh": "聊天记录",
    "ko": "채팅 기록",
    "ja": "チャット履歴",
    "de": "Chatverlauf",
    "it": "Cronologia chat",
    "tr": "Sohbet geçmişi",
    "pl": "Historia czatów",
    "hi": "चैट इतिहास",
    "vi": "Lịch sử trò chuyện",
    "id": "Riwayat obrolan"
  },
  "Поиск по перепискам": {
    "pt": "Pesquisar conversas",
    "es": "Buscar conversaciones",
    "fr": "Rechercher des discussions",
    "ar": "البحث في المحادثات",
    "zh": "搜索对话",
    "ko": "대화 검색",
    "ja": "会話を検索",
    "de": "Unterhaltungen suchen",
    "it": "Cerca conversazioni",
    "tr": "Sohbetlerde ara",
    "pl": "Szukaj rozmów",
    "hi": "बातचीत खोजें",
    "vi": "Tìm cuộc trò chuyện",
    "id": "Cari percakapan"
  },
  "ПЕРЕПИСКИ": {
    "pt": "CONVERSAS",
    "es": "CONVERSACIONES",
    "fr": "DISCUSSIONS",
    "ar": "المحادثات",
    "zh": "对话",
    "ko": "대화",
    "ja": "会話",
    "de": "UNTERHALTUNGEN",
    "it": "CONVERSAZIONI",
    "tr": "SOHBETLER",
    "pl": "ROZMOWY",
    "hi": "बातचीत",
    "vi": "CUỘC TRÒ CHUYỆN",
    "id": "PERCAKAPAN"
  },
  "Экспорт истории": {
    "pt": "Exportar histórico",
    "es": "Exportar historial",
    "fr": "Exporter l’historique",
    "ar": "تصدير السجل",
    "zh": "导出历史",
    "ko": "기록 내보내기",
    "ja": "履歴をエクスポート",
    "de": "Verlauf exportieren",
    "it": "Esporta cronologia",
    "tr": "Geçmişi dışa aktar",
    "pl": "Eksport historii",
    "hi": "इतिहास निर्यात",
    "vi": "Xuất lịch sử",
    "id": "Ekspor riwayat"
  },
  "Доступ к текстовому ИИ": {
    "pt": "Acesso à IA de texto",
    "es": "Acceso a IA de texto",
    "fr": "Accès à l’IA textuelle",
    "ar": "الوصول إلى الذكاء الاصطناعي النصي",
    "zh": "文本 AI 访问权限",
    "ko": "텍스트 AI 접근",
    "ja": "テキスト AI へのアクセス",
    "de": "Zugriff auf Text-KI",
    "it": "Accesso all’IA testuale",
    "tr": "Metin yapay zekâsına erişim",
    "pl": "Dostęp do tekstowej AI",
    "hi": "पाठ एआई तक पहुँच",
    "vi": "Truy cập AI văn bản",
    "id": "Akses AI teks"
  },
  "Добро пожаловать в Kaz AI": {
    "pt": "Bem-vindo ao Kaz AI",
    "es": "Bienvenido a Kaz AI",
    "fr": "Bienvenue dans Kaz AI",
    "ar": "مرحبًا بك في Kaz AI",
    "zh": "欢迎使用 Kaz AI",
    "ko": "Kaz AI에 오신 것을 환영합니다",
    "ja": "Kaz AI へようこそ",
    "de": "Willkommen bei Kaz AI",
    "it": "Benvenuto in Kaz AI",
    "tr": "Kaz AI’ye hoş geldiniz",
    "pl": "Witaj w Kaz AI",
    "hi": "Kaz AI में आपका स्वागत है",
    "vi": "Chào mừng đến với Kaz AI",
    "id": "Selamat datang di Kaz AI"
  },
  "Вернуться к сайту": {
    "pt": "Voltar ao site",
    "es": "Volver al sitio",
    "fr": "Revenir au site",
    "ar": "العودة إلى الموقع",
    "zh": "返回网站",
    "ko": "사이트로 돌아가기",
    "ja": "サイトに戻る",
    "de": "Zur Website zurück",
    "it": "Torna al sito",
    "tr": "Siteye dön",
    "pl": "Wróć do strony",
    "hi": "साइट पर लौटें",
    "vi": "Quay lại trang web",
    "id": "Kembali ke situs"
  },
  "Нет чатов": {
    "pt": "Sem conversas",
    "es": "No hay chats",
    "fr": "Aucune discussion",
    "ar": "لا توجد محادثات",
    "zh": "没有聊天",
    "ko": "채팅 없음",
    "ja": "チャットがありません",
    "de": "Keine Chats",
    "it": "Nessuna chat",
    "tr": "Sohbet yok",
    "pl": "Brak czatów",
    "hi": "कोई चैट नहीं",
    "vi": "Không có cuộc trò chuyện",
    "id": "Tidak ada obrolan"
  },
  "Нет временной истории": {
    "pt": "Sem histórico temporário",
    "es": "Sin historial temporal",
    "fr": "Aucun historique temporaire",
    "ar": "لا يوجد سجل مؤقت",
    "zh": "没有临时历史记录",
    "ko": "임시 기록 없음",
    "ja": "一時履歴がありません",
    "de": "Kein temporärer Verlauf",
    "it": "Nessuna cronologia temporanea",
    "tr": "Geçici geçmiş yok",
    "pl": "Brak tymczasowej historii",
    "hi": "कोई अस्थायी इतिहास नहीं",
    "vi": "Không có lịch sử tạm thời",
    "id": "Tidak ada riwayat sementara"
  },
  "Пока нет проектов": {
    "pt": "Ainda não há projetos",
    "es": "Aún no hay proyectos",
    "fr": "Aucun projet pour le moment",
    "ar": "لا توجد مشاريع بعد",
    "zh": "暂无项目",
    "ko": "아직 프로젝트 없음",
    "ja": "プロジェクトはまだありません",
    "de": "Noch keine Projekte",
    "it": "Nessun progetto per ora",
    "tr": "Henüz proje yok",
    "pl": "Nie ma jeszcze projektów",
    "hi": "अभी कोई प्रोजेक्ट नहीं",
    "vi": "Chưa có dự án",
    "id": "Belum ada proyek"
  },
  "Без проекта": {
    "pt": "Sem projeto",
    "es": "Sin proyecto",
    "fr": "Sans projet",
    "ar": "دون مشروع",
    "zh": "无项目",
    "ko": "프로젝트 없음",
    "ja": "プロジェクトなし",
    "de": "Ohne Projekt",
    "it": "Senza progetto",
    "tr": "Projesiz",
    "pl": "Bez projektu",
    "hi": "बिना प्रोजेक्ट",
    "vi": "Không có dự án",
    "id": "Tanpa proyek"
  },
  "Закрепить": {
    "pt": "Fixar",
    "es": "Fijar",
    "fr": "Épingler",
    "ar": "تثبيت",
    "zh": "置顶",
    "ko": "고정",
    "ja": "固定",
    "de": "Anheften",
    "it": "Fissa",
    "tr": "Sabitle",
    "pl": "Przypnij",
    "hi": "पिन करें",
    "vi": "Ghim",
    "id": "Sematkan"
  },
  "Открепить": {
    "pt": "Desafixar",
    "es": "Desfijar",
    "fr": "Désépingler",
    "ar": "إلغاء التثبيت",
    "zh": "取消置顶",
    "ko": "고정 해제",
    "ja": "固定を解除",
    "de": "Lösen",
    "it": "Rimuovi fissaggio",
    "tr": "Sabitlemeyi kaldır",
    "pl": "Odepnij",
    "hi": "पिन हटाएँ",
    "vi": "Bỏ ghim",
    "id": "Lepas sematan"
  },
  "Проект": {
    "pt": "Projeto",
    "es": "Proyecto",
    "fr": "Projet",
    "ar": "مشروع",
    "zh": "项目",
    "ko": "프로젝트",
    "ja": "プロジェクト",
    "de": "Projekt",
    "it": "Progetto",
    "tr": "Proje",
    "pl": "Projekt",
    "hi": "प्रोजेक्ट",
    "vi": "Dự án",
    "id": "Proyek"
  },
  "Удалить": {
    "pt": "Excluir",
    "es": "Eliminar",
    "fr": "Supprimer",
    "ar": "حذف",
    "zh": "删除",
    "ko": "삭제",
    "ja": "削除",
    "de": "Löschen",
    "it": "Elimina",
    "tr": "Sil",
    "pl": "Usuń",
    "hi": "हटाएँ",
    "vi": "Xóa",
    "id": "Hapus"
  },
  "Переименовать": {
    "pt": "Renomear",
    "es": "Cambiar nombre",
    "fr": "Renommer",
    "ar": "إعادة التسمية",
    "zh": "重命名",
    "ko": "이름 변경",
    "ja": "名前を変更",
    "de": "Umbenennen",
    "it": "Rinomina",
    "tr": "Yeniden adlandır",
    "pl": "Zmień nazwę",
    "hi": "नाम बदलें",
    "vi": "Đổi tên",
    "id": "Ubah nama"
  },
  "Создать проект": {
    "pt": "Criar projeto",
    "es": "Crear proyecto",
    "fr": "Créer un projet",
    "ar": "إنشاء مشروع",
    "zh": "创建项目",
    "ko": "프로젝트 만들기",
    "ja": "プロジェクトを作成",
    "de": "Projekt erstellen",
    "it": "Crea progetto",
    "tr": "Proje oluştur",
    "pl": "Utwórz projekt",
    "hi": "प्रोजेक्ट बनाएँ",
    "vi": "Tạo dự án",
    "id": "Buat proyek"
  },
  "Новый проект": {
    "pt": "Novo projeto",
    "es": "Nuevo proyecto",
    "fr": "Nouveau projet",
    "ar": "مشروع جديد",
    "zh": "新建项目",
    "ko": "새 프로젝트",
    "ja": "新しいプロジェクト",
    "de": "Neues Projekt",
    "it": "Nuovo progetto",
    "tr": "Yeni proje",
    "pl": "Nowy projekt",
    "hi": "नया प्रोजेक्ट",
    "vi": "Dự án mới",
    "id": "Proyek baru"
  },
  "Результат появится здесь": {
    "pt": "O resultado aparecerá aqui",
    "es": "El resultado aparecerá aquí",
    "fr": "Le résultat apparaîtra ici",
    "ar": "ستظهر النتيجة هنا",
    "zh": "结果将显示在这里",
    "ko": "결과가 여기에 표시됩니다",
    "ja": "結果がここに表示されます",
    "de": "Das Ergebnis erscheint hier",
    "it": "Il risultato apparirà qui",
    "tr": "Sonuç burada görünecek",
    "pl": "Wynik pojawi się tutaj",
    "hi": "परिणाम यहाँ दिखाई देगा",
    "vi": "Kết quả sẽ xuất hiện ở đây",
    "id": "Hasil akan muncul di sini"
  },
  "Открыть чат": {
    "pt": "Abrir conversa",
    "es": "Abrir chat",
    "fr": "Ouvrir la discussion",
    "ar": "فتح المحادثة",
    "zh": "打开聊天",
    "ko": "채팅 열기",
    "ja": "チャットを開く",
    "de": "Chat öffnen",
    "it": "Apri chat",
    "tr": "Sohbeti aç",
    "pl": "Otwórz czat",
    "hi": "चैट खोलें",
    "vi": "Mở cuộc trò chuyện",
    "id": "Buka obrolan"
  },
  "Удалить чат": {
    "pt": "Excluir conversa",
    "es": "Eliminar chat",
    "fr": "Supprimer la discussion",
    "ar": "حذف المحادثة",
    "zh": "删除聊天",
    "ko": "채팅 삭제",
    "ja": "チャットを削除",
    "de": "Chat löschen",
    "it": "Elimina chat",
    "tr": "Sohbeti sil",
    "pl": "Usuń czat",
    "hi": "चैट हटाएँ",
    "vi": "Xóa cuộc trò chuyện",
    "id": "Hapus obrolan"
  },
  "Папки и проекты": {
    "pt": "Pastas e projetos",
    "es": "Carpetas y proyectos",
    "fr": "Dossiers et projets",
    "ar": "المجلدات والمشاريع",
    "zh": "文件夹和项目",
    "ko": "폴더 및 프로젝트",
    "ja": "フォルダーとプロジェクト",
    "de": "Ordner und Projekte",
    "it": "Cartelle e progetti",
    "tr": "Klasörler ve projeler",
    "pl": "Foldery i projekty",
    "hi": "फ़ोल्डर और प्रोजेक्ट",
    "vi": "Thư mục và dự án",
    "id": "Folder dan proyek"
  },
  "Временный чат не будет добавлен в историю.": {
    "pt": "A conversa temporária não será adicionada ao histórico.",
    "es": "El chat temporal no se añadirá al historial.",
    "fr": "La discussion temporaire ne sera pas ajoutée à l’historique.",
    "ar": "لن تُضاف المحادثة المؤقتة إلى السجل.",
    "zh": "临时聊天不会添加到历史记录。",
    "ko": "임시 채팅은 기록에 추가되지 않습니다.",
    "ja": "一時チャットは履歴に追加されません。",
    "de": "Der temporäre Chat wird nicht zum Verlauf hinzugefügt.",
    "it": "La chat temporanea non verrà aggiunta alla cronologia.",
    "tr": "Geçici sohbet geçmişe eklenmez.",
    "pl": "Czat tymczasowy nie zostanie dodany do historii.",
    "hi": "अस्थायी चैट इतिहास में नहीं जोड़ी जाएगी।",
    "vi": "Cuộc trò chuyện tạm thời sẽ không được thêm vào lịch sử.",
    "id": "Obrolan sementara tidak akan ditambahkan ke riwayat."
  },
  "Не удалось получить ответ ИИ. Проверьте подключение или повторите позже.": {
    "pt": "Não foi possível obter uma resposta da IA. Verifique a conexão ou tente mais tarde.",
    "es": "No se pudo obtener una respuesta de IA. Comprueba la conexión o inténtalo más tarde.",
    "fr": "Impossible d’obtenir une réponse de l’IA. Vérifiez la connexion ou réessayez plus tard.",
    "ar": "تعذر الحصول على رد الذكاء الاصطناعي. تحقق من الاتصال أو حاول لاحقًا.",
    "zh": "无法获取 AI 回复。请检查连接或稍后重试。",
    "ko": "AI 응답을 받지 못했습니다. 연결을 확인하거나 나중에 다시 시도하세요.",
    "ja": "AI の回答を取得できませんでした。接続を確認するか、後でもう一度お試しください。",
    "de": "Keine KI-Antwort erhalten. Prüfe die Verbindung oder versuche es später erneut.",
    "it": "Impossibile ottenere una risposta dell’IA. Controlla la connessione o riprova più tardi.",
    "tr": "Yapay zekâ yanıtı alınamadı. Bağlantıyı kontrol edin veya daha sonra deneyin.",
    "pl": "Nie udało się uzyskać odpowiedzi AI. Sprawdź połączenie lub spróbuj później.",
    "hi": "एआई का उत्तर नहीं मिल सका। कनेक्शन जाँचें या बाद में फिर कोशिश करें।",
    "vi": "Không thể nhận phản hồi AI. Kiểm tra kết nối hoặc thử lại sau.",
    "id": "Tidak dapat memperoleh respons AI. Periksa koneksi atau coba lagi nanti."
  }
}))dictionary[key]={...dictionary[key],...values};
  // Complete existing session and navigation labels without changing their source wording.
  for(const [key,values] of Object.entries({
  "ИНФОРМАЦИЯ О ПРОЕКТЕ": {
    "pt": "INFORMAÇÕES DO PROJETO",
    "es": "INFORMACIÓN DEL PROYECTO",
    "fr": "INFORMATIONS SUR LE PROJET",
    "ar": "معلومات المشروع",
    "zh": "项目信息",
    "ko": "프로젝트 정보",
    "ja": "プロジェクト情報",
    "de": "PROJEKTINFORMATIONEN",
    "it": "INFORMAZIONI SUL PROGETTO",
    "tr": "PROJE BİLGİLERİ",
    "pl": "INFORMACJE O PROJEKCIE",
    "hi": "प्रोजेक्ट की जानकारी",
    "vi": "THÔNG TIN DỰ ÁN",
    "id": "INFORMASI PROYEK"
  },
  "Войти через Google": {
    "pt": "Entrar com Google",
    "es": "Iniciar sesión con Google",
    "fr": "Se connecter avec Google",
    "zh": "使用 Google 登录",
    "ko": "Google로 로그인",
    "ja": "Google でログイン",
    "de": "Mit Google anmelden",
    "it": "Accedi con Google",
    "tr": "Google ile oturum aç",
    "pl": "Zaloguj się przez Google",
    "hi": "Google से साइन इन करें",
    "vi": "Đăng nhập bằng Google",
    "id": "Masuk dengan Google"
  },
  "Предварительный интерфейс": {
    "pt": "Interface de prévia",
    "es": "Interfaz de vista previa",
    "fr": "Interface de prévisualisation",
    "ar": "واجهة المعاينة",
    "zh": "预览界面",
    "ko": "미리보기 인터페이스",
    "ja": "プレビュー画面",
    "de": "Vorschauoberfläche",
    "it": "Interfaccia di anteprima",
    "tr": "Önizleme arayüzü",
    "pl": "Interfejs podglądu",
    "hi": "पूर्वावलोकन इंटरफ़ेस",
    "vi": "Giao diện xem trước",
    "id": "Antarmuka pratinjau"
  },
  "Демо оболочки": {
    "pt": "Demonstração da interface",
    "es": "Demostración de la interfaz",
    "fr": "Démo de l’interface",
    "ar": "عرض تجريبي للواجهة",
    "zh": "界面演示",
    "ko": "인터페이스 데모",
    "ja": "インターフェースのデモ",
    "de": "Oberflächendemo",
    "it": "Demo dell’interfaccia",
    "tr": "Arayüz demosu",
    "pl": "Demo interfejsu",
    "hi": "इंटरफ़ेस डेमो",
    "vi": "Bản demo giao diện",
    "id": "Demo antarmuka"
  },
  "Русский": {
    "pt": "Russo",
    "es": "Ruso",
    "fr": "Russe",
    "ar": "الروسية",
    "zh": "俄语",
    "ko": "러시아어",
    "ja": "ロシア語",
    "de": "Russisch",
    "it": "Russo",
    "tr": "Rusça",
    "pl": "Rosyjski",
    "hi": "रूसी",
    "vi": "Tiếng Nga",
    "id": "Rusia"
  },
  "Русский язык": {
    "pt": "Língua russa",
    "es": "Idioma ruso",
    "fr": "Langue russe",
    "ar": "اللغة الروسية",
    "zh": "俄语",
    "ko": "러시아어",
    "ja": "ロシア語",
    "de": "Russische Sprache",
    "it": "Lingua russa",
    "tr": "Rus dili",
    "pl": "Język rosyjski",
    "hi": "रूसी भाषा",
    "vi": "Tiếng Nga",
    "id": "Bahasa Rusia"
  },
  "Все разговоры будут отображаться здесь.": {
    "pt": "Todas as conversas aparecerão aqui.",
    "es": "Todas las conversaciones aparecerán aquí.",
    "fr": "Toutes les discussions apparaîtront ici.",
    "ar": "ستظهر جميع المحادثات هنا.",
    "zh": "所有对话将在此显示。",
    "ko": "모든 대화가 여기에 표시됩니다.",
    "ja": "すべての会話がここに表示されます。",
    "de": "Alle Unterhaltungen werden hier angezeigt.",
    "it": "Tutte le conversazioni appariranno qui.",
    "tr": "Tüm sohbetler burada görünecek.",
    "pl": "Wszystkie rozmowy pojawią się tutaj.",
    "hi": "सभी बातचीत यहाँ दिखाई देंगी।",
    "vi": "Tất cả cuộc trò chuyện sẽ xuất hiện ở đây.",
    "id": "Semua percakapan akan muncul di sini."
  },
  "Пока нет разговоров": {
    "pt": "Ainda não há conversas",
    "es": "Aún no hay conversaciones",
    "fr": "Aucune discussion pour le moment",
    "ar": "لا توجد محادثات بعد",
    "zh": "暂无对话",
    "ko": "아직 대화가 없습니다",
    "ja": "まだ会話がありません",
    "de": "Noch keine Unterhaltungen",
    "it": "Nessuna conversazione per ora",
    "tr": "Henüz sohbet yok",
    "pl": "Nie ma jeszcze rozmów",
    "hi": "अभी कोई बातचीत नहीं",
    "vi": "Chưa có cuộc trò chuyện",
    "id": "Belum ada percakapan"
  },
  "Начните новый чат, чтобы увидеть, как будет выглядеть история.": {
    "pt": "Inicie uma nova conversa para ver como fica o histórico.",
    "es": "Inicia un nuevo chat para ver cómo se muestra el historial.",
    "fr": "Démarrez une nouvelle discussion pour voir à quoi ressemble l’historique.",
    "ar": "ابدأ محادثة جديدة لترى كيف يظهر السجل.",
    "zh": "开启新聊天以查看历史记录的样式。",
    "ko": "새 채팅을 시작해 기록을 확인하세요.",
    "ja": "新しいチャットを開始して履歴の表示を確認してください。",
    "de": "Starte einen neuen Chat, um den Verlauf zu sehen.",
    "it": "Avvia una nuova chat per vedere la cronologia.",
    "tr": "Geçmişin görünümünü görmek için yeni bir sohbet başlatın.",
    "pl": "Rozpocznij nowy czat, aby zobaczyć historię.",
    "hi": "इतिहास कैसा दिखता है, देखने के लिए नई चैट शुरू करें।",
    "vi": "Bắt đầu cuộc trò chuyện mới để xem lịch sử hiển thị thế nào.",
    "id": "Mulai obrolan baru untuk melihat tampilan riwayat."
  },
  "ПРОСТРАНСТВО ДЛЯ ИДЕЙ": {
    "pt": "ESPAÇO PARA IDEIAS",
    "es": "ESPACIO PARA IDEAS",
    "fr": "ESPACE D’IDÉES",
    "ar": "مساحة للأفكار",
    "zh": "创意空间",
    "ko": "아이디어 공간",
    "ja": "アイデアスペース",
    "de": "RAUM FÜR IDEEN",
    "it": "SPAZIO PER IDEE",
    "tr": "FİKİR ALANI",
    "pl": "PRZESTRZEŃ NA POMYSŁY",
    "hi": "विचारों का स्थान",
    "vi": "KHÔNG GIAN Ý TƯỞNG",
    "id": "RUANG IDE"
  },
  "КАРТА ВОЗМОЖНОСТЕЙ": {
    "pt": "MAPA DE RECURSOS",
    "es": "MAPA DE FUNCIONES",
    "fr": "CARTE DES FONCTIONNALITÉS",
    "ar": "خريطة الميزات",
    "zh": "功能地图",
    "ko": "기능 지도",
    "ja": "機能マップ",
    "de": "FUNKTIONSÜBERSICHT",
    "it": "MAPPA DELLE FUNZIONI",
    "tr": "ÖZELLİK HARİTASI",
    "pl": "MAPA FUNKCJI",
    "hi": "सुविधाओं का मानचित्र",
    "vi": "BẢN ĐỒ TÍNH NĂNG",
    "id": "PETA FITUR"
  },
  "Запоминание предпочтений — позже": {
    "pt": "Memorização de preferências — mais tarde",
    "es": "Guardar preferencias — más adelante",
    "fr": "Mémorisation des préférences — plus tard",
    "ar": "تذكّر التفضيلات — لاحقًا",
    "zh": "记忆偏好 — 稍后推出",
    "ko": "환경설정 기억 — 추후 제공",
    "ja": "好みの記憶 — 今後対応",
    "de": "Vorlieben merken — später",
    "it": "Memorizzazione delle preferenze — più avanti",
    "tr": "Tercihleri hatırlama — daha sonra",
    "pl": "Zapamiętywanie preferencji — później",
    "hi": "पसंद याद रखना — बाद में",
    "vi": "Ghi nhớ tùy chọn — sau",
    "id": "Mengingat preferensi — nanti"
  },
  "Скачать свои переписки — позже": {
    "pt": "Baixar suas conversas — mais tarde",
    "es": "Descargar tus conversaciones — más adelante",
    "fr": "Télécharger vos discussions — plus tard",
    "ar": "تنزيل محادثاتك — لاحقًا",
    "zh": "下载对话 — 稍后推出",
    "ko": "대화 다운로드 — 추후 제공",
    "ja": "会話のダウンロード — 今後対応",
    "de": "Unterhaltungen herunterladen — später",
    "it": "Scaricare le conversazioni — più avanti",
    "tr": "Sohbetleri indirme — daha sonra",
    "pl": "Pobieranie rozmów — później",
    "hi": "अपनी बातचीत डाउनलोड करना — बाद में",
    "vi": "Tải cuộc trò chuyện — sau",
    "id": "Unduh percakapan — nanti"
  },
  "Вход через Google будет подключён позже": {
    "pt": "O login com Google será disponibilizado mais tarde",
    "es": "El inicio de sesión con Google estará disponible más adelante",
    "fr": "La connexion avec Google sera disponible plus tard",
    "ar": "سيتوفر تسجيل الدخول باستخدام Google لاحقًا",
    "zh": "Google 登录将稍后推出",
    "ko": "Google 로그인은 추후 제공됩니다",
    "ja": "Google ログインは今後対応します",
    "de": "Google-Anmeldung wird später verfügbar",
    "it": "L’accesso con Google sarà disponibile più avanti",
    "tr": "Google ile giriş daha sonra sunulacak",
    "pl": "Logowanie przez Google będzie dostępne później",
    "hi": "Google से साइन इन बाद में उपलब्ध होगा",
    "vi": "Đăng nhập bằng Google sẽ có sau",
    "id": "Masuk dengan Google akan tersedia nanti"
  },
  "Настроить ключ": {
    "pt": "Configurar chave",
    "es": "Configurar clave",
    "fr": "Configurer la clé",
    "ar": "إعداد المفتاح",
    "zh": "配置密钥",
    "ko": "키 설정",
    "ja": "キーを設定",
    "de": "Schlüssel konfigurieren",
    "it": "Configura chiave",
    "tr": "Anahtarı yapılandır",
    "pl": "Skonfiguruj klucz",
    "hi": "कुंजी कॉन्फ़िगर करें",
    "vi": "Cấu hình khóa",
    "id": "Konfigurasi kunci"
  },
  "Продолжить с Google": {
    "pt": "Continuar com Google",
    "es": "Continuar con Google",
    "fr": "Continuer avec Google",
    "ar": "المتابعة باستخدام Google",
    "zh": "使用 Google 继续",
    "ko": "Google로 계속하기",
    "ja": "Google で続行",
    "de": "Mit Google fortfahren",
    "it": "Continua con Google",
    "tr": "Google ile devam et",
    "pl": "Kontynuuj z Google",
    "hi": "Google से जारी रखें",
    "vi": "Tiếp tục với Google",
    "id": "Lanjutkan dengan Google"
  },
  "Пока нет чатов в этом проекте.": {
    "pt": "Ainda não há conversas neste projeto.",
    "es": "Aún no hay chats en este proyecto.",
    "fr": "Aucune discussion dans ce projet pour le moment.",
    "ar": "لا توجد محادثات في هذا المشروع بعد.",
    "zh": "此项目暂无聊天。",
    "ko": "이 프로젝트에 아직 채팅이 없습니다.",
    "ja": "このプロジェクトにはまだチャットがありません。",
    "de": "Noch keine Chats in diesem Projekt.",
    "it": "Nessuna chat in questo progetto per ora.",
    "tr": "Bu projede henüz sohbet yok.",
    "pl": "Nie ma jeszcze czatów w tym projekcie.",
    "hi": "इस प्रोजेक्ट में अभी कोई चैट नहीं है।",
    "vi": "Dự án này chưa có cuộc trò chuyện.",
    "id": "Belum ada obrolan dalam proyek ini."
  },
  "Удалить проект": {
    "pt": "Excluir projeto",
    "es": "Eliminar proyecto",
    "fr": "Supprimer le projet",
    "ar": "حذف المشروع",
    "zh": "删除项目",
    "ko": "프로젝트 삭제",
    "ja": "プロジェクトを削除",
    "de": "Projekt löschen",
    "it": "Elimina progetto",
    "tr": "Projeyi sil",
    "pl": "Usuń projekt",
    "hi": "प्रोजेक्ट हटाएँ",
    "vi": "Xóa dự án",
    "id": "Hapus proyek"
  },
  "Переименовать чат": {
    "pt": "Renomear conversa",
    "es": "Cambiar nombre del chat",
    "fr": "Renommer la discussion",
    "ar": "إعادة تسمية المحادثة",
    "zh": "重命名聊天",
    "ko": "채팅 이름 변경",
    "ja": "チャットの名前を変更",
    "de": "Chat umbenennen",
    "it": "Rinomina chat",
    "tr": "Sohbeti yeniden adlandır",
    "pl": "Zmień nazwę czatu",
    "hi": "चैट का नाम बदलें",
    "vi": "Đổi tên cuộc trò chuyện",
    "id": "Ubah nama obrolan"
  },
  "Удалить чат?": {
    "pt": "Excluir conversa?",
    "es": "¿Eliminar chat?",
    "fr": "Supprimer la discussion ?",
    "ar": "حذف المحادثة؟",
    "zh": "删除聊天？",
    "ko": "채팅을 삭제할까요?",
    "ja": "チャットを削除しますか？",
    "de": "Chat löschen?",
    "it": "Eliminare la chat?",
    "tr": "Sohbet silinsin mi?",
    "pl": "Usunąć czat?",
    "hi": "चैट हटाएँ?",
    "vi": "Xóa cuộc trò chuyện?",
    "id": "Hapus obrolan?"
  },
  "Ответвить": {
    "pt": "Ramificar",
    "es": "Crear rama",
    "fr": "Créer une branche",
    "ar": "إنشاء فرع",
    "zh": "创建分支",
    "ko": "분기 만들기",
    "ja": "分岐する",
    "de": "Verzweigen",
    "it": "Crea ramo",
    "tr": "Dallandır",
    "pl": "Utwórz gałąź",
    "hi": "शाखा बनाएँ",
    "vi": "Tạo nhánh",
    "id": "Buat cabang"
  },
  "Мои разработки": {
    "pt": "Meus desenvolvimentos",
    "es": "Mis desarrollos",
    "fr": "Mes développements",
    "ar": "مشاريعي التطويرية",
    "zh": "我的开发项目",
    "ko": "내 개발 프로젝트",
    "ja": "自分の開発",
    "de": "Meine Entwicklungen",
    "it": "I miei sviluppi",
    "tr": "Geliştirmelerim",
    "pl": "Moje projekty rozwojowe",
    "hi": "मेरे विकास कार्य",
    "vi": "Dự án phát triển của tôi",
    "id": "Pengembangan saya"
  },
  "Разговоры доступны до обновления вкладки.": {
    "pt": "As conversas ficam disponíveis até recarregar a aba.",
    "es": "Las conversaciones están disponibles hasta recargar la pestaña.",
    "fr": "Les discussions restent disponibles jusqu’au rechargement de l’onglet.",
    "ar": "تبقى المحادثات متاحة حتى إعادة تحميل علامة التبويب.",
    "zh": "对话在重新加载标签页前可用。",
    "ko": "탭을 새로고침하기 전까지 대화를 이용할 수 있습니다.",
    "ja": "タブを再読み込みするまで会話を利用できます。",
    "de": "Unterhaltungen bleiben bis zum Neuladen des Tabs verfügbar.",
    "it": "Le conversazioni sono disponibili fino al ricaricamento della scheda.",
    "tr": "Sohbetler sekme yenilenene kadar kullanılabilir.",
    "pl": "Rozmowy są dostępne do odświeżenia karty.",
    "hi": "टैब रीफ़्रेश होने तक बातचीत उपलब्ध है।",
    "vi": "Cuộc trò chuyện có sẵn cho đến khi tải lại thẻ.",
    "id": "Percakapan tersedia sampai tab dimuat ulang."
  },
  "Скачать историю текущей вкладки": {
    "pt": "Baixar histórico desta aba",
    "es": "Descargar historial de esta pestaña",
    "fr": "Télécharger l’historique de cet onglet",
    "ar": "تنزيل سجل علامة التبويب الحالية",
    "zh": "下载当前标签页历史记录",
    "ko": "현재 탭 기록 다운로드",
    "ja": "現在のタブの履歴をダウンロード",
    "de": "Verlauf dieses Tabs herunterladen",
    "it": "Scarica cronologia di questa scheda",
    "tr": "Bu sekmenin geçmişini indir",
    "pl": "Pobierz historię tej karty",
    "hi": "इस टैब का इतिहास डाउनलोड करें",
    "vi": "Tải lịch sử của thẻ này",
    "id": "Unduh riwayat tab ini"
  },
  "Убрать": {
    "pt": "Remover",
    "es": "Quitar",
    "fr": "Retirer",
    "ar": "إزالة",
    "zh": "移除",
    "ko": "제거",
    "ja": "取り除く",
    "de": "Entfernen",
    "it": "Rimuovi",
    "tr": "Kaldır",
    "pl": "Usuń",
    "hi": "हटाएँ",
    "vi": "Gỡ bỏ",
    "id": "Hapus"
  },
  "Подключить": {
    "pt": "Conectar",
    "es": "Conectar",
    "fr": "Connecter",
    "ar": "اتصال",
    "zh": "连接",
    "ko": "연결",
    "ja": "接続",
    "de": "Verbinden",
    "it": "Connetti",
    "tr": "Bağlan",
    "pl": "Połącz",
    "hi": "जोड़ें",
    "vi": "Kết nối",
    "id": "Hubungkan"
  },
  "Нет переписок": {
    "pt": "Sem conversas",
    "es": "No hay conversaciones",
    "fr": "Aucune discussion",
    "ar": "لا توجد محادثات",
    "zh": "没有对话",
    "ko": "대화 없음",
    "ja": "会話がありません",
    "de": "Keine Unterhaltungen",
    "it": "Nessuna conversazione",
    "tr": "Sohbet yok",
    "pl": "Brak rozmów",
    "hi": "कोई बातचीत नहीं",
    "vi": "Không có cuộc trò chuyện",
    "id": "Tidak ada percakapan"
  },
  "Пока нет чатов": {
    "pt": "Ainda não há conversas",
    "es": "Aún no hay chats",
    "fr": "Aucun chat pour le moment",
    "ar": "لا توجد محادثات بعد",
    "zh": "暂无聊天",
    "ko": "아직 채팅이 없습니다",
    "ja": "まだチャットがありません",
    "de": "Noch keine Chats",
    "it": "Nessuna chat per ora",
    "tr": "Henüz sohbet yok",
    "pl": "Nie ma jeszcze czatów",
    "hi": "अभी कोई चैट नहीं",
    "vi": "Chưa có cuộc trò chuyện",
    "id": "Belum ada obrolan"
  },
  "Переписка скачана в текстовый файл.": {
    "pt": "Conversa baixada como arquivo de texto.",
    "es": "Conversación descargada como archivo de texto.",
    "fr": "Discussion téléchargée sous forme de fichier texte.",
    "ar": "تم تنزيل المحادثة كملف نصي.",
    "zh": "对话已下载为文本文件。",
    "ko": "대화를 텍스트 파일로 다운로드했습니다.",
    "ja": "会話をテキストファイルとしてダウンロードしました。",
    "de": "Unterhaltung als Textdatei heruntergeladen.",
    "it": "Conversazione scaricata come file di testo.",
    "tr": "Sohbet metin dosyası olarak indirildi.",
    "pl": "Rozmowa pobrana jako plik tekstowy.",
    "hi": "बातचीत टेक्स्ट फ़ाइल में डाउनलोड हुई।",
    "vi": "Đã tải cuộc trò chuyện dưới dạng tệp văn bản.",
    "id": "Percakapan diunduh sebagai file teks."
  },
  "Скачать чаты": {
    "pt": "Baixar conversas",
    "es": "Descargar chats",
    "fr": "Télécharger les discussions",
    "ar": "تنزيل المحادثات",
    "zh": "下载聊天",
    "ko": "채팅 다운로드",
    "ja": "チャットをダウンロード",
    "de": "Chats herunterladen",
    "it": "Scarica chat",
    "tr": "Sohbetleri indir",
    "pl": "Pobierz czaty",
    "hi": "चैट डाउनलोड करें",
    "vi": "Tải cuộc trò chuyện",
    "id": "Unduh obrolan"
  },
  "Выберите проект для переписки.": {
    "pt": "Escolha um projeto para a conversa.",
    "es": "Elige un proyecto para la conversación.",
    "fr": "Choisissez un projet pour la discussion.",
    "ar": "اختر مشروعًا للمحادثة.",
    "zh": "为对话选择项目。",
    "ko": "대화에 사용할 프로젝트를 선택하세요.",
    "ja": "会話のプロジェクトを選択してください。",
    "de": "Wähle ein Projekt für die Unterhaltung.",
    "it": "Scegli un progetto per la conversazione.",
    "tr": "Sohbet için bir proje seçin.",
    "pl": "Wybierz projekt dla rozmowy.",
    "hi": "बातचीत के लिए प्रोजेक्ट चुनें।",
    "vi": "Chọn dự án cho cuộc trò chuyện.",
    "id": "Pilih proyek untuk percakapan."
  },
  "Название проекта": {
    "pt": "Nome do projeto",
    "es": "Nombre del proyecto",
    "fr": "Nom du projet",
    "ar": "اسم المشروع",
    "zh": "项目名称",
    "ko": "프로젝트 이름",
    "ja": "プロジェクト名",
    "de": "Projektname",
    "it": "Nome del progetto",
    "tr": "Proje adı",
    "pl": "Nazwa projektu",
    "hi": "प्रोजेक्ट का नाम",
    "vi": "Tên dự án",
    "id": "Nama proyek"
  },
  "Переместить в проект": {
    "pt": "Mover para projeto",
    "es": "Mover al proyecto",
    "fr": "Déplacer vers un projet",
    "ar": "نقل إلى مشروع",
    "zh": "移至项目",
    "ko": "프로젝트로 이동",
    "ja": "プロジェクトに移動",
    "de": "In Projekt verschieben",
    "it": "Sposta nel progetto",
    "tr": "Projeye taşı",
    "pl": "Przenieś do projektu",
    "hi": "प्रोजेक्ट में ले जाएँ",
    "vi": "Di chuyển vào dự án",
    "id": "Pindahkan ke proyek"
  },
  "Добавить чат в проект": {
    "pt": "Adicionar conversa ao projeto",
    "es": "Añadir chat al proyecto",
    "fr": "Ajouter la discussion au projet",
    "ar": "إضافة المحادثة إلى المشروع",
    "zh": "将聊天添加到项目",
    "ko": "프로젝트에 채팅 추가",
    "ja": "チャットをプロジェクトに追加",
    "de": "Chat zum Projekt hinzufügen",
    "it": "Aggiungi chat al progetto",
    "tr": "Sohbeti projeye ekle",
    "pl": "Dodaj czat do projektu",
    "hi": "चैट को प्रोजेक्ट में जोड़ें",
    "vi": "Thêm cuộc trò chuyện vào dự án",
    "id": "Tambahkan obrolan ke proyek"
  },
  "Закреплённый чат": {
    "pt": "Conversa fixada",
    "es": "Chat fijado",
    "fr": "Discussion épinglée",
    "ar": "محادثة مثبّتة",
    "zh": "已置顶聊天",
    "ko": "고정된 채팅",
    "ja": "固定されたチャット",
    "de": "Angehefteter Chat",
    "it": "Chat fissata",
    "tr": "Sabitlenmiş sohbet",
    "pl": "Przypięty czat",
    "hi": "पिन की गई चैट",
    "vi": "Cuộc trò chuyện đã ghim",
    "id": "Obrolan disematkan"
  },
  "Убрать из проекта": {
    "pt": "Remover do projeto",
    "es": "Quitar del proyecto",
    "fr": "Retirer du projet",
    "ar": "إزالة من المشروع",
    "zh": "从项目移除",
    "ko": "프로젝트에서 제거",
    "ja": "プロジェクトから削除",
    "de": "Aus Projekt entfernen",
    "it": "Rimuovi dal progetto",
    "tr": "Projeden kaldır",
    "pl": "Usuń z projektu",
    "hi": "प्रोजेक्ट से हटाएँ",
    "vi": "Gỡ khỏi dự án",
    "id": "Hapus dari proyek"
  },
  "Очистить поиск переписок": {
    "pt": "Limpar pesquisa de conversas",
    "es": "Borrar búsqueda de conversaciones",
    "fr": "Effacer la recherche de discussions",
    "ar": "مسح البحث في المحادثات",
    "zh": "清除对话搜索",
    "ko": "대화 검색 지우기",
    "ja": "会話検索をクリア",
    "de": "Unterhaltungssuche leeren",
    "it": "Cancella ricerca conversazioni",
    "tr": "Sohbet aramasını temizle",
    "pl": "Wyczyść wyszukiwanie rozmów",
    "hi": "बातचीत खोज साफ़ करें",
    "vi": "Xóa tìm kiếm cuộc trò chuyện",
    "id": "Bersihkan pencarian percakapan"
  },
  "Ключ доступа": {
    "pt": "Chave de acesso",
    "es": "Clave de acceso",
    "fr": "Clé d’accès",
    "ar": "مفتاح الوصول",
    "zh": "访问密钥",
    "ko": "액세스 키",
    "ja": "アクセスキー",
    "de": "Zugangsschlüssel",
    "it": "Chiave di accesso",
    "tr": "Erişim anahtarı",
    "pl": "Klucz dostępu",
    "hi": "एक्सेस कुंजी",
    "vi": "Khóa truy cập",
    "id": "Kunci akses"
  },
  "Закрепить чат": {
    "pt": "Fixar conversa",
    "es": "Fijar chat",
    "fr": "Épingler la discussion",
    "ar": "تثبيت المحادثة",
    "zh": "置顶聊天",
    "ko": "채팅 고정",
    "ja": "チャットを固定",
    "de": "Chat anheften",
    "it": "Fissa chat",
    "tr": "Sohbeti sabitle",
    "pl": "Przypnij czat",
    "hi": "चैट पिन करें",
    "vi": "Ghim cuộc trò chuyện",
    "id": "Sematkan obrolan"
  },
  "Держать важное наверху": {
    "pt": "Manter itens importantes no topo",
    "es": "Mantener lo importante arriba",
    "fr": "Garder les éléments importants en haut",
    "ar": "إبقاء العناصر المهمة في الأعلى",
    "zh": "将重要内容保留在顶部",
    "ko": "중요한 항목을 상단에 유지",
    "ja": "重要な項目を上部に保持",
    "de": "Wichtiges oben behalten",
    "it": "Mantieni gli elementi importanti in alto",
    "tr": "Önemli öğeleri üstte tut",
    "pl": "Trzymaj ważne elementy na górze",
    "hi": "महत्वपूर्ण चीज़ें ऊपर रखें",
    "vi": "Giữ mục quan trọng ở trên cùng",
    "id": "Pertahankan hal penting di atas"
  },
  "Группировать разговоры": {
    "pt": "Agrupar conversas",
    "es": "Agrupar conversaciones",
    "fr": "Regrouper les discussions",
    "ar": "تجميع المحادثات",
    "zh": "对话分组",
    "ko": "대화 그룹화",
    "ja": "会話をグループ化",
    "de": "Unterhaltungen gruppieren",
    "it": "Raggruppa conversazioni",
    "tr": "Sohbetleri gruplandır",
    "pl": "Grupuj rozmowy",
    "hi": "बातचीत को समूहित करें",
    "vi": "Nhóm cuộc trò chuyện",
    "id": "Kelompokkan percakapan"
  },
  "Скачать свои разговоры": {
    "pt": "Baixar suas conversas",
    "es": "Descargar tus conversaciones",
    "fr": "Télécharger vos discussions",
    "ar": "تنزيل محادثاتك",
    "zh": "下载你的对话",
    "ko": "내 대화 다운로드",
    "ja": "自分の会話をダウンロード",
    "de": "Eigene Unterhaltungen herunterladen",
    "it": "Scarica le tue conversazioni",
    "tr": "Sohbetlerini indir",
    "pl": "Pobierz swoje rozmowy",
    "hi": "अपनी बातचीत डाउनलोड करें",
    "vi": "Tải cuộc trò chuyện của bạn",
    "id": "Unduh percakapan Anda"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Complete project and session labels, preserving previous translations.
  for(const [key,values] of Object.entries({
  "Проект чата изменён.": {
    "pt": "Projeto da conversa alterado.",
    "es": "Proyecto del chat cambiado.",
    "fr": "Projet de la discussion modifié.",
    "ar": "تم تغيير مشروع المحادثة.",
    "zh": "聊天所属项目已更改。",
    "ko": "채팅 프로젝트가 변경되었습니다.",
    "ja": "チャットのプロジェクトを変更しました。",
    "de": "Chatprojekt geändert.",
    "it": "Progetto della chat modificato.",
    "tr": "Sohbet projesi değiştirildi.",
    "pl": "Zmieniono projekt czatu.",
    "hi": "चैट का प्रोजेक्ट बदल दिया गया।",
    "vi": "Đã thay đổi dự án của cuộc trò chuyện.",
    "id": "Proyek obrolan diubah."
  },
  "Чат добавлен в проект.": {
    "pt": "Conversa adicionada ao projeto.",
    "es": "Chat añadido al proyecto.",
    "fr": "Discussion ajoutée au projet.",
    "ar": "تمت إضافة المحادثة إلى المشروع.",
    "zh": "聊天已添加到项目。",
    "ko": "채팅이 프로젝트에 추가되었습니다.",
    "ja": "チャットをプロジェクトに追加しました。",
    "de": "Chat zum Projekt hinzugefügt.",
    "it": "Chat aggiunta al progetto.",
    "tr": "Sohbet projeye eklendi.",
    "pl": "Czat dodano do projektu.",
    "hi": "चैट प्रोजेक्ट में जोड़ी गई।",
    "vi": "Đã thêm cuộc trò chuyện vào dự án.",
    "id": "Obrolan ditambahkan ke proyek."
  },
  "Нет других чатов для добавления.": {
    "pt": "Não há outras conversas para adicionar.",
    "es": "No hay otros chats para añadir.",
    "fr": "Aucune autre discussion à ajouter.",
    "ar": "لا توجد محادثات أخرى لإضافتها.",
    "zh": "没有其他聊天可添加。",
    "ko": "추가할 다른 채팅이 없습니다.",
    "ja": "追加できる他のチャットはありません。",
    "de": "Keine weiteren Chats zum Hinzufügen.",
    "it": "Nessun’altra chat da aggiungere.",
    "tr": "Eklenecek başka sohbet yok.",
    "pl": "Brak innych czatów do dodania.",
    "hi": "जोड़ने के लिए कोई अन्य चैट नहीं है।",
    "vi": "Không có cuộc trò chuyện khác để thêm.",
    "id": "Tidak ada obrolan lain untuk ditambahkan."
  },
  "В этом проекте пока нет переписок для скачивания.": {
    "pt": "Ainda não há conversas para baixar neste projeto.",
    "es": "Aún no hay conversaciones para descargar en este proyecto.",
    "fr": "Aucune discussion à télécharger dans ce projet pour le moment.",
    "ar": "لا توجد محادثات للتنزيل في هذا المشروع بعد.",
    "zh": "此项目暂无可下载的聊天。",
    "ko": "이 프로젝트에 다운로드할 대화가 없습니다.",
    "ja": "このプロジェクトにダウンロードできる会話はまだありません。",
    "de": "Noch keine Unterhaltungen zum Herunterladen in diesem Projekt.",
    "it": "Nessuna conversazione da scaricare in questo progetto per ora.",
    "tr": "Bu projede henüz indirilecek sohbet yok.",
    "pl": "W tym projekcie nie ma jeszcze rozmów do pobrania.",
    "hi": "इस प्रोजेक्ट में डाउनलोड करने के लिए अभी कोई बातचीत नहीं है।",
    "vi": "Dự án này chưa có cuộc trò chuyện để tải xuống.",
    "id": "Belum ada percakapan untuk diunduh dalam proyek ini."
  },
  "Удалить проект?": {
    "pt": "Excluir projeto?",
    "es": "¿Eliminar proyecto?",
    "fr": "Supprimer le projet ?",
    "ar": "حذف المشروع؟",
    "zh": "删除项目？",
    "ko": "프로젝트를 삭제할까요?",
    "ja": "プロジェクトを削除しますか？",
    "de": "Projekt löschen?",
    "it": "Eliminare il progetto?",
    "tr": "Proje silinsin mi?",
    "pl": "Usunąć projekt?",
    "hi": "प्रोजेक्ट हटाएँ?",
    "vi": "Xóa dự án?",
    "id": "Hapus proyek?"
  },
  "Чаты не удалятся, они перейдут в раздел «Без проекта».": {
    "pt": "As conversas serão movidas para Sem projeto, não excluídas.",
    "es": "Los chats pasarán a Sin proyecto, no se eliminarán.",
    "fr": "Les discussions seront déplacées vers Sans projet, et non supprimées.",
    "ar": "ستُنقل المحادثات إلى «دون مشروع» ولن تُحذف.",
    "zh": "聊天将移至无项目，不会删除。",
    "ko": "채팅은 삭제되지 않고 프로젝트 없음으로 이동합니다.",
    "ja": "チャットは削除されず、プロジェクトなしへ移動します。",
    "de": "Chats werden nach Ohne Projekt verschoben, nicht gelöscht.",
    "it": "Le chat saranno spostate in Senza progetto, non eliminate.",
    "tr": "Sohbetler silinmez, Projesiz bölümüne taşınır.",
    "pl": "Czaty zostaną przeniesione do Bez projektu, a nie usunięte.",
    "hi": "चैट हटाई नहीं जाएँगी, बिना प्रोजेक्ट वाले भाग में जाएँगी।",
    "vi": "Các cuộc trò chuyện sẽ được chuyển sang Không có dự án, không bị xóa.",
    "id": "Obrolan dipindahkan ke Tanpa proyek, bukan dihapus."
  },
  "Проект с таким названием уже существует.": {
    "pt": "Já existe um projeto com esse nome.",
    "es": "Ya existe un proyecto con ese nombre.",
    "fr": "Un projet portant ce nom existe déjà.",
    "ar": "يوجد مشروع بهذا الاسم بالفعل.",
    "zh": "已存在同名项目。",
    "ko": "같은 이름의 프로젝트가 이미 있습니다.",
    "ja": "同じ名前のプロジェクトが既にあります。",
    "de": "Ein Projekt mit diesem Namen existiert bereits.",
    "it": "Esiste già un progetto con questo nome.",
    "tr": "Bu adda bir proje zaten var.",
    "pl": "Projekt o tej nazwie już istnieje.",
    "hi": "इस नाम का प्रोजेक्ट पहले से मौजूद है।",
    "vi": "Đã có dự án mang tên này.",
    "id": "Proyek dengan nama ini sudah ada."
  },
  "Для экспорта пока нет переписок.": {
    "pt": "Ainda não há conversas para exportar.",
    "es": "Aún no hay conversaciones para exportar.",
    "fr": "Aucune discussion à exporter pour le moment.",
    "ar": "لا توجد محادثات للتصدير بعد.",
    "zh": "暂无可导出的聊天。",
    "ko": "내보낼 대화가 아직 없습니다.",
    "ja": "エクスポートできる会話はまだありません。",
    "de": "Noch keine Unterhaltungen zum Exportieren.",
    "it": "Nessuna conversazione da esportare per ora.",
    "tr": "Henüz dışa aktarılacak sohbet yok.",
    "pl": "Nie ma jeszcze rozmów do eksportu.",
    "hi": "निर्यात के लिए अभी कोई बातचीत नहीं है।",
    "vi": "Chưa có cuộc trò chuyện để xuất.",
    "id": "Belum ada percakapan untuk diekspor."
  },
  "Доступ к GPT-OSS 120B": {
    "pt": "Acesso ao GPT-OSS 120B",
    "es": "Acceso a GPT-OSS 120B",
    "fr": "Accès à GPT-OSS 120B",
    "ar": "الوصول إلى GPT-OSS 120B",
    "zh": "GPT-OSS 120B 访问权限",
    "ko": "GPT-OSS 120B 접근",
    "ja": "GPT-OSS 120B へのアクセス",
    "de": "Zugriff auf GPT-OSS 120B",
    "it": "Accesso a GPT-OSS 120B",
    "tr": "GPT-OSS 120B erişimi",
    "pl": "Dostęp do GPT-OSS 120B",
    "hi": "GPT-OSS 120B तक पहुँच",
    "vi": "Truy cập GPT-OSS 120B",
    "id": "Akses GPT-OSS 120B"
  },
  "Можно выбрать чат без проекта или перенести из другого проекта.": {
    "pt": "Escolha uma conversa sem projeto ou mova uma de outro projeto.",
    "es": "Elige un chat sin proyecto o mueve uno de otro proyecto.",
    "fr": "Choisissez une discussion sans projet ou déplacez-en une depuis un autre projet.",
    "ar": "اختر محادثة دون مشروع أو انقلها من مشروع آخر.",
    "zh": "选择无项目聊天，或从其他项目移入聊天。",
    "ko": "프로젝트 없는 채팅을 선택하거나 다른 프로젝트에서 옮기세요.",
    "ja": "プロジェクトなしのチャットを選ぶか、別のプロジェクトから移動してください。",
    "de": "Wähle einen Chat ohne Projekt oder verschiebe einen aus einem anderen Projekt.",
    "it": "Scegli una chat senza progetto o spostane una da un altro progetto.",
    "tr": "Projesiz bir sohbet seçin veya başka projeden taşıyın.",
    "pl": "Wybierz czat bez projektu lub przenieś go z innego projektu.",
    "hi": "बिना प्रोजेक्ट वाली चैट चुनें या किसी दूसरे प्रोजेक्ट से लाएँ।",
    "vi": "Chọn cuộc trò chuyện không có dự án hoặc chuyển từ dự án khác.",
    "id": "Pilih obrolan tanpa proyek atau pindahkan dari proyek lain."
  },
  "Этот чат уже недоступен.": {
    "pt": "Esta conversa não está mais disponível.",
    "es": "Este chat ya no está disponible.",
    "fr": "Cette discussion n’est plus disponible.",
    "ar": "هذه المحادثة لم تعد متاحة.",
    "zh": "此聊天已不可用。",
    "ko": "이 채팅은 더 이상 사용할 수 없습니다.",
    "ja": "このチャットは利用できなくなりました。",
    "de": "Dieser Chat ist nicht mehr verfügbar.",
    "it": "Questa chat non è più disponibile.",
    "tr": "Bu sohbet artık kullanılamıyor.",
    "pl": "Ten czat nie jest już dostępny.",
    "hi": "यह चैट अब उपलब्ध नहीं है।",
    "vi": "Cuộc trò chuyện này không còn khả dụng.",
    "id": "Obrolan ini tidak lagi tersedia."
  },
  "Начать новую переписку": {
    "pt": "Iniciar nova conversa",
    "es": "Iniciar una nueva conversación",
    "fr": "Démarrer une nouvelle discussion",
    "ar": "بدء محادثة جديدة",
    "zh": "开始新对话",
    "ko": "새 대화 시작",
    "ja": "新しい会話を始める",
    "de": "Neue Unterhaltung beginnen",
    "it": "Inizia una nuova conversazione",
    "tr": "Yeni sohbet başlat",
    "pl": "Rozpocznij nową rozmowę",
    "hi": "नई बातचीत शुरू करें",
    "vi": "Bắt đầu cuộc trò chuyện mới",
    "id": "Mulai percakapan baru"
  },
  "Вернуться к предыдущим разговорам": {
    "pt": "Voltar às conversas anteriores",
    "es": "Volver a conversaciones anteriores",
    "fr": "Revenir aux discussions précédentes",
    "ar": "العودة إلى المحادثات السابقة",
    "zh": "返回以前的对话",
    "ko": "이전 대화로 돌아가기",
    "ja": "以前の会話に戻る",
    "de": "Zu früheren Unterhaltungen zurückkehren",
    "it": "Torna alle conversazioni precedenti",
    "tr": "Önceki sohbetlere dön",
    "pl": "Wróć do wcześniejszych rozmów",
    "hi": "पिछली बातचीत पर लौटें",
    "vi": "Quay lại các cuộc trò chuyện trước",
    "id": "Kembali ke percakapan sebelumnya"
  },
  "Найти разговор по словам": {
    "pt": "Encontrar conversa por palavras-chave",
    "es": "Buscar conversación por palabras clave",
    "fr": "Trouver une discussion par mots-clés",
    "ar": "البحث عن محادثة بالكلمات المفتاحية",
    "zh": "按关键词查找对话",
    "ko": "키워드로 대화 찾기",
    "ja": "キーワードで会話を探す",
    "de": "Unterhaltung nach Stichwörtern suchen",
    "it": "Trova una conversazione per parole chiave",
    "tr": "Anahtar sözcüklerle sohbet bul",
    "pl": "Znajdź rozmowę według słów kluczowych",
    "hi": "शब्दों से बातचीत खोजें",
    "vi": "Tìm cuộc trò chuyện theo từ khóa",
    "id": "Cari percakapan berdasarkan kata kunci"
  },
  "Изменить название переписки": {
    "pt": "Alterar título da conversa",
    "es": "Cambiar título de conversación",
    "fr": "Modifier le titre de la discussion",
    "ar": "تغيير عنوان المحادثة",
    "zh": "更改对话标题",
    "ko": "대화 제목 변경",
    "ja": "会話のタイトルを変更",
    "de": "Unterhaltungstitel ändern",
    "it": "Modifica titolo della conversazione",
    "tr": "Sohbet başlığını değiştir",
    "pl": "Zmień tytuł rozmowy",
    "hi": "बातचीत का शीर्षक बदलें",
    "vi": "Đổi tiêu đề cuộc trò chuyện",
    "id": "Ubah judul percakapan"
  },
  "Убрать ненужную переписку": {
    "pt": "Remover conversa indesejada",
    "es": "Eliminar una conversación innecesaria",
    "fr": "Supprimer une discussion inutile",
    "ar": "إزالة محادثة غير مطلوبة",
    "zh": "移除不需要的对话",
    "ko": "불필요한 대화 삭제",
    "ja": "不要な会話を削除",
    "de": "Nicht benötigte Unterhaltung entfernen",
    "it": "Rimuovi conversazione indesiderata",
    "tr": "Gereksiz sohbeti kaldır",
    "pl": "Usuń niepotrzebną rozmowę",
    "hi": "अनावश्यक बातचीत हटाएँ",
    "vi": "Xóa cuộc trò chuyện không cần thiết",
    "id": "Hapus percakapan yang tidak diperlukan"
  },
  "Сообщения будут удалены из текущей вкладки.": {
    "pt": "As mensagens serão excluídas desta aba.",
    "es": "Los mensajes se eliminarán de esta pestaña.",
    "fr": "Les messages seront supprimés de cet onglet.",
    "ar": "ستُحذف الرسائل من علامة التبويب الحالية.",
    "zh": "消息将从当前标签页删除。",
    "ko": "현재 탭에서 메시지가 삭제됩니다.",
    "ja": "メッセージは現在のタブから削除されます。",
    "de": "Nachrichten werden aus diesem Tab gelöscht.",
    "it": "I messaggi saranno eliminati da questa scheda.",
    "tr": "Mesajlar bu sekmeden silinir.",
    "pl": "Wiadomości zostaną usunięte z tej karty.",
    "hi": "संदेश इस टैब से हटा दिए जाएँगे।",
    "vi": "Tin nhắn sẽ bị xóa khỏi thẻ này.",
    "id": "Pesan akan dihapus dari tab ini."
  },
  "Чат перемещён в «Без проекта».": {
    "pt": "Conversa movida para Sem projeto.",
    "es": "Chat movido a Sin proyecto.",
    "fr": "Discussion déplacée vers Sans projet.",
    "ar": "نُقلت المحادثة إلى «دون مشروع».",
    "zh": "聊天已移至无项目。",
    "ko": "채팅이 프로젝트 없음으로 이동했습니다.",
    "ja": "チャットをプロジェクトなしへ移動しました。",
    "de": "Chat nach Ohne Projekt verschoben.",
    "it": "Chat spostata in Senza progetto.",
    "tr": "Sohbet Projesiz bölümüne taşındı.",
    "pl": "Czat przeniesiono do Bez projektu.",
    "hi": "चैट बिना प्रोजेक्ट वाले भाग में भेजी गई।",
    "vi": "Đã chuyển cuộc trò chuyện sang Không có dự án.",
    "id": "Obrolan dipindahkan ke Tanpa proyek."
  },
  "Создайте проект в разделе «Проекты».": {
    "pt": "Crie um projeto na seção Projetos.",
    "es": "Crea un proyecto en Proyectos.",
    "fr": "Créez un projet dans la section Projets.",
    "ar": "أنشئ مشروعًا في قسم المشاريع.",
    "zh": "在项目部分创建项目。",
    "ko": "프로젝트 섹션에서 프로젝트를 만드세요.",
    "ja": "プロジェクト欄でプロジェクトを作成してください。",
    "de": "Erstelle ein Projekt im Bereich Projekte.",
    "it": "Crea un progetto nella sezione Progetti.",
    "tr": "Projeler bölümünde proje oluşturun.",
    "pl": "Utwórz projekt w sekcji Projekty.",
    "hi": "प्रोजेक्ट अनुभाग में प्रोजेक्ट बनाएँ।",
    "vi": "Tạo dự án trong mục Dự án.",
    "id": "Buat proyek di bagian Proyek."
  },
  "Сначала создайте проект в разделе «Проекты».": {
    "pt": "Primeiro crie um projeto na seção Projetos.",
    "es": "Primero crea un proyecto en Proyectos.",
    "fr": "Créez d’abord un projet dans la section Projets.",
    "ar": "أنشئ أولًا مشروعًا في قسم المشاريع.",
    "zh": "请先在项目部分创建项目。",
    "ko": "먼저 프로젝트 섹션에서 프로젝트를 만드세요.",
    "ja": "まずプロジェクト欄でプロジェクトを作成してください。",
    "de": "Erstelle zuerst ein Projekt im Bereich Projekte.",
    "it": "Crea prima un progetto nella sezione Progetti.",
    "tr": "Önce Projeler bölümünde proje oluşturun.",
    "pl": "Najpierw utwórz projekt w sekcji Projekty.",
    "hi": "पहले प्रोजेक्ट अनुभाग में प्रोजेक्ट बनाएँ।",
    "vi": "Trước tiên hãy tạo dự án trong mục Dự án.",
    "id": "Buat proyek terlebih dahulu di bagian Proyek."
  },
  "Папки группируют чаты. Общей памяти, файлов и облачного хранения у них пока нет.": {
    "pt": "As pastas agrupam conversas. Ainda não compartilham memória, arquivos ou armazenamento na nuvem.",
    "es": "Las carpetas agrupan chats. Aún no comparten memoria, archivos ni almacenamiento en la nube.",
    "fr": "Les dossiers regroupent les discussions. Ils ne partagent pas encore de mémoire, de fichiers ni de stockage cloud.",
    "ar": "تجمع المجلدات المحادثات. ولا تتشارك الذاكرة أو الملفات أو التخزين السحابي بعد.",
    "zh": "文件夹用于整理聊天，暂不共享记忆、文件或云存储。",
    "ko": "폴더는 채팅을 묶습니다. 아직 메모리, 파일, 클라우드 저장소를 공유하지 않습니다.",
    "ja": "フォルダーはチャットを整理します。共有メモリ、ファイル、クラウド保存はまだありません。",
    "de": "Ordner gruppieren Chats. Gemeinsamer Speicher, Dateien und Cloudspeicher sind noch nicht verfügbar.",
    "it": "Le cartelle raggruppano le chat. Non condividono ancora memoria, file o archiviazione cloud.",
    "tr": "Klasörler sohbetleri gruplar. Henüz ortak bellek, dosya veya bulut depolama yoktur.",
    "pl": "Foldery grupują czaty. Nie mają jeszcze wspólnej pamięci, plików ani chmury.",
    "hi": "फ़ोल्डर चैट को समूहित करते हैं। अभी साझा मेमोरी, फ़ाइलें या क्लाउड स्टोरेज नहीं हैं।",
    "vi": "Thư mục nhóm các cuộc trò chuyện. Chưa có bộ nhớ, tệp hay lưu trữ đám mây chung.",
    "id": "Folder mengelompokkan obrolan. Belum ada memori, file, atau penyimpanan cloud bersama."
  },
  "Создайте папку, чтобы сгруппировать переписки текущего сеанса.": {
    "pt": "Crie uma pasta para agrupar conversas da sessão atual.",
    "es": "Crea una carpeta para agrupar conversaciones de esta sesión.",
    "fr": "Créez un dossier pour regrouper les discussions de cette session.",
    "ar": "أنشئ مجلدًا لتجميع محادثات الجلسة الحالية.",
    "zh": "创建文件夹以整理当前会话中的聊天。",
    "ko": "폴더를 만들어 현재 세션의 대화를 그룹화하세요.",
    "ja": "フォルダーを作成して現在のセッションの会話を整理してください。",
    "de": "Erstelle einen Ordner, um Unterhaltungen dieser Sitzung zu gruppieren.",
    "it": "Crea una cartella per raggruppare le conversazioni della sessione corrente.",
    "tr": "Geçerli oturumdaki sohbetleri gruplamak için klasör oluşturun.",
    "pl": "Utwórz folder, aby pogrupować rozmowy bieżącej sesji.",
    "hi": "वर्तमान सत्र की बातचीत समूहित करने के लिए फ़ोल्डर बनाएँ।",
    "vi": "Tạo thư mục để nhóm các cuộc trò chuyện của phiên hiện tại.",
    "id": "Buat folder untuk mengelompokkan percakapan sesi saat ini."
  },
  "История доступна, пока открыта эта вкладка. После обновления страницы разговоры исчезнут.": {
    "pt": "O histórico está disponível enquanto esta aba estiver aberta. Recarregar a página apaga as conversas.",
    "es": "El historial está disponible mientras esta pestaña esté abierta. Al recargar la página desaparecerán las conversaciones.",
    "fr": "L’historique reste disponible tant que cet onglet est ouvert. Actualiser la page efface les discussions.",
    "ar": "يتوفر السجل ما دامت علامة التبويب مفتوحة. تختفي المحادثات عند تحديث الصفحة.",
    "zh": "当前标签页打开时历史记录可用，刷新页面会清除聊天。",
    "ko": "이 탭이 열려 있는 동안 기록을 사용할 수 있습니다. 새로고침하면 대화가 사라집니다.",
    "ja": "このタブを開いている間は履歴を利用できます。再読み込みすると会話は消えます。",
    "de": "Der Verlauf ist verfügbar, solange dieser Tab offen ist. Beim Neuladen verschwinden die Unterhaltungen.",
    "it": "La cronologia è disponibile finché la scheda è aperta. Ricaricare la pagina cancella le conversazioni.",
    "tr": "Bu sekme açıkken geçmiş kullanılabilir. Sayfa yenilenince sohbetler kaybolur.",
    "pl": "Historia jest dostępna, dopóki karta jest otwarta. Odświeżenie strony usuwa rozmowy.",
    "hi": "टैब खुला रहने तक इतिहास उपलब्ध है। पेज रीफ़्रेश करने पर बातचीत मिट जाएगी।",
    "vi": "Lịch sử có sẵn khi thẻ này mở. Tải lại trang sẽ xóa các cuộc trò chuyện.",
    "id": "Riwayat tersedia selama tab ini terbuka. Memuat ulang halaman menghapus percakapan."
  },
  "Попробуйте другое слово. Недавние чаты слева остаются доступны.": {
    "pt": "Tente outra palavra. As conversas recentes continuam disponíveis à esquerda.",
    "es": "Prueba otra palabra. Los chats recientes siguen disponibles a la izquierda.",
    "fr": "Essayez un autre mot. Les discussions récentes restent disponibles à gauche.",
    "ar": "جرّب كلمة أخرى. تبقى المحادثات الأخيرة متاحة على اليسار.",
    "zh": "试试其他关键词，左侧最近聊天仍可使用。",
    "ko": "다른 단어를 시도하세요. 왼쪽의 최근 채팅은 계속 이용할 수 있습니다.",
    "ja": "別の単語を試してください。左側の最近のチャットは引き続き利用できます。",
    "de": "Versuche ein anderes Wort. Letzte Chats bleiben links verfügbar.",
    "it": "Prova un’altra parola. Le chat recenti restano disponibili a sinistra.",
    "tr": "Başka bir sözcük deneyin. Soldaki son sohbetler erişilebilir kalır.",
    "pl": "Spróbuj innego słowa. Ostatnie czaty po lewej są nadal dostępne.",
    "hi": "दूसरा शब्द आज़माएँ। बाईं ओर हाल की चैट उपलब्ध रहेंगी।",
    "vi": "Thử từ khác. Các cuộc trò chuyện gần đây vẫn có ở bên trái.",
    "id": "Coba kata lain. Obrolan terbaru tetap tersedia di sebelah kiri."
  },
  "Переписки проекта скачаны. Временные чаты не включены.": {
    "pt": "Conversas do projeto baixadas. Conversas temporárias excluídas.",
    "es": "Conversaciones del proyecto descargadas. Chats temporales excluidos.",
    "fr": "Discussions du projet téléchargées. Discussions temporaires exclues.",
    "ar": "تم تنزيل محادثات المشروع دون المحادثات المؤقتة.",
    "zh": "项目聊天已下载，不包含临时聊天。",
    "ko": "프로젝트 대화를 다운로드했습니다. 임시 채팅은 제외됩니다.",
    "ja": "プロジェクトの会話をダウンロードしました。一時チャットは含まれません。",
    "de": "Projektunterhaltungen heruntergeladen. Temporäre Chats ausgeschlossen.",
    "it": "Conversazioni del progetto scaricate. Chat temporanee escluse.",
    "tr": "Proje sohbetleri indirildi. Geçici sohbetler dahil edilmedi.",
    "pl": "Rozmowy projektu pobrane. Bez czatów tymczasowych.",
    "hi": "प्रोजेक्ट की बातचीत डाउनलोड हुई। अस्थायी चैट शामिल नहीं हैं।",
    "vi": "Đã tải cuộc trò chuyện của dự án. Không gồm cuộc trò chuyện tạm thời.",
    "id": "Percakapan proyek diunduh. Obrolan sementara tidak disertakan."
  },
  "История текущей вкладки скачана. Временные чаты не включены.": {
    "pt": "Histórico desta aba baixado. Conversas temporárias excluídas.",
    "es": "Historial de esta pestaña descargado. Chats temporales excluidos.",
    "fr": "Historique de cet onglet téléchargé. Discussions temporaires exclues.",
    "ar": "تم تنزيل سجل علامة التبويب دون المحادثات المؤقتة.",
    "zh": "当前标签页历史已下载，不包含临时聊天。",
    "ko": "현재 탭의 기록을 다운로드했습니다. 임시 채팅은 제외됩니다.",
    "ja": "現在のタブの履歴をダウンロードしました。一時チャットは含まれません。",
    "de": "Verlauf dieses Tabs heruntergeladen. Temporäre Chats ausgeschlossen.",
    "it": "Cronologia della scheda scaricata. Chat temporanee escluse.",
    "tr": "Bu sekmenin geçmişi indirildi. Geçici sohbetler dahil edilmedi.",
    "pl": "Historia tej karty pobrana. Bez czatów tymczasowych.",
    "hi": "इस टैब का इतिहास डाउनलोड हुआ। अस्थायी चैट शामिल नहीं हैं।",
    "vi": "Đã tải lịch sử thẻ này. Không gồm cuộc trò chuyện tạm thời.",
    "id": "Riwayat tab ini diunduh. Obrolan sementara tidak disertakan."
  },
  "Проект с таким названием уже есть.": {
    "pt": "Já existe um projeto com esse nome.",
    "es": "Ya existe un proyecto con ese nombre.",
    "fr": "Un projet portant ce nom existe déjà.",
    "ar": "يوجد مشروع بهذا الاسم بالفعل.",
    "zh": "已存在同名项目。",
    "ko": "같은 이름의 프로젝트가 이미 있습니다.",
    "ja": "同じ名前のプロジェクトが既にあります。",
    "de": "Ein Projekt mit diesem Namen existiert bereits.",
    "it": "Esiste già un progetto con questo nome.",
    "tr": "Bu adda bir proje zaten var.",
    "pl": "Projekt o tej nazwie już istnieje.",
    "hi": "इस नाम का प्रोजेक्ट पहले से मौजूद है।",
    "vi": "Đã có dự án mang tên này.",
    "id": "Proyek dengan nama ini sudah ada."
  },
  "＋ Добавить чат": {
    "pt": "＋ Adicionar conversa",
    "es": "＋ Añadir chat",
    "fr": "＋ Ajouter une discussion",
    "ar": "＋ إضافة محادثة",
    "zh": "＋ 添加聊天",
    "ko": "＋ 채팅 추가",
    "ja": "＋ チャットを追加",
    "de": "＋ Chat hinzufügen",
    "it": "＋ Aggiungi chat",
    "tr": "＋ Sohbet ekle",
    "pl": "＋ Dodaj czat",
    "hi": "＋ चैट जोड़ें",
    "vi": "＋ Thêm cuộc trò chuyện",
    "id": "＋ Tambah obrolan"
  },
  "＋ Новый проект": {
    "pt": "＋ Novo projeto",
    "es": "＋ Nuevo proyecto",
    "fr": "＋ Nouveau projet",
    "ar": "＋ مشروع جديد",
    "zh": "＋ 新建项目",
    "ko": "＋ 새 프로젝트",
    "ja": "＋ 新しいプロジェクト",
    "de": "＋ Neues Projekt",
    "it": "＋ Nuovo progetto",
    "tr": "＋ Yeni proje",
    "pl": "＋ Nowy projekt",
    "hi": "＋ नया प्रोजेक्ट",
    "vi": "＋ Dự án mới",
    "id": "＋ Proyek baru"
  },
  "История временная. GPT-OSS 120B доступен при наличии лимита Cloudflare..": {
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
  }
}))dictionary[key]={...dictionary[key],...values};
  for(const [key,values] of Object.entries({
  "Основные параметры вашего будущего Kaz AI.": {
    "pt": "Personalize a sua experiência com o Kaz AI.",
    "es": "Personaliza tu experiencia con Kaz AI.",
    "fr": "Personnalisez votre expérience Kaz AI.",
    "zh": "自定义您的 Kaz AI 体验。",
    "ko": "Kaz AI 사용 환경을 맞춤 설정하세요.",
    "ja": "Kaz AI の利用環境をカスタマイズします。",
    "de": "Passen Sie Kaz AI an Ihre Bedürfnisse an.",
    "it": "Personalizza la tua esperienza con Kaz AI.",
    "tr": "Kaz AI deneyiminizi özelleştirin.",
    "pl": "Dostosuj Kaz AI do swoich potrzeb.",
    "hi": "अपने Kaz AI अनुभव को अनुकूलित करें।",
    "vi": "Cá nhân hóa trải nghiệm Kaz AI của bạn.",
    "id": "Sesuaikan pengalaman Kaz AI Anda."
  },
  "Войдите, чтобы в будущем сохранять свои переписки и настройки.": {
    "pt": "Entre para guardar conversas e configurações no futuro.",
    "es": "Inicia sesión para guardar conversaciones y ajustes en el futuro.",
    "fr": "Connectez-vous pour pouvoir enregistrer vos conversations et paramètres à l’avenir.",
    "ar": "سجّل الدخول لتتمكن مستقبلاً من حفظ محادثاتك وإعداداتك.",
    "zh": "登录后将来可保存对话和设置。",
    "ko": "향후 대화와 설정을 저장하려면 로그인하세요.",
    "ja": "将来、会話や設定を保存できるようにログインします。",
    "de": "Melden Sie sich an, um künftig Chats und Einstellungen speichern zu können.",
    "it": "Accedi per poter salvare in futuro conversazioni e impostazioni.",
    "tr": "Gelecekte sohbetlerinizi ve ayarlarınızı kaydetmek için giriş yapın.",
    "pl": "Zaloguj się, aby w przyszłości zapisywać rozmowy i ustawienia.",
    "hi": "भविष्य में चैट और सेटिंग्स सहेजने के लिए साइन इन करें।",
    "vi": "Đăng nhập để có thể lưu cuộc trò chuyện và cài đặt trong tương lai.",
    "id": "Masuk agar kelak dapat menyimpan percakapan dan pengaturan."
  },
  "Это только макет окна входа. Мы не запрашиваем данные Google и ничего не отправляем.": {
    "pt": "Esta é apenas uma prévia do login. Não solicitamos nem enviamos dados do Google.",
    "es": "Esta es solo una vista previa del inicio de sesión. No solicitamos ni enviamos datos de Google.",
    "fr": "Ceci est un aperçu de la connexion. Aucune donnée Google n’est demandée ni envoyée.",
    "ar": "هذه مجرد معاينة لنافذة تسجيل الدخول. لا نطلب بيانات Google ولا نرسل أي شيء.",
    "zh": "这只是登录窗口的预览。我们不会请求 Google 数据，也不会发送任何内容。",
    "ko": "로그인 화면의 미리보기입니다. Google 데이터를 요청하거나 전송하지 않습니다.",
    "ja": "これはログイン画面のプレビューです。Google のデータを要求したり送信したりしません。",
    "de": "Dies ist nur eine Vorschau der Anmeldung. Es werden keine Google-Daten angefordert oder übertragen.",
    "it": "Questa è solo un’anteprima dell’accesso. Non richiediamo né trasmettiamo dati Google.",
    "tr": "Bu yalnızca giriş ekranının önizlemesidir. Google verilerini istemiyor ve hiçbir veri göndermiyoruz.",
    "pl": "To tylko podgląd okna logowania. Nie żądamy danych Google ani niczego nie wysyłamy.",
    "hi": "यह केवल साइन-इन विंडो का पूर्वावलोकन है। हम Google डेटा नहीं माँगते और कुछ भी नहीं भेजते।",
    "vi": "Đây chỉ là bản xem trước cửa sổ đăng nhập. Chúng tôi không yêu cầu hay gửi dữ liệu Google.",
    "id": "Ini hanya pratinjau jendela masuk. Kami tidak meminta data Google atau mengirim apa pun."
  },
  "Создавайте простые папки и объединяйте переписки по темам.": {
    "pt": "Crie pastas e organize conversas por tema.",
    "es": "Crea carpetas y organiza las conversaciones por tema.",
    "fr": "Créez des dossiers et organisez vos conversations par thème.",
    "ar": "أنشئ مجلدات ونظّم المحادثات حسب الموضوع.",
    "zh": "创建文件夹并按主题整理对话。",
    "ko": "폴더를 만들고 주제별로 대화를 정리하세요.",
    "ja": "フォルダーを作成し、会話をテーマ別に整理します。",
    "de": "Erstellen Sie Ordner und organisieren Sie Chats nach Themen.",
    "it": "Crea cartelle e organizza le conversazioni per argomento.",
    "tr": "Klasörler oluşturun ve sohbetleri konularına göre düzenleyin.",
    "pl": "Twórz foldery i porządkuj rozmowy według tematów.",
    "hi": "फ़ोल्डर बनाएँ और चैट को विषय के अनुसार व्यवस्थित करें।",
    "vi": "Tạo thư mục và sắp xếp cuộc trò chuyện theo chủ đề.",
    "id": "Buat folder dan atur percakapan berdasarkan topik."
  },
  "Часть инструментов уже работает. Остальные подключаются поэтапно.": {
    "pt": "Algumas ferramentas já funcionam. As restantes serão adicionadas gradualmente.",
    "es": "Algunas herramientas ya funcionan. Las demás se añadirán gradualmente.",
    "fr": "Certains outils fonctionnent déjà. Les autres seront ajoutés progressivement.",
    "ar": "تعمل بعض الأدوات بالفعل. وستُضاف الأدوات الأخرى تدريجياً.",
    "zh": "部分工具已可使用，其余工具将逐步推出。",
    "ko": "일부 도구는 이미 작동합니다. 나머지는 단계적으로 추가됩니다.",
    "ja": "一部のツールは利用できます。残りは順次追加されます。",
    "de": "Einige Werkzeuge funktionieren bereits. Weitere werden schrittweise hinzugefügt.",
    "it": "Alcuni strumenti sono già operativi. Gli altri saranno aggiunti gradualmente.",
    "tr": "Bazı araçlar zaten çalışıyor. Diğerleri aşamalı olarak eklenecek.",
    "pl": "Część narzędzi już działa. Pozostałe będą dodawane stopniowo.",
    "hi": "कुछ उपकरण पहले से काम करते हैं। बाकी चरणबद्ध तरीके से जोड़े जाएँगे।",
    "vi": "Một số công cụ đã hoạt động. Các công cụ còn lại sẽ được bổ sung dần.",
    "id": "Beberapa alat sudah berfungsi. Alat lainnya akan ditambahkan secara bertahap."
  },
  "Переведены основные элементы сайта. Остальные тексты добавляются поэтапно.": {
    "pt": "Os principais elementos do site estão traduzidos. Outros textos serão adicionados gradualmente.",
    "es": "Los elementos principales del sitio están traducidos. Los demás textos se añadirán gradualmente.",
    "fr": "Les principaux éléments du site sont traduits. Les autres textes seront ajoutés progressivement.",
    "zh": "网站主要元素已翻译，其他文本将逐步补充。",
    "ko": "사이트의 주요 요소가 번역되었습니다. 나머지 문구는 단계적으로 추가됩니다.",
    "ja": "サイトの主要要素は翻訳済みです。その他のテキストは順次追加されます。",
    "de": "Die wichtigsten Website-Elemente sind übersetzt. Weitere Texte werden schrittweise ergänzt.",
    "it": "Gli elementi principali del sito sono tradotti. Gli altri testi saranno aggiunti gradualmente.",
    "tr": "Sitenin temel öğeleri çevrildi. Diğer metinler aşamalı olarak eklenecek.",
    "pl": "Główne elementy witryny zostały przetłumaczone. Pozostałe teksty będą dodawane stopniowo.",
    "hi": "साइट के मुख्य तत्वों का अनुवाद हो गया है। अन्य पाठ धीरे-धीरे जोड़े जाएँगे।",
    "vi": "Các thành phần chính của trang đã được dịch. Những văn bản khác sẽ được bổ sung dần.",
    "id": "Elemen utama situs sudah diterjemahkan. Teks lainnya akan ditambahkan secara bertahap."
  },
  "Ответ:": {
    "en": "Result:",
    "kk": "Нәтиже:",
    "pt": "Resultado:",
    "es": "Resultado:",
    "fr": "Résultat :",
    "ar": "النتيجة:",
    "zh": "结果：",
    "ko": "결과:",
    "ja": "結果：",
    "de": "Ergebnis:",
    "it": "Risultato:",
    "tr": "Sonuç:",
    "pl": "Wynik:",
    "hi": "परिणाम:",
    "vi": "Kết quả:",
    "id": "Hasil:"
  },
  "На ноль делить нельзя.": {
    "en": "Cannot divide by zero.",
    "kk": "Нөлге бөлуге болмайды.",
    "pt": "Não é possível dividir por zero.",
    "es": "No se puede dividir entre cero.",
    "fr": "Impossible de diviser par zéro.",
    "ar": "لا يمكن القسمة على صفر.",
    "zh": "不能除以零。",
    "ko": "0으로 나눌 수 없습니다.",
    "ja": "ゼロで割ることはできません。",
    "de": "Division durch null ist nicht möglich.",
    "it": "Impossibile dividere per zero.",
    "tr": "Sıfıra bölünemez.",
    "pl": "Nie można dzielić przez zero.",
    "hi": "शून्य से भाग नहीं दिया जा सकता।",
    "vi": "Không thể chia cho 0.",
    "id": "Tidak dapat membagi dengan nol."
  },
  "Проверьте математическое выражение.": {
    "en": "Check the mathematical expression.",
    "kk": "Математикалық өрнекті тексеріңіз.",
    "pt": "Verifique a expressão matemática.",
    "es": "Comprueba la expresión matemática.",
    "fr": "Vérifiez l’expression mathématique.",
    "ar": "تحقق من التعبير الرياضي.",
    "zh": "请检查数学表达式。",
    "ko": "수식을 확인하세요.",
    "ja": "数式を確認してください。",
    "de": "Überprüfen Sie den mathematischen Ausdruck.",
    "it": "Controlla l’espressione matematica.",
    "tr": "Matematiksel ifadeyi kontrol edin.",
    "pl": "Sprawdź wyrażenie matematyczne.",
    "hi": "गणितीय व्यंजक जाँचें।",
    "vi": "Kiểm tra biểu thức toán học.",
    "id": "Periksa ekspresi matematika."
  },
  "Число слишком большое для точного расчёта.": {
    "en": "Number too large for accurate calculation.",
    "kk": "Дәл есептеу үшін сан тым үлкен.",
    "pt": "Número demasiado grande para um cálculo exato.",
    "es": "El número es demasiado grande para un cálculo exacto.",
    "fr": "Le nombre est trop grand pour un calcul exact.",
    "ar": "العدد أكبر من أن يُحسب بدقة.",
    "zh": "数值过大，无法精确计算。",
    "ko": "정확히 계산하기에는 수가 너무 큽니다.",
    "ja": "数が大きすぎて正確に計算できません。",
    "de": "Die Zahl ist für eine exakte Berechnung zu groß.",
    "it": "Il numero è troppo grande per un calcolo esatto.",
    "tr": "Sayı kesin hesaplama için çok büyük.",
    "pl": "Liczba jest zbyt duża, aby obliczyć ją dokładnie.",
    "hi": "सटीक गणना के लिए संख्या बहुत बड़ी है।",
    "vi": "Số quá lớn để tính toán chính xác.",
    "id": "Angka terlalu besar untuk perhitungan yang akurat."
  }
}))dictionary[key]={...dictionary[key],...values};
  for(const [key,values] of Object.entries({
  "17 языков интерфейса": {
    "en": "17 interface languages",
    "kk": "Интерфейстің 17 тілі",
    "pt": "17 idiomas da interface",
    "es": "17 idiomas de interfaz",
    "fr": "17 langues d’interface",
    "ar": "17 لغة للواجهة",
    "zh": "17 种界面语言",
    "ko": "17개 인터페이스 언어",
    "ja": "17 のインターフェース言語",
    "de": "17 Oberflächensprachen",
    "it": "17 lingue dell’interfaccia",
    "tr": "17 arayüz dili",
    "pl": "17 języków interfejsu",
    "hi": "इंटरफ़ेस की 17 भाषाएँ",
    "vi": "17 ngôn ngữ giao diện",
    "id": "17 bahasa antarmuka"
  },
  "Лайк или дизлайк (только в этой вкладке)": {
    "en": "Like or dislike an answer (this tab only)",
    "kk": "Жауапты ұнату немесе ұнатпау (тек осы қойындыда)",
    "pt": "Gostar ou não da resposta (só neste separador)",
    "es": "Me gusta o no me gusta una respuesta (solo en esta pestaña)",
    "fr": "Apprécier ou non une réponse (cet onglet uniquement)",
    "ar": "الإعجاب بالرد أو عدم الإعجاب (في هذه العلامة فقط)",
    "zh": "赞同或不赞同回答（仅当前标签页）",
    "ko": "답변에 좋아요 또는 싫어요 (이 탭에서만)",
    "ja": "回答を高評価または低評価（このタブのみ）",
    "de": "Antwort positiv oder negativ bewerten (nur in diesem Tab)",
    "it": "Valuta positivamente o negativamente una risposta (solo in questa scheda)",
    "tr": "Yanıtı beğen veya beğenme (yalnızca bu sekmede)",
    "pl": "Polub lub oceń negatywnie odpowiedź (tylko w tej karcie)",
    "hi": "उत्तर पसंद या नापसंद करें (केवल इस टैब में)",
    "vi": "Thích hoặc không thích câu trả lời (chỉ trong thẻ này)",
    "id": "Sukai atau tidak sukai jawaban (hanya di tab ini)"
  }
}))dictionary[key]={...dictionary[key],...values};
  for(const [key,values] of Object.entries({
  "Читаю текстовый файл…": {
    "en": "Reading text file…",
    "kk": "Мәтіндік файл оқылуда…",
    "pt": "A ler o ficheiro de texto…",
    "es": "Leyendo el archivo de texto…",
    "fr": "Lecture du fichier texte…",
    "ar": "جارٍ قراءة الملف النصي…",
    "zh": "正在读取文本文件…",
    "ko": "텍스트 파일 읽는 중…",
    "ja": "テキストファイルを読み込み中…",
    "de": "Textdatei wird gelesen…",
    "it": "Lettura del file di testo…",
    "tr": "Metin dosyası okunuyor…",
    "pl": "Odczytywanie pliku tekstowego…",
    "hi": "टेक्स्ट फ़ाइल पढ़ी जा रही है…",
    "vi": "Đang đọc tệp văn bản…",
    "id": "Membaca berkas teks…"
  }
}))dictionary[key]={...dictionary[key],...values};
  // Current public text integration status, not the historical demo status.
  dictionary["модель GPT-OSS 120B подключена через Cloudflare Workers AI; ответы доступны при наличии серверной настройки и квоты."]={"en":"The GPT-OSS 120B model is integrated through Cloudflare Workers AI; responses are available when the server is configured and quota remains.","kk":"GPT-OSS 120B моделі Cloudflare Workers AI арқылы қосылған; сервер дұрыс бапталған және квота бар кезде жауаптар қолжетімді.","pt":"O modelo GPT-OSS 120B está integrado através do Cloudflare Workers AI; as respostas estão disponíveis quando o servidor está configurado e há cota.","es":"El modelo GPT-OSS 120B está integrado mediante Cloudflare Workers AI; las respuestas están disponibles si el servidor está configurado y queda cuota.","fr":"Le modèle GPT-OSS 120B est intégré via Cloudflare Workers AI ; les réponses sont disponibles si le serveur est configuré et si le quota le permet.","ar":"تم دمج نموذج GPT-OSS 120B عبر Cloudflare Workers AI؛ تتوفر الردود عند تهيئة الخادم وتوفر الحصة.","zh":"GPT-OSS 120B 模型已通过 Cloudflare Workers AI 集成；服务器配置妥当且有剩余额度时可提供回答。","ko":"GPT-OSS 120B 모델은 Cloudflare Workers AI를 통해 연결되어 있으며, 서버 설정과 남은 할당량이 있을 때 응답을 제공합니다.","ja":"GPT-OSS 120B モデルは Cloudflare Workers AI 経由で統合されており、サーバーが設定済みで利用枠が残っている場合に回答を提供します。","de":"Das Modell GPT-OSS 120B ist über Cloudflare Workers AI eingebunden; Antworten sind bei eingerichteten Servern und verfügbarem Kontingent möglich.","it":"Il modello GPT-OSS 120B è integrato tramite Cloudflare Workers AI; le risposte sono disponibili se il server è configurato e la quota non è esaurita.","tr":"GPT-OSS 120B modeli Cloudflare Workers AI üzerinden entegre edilmiştir; sunucu yapılandırıldığında ve kota mevcut olduğunda yanıtlar kullanılabilir.","pl":"Model GPT-OSS 120B jest zintegrowany przez Cloudflare Workers AI; odpowiedzi są dostępne przy skonfigurowanym serwerze i dostępnym limicie.","hi":"GPT-OSS 120B मॉडल Cloudflare Workers AI के माध्यम से जुड़ा है; सर्वर कॉन्फ़िगर होने और कोटा उपलब्ध रहने पर उत्तर मिलते हैं।","vi":"Mô hình GPT-OSS 120B được tích hợp qua Cloudflare Workers AI; câu trả lời khả dụng khi máy chủ đã được cấu hình và còn hạn mức.","id":"Model GPT-OSS 120B terintegrasi melalui Cloudflare Workers AI; respons tersedia jika server telah dikonfigurasi dan kuota masih ada."};
  dictionary["Разделы настроек"]={"en":"Settings sections","kk":"Баптаулар бөлімдері","pt":"Secções das definições","es":"Secciones de ajustes","fr":"Rubriques des paramètres","ar":"أقسام الإعدادات","zh":"设置栏目","ko":"설정 섹션","ja":"設定セクション","de":"Einstellungsbereiche","it":"Sezioni delle impostazioni","tr":"Ayar bölümleri","pl":"Sekcje ustawień","hi":"सेटिंग्स के अनुभाग","vi":"Các mục cài đặt","id":"Bagian pengaturan"};
  dictionary["Выберите TXT, CSV, MD или DOCX. PDF и старый формат DOC пока не поддерживаются."]={"en":"Choose TXT, CSV, MD or DOCX. PDF and legacy DOC are not yet supported.","kk":"TXT, CSV, MD немесе DOCX таңдаңыз. PDF және ескі DOC форматы әзірше қолжетімсіз."};
  dictionary["TXT, CSV, MD, DOCX и первый лист XLSX читаются локально. PDF до 2 МБ отправляется в Cloudflare после нажатия «Прочитать файл». Сканы и старый DOC пока не поддерживаются."]={"en":"TXT, CSV, MD, DOCX and the first XLSX sheet are read locally. PDFs up to 2 MB are sent to Cloudflare when you press Read file. Scans and legacy DOC are not yet supported.","kk":"TXT, CSV, MD, DOCX және XLSX файлының бірінші парағы жергілікті оқылады. 2 МБ дейінгі PDF «Файлды оқу» түймесін басқанда Cloudflare қызметіне жіберіледі. Сканерлер мен ескі DOC әзірше қолжетімсіз."};
  dictionary["Некорректный или неподдерживаемый файл XLSX."]={"en":"Invalid or unsupported XLSX file.","kk":"Жарамсыз немесе қолдау көрсетілмейтін XLSX файлы.","pt":"Ficheiro XLSX inválido ou não suportado.","es":"Archivo XLSX no válido o no compatible.","fr":"Fichier XLSX invalide ou non pris en charge.","ar":"ملف XLSX غير صالح أو غير مدعوم.","zh":"XLSX 文件无效或不受支持。","ko":"잘못되었거나 지원하지 않는 XLSX 파일입니다.","ja":"無効または未対応のXLSXファイルです。","de":"Ungültige oder nicht unterstützte XLSX-Datei.","it":"File XLSX non valido o non supportato.","tr":"Geçersiz veya desteklenmeyen XLSX dosyası.","pl":"Nieprawidłowy lub nieobsługiwany plik XLSX.","hi":"अमान्य या असमर्थित XLSX फ़ाइल।","vi":"Tệp XLSX không hợp lệ hoặc không được hỗ trợ.","id":"Berkas XLSX tidak valid atau tidak didukung."};
  dictionary["TXT, CSV, MD, DOCX и XLSX (до 8 листов) читаются локально. PDF до 2 МБ отправляется в Cloudflare после нажатия «Прочитать файл». Сканы и старый DOC пока не поддерживаются."]={"en":"TXT, CSV, MD, DOCX and XLSX (up to 8 sheets) are read locally. PDFs up to 2 MB are sent to Cloudflare when you press Read file. Scans and legacy DOC are not yet supported.","kk":"TXT, CSV, MD, DOCX және XLSX (8 параққа дейін) жергілікті оқылады. 2 МБ дейінгі PDF «Файлды оқу» түймесін басқанда Cloudflare қызметіне жіберіледі. Сканерлер мен ескі DOC әзірше қолжетімсіз.","pt":"TXT, CSV, MD, DOCX e XLSX (até 8 folhas) são lidos localmente. PDFs até 2 MB são enviados à Cloudflare ao clicar em Ler ficheiro. Digitalizações e DOC antigo não são suportados.","es":"TXT, CSV, MD, DOCX y XLSX (hasta 8 hojas) se leen localmente. Los PDF de hasta 2 MB se envían a Cloudflare al pulsar Leer archivo. No se admiten escaneos ni DOC antiguo.","fr":"TXT, CSV, MD, DOCX et XLSX (8 feuilles maximum) sont lus localement. Les PDF jusqu’à 2 Mo sont envoyés à Cloudflare en cliquant sur Lire le fichier. Les scans et les anciens DOC ne sont pas pris en charge.","ar":"تُقرأ ملفات TXT وCSV وMD وDOCX وXLSX (حتى 8 أوراق) محليًا. تُرسل ملفات PDF حتى 2 ميغابايت إلى Cloudflare عند الضغط على قراءة الملف. لا تُدعم المستندات الممسوحة وDOC القديم.","zh":"TXT、CSV、MD、DOCX 和 XLSX（最多 8 个工作表）在本地读取。点击读取文件后，最多 2 MB 的 PDF 将发送至 Cloudflare。暂不支持扫描件和旧 DOC。","ko":"TXT, CSV, MD, DOCX, XLSX(최대 8개 시트)는 로컬에서 읽습니다. 파일 읽기를 누르면 2MB 이하 PDF가 Cloudflare로 전송됩니다. 스캔 문서와 구형 DOC는 지원하지 않습니다.","ja":"TXT、CSV、MD、DOCX、XLSX（最大8シート）はローカルで読み込みます。ファイルを読み込む操作で2 MB以下のPDFをCloudflareに送信します。スキャン文書と旧DOCは未対応です。","de":"TXT, CSV, MD, DOCX und XLSX (bis zu 8 Blätter) werden lokal gelesen. PDF bis 2 MB werden beim Klick auf Datei lesen an Cloudflare gesendet. Scans und alte DOC-Dateien werden nicht unterstützt.","it":"TXT, CSV, MD, DOCX e XLSX (fino a 8 fogli) vengono letti localmente. I PDF fino a 2 MB vengono inviati a Cloudflare premendo Leggi file. Scansioni e vecchi DOC non sono supportati.","tr":"TXT, CSV, MD, DOCX ve XLSX (8 sayfaya kadar) yerel olarak okunur. Dosyayı oku düğmesine basınca 2 MB’a kadar PDF Cloudflare’a gönderilir. Taramalar ve eski DOC desteklenmez.","pl":"TXT, CSV, MD, DOCX i XLSX (do 8 arkuszy) są odczytywane lokalnie. PDF do 2 MB trafia do Cloudflare po kliknięciu Odczytaj plik. Skany i stare DOC nie są obsługiwane.","hi":"TXT, CSV, MD, DOCX और XLSX (8 शीट तक) स्थानीय रूप से पढ़े जाते हैं। फ़ाइल पढ़ें दबाने पर 2 MB तक के PDF Cloudflare को भेजे जाते हैं। स्कैन और पुराने DOC समर्थित नहीं हैं।","vi":"TXT, CSV, MD, DOCX và XLSX (tối đa 8 trang tính) được đọc cục bộ. PDF tối đa 2 MB được gửi tới Cloudflare khi nhấn Đọc tệp. Chưa hỗ trợ bản quét và DOC cũ.","id":"TXT, CSV, MD, DOCX, dan XLSX (hingga 8 lembar) dibaca secara lokal. PDF hingga 2 MB dikirim ke Cloudflare saat menekan Baca berkas. Pindaian dan DOC lama belum didukung."};
  dictionary["XLSX: максимум 8 листов. Разделите книгу."]={"en":"XLSX: maximum 8 sheets. Split the workbook.","kk":"XLSX: ең көбі 8 парақ. Кітапты бөліңіз.","pt":"XLSX: máximo de 8 folhas. Divida o livro.","es":"XLSX: máximo 8 hojas. Divide el libro.","fr":"XLSX : 8 feuilles maximum. Divisez le classeur.","ar":"XLSX: 8 أوراق كحد أقصى. قسّم المصنف.","zh":"XLSX：最多 8 个工作表。请拆分工作簿。","ko":"XLSX: 최대 8개 시트입니다. 통합 문서를 나누세요.","ja":"XLSX：最大8シート。ブックを分割してください。","de":"XLSX: maximal 8 Blätter. Teilen Sie die Arbeitsmappe.","it":"XLSX: massimo 8 fogli. Dividi la cartella di lavoro.","tr":"XLSX: en fazla 8 sayfa. Çalışma kitabını bölün.","pl":"XLSX: maksymalnie 8 arkuszy. Podziel skoroszyt.","hi":"XLSX: अधिकतम 8 शीट। कार्यपुस्तिका विभाजित करें।","vi":"XLSX: tối đa 8 trang tính. Hãy chia sổ làm việc.","id":"XLSX: maksimum 8 lembar. Pisahkan buku kerja."};
  dictionary["Формат исходной таблицы"]={"en":"Source table format","kk":"Бастапқы кесте пішімі"};
  dictionary["Табуляция (обычный текст)"]={"en":"Tabs (plain text)","kk":"Табуляция (жай мәтін)"};
  dictionary["TSV с кавычками"]={"en":"Quoted TSV","kk":"Тырнақшалы TSV"};
  dictionary["CSV с запятыми"]={"en":"Comma-separated CSV","kk":"Үтірмен бөлінген CSV"};
  dictionary["Некорректные кавычки в таблице."]={"en":"Invalid quotation marks in the table.","kk":"Кестедегі тырнақшалар жарамсыз."};
  dictionary["Прослушать аудио"]={"en":"Listen to audio","kk":"Аудионы тыңдау"};
  dictionary["Выберите видео до 25 МБ и 120 секунд. Шесть кадров извлекаются локально и отправляются Gemma 4 только по подтверждению. Звук можно распознать отдельно через Whisper для видео до 8 МБ и 60 секунд; события между кадрами не анализируются."]={"en":"Choose a video up to 25 MB and 120 seconds. Six frames are extracted locally and sent to Gemma 4 only after confirmation. Audio can be transcribed separately with Whisper for videos up to 8 MB and 60 seconds; events between frames are not analyzed.","kk":"25 МБ және 120 секундқа дейінгі бейнені таңдаңыз. Алты кадр жергілікті алынып, растаудан кейін ғана Gemma 4 жүйесіне жіберіледі. 8 МБ және 60 секундқа дейінгі бейненің дыбысын Whisper арқылы бөлек тануға болады."};
  dictionary["Имя файла без расширения"]={"en":"Filename without extension","kk":"Кеңейтімсіз файл атауы"};
  dictionary["Введите допустимое имя файла до 100 символов без расширения."]={"en":"Enter a valid filename up to 100 characters without an extension.","kk":"Кеңейтімсіз 100 таңбаға дейін жарамды файл атауын енгізіңіз."};
  dictionary["Скачать аудио"]={"en":"Download audio","kk":"Аудионы жүктеу"};
  dictionary["Формат аудио для скачивания не определён."]={"en":"Audio download format could not be identified.","kk":"Жүктелетін аудио пішімі анықталмады."};
  dictionary["Распознать звук видео"]={"en":"Transcribe video audio","kk":"Бейне дыбысын мәтінге айналдыру"};
  dictionary["Вернуть подтверждённый интервал"]={"en":"Restore approved interval","kk":"Расталған аралықты қайтару","pt":"Restaurar intervalo aprovado","es":"Restaurar intervalo aprobado","fr":"Rétablir l’intervalle validé","ar":"استعادة الفاصل المعتمد","zh":"恢复已确认的时间范围","ko":"승인된 구간 복원","ja":"確定済みの区間に戻す","de":"Bestätigten Abschnitt wiederherstellen","it":"Ripristina intervallo confermato","tr":"Onaylanan aralığı geri yükle","pl":"Przywróć zatwierdzony przedział","hi":"स्वीकृत अंतराल बहाल करें","vi":"Khôi phục khoảng đã xác nhận","id":"Pulihkan interval yang disetujui"};
  dictionary["Выберите тип задачи. Подходящая модель назначается автоматически; запрос отправляется только после вашего подтверждения."]={"en":"Choose a task type. The appropriate model is assigned automatically; a request is sent only after your confirmation.","kk":"Тапсырма түрін таңдаңыз. Тиісті модель автоматты тағайындалады; сұрау тек растағаннан кейін жіберіледі.","pt":"Escolha o tipo de tarefa. O modelo adequado é atribuído automaticamente; o pedido só é enviado após a confirmação.","es":"Elige el tipo de tarea. Se asigna el modelo adecuado automáticamente; la solicitud solo se envía tras confirmar.","fr":"Choisissez le type de tâche. Le modèle adapté est attribué automatiquement ; la requête est envoyée uniquement après confirmation.","ar":"اختر نوع المهمة. يُعيّن النموذج المناسب تلقائيًا ولا يُرسل الطلب إلا بعد تأكيدك.","zh":"选择任务类型。自动分配合适的模型，仅在确认后发送请求。","ko":"작업 유형을 선택하세요. 적합한 모델이 자동 지정되며 확인 후에만 요청을 보냅니다.","ja":"タスクの種類を選択してください。適切なモデルが自動で割り当てられ、確認後のみ送信されます。","de":"Wähle den Aufgabentyp. Das passende Modell wird automatisch zugewiesen; die Anfrage wird erst nach Bestätigung gesendet.","it":"Scegli il tipo di attività. Il modello adatto viene assegnato automaticamente; la richiesta parte solo dopo la conferma.","tr":"Görev türünü seçin. Uygun model otomatik atanır; istek yalnızca onayınızdan sonra gönderilir.","pl":"Wybierz typ zadania. Odpowiedni model jest przypisywany automatycznie; żądanie jest wysyłane dopiero po potwierdzeniu.","hi":"कार्य का प्रकार चुनें। उपयुक्त मॉडल अपने आप चुना जाता है; अनुरोध पुष्टि के बाद ही भेजा जाता है।","vi":"Chọn loại tác vụ. Mô hình phù hợp được tự động chỉ định; yêu cầu chỉ được gửi sau khi xác nhận.","id":"Pilih jenis tugas. Model yang sesuai ditetapkan otomatis; permintaan hanya dikirim setelah konfirmasi."};
  dictionary["Выберите одну из уже подключённых моделей для подходящей задачи. Для обычного чата доступна одна текстовая модель."]={"en":"Choose an already connected model for its supported task. One text model is available for regular chat.","kk":"Тиісті тапсырма үшін қосылған модельді таңдаңыз. Кәдімгі чатқа бір мәтіндік модель қолжетімді.","pt":"Escolha um modelo já conectado para a tarefa compatível. Há um modelo de texto para o chat comum.","es":"Elige un modelo ya conectado para su tarea compatible. Hay un modelo de texto para el chat normal.","fr":"Choisissez un modèle déjà connecté pour sa tâche compatible. Un modèle textuel est disponible pour le chat classique.","ar":"اختر نموذجًا متصلًا للمهمة التي يدعمها. يتوفر نموذج نصي واحد للدردشة العادية.","zh":"选择已连接且支持该任务的模型。普通聊天仅有一个文本模型。","ko":"지원되는 작업에 이미 연결된 모델을 선택하세요. 일반 채팅에는 텍스트 모델 하나가 제공됩니다.","ja":"対応タスクの接続済みモデルを選択してください。通常のチャットにはテキストモデルが1つあります。","de":"Wähle ein bereits verbundenes Modell für seine Aufgabe. Für den normalen Chat ist ein Textmodell verfügbar.","it":"Scegli un modello già collegato per la sua attività. Per la chat normale è disponibile un modello testuale.","tr":"Desteklenen görev için bağlı bir model seçin. Normal sohbet için bir metin modeli vardır.","pl":"Wybierz połączony model do obsługiwanego zadania. W zwykłym czacie dostępny jest jeden model tekstowy.","hi":"समर्थित कार्य के लिए पहले से जुड़ा मॉडल चुनें। सामान्य चैट के लिए एक टेक्स्ट मॉडल उपलब्ध है।","vi":"Chọn mô hình đã kết nối cho tác vụ được hỗ trợ. Trò chuyện thông thường có một mô hình văn bản.","id":"Pilih model yang telah terhubung untuk tugas yang didukung. Satu model teks tersedia untuk obrolan biasa."};
  dictionary["Подготовьте вопрос и до трёх поисковых запросов. Отправка только после подтверждения и доступности сервиса."]={"en":"Prepare a question and up to three search queries. Sending requires confirmation and service availability.","kk":"Сұрақ пен үш іздеу сұрауына дейін дайындаңыз. Растау және қызмет қолжетімді болғанда ғана жіберіледі."};
  dictionary["Скачать отчёт"]={"en":"Download report","kk":"Есепті жүктеп алу"};
  dictionary["Подготовить повтор неудачных запросов"]={"en":"Prepare retry of failed queries","kk":"Сәтсіз сұрауларды қайталауға дайындау"};
  dictionary["Синтез отчёта недоступен. Сохранены найденные источники."]={"en":"Report synthesis unavailable. Retrieved sources are retained.","kk":"Есепті құрастыру қолжетімсіз. Табылған дереккөздер сақталды."};
  dictionary["Вывод"]={"en":"Finding","kk":"Қорытынды"};
  dictionary["Согласие источников"]={"en":"Source agreement","kk":"Дереккөздердің келісімі"};
  dictionary["Расхождение источников"]={"en":"Source disagreement","kk":"Дереккөздердің қайшылығы"};
  dictionary["Неопределённость"]={"en":"Uncertainty","kk":"Белгісіздік"};
  dictionary["Поисковый запрос"]={"en":"Search query","kk":"Іздеу сұрағы"};
  dictionary["Вопрос для исследования"]={"en":"Research question","kk":"Зерттеу сұрағы"};
  dictionary["Поисковый запрос 1"]={"en":"Search query 1","kk":"Іздеу сұрағы 1"};
  dictionary["Поисковый запрос 2"]={"en":"Search query 2","kk":"Іздеу сұрағы 2"};
  dictionary["Поисковый запрос 3"]={"en":"Search query 3","kk":"Іздеу сұрағы 3"};
  dictionary["Подтвердить план поиска"]={"en":"Confirm search plan","kk":"Іздеу жоспарын растау"};
  dictionary["Выполнить поиск"]={"en":"Run search","kk":"Іздеуді орындау"};
  dictionary["Введите вопрос и хотя бы один поисковый запрос."]={"en":"Enter a question and at least one search query.","kk":"Сұрақ пен кемінде бір іздеу сұрағын енгізіңіз."};
  dictionary["План подтверждён. Данные пока не отправлены."]={"en":"Plan confirmed. No data sent yet.","kk":"Жоспар расталды. Деректер әлі жіберілген жоқ."};
  dictionary["Поиск пока недоступен."]={"en":"Search is currently unavailable.","kk":"Іздеу әзірге қолжетімсіз."};
  dictionary["Поиск завершён."]={"en":"Search completed.","kk":"Іздеу аяқталды."};
  dictionary["Получен частичный результат."]={"en":"Partial result received.","kk":"Ішінара нәтиже алынды."};
  dictionary["Источники не найдены."]={"en":"No sources found.","kk":"Дереккөздер табылмады."};
  dictionary["Данные доступны только после подтверждённого входа. Автоматическое сохранение не включено."]={"en":"Data is available only after verified sign-in. Automatic saving is not enabled.","kk":"Деректер расталған кіруден кейін ғана қолжетімді. Автоматты сақтау қосылмаған."};
  dictionary["Сессия изменилась. Проверьте вход заново."]={"en":"Session changed. Check sign-in again.","kk":"Сеанс өзгерді. Кіруді қайта тексеріңіз."};
  dictionary["Данные изменились. Обновите их перед повтором."]={"en":"Data changed. Refresh before retrying.","kk":"Деректер өзгерді. Қайталау алдында жаңартыңыз."};
  dictionary["Аккаунт пока недоступен."]={"en":"Account is currently unavailable.","kk":"Аккаунт әзірге қолжетімсіз."};
  dictionary["Данные получены."]={"en":"Data received.","kk":"Деректер алынды."};
  dictionary["Изменения сохранены."]={"en":"Changes saved.","kk":"Өзгерістер сақталды."};
  dictionary["Память включена."]={"en":"Memory is enabled.","kk":"Жад қосулы."};
  dictionary["Поиск в интернете"]={"en":"Internet search","kk":"Интернеттен іздеу","pt":"Pesquisa na internet","es":"Búsqueda en internet","fr":"Recherche sur Internet","ar":"البحث على الإنترنت","zh":"互联网搜索","ko":"인터넷 검색","ja":"インターネット検索","de":"Internetsuche","it":"Ricerca su Internet","tr":"İnternet araması","pl":"Wyszukiwanie w internecie","hi":"इंटरनेट खोज","vi":"Tìm kiếm trên Internet","id":"Pencarian internet"};
  dictionary["Глубокое исследование"]={"en":"Deep research","kk":"Терең зерттеу","pt":"Pesquisa aprofundada","es":"Investigación profunda","fr":"Recherche approfondie","ar":"بحث معمق","zh":"深度研究","ko":"심층 연구","ja":"ディープリサーチ","de":"Tiefgehende Recherche","it":"Ricerca approfondita","tr":"Derin araştırma","pl":"Dogłębne badanie","hi":"गहन शोध","vi":"Nghiên cứu sâu","id":"Riset mendalam"};
  dictionary["Текущая модель чата:"]={"en":"Current chat model:","kk":"Чаттың ағымдағы моделі:","pt":"Modelo de chat atual:","es":"Modelo de chat actual:","fr":"Modèle de chat actuel :","ar":"نموذج المحادثة الحالي:","zh":"当前聊天模型：","ko":"현재 채팅 모델:","ja":"現在のチャットモデル：","de":"Aktuelles Chatmodell:","it":"Modello di chat attuale:","tr":"Geçerli sohbet modeli:","pl":"Bieżący model czatu:","hi":"वर्तमान चैट मॉडल:","vi":"Mô hình trò chuyện hiện tại:","id":"Model chat saat ini:"};
  dictionary["Рекомендуемая модель:"]={"en":"Recommended model:","kk":"Ұсынылатын модель:","pt":"Modelo recomendado:","es":"Modelo recomendado:","fr":"Modèle recommandé :","ar":"النموذج الموصى به:","zh":"推荐模型：","ko":"추천 모델:","ja":"推奨モデル：","de":"Empfohlenes Modell:","it":"Modello consigliato:","tr":"Önerilen model:","pl":"Zalecany model:","hi":"अनुशंसित मॉडल:","vi":"Mô hình đề xuất:","id":"Model yang disarankan:"};
  dictionary["Выберите тип задачи."]={"en":"Choose the task type.","kk":"Тапсырма түрін таңдаңыз.","pt":"Escolha o tipo de tarefa.","es":"Elige el tipo de tarea.","fr":"Choisissez le type de tâche.","ar":"اختر نوع المهمة.","zh":"选择任务类型。","ko":"작업 유형을 선택하세요.","ja":"タスクの種類を選択してください。","de":"Wählen Sie den Aufgabentyp.","it":"Scegli il tipo di attività.","tr":"Görev türünü seçin.","pl":"Wybierz typ zadania.","hi":"कार्य का प्रकार चुनें।","vi":"Chọn loại tác vụ.","id":"Pilih jenis tugas."};
  dictionary["Использовать память в следующем ответе"]={"en":"Use memory in the next answer","kk":"Келесі жауапта жадты пайдалану","pt":"Usar memória na próxima resposta","es":"Usar memoria en la próxima respuesta","fr":"Utiliser la mémoire dans la prochaine réponse","ar":"استخدام الذاكرة في الرد التالي","zh":"在下一条回答中使用记忆","ko":"다음 답변에 메모리 사용","ja":"次の回答でメモリを使用","de":"Erinnerungen in der nächsten Antwort verwenden","it":"Usa la memoria nella prossima risposta","tr":"Sonraki yanıtta belleği kullan","pl":"Użyj pamięci w następnej odpowiedzi","hi":"अगले उत्तर में मेमोरी का उपयोग करें","vi":"Dùng bộ nhớ trong câu trả lời tiếp theo","id":"Gunakan memori pada jawaban berikutnya"};
  dictionary["Не использовать память в следующем ответе"]={"en":"Do not use memory in the next answer","kk":"Келесі жауапта жадты пайдаланбау","pt":"Não usar memória na próxima resposta","es":"No usar memoria en la próxima respuesta","fr":"Ne pas utiliser la mémoire dans la prochaine réponse","ar":"عدم استخدام الذاكرة في الرد التالي","zh":"下一条回答不使用记忆","ko":"다음 답변에 메모리 사용 안 함","ja":"次の回答でメモリを使用しない","de":"Erinnerungen in der nächsten Antwort nicht verwenden","it":"Non usare la memoria nella prossima risposta","tr":"Sonraki yanıtta belleği kullanma","pl":"Nie używaj pamięci w następnej odpowiedzi","hi":"अगले उत्तर में मेमोरी का उपयोग न करें","vi":"Không dùng bộ nhớ trong câu trả lời tiếp theo","id":"Jangan gunakan memori pada jawaban berikutnya"};
  dictionary["Передать сохранённые записи памяти ИИ для одного ответа?"]={"en":"Send saved memory entries to the AI for one answer?","kk":"Жадтағы сақталған жазбаларды бір жауап үшін ЖИ-ге жіберу керек пе?","pt":"Enviar memórias salvas à IA para uma resposta?","es":"¿Enviar los recuerdos guardados a la IA para una respuesta?","fr":"Envoyer les souvenirs enregistrés à l’IA pour une réponse ?","ar":"إرسال الذكريات المحفوظة إلى الذكاء الاصطناعي لرد واحد؟","zh":"将已保存的记忆发送给 AI 以生成一条回答？","ko":"저장된 메모리를 한 번의 답변을 위해 AI에 보낼까요?","ja":"保存したメモリを1回の回答のためにAIへ送信しますか？","de":"Gespeicherte Erinnerungen für eine Antwort an die KI senden?","it":"Inviare i ricordi salvati all’IA per una risposta?","tr":"Kayıtlı bellek girdileri tek bir yanıt için yapay zekâya gönderilsin mi?","pl":"Wysłać zapisane wspomnienia do AI na potrzeby jednej odpowiedzi?","hi":"एक उत्तर के लिए सहेजी गई मेमोरी AI को भेजें?","vi":"Gửi các mục bộ nhớ đã lưu cho AI để trả lời một lần?","id":"Kirim entri memori tersimpan ke AI untuk satu jawaban?"};
  dictionary["Память выключена."]={"en":"Memory is disabled.","kk":"Жад өшірулі."};
  dictionary["Выключить память и очистить"]={"en":"Disable and clear memory","kk":"Жадты өшіру және тазалау"};
  dictionary["Включить память"]={"en":"Enable memory","kk":"Жадты қосу"};
  dictionary["Удалить все сохранённые записи памяти?"]={"en":"Delete all saved memory entries?","kk":"Сақталған барлық жад жазбаларын жою керек пе?"};
  dictionary["Разрешить сохранение явно добавленных записей?"]={"en":"Allow saving explicitly added entries?","kk":"Арнайы қосылған жазбаларды сақтауға рұқсат беру керек пе?"};
  dictionary["Новая запись памяти"]={"en":"New memory entry","kk":"Жаңа жад жазбасы"};
  dictionary["Добавить запись"]={"en":"Add entry","kk":"Жазба қосу"};
  dictionary["Временные чаты не сохраняются."]={"en":"Temporary chats are not saved.","kk":"Уақытша чаттар сақталмайды."};
  dictionary["Сохранить эту запись памяти?"]={"en":"Save this memory entry?","kk":"Бұл жад жазбасын сақтау керек пе?"};
  dictionary["Запись памяти"]={"en":"Memory entry","kk":"Жад жазбасы"};
  dictionary["Изменить эту запись памяти?"]={"en":"Change this memory entry?","kk":"Бұл жад жазбасын өзгерту керек пе?"};
  dictionary["Удалить эту запись памяти?"]={"en":"Delete this memory entry?","kk":"Бұл жад жазбасын жою керек пе?"};
  dictionary["Очистить память"]={"en":"Clear memory","kk":"Жадты тазалау"};
  dictionary["Переписок в аккаунте:"]={"en":"Chats in account:","kk":"Аккаунттағы чаттар:"};
  dictionary["Сохраняются только завершённые текстовые сообщения и проекты. Черновики, временные чаты и медиа не отправляются."]={"en":"Only completed text messages and projects are saved. Drafts, temporary chats and media are not sent.","kk":"Тек аяқталған мәтіндік хабарлар мен жобалар сақталады. Нобайлар, уақытша чаттар және медиа жіберілмейді."};
  dictionary["Сохранить текущие переписки"]={"en":"Save current chats","kk":"Ағымдағы чаттарды сақтау"};
  dictionary["Не удалось подготовить историю."]={"en":"Could not prepare history.","kk":"Тарихты дайындау мүмкін болмады."};
  dictionary["Нет переписок для сохранения."]={"en":"No chats to save.","kk":"Сақтайтын чаттар жоқ."};
  dictionary["Заменить облачную историю текущими текстовыми переписками?"]={"en":"Replace cloud history with current text chats?","kk":"Бұлттағы тарихты ағымдағы мәтіндік чаттармен ауыстыру керек пе?"};
  dictionary["Удалить выбранные записи"]={"en":"Delete selected entries","kk":"Таңдалған жазбаларды жою","pt":"Excluir entradas selecionadas","es":"Eliminar entradas seleccionadas","fr":"Supprimer les entrées sélectionnées","ar":"حذف السجلات المحددة","zh":"删除选中的记录","ko":"선택한 항목 삭제","ja":"選択した項目を削除","de":"Ausgewählte Einträge löschen","it":"Elimina le voci selezionate","tr":"Seçili kayıtları sil","pl":"Usuń wybrane wpisy","hi":"चुनी गई प्रविष्टियाँ हटाएँ","vi":"Xóa mục đã chọn","id":"Hapus entri terpilih"};
  dictionary["Удалить выбранные записи памяти?"]={"en":"Delete the selected memory entries?","kk":"Таңдалған жад жазбаларын жою керек пе?","pt":"Excluir as memórias selecionadas?","es":"¿Eliminar las memorias seleccionadas?","fr":"Supprimer les mémoires sélectionnées ?","ar":"حذف سجلات الذاكرة المحددة؟","zh":"删除选中的记忆记录？","ko":"선택한 메모리 항목을 삭제할까요?","ja":"選択したメモリを削除しますか？","de":"Ausgewählte Erinnerungen löschen?","it":"Eliminare i ricordi selezionati?","tr":"Seçili bellek kayıtları silinsin mi?","pl":"Usunąć wybrane wpisy pamięci?","hi":"चुनी गई मेमोरी प्रविष्टियाँ हटाएँ?","vi":"Xóa các mục bộ nhớ đã chọn?","id":"Hapus entri memori terpilih?"};
  dictionary["Просмотреть переписку"]={"en":"View conversation","kk":"Чатты қарау","pt":"Ver conversa","es":"Ver conversación","fr":"Voir la discussion","ar":"عرض المحادثة","zh":"查看对话","ko":"대화 보기","ja":"チャットを見る","de":"Chat ansehen","it":"Visualizza conversazione","tr":"Sohbeti görüntüle","pl":"Wyświetl rozmowę","hi":"बातचीत देखें","vi":"Xem cuộc trò chuyện","id":"Lihat percakapan"};
  dictionary["Удалить облачную переписку"]={"en":"Delete cloud chat","kk":"Бұлттағы чатты жою","pt":"Excluir conversa na nuvem","es":"Eliminar chat de la nube","fr":"Supprimer la discussion cloud","ar":"حذف المحادثة السحابية","zh":"删除云端聊天","ko":"클라우드 채팅 삭제","ja":"クラウドチャットを削除","de":"Cloud-Chat löschen","it":"Elimina chat cloud","tr":"Bulut sohbetini sil","pl":"Usuń czat z chmury","hi":"क्लाउड चैट हटाएँ","vi":"Xóa cuộc trò chuyện đám mây","id":"Hapus chat cloud"};
  dictionary["Удалить выбранную облачную переписку? Текущая вкладка не изменится."]={"en":"Delete the selected cloud chat? The current tab will not change.","kk":"Таңдалған бұлттық чатты жою керек пе? Ағымдағы қойынды өзгермейді.","pt":"Excluir a conversa selecionada na nuvem? A aba atual não será alterada.","es":"¿Eliminar el chat seleccionado de la nube? La pestaña actual no cambiará.","fr":"Supprimer la discussion cloud sélectionnée ? L’onglet actuel ne changera pas.","ar":"حذف المحادثة السحابية المحددة؟ لن تتغير علامة التبويب الحالية.","zh":"删除选中的云端聊天？当前标签页不会改变。","ko":"선택한 클라우드 채팅을 삭제할까요? 현재 탭은 변경되지 않습니다.","ja":"選択したクラウドチャットを削除しますか？現在のタブは変更されません。","de":"Ausgewählten Cloud-Chat löschen? Der aktuelle Tab bleibt unverändert.","it":"Eliminare la chat cloud selezionata? La scheda attuale non cambierà.","tr":"Seçili bulut sohbeti silinsin mi? Geçerli sekme değişmez.","pl":"Usunąć wybrany czat z chmury? Bieżąca karta się nie zmieni.","hi":"चुनी गई क्लाउड चैट हटाएँ? वर्तमान टैब नहीं बदलेगा।","vi":"Xóa cuộc trò chuyện đám mây đã chọn? Tab hiện tại không thay đổi.","id":"Hapus chat cloud terpilih? Tab saat ini tidak akan berubah."};
  dictionary["Предыдущий отчёт"]={"en":"Previous report","kk":"Алдыңғы есеп","pt":"Relatório anterior","es":"Informe anterior","fr":"Rapport précédent","ar":"التقرير السابق","zh":"上一份报告","ko":"이전 보고서","ja":"前のレポート","de":"Vorheriger Bericht","it":"Rapporto precedente","tr":"Önceki rapor","pl":"Poprzedni raport","hi":"पिछली रिपोर्ट","vi":"Báo cáo trước","id":"Laporan sebelumnya"};
  dictionary["Последний отчёт"]={"en":"Latest report","kk":"Соңғы есеп","pt":"Relatório mais recente","es":"Último informe","fr":"Dernier rapport","ar":"أحدث تقرير","zh":"最新报告","ko":"최신 보고서","ja":"最新のレポート","de":"Neuester Bericht","it":"Ultimo rapporto","tr":"Son rapor","pl":"Najnowszy raport","hi":"नवीनतम रिपोर्ट","vi":"Báo cáo mới nhất","id":"Laporan terbaru"};
  dictionary["Поиск недоступен. Предыдущий отчёт сохранён."]={"en":"Search unavailable. The previous report was preserved.","kk":"Іздеу қолжетімсіз. Алдыңғы есеп сақталды.","pt":"Pesquisa indisponível. O relatório anterior foi preservado.","es":"Búsqueda no disponible. Se conservó el informe anterior.","fr":"Recherche indisponible. Le rapport précédent est conservé.","ar":"البحث غير متاح. تم الاحتفاظ بالتقرير السابق.","zh":"搜索不可用。已保留上一份报告。","ko":"검색할 수 없습니다. 이전 보고서가 보존되었습니다.","ja":"検索できません。前のレポートは保持されました。","de":"Suche nicht verfügbar. Der vorherige Bericht bleibt erhalten.","it":"Ricerca non disponibile. Il rapporto precedente è conservato.","tr":"Arama kullanılamıyor. Önceki rapor korundu.","pl":"Wyszukiwanie niedostępne. Poprzedni raport zachowano.","hi":"खोज उपलब्ध नहीं है। पिछली रिपोर्ट सुरक्षित है।","vi":"Tìm kiếm không khả dụng. Báo cáo trước vẫn được giữ.","id":"Pencarian tidak tersedia. Laporan sebelumnya dipertahankan."};
  dictionary["Удалить облачную историю"]={"en":"Delete cloud history","kk":"Бұлттағы тарихты жою"};
  dictionary["Добавить переписки без замены"]={"en":"Add chats without replacing","kk":"Чаттарды ауыстырмай қосу","pt":"Adicionar conversas sem substituir","es":"Añadir chats sin reemplazar","fr":"Ajouter des discussions sans remplacer","ar":"إضافة محادثات دون استبدال","zh":"添加聊天而不替换","ko":"기존 채팅을 교체하지 않고 추가","ja":"置き換えずにチャットを追加","de":"Chats ohne Ersetzen hinzufügen","it":"Aggiungi chat senza sostituire","tr":"Sohbetleri değiştirmeden ekle","pl":"Dodaj czaty bez zastępowania","hi":"बिना बदले चैट जोड़ें","vi":"Thêm cuộc trò chuyện không thay thế","id":"Tambahkan chat tanpa mengganti"};
  dictionary["Добавить новые переписки, сохранив облачную историю?"]={"en":"Add new chats while keeping cloud history?","kk":"Бұлттағы тарихты сақтап, жаңа чаттарды қосу керек пе?","pt":"Adicionar novas conversas mantendo o histórico na nuvem?","es":"¿Añadir chats nuevos conservando el historial en la nube?","fr":"Ajouter de nouvelles discussions en conservant l’historique cloud ?","ar":"إضافة محادثات جديدة مع الاحتفاظ بالسجل السحابي؟","zh":"保留云端历史并添加新聊天？","ko":"클라우드 기록을 유지하면서 새 채팅을 추가할까요?","ja":"クラウド履歴を保持して新しいチャットを追加しますか？","de":"Neue Chats hinzufügen und Cloud-Verlauf behalten?","it":"Aggiungere nuove chat conservando la cronologia cloud?","tr":"Bulut geçmişini koruyarak yeni sohbetler eklensin mi?","pl":"Dodać nowe czaty, zachowując historię w chmurze?","hi":"क्लाउड इतिहास रखते हुए नई चैट जोड़ें?","vi":"Thêm cuộc trò chuyện mới và giữ lịch sử đám mây?","id":"Tambahkan chat baru sambil mempertahankan riwayat cloud?"};
  dictionary["Недостаточно места для объединения переписок."]={"en":"Not enough space to merge chats.","kk":"Чаттарды біріктіруге орын жеткіліксіз.","pt":"Espaço insuficiente para mesclar conversas.","es":"No hay espacio suficiente para combinar chats.","fr":"Espace insuffisant pour fusionner les discussions.","ar":"لا توجد مساحة كافية لدمج المحادثات.","zh":"空间不足，无法合并聊天。","ko":"채팅을 병합할 공간이 부족합니다.","ja":"チャットを統合するための容量が不足しています。","de":"Nicht genügend Platz zum Zusammenführen der Chats.","it":"Spazio insufficiente per unire le chat.","tr":"Sohbetleri birleştirmek için yeterli alan yok.","pl":"Za mało miejsca na połączenie czatów.","hi":"चैट मिलाने के लिए पर्याप्त जगह नहीं है।","vi":"Không đủ dung lượng để hợp nhất cuộc trò chuyện.","id":"Ruang tidak cukup untuk menggabungkan chat."};
  dictionary["Восстановить переписки"]={"en":"Restore chats","kk":"Чаттарды қалпына келтіру","pt":"Restaurar conversas","es":"Restaurar chats","fr":"Restaurer les discussions","ar":"استعادة المحادثات","zh":"恢复聊天","ko":"채팅 복원","ja":"チャットを復元","de":"Chats wiederherstellen","it":"Ripristina chat","tr":"Sohbetleri geri yükle","pl":"Przywróć czaty","hi":"चैट पुनर्स्थापित करें","vi":"Khôi phục cuộc trò chuyện","id":"Pulihkan chat"};
  dictionary["Добавить копии облачных переписок, не изменяя текущие?"]={"en":"Add copies of cloud chats without changing current chats?","kk":"Ағымдағы чаттарды өзгертпей, бұлттағы чаттардың көшірмелерін қосу керек пе?","pt":"Adicionar cópias das conversas na nuvem sem alterar as atuais?","es":"¿Añadir copias de chats en la nube sin cambiar los actuales?","fr":"Ajouter des copies des discussions cloud sans modifier les discussions actuelles ?","ar":"إضافة نسخ من المحادثات السحابية دون تغيير المحادثات الحالية؟","zh":"添加云端聊天副本而不更改当前聊天？","ko":"현재 채팅을 변경하지 않고 클라우드 채팅 복사본을 추가하시겠습니까?","ja":"現在のチャットを変更せずにクラウドチャットのコピーを追加しますか？","de":"Kopien der Cloud-Chats hinzufügen, ohne aktuelle Chats zu ändern?","it":"Aggiungere copie delle chat cloud senza modificare quelle attuali?","tr":"Mevcut sohbetleri değiştirmeden bulut sohbetlerinin kopyaları eklensin mi?","pl":"Dodać kopie czatów z chmury bez zmiany obecnych?","hi":"मौजूदा चैट बदले बिना क्लाउड चैट की प्रतियां जोड़ें?","vi":"Thêm bản sao cuộc trò chuyện đám mây mà không đổi cuộc trò chuyện hiện tại?","id":"Tambahkan salinan chat cloud tanpa mengubah chat saat ini?"};
  dictionary["Переписки восстановлены."]={"en":"Chats restored.","kk":"Чаттар қалпына келтірілді.","pt":"Conversas restauradas.","es":"Chats restaurados.","fr":"Discussions restaurées.","ar":"تمت استعادة المحادثات.","zh":"聊天已恢复。","ko":"채팅을 복원했습니다.","ja":"チャットを復元しました。","de":"Chats wiederhergestellt.","it":"Chat ripristinate.","tr":"Sohbetler geri yüklendi.","pl":"Przywrócono czaty.","hi":"चैट पुनर्स्थापित हो गईं।","vi":"Đã khôi phục cuộc trò chuyện.","id":"Chat dipulihkan."};
  dictionary["Удалить сохранённую историю аккаунта? Текущая вкладка не изменится."]={"en":"Delete saved account history? The current tab will not change.","kk":"Аккаунттағы сақталған тарихты жою керек пе? Ағымдағы қойынды өзгермейді."};
  dictionary["Вход подтверждён."]={"en":"Sign-in verified.","kk":"Кіру расталды."};
  dictionary["Выйти из аккаунта?"]={"en":"Sign out of the account?","kk":"Аккаунттан шығу керек пе?"};
  dictionary["Вы вышли из аккаунта."]={"en":"You signed out.","kk":"Аккаунттан шықтыңыз."};
  dictionary["Войдите через Google."]={"en":"Sign in with Google.","kk":"Google арқылы кіріңіз."};
  dictionary["При переходе к Google несохранённые данные вкладки могут быть потеряны."]={"en":"Unsaved tab data may be lost when going to Google.","kk":"Google-ға өткенде қойындыдағы сақталмаған деректер жоғалуы мүмкін."};
  dictionary["Проверить вход"]={"en":"Check sign-in","kk":"Кіруді тексеру"};
  dictionary["Постоянное хранение переписок"]={"en":"Persistent chat storage","kk":"Чаттарды тұрақты сақтау"};
  dictionary["Скачать исходник"]={"en":"Download source","kk":"Түпнұсқаны жүктеп алу","pt":"Baixar original","es":"Descargar original","fr":"Télécharger l’original","ar":"تنزيل الصورة الأصلية","zh":"下载原图","ko":"원본 다운로드","ja":"元画像をダウンロード","de":"Original herunterladen","it":"Scarica originale","tr":"Orijinali indir","pl":"Pobierz oryginał","hi":"मूल चित्र डाउनलोड करें","vi":"Tải ảnh gốc","id":"Unduh gambar asli"};
  dictionary["Вернуть предыдущий исходник"]={"en":"Restore previous source","kk":"Алдыңғы түпнұсқаны қайтару","pt":"Restaurar origem anterior","es":"Restaurar origen anterior","fr":"Restaurer la source précédente","ar":"استعادة المصدر السابق","zh":"恢复上一张原图","ko":"이전 원본 복원","ja":"前の元画像を復元","de":"Vorherige Vorlage wiederherstellen","it":"Ripristina origine precedente","tr":"Önceki kaynağı geri yükle","pl":"Przywróć poprzednie źródło","hi":"पिछला स्रोत बहाल करें","vi":"Khôi phục ảnh gốc trước","id":"Pulihkan sumber sebelumnya"};
  dictionary["Использовать результат как исходник"]={"en":"Use result as source","kk":"Нәтижені түпнұсқа ретінде пайдалану","pt":"Usar resultado como origem","es":"Usar resultado como origen","fr":"Utiliser le résultat comme source","ar":"استخدام النتيجة كمصدر","zh":"将结果用作原图","ko":"결과를 원본으로 사용","ja":"結果を元画像として使用","de":"Ergebnis als Vorlage verwenden","it":"Usa il risultato come origine","tr":"Sonucu kaynak olarak kullan","pl":"Użyj wyniku jako źródła","hi":"परिणाम को स्रोत के रूप में उपयोग करें","vi":"Dùng kết quả làm ảnh gốc","id":"Gunakan hasil sebagai sumber"};
  dictionary["Подготовить редактирование"]={"en":"Prepare editing","kk":"Өңдеуге дайындау","pt":"Preparar edição","es":"Preparar edición","fr":"Préparer la retouche","ar":"تحضير التعديل","zh":"准备编辑","ko":"편집 준비","ja":"編集を準備","de":"Bearbeitung vorbereiten","it":"Prepara modifica","tr":"Düzenlemeyi hazırla","pl":"Przygotuj edycję","hi":"संपादन तैयार करें","vi":"Chuẩn bị chỉnh sửa","id":"Siapkan pengeditan"};
  dictionary["Описание изменений"]={"en":"Describe changes","kk":"Өзгерістер сипаттамасы","pt":"Descrição das alterações","es":"Descripción de cambios","fr":"Description des modifications","ar":"وصف التغييرات","zh":"描述更改","ko":"변경 내용 설명","ja":"変更内容の説明","de":"Änderungen beschreiben","it":"Descrizione delle modifiche","tr":"Değişikliklerin açıklaması","pl":"Opis zmian","hi":"बदलावों का विवरण","vi":"Mô tả thay đổi","id":"Deskripsi perubahan"};
  dictionary["Подтвердить исходник и описание"]={"en":"Confirm source and description","kk":"Түпнұсқа мен сипаттаманы растау","pt":"Confirmar origem e descrição","es":"Confirmar origen y descripción","fr":"Confirmer la source et la description","ar":"تأكيد المصدر والوصف","zh":"确认原图和描述","ko":"원본 및 설명 확인","ja":"元画像と説明を確定","de":"Quelle und Beschreibung bestätigen","it":"Conferma origine e descrizione","tr":"Kaynağı ve açıklamayı onayla","pl":"Potwierdź źródło i opis","hi":"स्रोत और विवरण की पुष्टि करें","vi":"Xác nhận ảnh gốc và mô tả","id":"Konfirmasi sumber dan deskripsi"};
  dictionary["Исходник и описание подтверждены локально. Отправка недоступна."]={"en":"Source and description confirmed locally. Sending is unavailable.","kk":"Түпнұсқа мен сипаттама жергілікті расталды. Жіберу қолжетімсіз.","pt":"Origem e descrição confirmadas localmente. Envio indisponível.","es":"Origen y descripción confirmados localmente. Envío no disponible.","fr":"Source et description confirmées localement. Envoi indisponible.","ar":"تم تأكيد المصدر والوصف محليًا. الإرسال غير متاح.","zh":"原图和描述已在本地确认。无法发送。","ko":"원본과 설명을 로컬에서 확인했습니다. 전송할 수 없습니다.","ja":"元画像と説明をローカルで確定しました。送信できません。","de":"Quelle und Beschreibung lokal bestätigt. Senden nicht verfügbar.","it":"Origine e descrizione confermate localmente. Invio non disponibile.","tr":"Kaynak ve açıklama yerel olarak onaylandı. Gönderim kullanılamıyor.","pl":"Źródło i opis potwierdzone lokalnie. Wysyłanie niedostępne.","hi":"स्रोत और विवरण की स्थानीय पुष्टि हुई। भेजना उपलब्ध नहीं है।","vi":"Ảnh gốc và mô tả đã được xác nhận cục bộ. Không thể gửi.","id":"Sumber dan deskripsi dikonfirmasi secara lokal. Pengiriman tidak tersedia."};
  dictionary["Выберите исходник и опишите изменения. Подготовка локальная. Модель редактирования пока не подключена; отправка недоступна."]={"en":"Select a source and describe changes. Preparation is local. The editing model is not connected; sending is unavailable.","kk":"Түпнұсқаны таңдап, өзгерістерді сипаттаңыз. Дайындау жергілікті. Өңдеу моделі қосылмаған; жіберу қолжетімсіз.","pt":"Selecione a origem e descreva as alterações. Preparação local. Modelo de edição não conectado; envio indisponível.","es":"Selecciona el origen y describe los cambios. Preparación local. Modelo de edición no conectado; envío no disponible.","fr":"Choisissez la source et décrivez les modifications. Préparation locale. Modèle de retouche non connecté ; envoi indisponible.","ar":"اختر المصدر وصف التغييرات. التحضير محلي. نموذج التعديل غير متصل؛ الإرسال غير متاح.","zh":"选择原图并描述更改。本地准备。编辑模型尚未连接，无法发送。","ko":"원본을 선택하고 변경 내용을 설명하세요. 로컬 준비입니다. 편집 모델이 연결되지 않아 전송할 수 없습니다.","ja":"元画像を選び変更内容を説明してください。準備はローカルです。編集モデルは未接続で送信できません。","de":"Quelle wählen und Änderungen beschreiben. Lokale Vorbereitung. Bearbeitungsmodell nicht verbunden; Senden nicht verfügbar.","it":"Seleziona l’origine e descrivi le modifiche. Preparazione locale. Modello non collegato; invio non disponibile.","tr":"Kaynağı seçip değişiklikleri açıklayın. Hazırlık yerel. Düzenleme modeli bağlı değil; gönderim yok.","pl":"Wybierz źródło i opisz zmiany. Przygotowanie lokalne. Model edycji niepołączony; wysyłanie niedostępne.","hi":"स्रोत चुनें और बदलाव बताएँ। तैयारी स्थानीय है। संपादन मॉडल जुड़ा नहीं है; भेजना उपलब्ध नहीं है।","vi":"Chọn ảnh gốc và mô tả thay đổi. Chuẩn bị cục bộ. Chưa kết nối mô hình chỉnh sửa; không thể gửi.","id":"Pilih sumber dan jelaskan perubahan. Persiapan lokal. Model pengeditan belum terhubung; pengiriman tidak tersedia."};
  dictionary["Выберите JPEG или PNG до 4 МБ."]={"en":"Select JPEG or PNG up to 4 MB.","kk":"4 МБ дейінгі JPEG немесе PNG таңдаңыз.","pt":"Selecione JPEG ou PNG até 4 MB.","es":"Selecciona JPEG o PNG de hasta 4 MB.","fr":"Choisissez JPEG ou PNG jusqu’à 4 Mo.","ar":"اختر JPEG أو PNG حتى 4 ميغابايت.","zh":"选择不超过 4 MB 的 JPEG 或 PNG。","ko":"4MB 이하 JPEG 또는 PNG를 선택하세요.","ja":"4 MB 以下の JPEG または PNG を選択してください。","de":"JPEG oder PNG bis 4 MB auswählen.","it":"Seleziona JPEG o PNG fino a 4 MB.","tr":"4 MB'a kadar JPEG veya PNG seçin.","pl":"Wybierz JPEG lub PNG do 4 MB.","hi":"4 MB तक JPEG या PNG चुनें।","vi":"Chọn JPEG hoặc PNG tối đa 4 MB.","id":"Pilih JPEG atau PNG hingga 4 MB."};
  dictionary["Подготовлена уменьшенная копия для анализа. Оригинал сохранён."]={"en":"A smaller analysis copy is ready. The original is preserved.","kk":"Талдауға кішірейтілген көшірме дайын. Түпнұсқа сақталды.","pt":"Cópia reduzida para análise pronta. Original preservado.","es":"Copia reducida para análisis preparada. Original conservado.","fr":"Copie réduite pour analyse prête. Original préservé.","ar":"نسخة مصغرة للتحليل جاهزة. تم الحفاظ على الأصل.","zh":"已准备较小的分析副本。原图已保留。","ko":"분석용 축소 사본을 준비했습니다. 원본은 유지됩니다.","ja":"分析用の縮小コピーを準備しました。元画像は保持されています。","de":"Verkleinerte Analysekopie bereit. Original bleibt erhalten.","it":"Copia ridotta per analisi pronta. Originale preservato.","tr":"Analiz için küçültülmüş kopya hazır. Orijinal korundu.","pl":"Zmniejszona kopia do analizy gotowa. Oryginał zachowany.","hi":"विश्लेषण के लिए छोटी प्रति तैयार है। मूल सुरक्षित है।","vi":"Bản sao nhỏ hơn để phân tích đã sẵn sàng. Giữ nguyên ảnh gốc.","id":"Salinan lebih kecil untuk analisis siap. Asli dipertahankan."};
  dictionary["Анализировать изображение"]={"en":"Analyze image","kk":"Суретті талдау","pt":"Analisar imagem","es":"Analizar imagen","fr":"Analyser l’image","ar":"تحليل الصورة","zh":"分析图像","ko":"이미지 분석","ja":"画像を分析","de":"Bild analysieren","it":"Analizza immagine","tr":"Görüntüyü analiz et","pl":"Analizuj obraz","hi":"चित्र का विश्लेषण करें","vi":"Phân tích hình ảnh","id":"Analisis gambar"};
  dictionary["Использовать описание снова"]={"en":"Reuse prompt","kk":"Сипаттаманы қайта пайдалану","pt":"Reutilizar descrição","es":"Reutilizar descripción","fr":"Réutiliser la description","ar":"إعادة استخدام الوصف","zh":"重复使用描述","ko":"설명 다시 사용","ja":"説明を再利用","de":"Beschreibung erneut verwenden","it":"Riutilizza descrizione","tr":"Açıklamayı yeniden kullan","pl":"Użyj opisu ponownie","hi":"विवरण फिर से उपयोग करें","vi":"Dùng lại mô tả","id":"Gunakan kembali deskripsi"};
  dictionary["Распознанный текст добавлен к реплике."]={"en":"Recognized text added to the utterance.","kk":"Танылған мәтін репликаға қосылды.","pt":"Texto reconhecido adicionado à fala.","es":"Texto reconocido añadido a la intervención.","fr":"Texte reconnu ajouté à la réplique.","ar":"أضيف النص المتعرّف عليه إلى العبارة.","zh":"已将识别文本添加到发言。","ko":"인식된 텍스트를 발언에 추가했습니다.","ja":"認識したテキストを発言に追加しました。","de":"Erkannter Text zur Äußerung hinzugefügt.","it":"Testo riconosciuto aggiunto alla battuta.","tr":"Tanınan metin söze eklendi.","pl":"Rozpoznany tekst dodano do wypowiedzi.","hi":"पहचाना गया पाठ कथन में जोड़ दिया गया।","vi":"Đã thêm văn bản nhận dạng vào lời nói.","id":"Teks yang dikenali ditambahkan ke ucapan."};
  dictionary["Вернуть реплику"]={"en":"Restore utterance","kk":"Репликаны қайтару","pt":"Restaurar fala","es":"Restaurar intervención","fr":"Rétablir la réplique","ar":"استعادة العبارة","zh":"恢复发言","ko":"발언 복원","ja":"発言を復元","de":"Äußerung wiederherstellen","it":"Ripristina battuta","tr":"Sözü geri yükle","pl":"Przywróć wypowiedź","hi":"कथन वापस लाएँ","vi":"Khôi phục lời nói","id":"Pulihkan ucapan"};
  dictionary["Перетащите видео сюда."]={"en":"Drop a video here.","kk":"Бейнені осында сүйреңіз.","pt":"Arraste um vídeo para aqui.","es":"Arrastra un vídeo aquí.","fr":"Déposez une vidéo ici.","ar":"اسحب فيديو إلى هنا.","zh":"将视频拖到此处。","ko":"동영상을 여기에 놓으세요.","ja":"動画をここにドロップしてください。","de":"Video hier ablegen.","it":"Trascina qui un video.","tr":"Videoyu buraya sürükleyin.","pl":"Upuść tutaj film.","hi":"वीडियो यहाँ खींचें।","vi":"Thả video vào đây.","id":"Seret video ke sini."};
  dictionary["Перетащите фотографию сюда или вставьте из буфера обмена."]={"en":"Drop a photo here or paste from the clipboard.","kk":"Фотосуретті осында сүйреңіз немесе алмасу буферінен қойыңыз.","pt":"Arraste uma foto para aqui ou cole da área de transferência.","es":"Arrastra una foto aquí o pégala desde el portapapeles.","fr":"Déposez une photo ici ou collez-la depuis le presse-papiers.","ar":"اسحب صورة إلى هنا أو الصقها من الحافظة.","zh":"将照片拖到此处或从剪贴板粘贴。","ko":"사진을 여기에 놓거나 클립보드에서 붙여넣으세요.","ja":"写真をここにドロップするかクリップボードから貼り付けてください。","de":"Foto hier ablegen oder aus der Zwischenablage einfügen.","it":"Trascina qui una foto o incollala dagli appunti.","tr":"Fotoğrafı buraya sürükleyin veya panodan yapıştırın.","pl":"Upuść tutaj zdjęcie lub wklej ze schowka.","hi":"फ़ोटो यहाँ खींचें या क्लिपबोर्ड से चिपकाएँ।","vi":"Thả ảnh vào đây hoặc dán từ bảng tạm.","id":"Seret foto ke sini atau tempel dari papan klip."};
  dictionary["Выберите один файл."]={"en":"Select one file.","kk":"Бір файл таңдаңыз.","pt":"Selecione um ficheiro.","es":"Selecciona un archivo.","fr":"Sélectionnez un fichier.","ar":"اختر ملفًا واحدًا.","zh":"请选择一个文件。","ko":"파일 하나를 선택하세요.","ja":"ファイルを1つ選択してください。","de":"Wählen Sie eine Datei.","it":"Seleziona un file.","tr":"Bir dosya seçin.","pl":"Wybierz jeden plik.","hi":"एक फ़ाइल चुनें।","vi":"Chọn một tệp.","id":"Pilih satu berkas."};
  dictionary["Вернуть запрос результата"]={"en":"Restore result prompt","kk":"Нәтиже сұрауын қайтару","pt":"Restaurar prompt do resultado","es":"Restaurar solicitud del resultado","fr":"Rétablir la demande du résultat","ar":"استعادة طلب النتيجة","zh":"恢复结果对应的提示词","ko":"결과의 프롬프트 복원","ja":"結果のプロンプトを復元","de":"Anfrage des Ergebnisses wiederherstellen","it":"Ripristina la richiesta del risultato","tr":"Sonucun istemini geri yükle","pl":"Przywróć polecenie wyniku","hi":"परिणाम का प्रॉम्प्ट बहाल करें","vi":"Khôi phục yêu cầu của kết quả","id":"Pulihkan prompt hasil"};
  dictionary["Превышено время ожидания запроса."]={"en":"Request timed out.","kk":"Сұрауды күту уақыты аяқталды.","pt":"Tempo limite da solicitação excedido.","es":"Se agotó el tiempo de espera de la solicitud.","fr":"Le délai de la requête est dépassé.","ar":"انتهت مهلة الطلب.","zh":"请求超时。","ko":"요청 시간이 초과되었습니다.","ja":"リクエストがタイムアウトしました。","de":"Zeitlimit der Anfrage überschritten.","it":"Tempo di attesa della richiesta scaduto.","tr":"İstek zaman aşımına uğradı.","pl":"Przekroczono czas oczekiwania na żądanie.","hi":"अनुरोध का समय समाप्त हो गया।","vi":"Yêu cầu đã hết thời gian chờ.","id":"Waktu tunggu permintaan habis."};
  dictionary["Начало по позиции видео"]={"en":"Use video position as start","kk":"Бейне орнын бастау ретінде алу","pt":"Usar posição do vídeo como início","es":"Usar posición del vídeo como inicio","fr":"Utiliser la position vidéo comme début","ar":"استخدام موضع الفيديو كبداية","zh":"将视频位置设为起点","ko":"동영상 위치를 시작점으로 사용","ja":"動画の位置を開始点にする","de":"Videoposition als Start verwenden","it":"Usa la posizione video come inizio","tr":"Video konumunu başlangıç yap","pl":"Użyj pozycji wideo jako początku","hi":"वीडियो की स्थिति को प्रारंभ बनाएं","vi":"Dùng vị trí video làm điểm bắt đầu","id":"Gunakan posisi video sebagai awal"};
  dictionary["Конец по позиции видео"]={"en":"Use video position as end","kk":"Бейне орнын аяқтау ретінде алу","pt":"Usar posição do vídeo como fim","es":"Usar posición del vídeo como fin","fr":"Utiliser la position vidéo comme fin","ar":"استخدام موضع الفيديو كنهاية","zh":"将视频位置设为终点","ko":"동영상 위치를 끝점으로 사용","ja":"動画の位置を終了点にする","de":"Videoposition als Ende verwenden","it":"Usa la posizione video come fine","tr":"Video konumunu bitiş yap","pl":"Użyj pozycji wideo jako końca","hi":"वीडियो की स्थिति को अंत बनाएं","vi":"Dùng vị trí video làm điểm kết thúc","id":"Gunakan posisi video sebagai akhir"};
  dictionary["Вставить в позицию курсора"]={"en":"Insert at cursor","kk":"Меңзер орнына енгізу","pt":"Inserir no cursor","es":"Insertar en el cursor","fr":"Insérer au curseur","ar":"إدراج عند المؤشر","zh":"在光标处插入","ko":"커서 위치에 삽입","ja":"カーソル位置に挿入","de":"An Cursorposition einfügen","it":"Inserisci al cursore","tr":"İmleç konumuna ekle","pl":"Wstaw w miejscu kursora","hi":"कर्सर पर डालें","vi":"Chèn tại con trỏ","id":"Sisipkan di kursor"};
  dictionary["Ввести реплику вручную"]={"en":"Type a reply","kk":"Жауапты қолмен енгізу","pt":"Digitar uma resposta","es":"Escribir una respuesta","fr":"Saisir une réponse","ar":"كتابة رد","zh":"手动输入回复","ko":"답변 직접 입력","ja":"返信を入力する","de":"Antwort eingeben","it":"Digita una risposta","tr":"Yanıt yaz","pl":"Wpisz odpowiedź","hi":"जवाब टाइप करें","vi":"Nhập câu trả lời","id":"Ketik balasan"};
  dictionary["Озвучивать ответы автоматически"]={"en":"Read replies aloud automatically","kk":"Жауаптарды автоматты дыбыстау","pt":"Ler respostas em voz alta automaticamente","es":"Leer respuestas en voz alta automáticamente","fr":"Lire les réponses à voix haute automatiquement","ar":"قراءة الردود بصوت عالٍ تلقائيًا","zh":"自动朗读回复","ko":"답변 자동으로 읽기","ja":"返信を自動で読み上げる","de":"Antworten automatisch vorlesen","it":"Leggi automaticamente le risposte ad alta voce","tr":"Yanıtları otomatik seslendir","pl":"Automatycznie czytaj odpowiedzi na głos","hi":"जवाब अपने आप पढ़कर सुनाएं","vi":"Tự động đọc câu trả lời","id":"Bacakan balasan secara otomatis"};
  dictionary["Расшифровка звука видео"]={"en":"Video audio transcript","kk":"Бейне дыбысының мәтіні","pt":"Transcrição do áudio do vídeo","es":"Transcripción del audio del vídeo","fr":"Transcription audio de la vidéo","ar":"تفريغ صوت الفيديو","zh":"视频音频转录","ko":"동영상 음성 텍스트","ja":"動画音声の文字起こし","de":"Video-Audiotranskript","it":"Trascrizione audio del video","tr":"Video ses dökümü","pl":"Transkrypcja dźwięku wideo","hi":"वीडियो ऑडियो प्रतिलेख","vi":"Bản chép lời âm thanh video","id":"Transkrip audio video"};
  dictionary["Объединённый результат"]={"en":"Combined result","kk":"Біріктірілген нәтиже","pt":"Resultado combinado","es":"Resultado combinado","fr":"Résultat combiné","ar":"النتيجة المدمجة","zh":"合并结果","ko":"통합 결과","ja":"統合結果","de":"Kombiniertes Ergebnis","it":"Risultato combinato","tr":"Birleştirilmiş sonuç","pl":"Połączony wynik","hi":"संयुक्त परिणाम","vi":"Kết quả kết hợp","id":"Hasil gabungan"};
  dictionary["Расшифровка звука видео получена."]={"en":"Video audio transcript received.","kk":"Бейне дыбысының мәтіні алынды."};
  dictionary["Подготовьте текст для TXT, Word или PDF. Для Excel и CSV выберите формат исходной таблицы. PDF сохраняет внешний вид страниц и текстовый слой для поиска и копирования."]={"en":"Enter text for TXT, Word or PDF. For Excel and CSV, choose the source table format. PDF preserves the appearance of pages and a text layer for searching and copying.","kk":"TXT, Word немесе PDF үшін мәтін енгізіңіз. Excel және CSV үшін бастапқы кесте пішімін таңдаңыз. PDF бет көрінісін және іздеу мен көшіруге арналған мәтін қабатын сақтайды.","pt":"Introduza texto para TXT, Word ou PDF. Para Excel e CSV, escolha o formato da tabela de origem. O PDF preserva a aparência das páginas e uma camada de texto para pesquisa e cópia.","es":"Introduce texto para TXT, Word o PDF. Para Excel y CSV, elige el formato de la tabla de origen. El PDF conserva el aspecto de las páginas y una capa de texto para buscar y copiar.","fr":"Saisissez du texte pour TXT, Word ou PDF. Pour Excel et CSV, choisissez le format du tableau source. Le PDF conserve l’apparence des pages et une couche de texte pour la recherche et la copie.","ar":"أدخل النص لتنسيق TXT أو Word أو PDF. اختر تنسيق الجدول المصدر لـ Excel وCSV. يحتفظ PDF بمظهر الصفحات وطبقة نص للبحث والنسخ.","zh":"输入 TXT、Word 或 PDF 文本。对于 Excel 和 CSV，请选择源表格格式。PDF 保留页面外观以及用于搜索和复制的文本层。","ko":"TXT, Word 또는 PDF용 텍스트를 입력하세요. Excel과 CSV는 원본 표 형식을 선택하세요. PDF는 페이지 모양과 검색 및 복사용 텍스트 레이어를 유지합니다.","ja":"TXT、Word、PDF 用のテキストを入力します。Excel と CSV では元の表形式を選択します。PDF はページの外観と検索・コピー用のテキスト層を保持します。","de":"Geben Sie Text für TXT, Word oder PDF ein. Wählen Sie für Excel und CSV das Quelltabellenformat. PDF behält das Seitenbild und eine Textebene zum Suchen und Kopieren bei.","it":"Inserisci il testo per TXT, Word o PDF. Per Excel e CSV, scegli il formato della tabella di origine. Il PDF conserva l’aspetto delle pagine e un livello di testo per la ricerca e la copia.","tr":"TXT, Word veya PDF için metin girin. Excel ve CSV için kaynak tablo biçimini seçin. PDF sayfa görünümünü ve arama ile kopyalama için metin katmanını korur.","pl":"Wprowadź tekst dla TXT, Word lub PDF. Dla Excel i CSV wybierz format tabeli źródłowej. PDF zachowuje wygląd stron i warstwę tekstową do wyszukiwania i kopiowania.","hi":"TXT, Word या PDF के लिए टेक्स्ट दर्ज करें। Excel और CSV के लिए स्रोत तालिका का प्रारूप चुनें। PDF पृष्ठों का रूप और खोजने व कॉपी करने की टेक्स्ट परत सुरक्षित रखता है।","vi":"Nhập văn bản cho TXT, Word hoặc PDF. Với Excel và CSV, chọn định dạng bảng nguồn. PDF giữ nguyên giao diện trang và lớp văn bản để tìm kiếm, sao chép.","id":"Masukkan teks untuk TXT, Word, atau PDF. Untuk Excel dan CSV, pilih format tabel sumber. PDF mempertahankan tampilan halaman dan lapisan teks untuk pencarian serta penyalinan."};
  dictionary["Объединить анализ кадров и звук"]={"en":"Combine frame analysis and audio","kk":"Кадр талдауы мен дыбысты біріктіру","pt":"Combinar análise de quadros e áudio","es":"Combinar análisis de fotogramas y audio","fr":"Combiner analyse des images et audio","ar":"دمج تحليل الإطارات والصوت","zh":"合并帧分析和音频","ko":"프레임 분석과 오디오 결합","ja":"フレーム分析と音声を結合","de":"Bildanalyse und Audio zusammenführen","it":"Unisci analisi dei fotogrammi e audio","tr":"Kare analizi ve sesi birleştir","pl":"Połącz analizę klatek i dźwięku","hi":"फ़्रेम विश्लेषण और ऑडियो मिलाएँ","vi":"Kết hợp phân tích khung hình và âm thanh","id":"Gabungkan analisis bingkai dan audio"};
  dictionary["Анализ кадров"]={"en":"Frame analysis","kk":"Кадрларды талдау","pt":"Análise de quadros","es":"Análisis de fotogramas","fr":"Analyse des images","ar":"تحليل الإطارات","zh":"帧分析","ko":"프레임 분석","ja":"フレーム分析","de":"Bildanalyse","it":"Analisi dei fotogrammi","tr":"Kare analizi","pl":"Analiza klatek","hi":"फ़्रेम विश्लेषण","vi":"Phân tích khung hình","id":"Analisis bingkai"};
  dictionary["Результаты видео объединены."]={"en":"Video results combined.","kk":"Бейне нәтижелері біріктірілді.","pt":"Resultados do vídeo combinados.","es":"Resultados del vídeo combinados.","fr":"Résultats vidéo combinés.","ar":"تم دمج نتائج الفيديو.","zh":"视频结果已合并。","ko":"영상 결과가 결합되었습니다.","ja":"動画の結果を結合しました。","de":"Videoergebnisse zusammengeführt.","it":"Risultati video uniti.","tr":"Video sonuçları birleştirildi.","pl":"Połączono wyniki wideo.","hi":"वीडियो परिणाम मिला दिए गए।","vi":"Đã kết hợp kết quả video.","id":"Hasil video digabungkan."};
  dictionary["Некорректный PDF-файл."]={"en":"Invalid PDF file.","kk":"Жарамсыз PDF файлы.","pt":"Ficheiro PDF inválido.","es":"Archivo PDF no válido.","fr":"Fichier PDF non valide.","ar":"ملف PDF غير صالح.","zh":"无效的 PDF 文件。","ko":"잘못된 PDF 파일입니다.","ja":"無効な PDF ファイルです。","de":"Ungültige PDF-Datei.","it":"File PDF non valido.","tr":"Geçersiz PDF dosyası.","pl":"Nieprawidłowy plik PDF.","hi":"अमान्य PDF फ़ाइल।","vi":"Tệp PDF không hợp lệ.","id":"Berkas PDF tidak valid."};
  dictionary["Ожидается разрешение на использование микрофона."]={"en":"Waiting for microphone permission.","kk":"Микрофонға рұқсат күтілуде.","pt":"A aguardar autorização do microfone.","es":"Esperando permiso del micrófono.","fr":"En attente de l’autorisation du microphone.","ar":"في انتظار إذن استخدام الميكروفون.","zh":"正在等待麦克风权限。","ko":"마이크 권한을 기다리는 중입니다.","ja":"マイクの許可を待っています。","de":"Warte auf Mikrofonberechtigung.","it":"In attesa del permesso del microfono.","tr":"Mikrofon izni bekleniyor.","pl":"Oczekiwanie na zgodę na mikrofon.","hi":"माइक्रोफ़ोन की अनुमति की प्रतीक्षा है।","vi":"Đang chờ quyền sử dụng micrô.","id":"Menunggu izin mikrofon."};
  dictionary["Файл прочитан. Проверьте текст перед вставкой."]={"en":"File read. Review the text before inserting.","kk":"Файл оқылды. Кірістірмес бұрын мәтінді тексеріңіз.","pt":"Ficheiro lido. Reveja o texto antes de inserir.","es":"Archivo leído. Revisa el texto antes de insertarlo.","fr":"Fichier lu. Vérifiez le texte avant insertion.","ar":"تمت قراءة الملف. راجع النص قبل إدراجه.","zh":"文件已读取。插入前请检查文本。","ko":"파일을 읽었습니다. 삽입 전에 텍스트를 확인하세요.","ja":"ファイルを読み込みました。挿入前にテキストを確認してください。","de":"Datei gelesen. Prüfen Sie den Text vor dem Einfügen.","it":"File letto. Controlla il testo prima di inserirlo.","tr":"Dosya okundu. Eklemeden önce metni kontrol edin.","pl":"Plik odczytano. Sprawdź tekst przed wstawieniem.","hi":"फ़ाइल पढ़ ली गई। डालने से पहले पाठ जाँचें।","vi":"Đã đọc tệp. Kiểm tra văn bản trước khi chèn.","id":"Berkas dibaca. Periksa teks sebelum menyisipkan."};
  dictionary["Начало фрагмента (секунды)"]={"en":"Start of clip (seconds)","kk":"Үзіндінің басы (секунд)","pt":"Início do trecho (segundos)","es":"Inicio del fragmento (segundos)","fr":"Début du fragment (secondes)","ar":"بداية المقطع (ثوانٍ)","zh":"片段开始（秒）","ko":"구간 시작(초)","ja":"区間の開始（秒）","de":"Abschnittsbeginn (Sekunden)","it":"Inizio del segmento (secondi)","tr":"Bölüm başlangıcı (saniye)","pl":"Początek fragmentu (sekundy)","hi":"खंड की शुरुआत (सेकंड)","vi":"Đầu đoạn (giây)","id":"Awal cuplikan (detik)"};
  dictionary["Конец фрагмента (секунды)"]={"en":"End of clip (seconds)","kk":"Үзіндінің соңы (секунд)","pt":"Fim do trecho (segundos)","es":"Fin del fragmento (segundos)","fr":"Fin du fragment (secondes)","ar":"نهاية المقطع (ثوانٍ)","zh":"片段结束（秒）","ko":"구간 끝(초)","ja":"区間の終了（秒）","de":"Abschnittsende (Sekunden)","it":"Fine del segmento (secondi)","tr":"Bölüm sonu (saniye)","pl":"Koniec fragmentu (sekundy)","hi":"खंड का अंत (सेकंड)","vi":"Cuối đoạn (giây)","id":"Akhir cuplikan (detik)"};
  dictionary["Подготовить кадры фрагмента"]={"en":"Prepare clip frames","kk":"Үзінді кадрларын дайындау","pt":"Preparar quadros do trecho","es":"Preparar fotogramas del fragmento","fr":"Préparer les images du fragment","ar":"إعداد إطارات المقطع","zh":"准备片段帧","ko":"구간 프레임 준비","ja":"区間のフレームを準備","de":"Abschnittsbilder vorbereiten","it":"Prepara fotogrammi del segmento","tr":"Bölüm karelerini hazırla","pl":"Przygotuj klatki fragmentu","hi":"खंड के फ़्रेम तैयार करें","vi":"Chuẩn bị khung hình đoạn","id":"Siapkan bingkai cuplikan"};
  dictionary["Укажите корректный интервал видео."]={"en":"Enter a valid video interval.","kk":"Бейненің дұрыс аралығын көрсетіңіз.","pt":"Indique um intervalo de vídeo válido.","es":"Indica un intervalo de vídeo válido.","fr":"Indiquez un intervalle vidéo valide.","ar":"حدد نطاق فيديو صالحًا.","zh":"请输入有效的视频区间。","ko":"유효한 영상 구간을 입력하세요.","ja":"有効な動画区間を指定してください。","de":"Geben Sie einen gültigen Videoabschnitt an.","it":"Indica un intervallo video valido.","tr":"Geçerli bir video aralığı girin.","pl":"Podaj prawidłowy przedział filmu.","hi":"मान्य वीडियो अंतराल दर्ज करें।","vi":"Nhập khoảng video hợp lệ.","id":"Masukkan rentang video yang valid."};
  dictionary["Не удалось прочитать звуковую дорожку. Проверьте формат файла."]={"en":"Could not read the audio track. Check the file format.","kk":"Дыбыс жолын оқу мүмкін болмады. Файл пішімін тексеріңіз.","pt":"Não foi possível ler a faixa de áudio. Verifique o formato.","es":"No se pudo leer la pista de audio. Comprueba el formato.","fr":"Impossible de lire la piste audio. Vérifiez le format du fichier.","ar":"تعذرت قراءة المسار الصوتي. تحقق من تنسيق الملف.","zh":"无法读取音轨。请检查文件格式。","ko":"오디오 트랙을 읽을 수 없습니다. 파일 형식을 확인하세요.","ja":"音声トラックを読み込めません。ファイル形式を確認してください。","de":"Audiospur konnte nicht gelesen werden. Prüfen Sie das Dateiformat.","it":"Impossibile leggere la traccia audio. Verifica il formato.","tr":"Ses parçası okunamadı. Dosya biçimini kontrol edin.","pl":"Nie udało się odczytać ścieżki audio. Sprawdź format.","hi":"ऑडियो ट्रैक पढ़ा नहीं जा सका। फ़ाइल प्रारूप जाँचें।","vi":"Không thể đọc bản âm thanh. Kiểm tra định dạng tệp.","id":"Trek audio tidak dapat dibaca. Periksa format berkas."};
  dictionary["Не удалось подготовить аудио для распознавания."]={"en":"Could not prepare audio for transcription.","kk":"Дыбысты тануға дайындау мүмкін болмады.","pt":"Não foi possível preparar o áudio para transcrição.","es":"No se pudo preparar el audio para transcribir.","fr":"Impossible de préparer l’audio pour la transcription.","ar":"تعذر إعداد الصوت للتفريغ.","zh":"无法准备音频进行转录。","ko":"음성을 받아쓰기용으로 준비할 수 없습니다.","ja":"文字起こし用の音声を準備できません。","de":"Audio konnte nicht für die Transkription vorbereitet werden.","it":"Impossibile preparare l’audio per la trascrizione.","tr":"Ses metne dönüştürme için hazırlanamadı.","pl":"Nie udało się przygotować dźwięku do transkrypcji.","hi":"ऑडियो को लिप्यंतरण के लिए तैयार नहीं किया जा सका।","vi":"Không thể chuẩn bị âm thanh để chép lời.","id":"Audio tidak dapat disiapkan untuk transkripsi."};
  dictionary["Обработка аудио не поддерживается."]={"en":"Audio processing is not supported.","kk":"Дыбысты өңдеуге қолдау көрсетілмейді.","pt":"O processamento de áudio não é suportado.","es":"No se admite el procesamiento de audio.","fr":"Le traitement audio n’est pas pris en charge.","ar":"معالجة الصوت غير مدعومة.","zh":"不支持音频处理。","ko":"오디오 처리가 지원되지 않습니다.","ja":"音声処理はサポートされていません。","de":"Audioverarbeitung wird nicht unterstützt.","it":"Elaborazione audio non supportata.","tr":"Ses işleme desteklenmiyor.","pl":"Przetwarzanie dźwięku nie jest obsługiwane.","hi":"ऑडियो प्रोसेसिंग समर्थित नहीं है।","vi":"Không hỗ trợ xử lý âm thanh.","id":"Pemrosesan audio tidak didukung."};
  dictionary["Видео до 25 МБ и 120 секунд: выберите интервал для шести кадров. Звук утверждённого интервала до 60 секунд можно отдельно распознать через Whisper, если видео до 8 МБ. Только подтверждённые кадры или звук отправляются ИИ."]={"en":"Video up to 25 MB and 120 seconds: select an interval for six frames. Audio from the approved interval up to 60 seconds can be transcribed separately by Whisper for videos up to 8 MB. Only approved frames or audio are sent to AI.","kk":"25 МБ және 120 секундқа дейінгі бейне: алты кадр үшін аралықты таңдаңыз. Бейне 8 МБ-тан аспаса, 60 секундқа дейінгі расталған аралықтың дыбысын Whisper бөлек тани алады. Тек расталған кадрлар немесе дыбыс ЖИ-ге жіберіледі.","pt":"Vídeo até 25 MB e 120 segundos: selecione um intervalo para seis quadros. O áudio do intervalo aprovado até 60 segundos pode ser transcrito pelo Whisper em vídeos até 8 MB. Só quadros ou áudio aprovados são enviados à IA.","es":"Vídeo de hasta 25 MB y 120 segundos: selecciona un intervalo para seis fotogramas. Whisper puede transcribir por separado el audio del intervalo aprobado de hasta 60 segundos en vídeos de hasta 8 MB. Solo se envían a la IA los fotogramas o el audio aprobados.","fr":"Vidéo jusqu’à 25 Mo et 120 secondes : choisissez un intervalle pour six images. Whisper peut transcrire séparément le son de l’intervalle validé (60 secondes maximum) pour les vidéos de 8 Mo maximum. Seuls les images ou le son validés sont envoyés à l’IA.","ar":"فيديو حتى 25 ميغابايت و120 ثانية: اختر نطاقًا لستة إطارات. يمكن لـ Whisper تفريغ صوت النطاق المؤكد حتى 60 ثانية لفيديو لا يتجاوز 8 ميغابايت. لا تُرسل للذكاء الاصطناعي إلا الإطارات أو الصوت المؤكد.","zh":"视频最多 25 MB、120 秒：选择六帧的时间范围。对于最多 8 MB 的视频，Whisper 可单独转录已确认范围内最多 60 秒的音频。仅将确认的帧或音频发送给 AI。","ko":"최대 25MB, 120초 영상: 여섯 프레임의 구간을 선택하세요. 8MB 이하 영상은 승인된 최대 60초 구간의 음성을 Whisper로 별도 변환할 수 있습니다. 승인한 프레임이나 음성만 AI에 전송됩니다.","ja":"最大25 MB、120秒の動画：6フレームの区間を選択します。8 MB以下の動画では承認した最大60秒の区間の音声をWhisperで個別に文字起こしできます。承認したフレームまたは音声だけがAIに送信されます。","de":"Video bis 25 MB und 120 Sekunden: Wählen Sie einen Abschnitt für sechs Bilder. Bei Videos bis 8 MB kann Whisper den bestätigten Tonabschnitt bis 60 Sekunden separat transkribieren. Nur bestätigte Bilder oder Audiodaten werden an die KI gesendet.","it":"Video fino a 25 MB e 120 secondi: scegli un intervallo per sei fotogrammi. Whisper può trascrivere separatamente l’audio dell’intervallo approvato fino a 60 secondi per video fino a 8 MB. Solo fotogrammi o audio approvati vengono inviati all’IA.","tr":"25 MB ve 120 saniyeye kadar video: altı kare için aralık seçin. 8 MB’a kadar videolarda onaylı 60 saniyelik aralığın sesi Whisper ile ayrı yazıya dökülebilir. Yalnızca onaylanan kareler veya ses yapay zekâya gönderilir.","pl":"Film do 25 MB i 120 sekund: wybierz przedział dla sześciu klatek. Whisper może osobno przepisać dźwięk zatwierdzonego przedziału do 60 sekund w filmie do 8 MB. Do AI trafiają tylko zatwierdzone klatki lub dźwięk.","hi":"25 MB और 120 सेकंड तक का वीडियो: छह फ़्रेमों का अंतराल चुनें। 8 MB तक के वीडियो के स्वीकृत 60 सेकंड तक के अंतराल की आवाज़ Whisper से अलग लिखी जा सकती है। केवल स्वीकृत फ़्रेम या ऑडियो AI को भेजे जाते हैं।","vi":"Video tối đa 25 MB và 120 giây: chọn khoảng thời gian cho sáu khung hình. Whisper có thể chép riêng âm thanh của khoảng đã duyệt tối đa 60 giây đối với video tối đa 8 MB. Chỉ khung hình hoặc âm thanh đã duyệt được gửi tới AI.","id":"Video hingga 25 MB dan 120 detik: pilih rentang enam bingkai. Audio rentang yang disetujui hingga 60 detik dapat ditranskripsi terpisah oleh Whisper untuk video hingga 8 MB. Hanya bingkai atau audio yang disetujui dikirim ke AI."};
  dictionary["Распознать звук фрагмента"]={"en":"Transcribe clip audio","kk":"Үзіндінің дыбысын тану","pt":"Transcrever áudio do trecho","es":"Transcribir audio del fragmento","fr":"Transcrire le son du fragment","ar":"تفريغ صوت المقطع","zh":"转录片段音频","ko":"구간 음성 변환","ja":"区間の音声を文字起こし","de":"Abschnittston transkribieren","it":"Trascrivi audio del segmento","tr":"Bölüm sesini yazıya dök","pl":"Przepisz dźwięk fragmentu","hi":"खंड का ऑडियो लिखें","vi":"Chép lời đoạn âm thanh","id":"Transkripsi audio cuplikan"};
  dictionary["Язык распознавания"]={"en":"Recognition language","kk":"Сөйлеуді тану тілі","pt":"Idioma de reconhecimento","es":"Idioma de reconocimiento","fr":"Langue de reconnaissance","ar":"لغة التعرف على الكلام","zh":"语音识别语言","ko":"음성 인식 언어","ja":"音声認識言語","de":"Erkennungssprache","it":"Lingua di riconoscimento","tr":"Tanıma dili","pl":"Język rozpoznawania","hi":"वाक् पहचान की भाषा","vi":"Ngôn ngữ nhận dạng","id":"Bahasa pengenalan"};
  dictionary["Остановить и распознать"]={"en":"Stop and transcribe","kk":"Тоқтату және тану","pt":"Parar e transcrever","es":"Detener y transcribir","fr":"Arrêter et transcrire","ar":"إيقاف وتفريغ","zh":"停止并转录","ko":"중지 및 변환","ja":"停止して文字起こし","de":"Stoppen und transkribieren","it":"Ferma e trascrivi","tr":"Durdur ve yazıya dök","pl":"Zatrzymaj i przepisz","hi":"रोकें और लिप्यंतरण करें","vi":"Dừng và chép lời","id":"Hentikan dan transkripsi"};
  dictionary["Прочитать файл"]={"en":"Read file","kk":"Файлды оқу","pt":"Ler ficheiro","es":"Leer archivo","fr":"Lire le fichier","ar":"قراءة الملف","zh":"读取文件","ko":"파일 읽기","ja":"ファイルを読み込む","de":"Datei lesen","it":"Leggi file","tr":"Dosyayı oku","pl":"Odczytaj plik","hi":"फ़ाइल पढ़ें","vi":"Đọc tệp","id":"Baca berkas"};
  dictionary["Вставить в сообщение"]={"en":"Insert into message","kk":"Хабарға енгізу"};
  dictionary["Текст документа"]={"en":"Document text","kk":"Құжат мәтіні"};
  dictionary["Формат файла"]={"en":"File format","kk":"Файл пішімі"};
  dictionary["Файл подготовлен."]={"en":"File prepared.","kk":"Файл дайын."};
  dictionary["Подготовьте текст для TXT или Word. Для Excel и CSV разделяйте столбцы табуляцией, строки переносом. PDF пока не поддерживается."]={"en":"Enter text for TXT or Word. For Excel and CSV, separate columns by tabs and rows by newlines. PDF is not yet supported.","kk":"TXT немесе Word үшін мәтін енгізіңіз. Excel және CSV үшін бағандарды табуляциямен, жолдарды жаңа жолмен бөліңіз. PDF әзірше қолжетімсіз."};
  dictionary["Озвучивание ответов"]={"en":"Read answers aloud","kk":"Жауаптарды дыбыстау"};
  dictionary["Озвучивание использует только локальные голоса устройства. Выберите голос и нажмите воспроизведение."]={"en":"Speech uses only local device voices. Select a voice and press play.","kk":"Дыбыстау тек құрылғының жергілікті дауыстарын пайдаланады. Дауысты таңдап, ойнатуды басыңыз."};
  dictionary["Текст для озвучивания"]={"en":"Text to speak","kk":"Дыбысталатын мәтін"};
  dictionary["Голос"]={"en":"Voice","kk":"Дауыс"};
  dictionary["Воспроизвести"]={"en":"Play","kk":"Ойнату"};
  dictionary["Локальные голоса недоступны."]={"en":"Local voices are unavailable.","kk":"Жергілікті дауыстар қолжетімсіз."};
  dictionary["Озвучивание завершено."]={"en":"Speech finished.","kk":"Дыбыстау аяқталды."};
  dictionary["Озвучивание остановлено."]={"en":"Speech stopped.","kk":"Дыбыстау тоқтатылды."};
  dictionary["Воспроизведение..."]={"en":"Playing...","kk":"Ойнатылуда..."};
  dictionary["Не удалось озвучить текст."]={"en":"Could not speak the text.","kk":"Мәтінді дыбыстау мүмкін болмады."};
  dictionary["Некорректный или неподдерживаемый файл DOCX."]={"en":"Invalid or unsupported DOCX file.","kk":"Жарамсыз немесе қолдау көрсетілмейтін DOCX файлы.","pt":"Ficheiro DOCX inválido ou não suportado.","es":"Archivo DOCX no válido o no compatible.","fr":"Fichier DOCX invalide ou non pris en charge.","ar":"ملف DOCX غير صالح أو غير مدعوم.","zh":"DOCX 文件无效或不受支持。","ko":"잘못되었거나 지원하지 않는 DOCX 파일입니다.","ja":"無効または未対応のDOCXファイルです。","de":"Ungültige oder nicht unterstützte DOCX-Datei.","it":"File DOCX non valido o non supportato.","tr":"Geçersiz veya desteklenmeyen DOCX dosyası.","pl":"Nieprawidłowy lub nieobsługiwany plik DOCX.","hi":"अमान्य या असमर्थित DOCX फ़ाइल।","vi":"Tệp DOCX không hợp lệ hoặc không được hỗ trợ.","id":"Berkas DOCX tidak valid atau tidak didukung."};
  dictionary["Прикреплённая фотография"]={"en":"Attached photo","kk":"Тіркелген фотосурет"};
  dictionary["Результат"]={"en":"Result","kk":"Нәтиже"};
  dictionary["Описание изображения"]={"en":"Image description","kk":"Сурет сипаттамасы"};
  dictionary["Вопрос по изображению"]={"en":"Question about image","kk":"Сурет туралы сұрақ"};
  dictionary["Истекло время ожидания разрешения микрофона."]={"en":"Microphone permission timed out.","kk":"Микрофон рұқсатын күту уақыты аяқталды.","pt":"Tempo de espera da permissão do microfone esgotado.","es":"Se agotó el tiempo de espera del permiso del micrófono.","fr":"Délai d’autorisation du microphone dépassé.","ar":"انتهت مهلة إذن الميكروفون.","zh":"等待麦克风权限超时。","ko":"마이크 권한 대기 시간이 초과되었습니다.","ja":"マイクの許可待ちがタイムアウトしました。","de":"Zeitlimit für Mikrofonberechtigung erreicht.","it":"Tempo di attesa del permesso microfono scaduto.","tr":"Mikrofon izni zaman aşımına uğradı.","pl":"Upłynął czas oczekiwania na dostęp do mikrofonu.","hi":"माइक्रोफ़ोन अनुमति का समय समाप्त हुआ।","vi":"Hết thời gian chờ quyền micrô.","id":"Waktu tunggu izin mikrofon habis."};
  dictionary["Микрофон отключён. Запись не отправлена."]={"en":"Microphone disconnected. Recording was not sent.","kk":"Микрофон ажыратылды. Жазба жіберілмеді.","pt":"Microfone desconectado. Gravação não enviada.","es":"Micrófono desconectado. Grabación no enviada.","fr":"Microphone déconnecté. Enregistrement non envoyé.","ar":"تم فصل الميكروفون. لم يُرسل التسجيل.","zh":"麦克风已断开。录音未发送。","ko":"마이크 연결이 끊겼습니다. 녹음이 전송되지 않았습니다.","ja":"マイクが切断されました。録音は送信されていません。","de":"Mikrofon getrennt. Aufnahme nicht gesendet.","it":"Microfono disconnesso. Registrazione non inviata.","tr":"Mikrofon bağlantısı kesildi. Kayıt gönderilmedi.","pl":"Mikrofon odłączony. Nagrania nie wysłano.","hi":"माइक्रोफ़ोन डिस्कनेक्ट हुआ। रिकॉर्डिंग नहीं भेजी गई।","vi":"Micrô bị ngắt kết nối. Bản ghi chưa được gửi.","id":"Mikrofon terputus. Rekaman tidak dikirim."};
  dictionary["Распознавание речи..."]={"en":"Transcribing speech...","kk":"Сөйлеуді мәтінге айналдыру..."};
  dictionary["Лимит распознавания исчерпан. Попробуйте позже."]={"en":"Transcription limit reached. Try again later.","kk":"Сөйлеуді тану лимиті таусылды. Кейінірек қайталаңыз."};
  dictionary["Не удалось распознать речь."]={"en":"Could not transcribe speech.","kk":"Сөйлеуді тану мүмкін болмады."};
  dictionary["Черновик изменился. Запись не вставлена."]={"en":"Draft changed. Recording was not inserted.","kk":"Нобай өзгерді. Жазба енгізілмеді."};
  dictionary["Микрофон недоступен."]={"en":"Microphone unavailable.","kk":"Микрофон қолжетімсіз."};
  dictionary["Начать запись"]={"en":"Start recording","kk":"Жазуды бастау"};
  dictionary["Остановить запись"]={"en":"Stop recording","kk":"Жазуды тоқтату"};
  dictionary["Распознать"]={"en":"Transcribe","kk":"Мәтінге айналдыру"};
  dictionary["Отменить запрос"]={"en":"Cancel request","kk":"Сұрауды тоқтату"};
  dictionary["Обработка..."]={"en":"Processing...","kk":"Өңделуде..."};
  dictionary["Изображение получено."]={"en":"Image received.","kk":"Сурет алынды."};
  dictionary["TXT, CSV, MD и DOCX читаются локально. PDF до 2 МБ отправляется в Cloudflare после нажатия «Прочитать файл». Сканы и старый DOC пока не поддерживаются."]={"en":"TXT, CSV, MD and DOCX are read locally. PDFs up to 2 MB are sent to Cloudflare when you press Read file. Scans and legacy DOC are not yet supported.","kk":"TXT, CSV, MD және DOCX жергілікті оқылады. 2 МБ дейінгі PDF «Файлды оқу» түймесін басқанда Cloudflare қызметіне жіберіледі. Сканерленген құжаттар мен ескі DOC әзірше қолжетімсіз."};
  dictionary["Мультимедиа в этой переписке"]={"en":"Media in this chat","kk":"Осы чаттағы мультимедиа"};
  dictionary["Сохранить в переписке"]={"en":"Save to chat","kk":"Чатта сақтау"};
  dictionary["Удалить результат"]={"en":"Delete result","kk":"Нәтижені жою"};
  dictionary["Изображение скачивается отдельно."]={"en":"Download the image separately.","kk":"Суретті бөлек жүктеңіз."};
  dictionary["Озвучить ответ"]={"en":"Read answer aloud","kk":"Жауапты дыбыстау"};
  dictionary["Сначала отправьте или очистите черновик."]={"en":"Send or clear the draft first.","kk":"Алдымен нобайды жіберіңіз немесе тазалаңыз."};
  dictionary["Лимит мультимедиа в этой вкладке. Удалите ненужные результаты."]={"en":"Media limit reached in this tab. Delete unwanted results.","kk":"Осы қойындыдағы мультимедиа шегіне жеттіңіз. Қажетсіз нәтижелерді жойыңыз."};
  dictionary["Не удалось сохранить результат в этой переписке."]={"en":"Could not save the result in this chat.","kk":"Нәтижені осы чатта сақтау мүмкін болмады."};
  dictionary["PDF должен быть не больше 2 МБ."]={"en":"PDF must be no larger than 2 MB.","kk":"PDF көлемі 2 МБ-тан аспауы тиіс."};
  dictionary["В PDF нет извлекаемого текста. Для сканов требуется распознавание."]={"en":"No extractable text in the PDF. Scans need OCR.","kk":"PDF файлында алынатын мәтін жоқ. Сканерлерді тану қажет."};
  dictionary["Подготовьте текст для TXT, Word или PDF. Для Excel и CSV разделяйте столбцы табуляцией, строки переносом. PDF сохраняется как изображение страниц без выделяемого текста."]={"en":"Enter text for TXT, Word or PDF. Separate Excel and CSV columns with tabs and rows with newlines. PDF pages are images without selectable text.","kk":"TXT, Word немесе PDF үшін мәтін енгізіңіз. Excel және CSV бағандарын табуляциямен, жолдарын жаңа жолмен бөліңіз. PDF беттері мәтіні таңдалмайтын сурет түрінде сақталады."};
  dictionary["Создание PDF недоступно."]={"en":"PDF creation is unavailable.","kk":"PDF жасау қолжетімсіз."};
  dictionary["PDF ограничен 40 страницами. Разделите документ."]={"en":"PDF is limited to 40 pages. Split the document.","kk":"PDF 40 бетпен шектеледі. Құжатты бөліңіз."};
  dictionary["PDF превышает 20 МБ. Разделите документ."]={"en":"PDF exceeds 20 MB. Split the document.","kk":"PDF көлемі 20 МБ-тан асады. Құжатты бөліңіз."};
  dictionary["Создание PDF прервано."]={"en":"PDF creation interrupted.","kk":"PDF жасау тоқтатылды."};
  dictionary["Не удалось создать страницу PDF."]={"en":"Could not create the PDF page.","kk":"PDF бетін жасау мүмкін болмады."};
  dictionary["Строка слишком широкая для PDF."]={"en":"A line is too wide for PDF.","kk":"Жол PDF үшін тым кең."};
  dictionary["Открыть в редакторе"]={"en":"Open in editor","kk":"Өңдегіште ашу"};
  dictionary["Текст редактора"]={"en":"Editor text","kk":"Өңдегіш мәтіні"};
  dictionary["Текст редактора ограничен 100000 символами."]={"en":"Editor text is limited to 100,000 characters.","kk":"Өңдегіш мәтіні 100 000 таңбамен шектеледі."};
  dictionary["Лимит черновиков редактора в этой вкладке."]={"en":"Editor draft limit reached in this tab.","kk":"Осы қойындыдағы өңдегіш нобайларының шегіне жеттіңіз."};
  dictionary["Черновик хранится только в этой вкладке. Исходный ответ не изменяется."]={"en":"The draft stays in this tab only. The original answer remains unchanged.","kk":"Нобай тек осы қойындыда сақталады. Бастапқы жауап өзгермейді."};
  dictionary["Заменить черновик выбранным ответом"]={"en":"Replace draft with selected answer","kk":"Нобайды таңдалған жауаппен ауыстыру"};
  dictionary["Ответ загружен в редактор."]={"en":"Answer loaded into editor.","kk":"Жауап өңдегішке жүктелді."};
  dictionary["Текст добавлен в черновик сообщения."]={"en":"Text added to message draft.","kk":"Мәтін хабар нобайына қосылды."};
  dictionary["Разговор по очереди: запишите речь, распознайте её через Whisper, проверьте текст и отправьте GPT-OSS. Ответ озвучивается локальным голосом. История разговора удаляется при закрытии."]={"en":"Take turns: record speech, transcribe with Whisper, review the text and send it to GPT-OSS. Replies use a local voice. Closing deletes this voice conversation.","kk":"Кезекпен сөйлесіңіз: дауысты жазып, Whisper арқылы мәтінге айналдырып, тексеріп, GPT-OSS жүйесіне жіберіңіз. Жауап жергілікті дауыспен оқылады. Жапқанда әңгіме жойылады."};
  dictionary["Удалить запись"]={"en":"Discard recording","kk":"Жазбаны жою"};
  dictionary["Запись удалена."]={"en":"Recording discarded.","kk":"Жазба жойылды."};
  dictionary["Отправить реплику"]={"en":"Send turn","kk":"Репликаны жіберу"};
  dictionary["Остановить озвучивание"]={"en":"Stop speech","kk":"Дыбыстауды тоқтату"};
  dictionary["Повторить озвучивание"]={"en":"Replay speech","kk":"Қайта дыбыстау"};
  dictionary["Ответ получен. Локальные голоса недоступны."]={"en":"Reply received. Local voices unavailable.","kk":"Жауап алынды. Жергілікті дауыстар қолжетімсіз."};
  dictionary["Ответ слишком длинный для озвучивания. Прочитайте его в окне разговора."]={"en":"The reply is too long to speak. Read it in the conversation.","kk":"Жауап дыбыстауға тым ұзын. Оны әңгіме терезесінен оқыңыз."};
  dictionary["Некорректный или неполный ответ."]={"en":"Invalid or incomplete reply.","kk":"Жарамсыз немесе толық емес жауап."};
  dictionary["Ответ получен."]={"en":"Reply received.","kk":"Жауап алынды."};
  dictionary["Вы"]={"en":"You","kk":"Сіз"};
  dictionary["Запись готова. Нажмите «Распознать»."]={"en":"Recording ready. Press Transcribe.","kk":"Жазба дайын. «Мәтінге айналдыру» түймесін басыңыз."};
  dictionary["Запись пуста или слишком большая."]={"en":"Recording is empty or too large.","kk":"Жазба бос немесе тым үлкен."};
  dictionary["Идёт запись..."]={"en":"Recording...","kk":"Жазылуда..."};
  dictionary["Нет доступа к микрофону."]={"en":"Microphone access denied.","kk":"Микрофонға қолжетімсіз."};
  dictionary["Не удалось записать аудио."]={"en":"Could not record audio.","kk":"Аудионы жазу мүмкін болмады."};
  dictionary["Выберите локальный голос и текст до 12000 символов."]={"en":"Select a local voice and text up to 12,000 characters.","kk":"Жергілікті дауыс пен 12 000 таңбаға дейінгі мәтінді таңдаңыз."};
  dictionary["Здесь находятся изображения, сохранённые в переписках этой вкладки. Скачивание не запускает генерацию."]={"en":"Images saved in chats in this tab. Downloading does not start generation.","kk":"Осы қойындыдағы чаттарда сақталған суреттер. Жүктеу генерацияны бастамайды."};
  dictionary["Поиск изображений"]={"en":"Search images","kk":"Суреттерді іздеу"};
  dictionary["Изображения не найдены."]={"en":"No images found.","kk":"Суреттер табылмады."};
  dictionary["Нет сохранённых изображений. Сначала создайте изображение и сохраните его в переписке."]={"en":"No saved images. Generate an image and save it to a chat first.","kk":"Сақталған суреттер жоқ. Алдымен сурет жасап, чатқа сақтаңыз."};
  dictionary["Выберите видео до 25 МБ и 120 секунд. Шесть кадров извлекаются локально. Только после подтверждения они отправляются Gemma 4; звук и промежуточные события не анализируются."]={"en":"Choose a video up to 25 MB and 120 seconds. Six frames are extracted locally and sent to Gemma 4 only after confirmation. Audio and unsampled events are not analyzed.","kk":"25 МБ және 120 секундқа дейінгі видео таңдаңыз. Алты кадр жергілікті алынады, тек растаудан кейін Gemma 4 жүйесіне жіберіледі. Дыбыс пен аралық оқиғалар талданбайды."};
  dictionary["Выберите MP4, WebM или MOV до 25 МБ."]={"en":"Choose MP4, WebM or MOV up to 25 MB.","kk":"25 МБ дейінгі MP4, WebM немесе MOV таңдаңыз."};
  dictionary["Не удалось прочитать видео в этом браузере."]={"en":"Cannot read this video in this browser.","kk":"Бұл браузерде видео оқылмады."};
  dictionary["Видео не успело загрузиться."]={"en":"Video loading timed out.","kk":"Видео жүктеліп үлгермеді."};
  dictionary["Видео: до 120 секунд и 4096 × 4096."]={"en":"Video: up to 120 seconds and 4096 × 4096.","kk":"Видео: 120 секунд және 4096 × 4096 дейін."};
  dictionary["Извлечение кадров недоступно."]={"en":"Frame extraction unavailable.","kk":"Кадрларды алу қолжетімсіз."};
  dictionary["Не удалось подготовить кадры видео."]={"en":"Could not prepare video frames.","kk":"Видео кадрларын дайындау мүмкін болмады."};
  dictionary["Вопрос по видео"]={"en":"Question about the video","kk":"Видео туралы сұрақ"};
  dictionary["Извлекаю кадры видео..."]={"en":"Extracting video frames...","kk":"Видео кадрлары алынуда..."};
  dictionary["Кадры видео"]={"en":"Video frames","kk":"Видео кадрлары"};
  dictionary["Кадры готовы. Проверьте их перед отправкой."]={"en":"Frames ready. Review before sending.","kk":"Кадрлар дайын. Жібермес бұрын тексеріңіз."};
  dictionary["Сначала подготовьте кадры видео."]={"en":"Prepare video frames first.","kk":"Алдымен видео кадрларын дайындаңыз."};
  dictionary["Анализ выборочных кадров получен."]={"en":"Sampled-frame analysis received.","kk":"Таңдалған кадрлар талдауы алынды."};
  dictionary["Экспорт документа"]={"en":"Export document","kk":"Құжатты экспорттау"};
  Object.assign(dictionary["Поиск изображений"],{"pt":"Pesquisar imagens","es":"Buscar imágenes","fr":"Rechercher des images","ar":"البحث عن الصور","zh":"搜索图片","ko":"이미지 검색","ja":"画像を検索","de":"Bilder suchen","it":"Cerca immagini","tr":"Görselleri ara","pl":"Szukaj obrazów","hi":"चित्र खोजें","vi":"Tìm hình ảnh","id":"Cari gambar"});
  Object.assign(dictionary["Изображения не найдены."],{"pt":"Nenhuma imagem encontrada.","es":"No se encontraron imágenes.","fr":"Aucune image trouvée.","ar":"لم يتم العثور على صور.","zh":"未找到图片。","ko":"이미지를 찾을 수 없습니다.","ja":"画像が見つかりません。","de":"Keine Bilder gefunden.","it":"Nessuna immagine trovata.","tr":"Görsel bulunamadı.","pl":"Nie znaleziono obrazów.","hi":"कोई चित्र नहीं मिला।","vi":"Không tìm thấy hình ảnh.","id":"Tidak ada gambar ditemukan."});
  Object.assign(dictionary["Нет сохранённых изображений. Сначала создайте изображение и сохраните его в переписке."],{"pt":"Nenhuma imagem salva. Crie uma imagem e salve-a na conversa primeiro.","es":"No hay imágenes guardadas. Crea una imagen y guárdala en el chat primero.","fr":"Aucune image enregistrée. Créez une image et enregistrez-la d'abord dans la conversation.","ar":"لا توجد صور محفوظة. أنشئ صورة واحفظها في المحادثة أولاً.","zh":"没有已保存的图片。请先生成图片并保存到对话。","ko":"저장된 이미지가 없습니다. 먼저 이미지를 생성하고 채팅에 저장하세요.","ja":"保存された画像がありません。先に画像を生成してチャットに保存してください。","de":"Keine gespeicherten Bilder. Erstellen Sie zuerst ein Bild und speichern Sie es im Chat.","it":"Nessuna immagine salvata. Crea prima un'immagine e salvala nella chat.","tr":"Kaydedilmiş görsel yok. Önce bir görsel oluşturun ve sohbete kaydedin.","pl":"Brak zapisanych obrazów. Najpierw utwórz obraz i zapisz go w czacie.","hi":"कोई सहेजा गया चित्र नहीं है। पहले चित्र बनाकर चैट में सहेजें।","vi":"Không có hình ảnh đã lưu. Hãy tạo ảnh và lưu vào cuộc trò chuyện trước.","id":"Tidak ada gambar tersimpan. Buat gambar dan simpan ke chat terlebih dahulu."});
  Object.assign(dictionary["Здесь находятся изображения, сохранённые в переписках этой вкладки. Скачивание не запускает генерацию."],{"pt":"Imagens salvas nas conversas desta aba. Baixar não inicia a geração.","es":"Imágenes guardadas en los chats de esta pestaña. Descargar no inicia la generación.","fr":"Images enregistrées dans les conversations de cet onglet. Le téléchargement ne lance pas de génération.","ar":"الصور المحفوظة في محادثات علامة التبويب هذه. لا يبدأ التنزيل عملية الإنشاء.","zh":"此标签页对话中保存的图片。下载不会启动生成。","ko":"이 탭의 채팅에 저장된 이미지입니다. 다운로드는 생성을 시작하지 않습니다.","ja":"このタブのチャットに保存した画像です。ダウンロードしても生成は開始されません。","de":"In Chats dieses Tabs gespeicherte Bilder. Das Herunterladen startet keine Generierung.","it":"Immagini salvate nelle chat di questa scheda. Il download non avvia la generazione.","tr":"Bu sekmedeki sohbetlerde kaydedilen görseller. İndirme, üretimi başlatmaz.","pl":"Obrazy zapisane w czatach tej karty. Pobieranie nie uruchamia generowania.","hi":"इस टैब की चैट में सहेजे गए चित्र। डाउनलोड करने से नया चित्र नहीं बनता।","vi":"Hình ảnh lưu trong các cuộc trò chuyện của tab này. Tải xuống không bắt đầu tạo ảnh.","id":"Gambar yang disimpan dalam chat di tab ini. Mengunduh tidak memulai pembuatan gambar."});
  dictionary["Скачивание созданных изображений"]={"en":"Download generated images","kk":"Жасалған суреттерді жүктеп алу","pt":"Baixar imagens geradas","es":"Descargar imágenes generadas","fr":"Télécharger les images générées","ar":"تنزيل الصور المنشأة","zh":"下载生成的图片","ko":"생성된 이미지 다운로드","ja":"生成した画像をダウンロード","de":"Erstellte Bilder herunterladen","it":"Scarica immagini generate","tr":"Oluşturulan görselleri indir","pl":"Pobierz wygenerowane obrazy","hi":"बनाए गए चित्र डाउनलोड करें","vi":"Tải ảnh đã tạo","id":"Unduh gambar yang dibuat"};
  dictionary["Файл подготовлен."]={"en":"File prepared.","kk":"Файл дайын.","pt":"Arquivo preparado.","es":"Archivo preparado.","fr":"Fichier préparé.","ar":"تم تجهيز الملف.","zh":"文件已准备好。","ko":"파일이 준비되었습니다.","ja":"ファイルを準備しました。","de":"Datei vorbereitet.","it":"File preparato.","tr":"Dosya hazırlandı.","pl":"Plik przygotowany.","hi":"फ़ाइल तैयार है।","vi":"Tệp đã sẵn sàng.","id":"File siap."};
  dictionary["Результат"]={"en":"Result","kk":"Нәтиже","pt":"Resultado","es":"Resultado","fr":"Résultat","ar":"النتيجة","zh":"结果","ko":"결과","ja":"結果","de":"Ergebnis","it":"Risultato","tr":"Sonuç","pl":"Wynik","hi":"परिणाम","vi":"Kết quả","id":"Hasil"};
  dictionary["Редактор рядом с чатом"]={"en":"Side editor","kk":"Чат жанындағы өңдегіш","pt":"Editor lateral","es":"Editor lateral","fr":"Éditeur latéral","ar":"المحرر الجانبي","zh":"侧边编辑器","ko":"사이드 편집기","ja":"サイドエディター","de":"Seiteneditor","it":"Editor laterale","tr":"Yan düzenleyici","pl":"Edytor boczny","hi":"साइड एडिटर","vi":"Trình chỉnh sửa bên cạnh","id":"Editor samping"};
  dictionary["Добавить в редактор"]={"en":"Add to editor","kk":"Өңдегішке қосу","pt":"Adicionar ao editor","es":"Añadir al editor","fr":"Ajouter à l’éditeur","ar":"إضافة إلى المحرر","zh":"添加到编辑器","ko":"편집기에 추가","ja":"エディターに追加","de":"Zum Editor hinzufügen","it":"Aggiungi all’editor","tr":"Düzenleyiciye ekle","pl":"Dodaj do edytora","hi":"एडिटर में जोड़ें","vi":"Thêm vào trình chỉnh sửa","id":"Tambahkan ke editor"};
  dictionary["Текст результата должен содержать от 1 до 24000 символов."]={"en":"Result text must contain 1 to 24,000 characters.","kk":"Нәтиже мәтіні 1–24 000 таңбадан тұруы керек."};
  dictionary["Озвучить текст"]={"en":"Read text aloud","kk":"Мәтінді дыбыстау","pt":"Ler texto em voz alta","es":"Leer texto en voz alta","fr":"Lire le texte à voix haute","ar":"قراءة النص بصوت عالٍ","zh":"朗读文本","ko":"텍스트 읽어 주기","ja":"テキストを読み上げる","de":"Text vorlesen","it":"Leggi testo ad alta voce","tr":"Metni sesli oku","pl":"Przeczytaj tekst na głos","hi":"पाठ पढ़कर सुनाएँ","vi":"Đọc văn bản thành tiếng","id":"Bacakan teks"};
  dictionary["Текст документа превышает 24000 символов."]={"en":"Document text exceeds 24,000 characters.","kk":"Құжат мәтіні 24 000 таңбадан асады."};
  dictionary["Поддерживаются TXT, CSV и MD до 96 КБ."]={"en":"TXT, CSV and MD up to 96 KB are supported.","kk":"96 КБ дейінгі TXT, CSV және MD қолдау табады."};
  dictionary["Требуется непустой текст UTF-8 до 24000 символов."]={"en":"Non-empty UTF-8 text up to 24,000 characters is required.","kk":"24 000 таңбаға дейінгі бос емес UTF-8 мәтіні қажет.","pt":"É necessário texto UTF-8 não vazio até 24 000 caracteres.","es":"Se requiere texto UTF-8 no vacío de hasta 24 000 caracteres.","fr":"Un texte UTF-8 non vide de 24 000 caractères maximum est requis.","ar":"يلزم نص UTF-8 غير فارغ لا يتجاوز 24000 حرف.","zh":"需要非空 UTF-8 文本，最多 24000 字符。","ko":"24,000자 이하의 비어 있지 않은 UTF-8 텍스트가 필요합니다.","ja":"空でない24,000文字以内のUTF-8テキストが必要です。","de":"Nicht leerer UTF-8-Text mit bis zu 24.000 Zeichen erforderlich.","it":"È richiesto testo UTF-8 non vuoto fino a 24.000 caratteri.","tr":"24.000 karaktere kadar boş olmayan UTF-8 metni gerekir.","pl":"Wymagany jest niepusty tekst UTF-8 do 24 000 znaków.","hi":"24,000 वर्णों तक का गैर-रिक्त UTF-8 पाठ आवश्यक है।","vi":"Cần văn bản UTF-8 không rỗng tối đa 24.000 ký tự.","id":"Diperlukan teks UTF-8 tidak kosong hingga 24.000 karakter."};
  dictionary["Документ прочитан. Для длинного текста используйте редактор или сохранение в переписке."]={"en":"Document read. For long text, use the editor or save it in the chat.","kk":"Құжат оқылды. Ұзын мәтінді өңдегіште пайдаланыңыз немесе чатқа сақтаңыз.","pt":"Documento lido. Para texto longo, use o editor ou guarde na conversa.","es":"Documento leído. Para textos largos, usa el editor o guarda en el chat.","fr":"Document lu. Pour un texte long, utilisez l’éditeur ou enregistrez-le dans la conversation.","ar":"تمت قراءة المستند. للنص الطويل استخدم المحرر أو احفظه في المحادثة.","zh":"文档已读取。长文本请使用编辑器或保存到聊天。","ko":"문서를 읽었습니다. 긴 텍스트는 편집기를 사용하거나 채팅에 저장하세요.","ja":"文書を読み込みました。長文はエディターを使うかチャットに保存してください。","de":"Dokument gelesen. Nutzen Sie bei langen Texten den Editor oder speichern Sie im Chat.","it":"Documento letto. Per testi lunghi usa l’editor o salva nella chat.","tr":"Belge okundu. Uzun metin için düzenleyiciyi kullanın veya sohbete kaydedin.","pl":"Dokument odczytano. Przy długim tekście użyj edytora lub zapisz w czacie.","hi":"दस्तावेज़ पढ़ लिया गया। लंबे पाठ के लिए संपादक का उपयोग करें या चैट में सहेजें।","vi":"Đã đọc tài liệu. Với văn bản dài, dùng trình chỉnh sửa hoặc lưu vào cuộc trò chuyện.","id":"Dokumen dibaca. Untuk teks panjang, gunakan editor atau simpan di obrolan."};
  dictionary["Вставить выделенный текст"]={"en":"Insert selected text","kk":"Таңдалған мәтінді енгізу","pt":"Inserir texto selecionado","es":"Insertar texto seleccionado","fr":"Insérer le texte sélectionné","ar":"إدراج النص المحدد","zh":"插入所选文本","ko":"선택한 텍스트 삽입","ja":"選択したテキストを挿入","de":"Ausgewählten Text einfügen","it":"Inserisci testo selezionato","tr":"Seçili metni ekle","pl":"Wstaw zaznaczony tekst","hi":"चयनित पाठ डालें","vi":"Chèn văn bản đã chọn","id":"Sisipkan teks terpilih"};
  dictionary["Удалить выбранный файл"]={"en":"Remove selected file","kk":"Таңдалған файлды жою","pt":"Remover arquivo selecionado","es":"Quitar archivo seleccionado","fr":"Retirer le fichier sélectionné","ar":"إزالة الملف المحدد","zh":"移除所选文件","ko":"선택한 파일 제거","ja":"選択したファイルを削除","de":"Ausgewählte Datei entfernen","it":"Rimuovi file selezionato","tr":"Seçili dosyayı kaldır","pl":"Usuń wybrany plik","hi":"चयनित फ़ाइल हटाएँ","vi":"Xóa tệp đã chọn","id":"Hapus file terpilih"};
  dictionary["Выбранный файл удалён."]={"en":"Selected file removed.","kk":"Таңдалған файл жойылды.","pt":"Arquivo selecionado removido.","es":"Archivo seleccionado eliminado.","fr":"Fichier sélectionné retiré.","ar":"تمت إزالة الملف المحدد.","zh":"已移除所选文件。","ko":"선택한 파일이 제거되었습니다.","ja":"選択したファイルを削除しました。","de":"Ausgewählte Datei entfernt.","it":"File selezionato rimosso.","tr":"Seçili dosya kaldırıldı.","pl":"Wybrany plik usunięty.","hi":"चयनित फ़ाइल हटा दी गई।","vi":"Đã xóa tệp đã chọn.","id":"File terpilih dihapus."};
  dictionary["Озвучить выделенный текст"]={"en":"Read selected text aloud","kk":"Таңдалған мәтінді дыбыстау","pt":"Ler texto selecionado","es":"Leer texto seleccionado","fr":"Lire le texte sélectionné","ar":"قراءة النص المحدد","zh":"朗读所选文本","ko":"선택한 텍스트 읽기","ja":"選択したテキストを読み上げる","de":"Ausgewählten Text vorlesen","it":"Leggi testo selezionato","tr":"Seçili metni sesli oku","pl":"Odczytaj zaznaczony tekst","hi":"चयनित पाठ पढ़ें","vi":"Đọc văn bản đã chọn","id":"Bacakan teks terpilih"};
  dictionary["Озвучивание ответов"]={"en":"Read answers aloud","kk":"Жауаптарды дыбыстау","pt":"Ler respostas em voz alta","es":"Leer respuestas en voz alta","fr":"Lire les réponses à voix haute","ar":"قراءة الإجابات بصوت عالٍ","zh":"朗读回答","ko":"답변 읽어 주기","ja":"回答を読み上げる","de":"Antworten vorlesen","it":"Leggi risposte ad alta voce","tr":"Yanıtları sesli oku","pl":"Czytaj odpowiedzi na głos","hi":"उत्तर पढ़कर सुनाएँ","vi":"Đọc câu trả lời thành tiếng","id":"Bacakan jawaban"};
  dictionary["Голос"]={"en":"Voice","kk":"Дауыс","pt":"Voz","es":"Voz","fr":"Voix","ar":"الصوت","zh":"语音","ko":"음성","ja":"音声","de":"Stimme","it":"Voce","tr":"Ses","pl":"Głos","hi":"आवाज़","vi":"Giọng nói","id":"Suara"};
  dictionary["Воспроизвести"]={"en":"Play","kk":"Ойнату","pt":"Reproduzir","es":"Reproducir","fr":"Lire","ar":"تشغيل","zh":"播放","ko":"재생","ja":"再生","de":"Wiedergabe","it":"Riproduci","tr":"Oynat","pl":"Odtwórz","hi":"चलाएँ","vi":"Phát","id":"Putar"};
  dictionary["Текст для озвучивания"]={"en":"Text to speak","kk":"Дыбысталатын мәтін","pt":"Texto para leitura","es":"Texto para leer","fr":"Texte à lire","ar":"النص للقراءة","zh":"朗读文本","ko":"읽을 텍스트","ja":"読み上げるテキスト","de":"Vorzulesender Text","it":"Testo da leggere","tr":"Okunacak metin","pl":"Tekst do odczytania","hi":"पढ़ने के लिए पाठ","vi":"Văn bản cần đọc","id":"Teks untuk dibacakan"};
  dictionary["Локальные голоса недоступны."]={"en":"Local voices are unavailable.","kk":"Жергілікті дауыстар қолжетімсіз.","pt":"Vozes locais indisponíveis.","es":"No hay voces locales disponibles.","fr":"Les voix locales sont indisponibles.","ar":"الأصوات المحلية غير متاحة.","zh":"本地语音不可用。","ko":"로컬 음성을 사용할 수 없습니다.","ja":"ローカル音声が利用できません。","de":"Lokale Stimmen sind nicht verfügbar.","it":"Voci locali non disponibili.","tr":"Yerel sesler kullanılamıyor.","pl":"Głosy lokalne są niedostępne.","hi":"स्थानीय आवाज़ें उपलब्ध नहीं हैं।","vi":"Không có giọng nói cục bộ.","id":"Suara lokal tidak tersedia."};
  dictionary["Озвучивание завершено."]={"en":"Speech finished.","kk":"Дыбыстау аяқталды.","pt":"Leitura concluída.","es":"Lectura finalizada.","fr":"Lecture terminée.","ar":"اكتملت القراءة.","zh":"朗读完成。","ko":"읽기가 완료되었습니다.","ja":"読み上げが完了しました。","de":"Vorlesen abgeschlossen.","it":"Lettura completata.","tr":"Sesli okuma tamamlandı.","pl":"Odczytywanie zakończone.","hi":"पाठ पढ़ना पूरा हुआ।","vi":"Đã đọc xong.","id":"Pembacaan selesai."};
  dictionary["Озвучивание остановлено."]={"en":"Speech stopped.","kk":"Дыбыстау тоқтатылды.","pt":"Leitura interrompida.","es":"Lectura detenida.","fr":"Lecture arrêtée.","ar":"توقفت القراءة.","zh":"朗读已停止。","ko":"읽기가 중지되었습니다.","ja":"読み上げを停止しました。","de":"Vorlesen gestoppt.","it":"Lettura interrotta.","tr":"Sesli okuma durduruldu.","pl":"Odczytywanie zatrzymane.","hi":"पढ़ना रोक दिया गया।","vi":"Đã dừng đọc.","id":"Pembacaan dihentikan."};
  dictionary["Воспроизведение..."]={"en":"Playing...","kk":"Ойнатылуда...","pt":"Reproduzindo...","es":"Reproduciendo...","fr":"Lecture en cours...","ar":"جارٍ التشغيل...","zh":"正在播放...","ko":"재생 중...","ja":"再生中...","de":"Wiedergabe läuft...","it":"Riproduzione...","tr":"Oynatılıyor...","pl":"Odtwarzanie...","hi":"चल रहा है...","vi":"Đang phát...","id":"Memutar..."};
  dictionary["Не удалось озвучить текст."]={"en":"Could not speak the text.","kk":"Мәтінді дыбыстау мүмкін болмады.","pt":"Não foi possível ler o texto.","es":"No se pudo leer el texto.","fr":"Impossible de lire le texte.","ar":"تعذرت قراءة النص.","zh":"无法朗读文本。","ko":"텍스트를 읽을 수 없습니다.","ja":"テキストを読み上げられませんでした。","de":"Text konnte nicht vorgelesen werden.","it":"Impossibile leggere il testo.","tr":"Metin sesli okunamadı.","pl":"Nie udało się odczytać tekstu.","hi":"पाठ नहीं पढ़ा जा सका।","vi":"Không thể đọc văn bản.","id":"Teks tidak dapat dibacakan."};
  dictionary["Озвучивание использует только локальные голоса устройства. Выберите голос и нажмите воспроизведение."]={"en":"Speech uses only local device voices. Select a voice and press play.","kk":"Дыбыстау тек құрылғының жергілікті дауыстарын пайдаланады. Дауысты таңдап, ойнатуды басыңыз.","pt":"A leitura usa apenas vozes locais do dispositivo. Selecione uma voz e reproduza.","es":"La lectura usa solo voces locales del dispositivo. Elige una voz y pulsa reproducir.","fr":"La lecture utilise uniquement les voix locales de l’appareil. Choisissez une voix et lancez la lecture.","ar":"تستخدم القراءة أصوات الجهاز المحلية فقط. اختر صوتًا واضغط تشغيل.","zh":"朗读仅使用设备本地语音。选择语音并播放。","ko":"읽기는 기기의 로컬 음성만 사용합니다. 음성을 선택하고 재생하세요.","ja":"端末のローカル音声のみを使用します。音声を選んで再生してください。","de":"Es werden nur lokale Gerätestimmen verwendet. Wählen Sie eine Stimme und starten Sie die Wiedergabe.","it":"La lettura usa solo le voci locali del dispositivo. Scegli una voce e premi riproduci.","tr":"Yalnızca cihazdaki yerel sesler kullanılır. Bir ses seçip oynatın.","pl":"Odczyt używa tylko lokalnych głosów urządzenia. Wybierz głos i rozpocznij odtwarzanie.","hi":"पढ़ने के लिए केवल डिवाइस की स्थानीय आवाज़ें उपयोग होती हैं। आवाज़ चुनें और चलाएँ।","vi":"Chỉ sử dụng giọng nói cục bộ của thiết bị. Chọn giọng nói và nhấn phát.","id":"Pembacaan hanya menggunakan suara lokal perangkat. Pilih suara dan tekan putar."};
  dictionary["Выберите локальный голос и текст до 12000 символов."]={"en":"Select a local voice and text up to 12,000 characters.","kk":"Жергілікті дауыс пен 12 000 таңбаға дейінгі мәтінді таңдаңыз.","pt":"Selecione uma voz local e texto de até 12.000 caracteres.","es":"Elige una voz local y texto de hasta 12.000 caracteres.","fr":"Choisissez une voix locale et un texte de 12 000 caractères maximum.","ar":"اختر صوتًا محليًا ونصًا لا يتجاوز 12000 حرف.","zh":"选择本地语音和不超过 12000 字符的文本。","ko":"로컬 음성과 12,000자 이하의 텍스트를 선택하세요.","ja":"ローカル音声と12,000文字以下のテキストを選択してください。","de":"Wählen Sie eine lokale Stimme und Text mit bis zu 12.000 Zeichen.","it":"Scegli una voce locale e un testo fino a 12.000 caratteri.","tr":"Yerel bir ses ve en fazla 12.000 karakterlik metin seçin.","pl":"Wybierz lokalny głos i tekst do 12 000 znaków.","hi":"स्थानीय आवाज़ और 12,000 अक्षरों तक का पाठ चुनें।","vi":"Chọn giọng nói cục bộ và văn bản tối đa 12.000 ký tự.","id":"Pilih suara lokal dan teks hingga 12.000 karakter."};
  dictionary["Текст редактора"]={"en":"Editor text","kk":"Өңдегіш мәтіні","pt":"Texto do editor","es":"Texto del editor","fr":"Texte de l’éditeur","ar":"نص المحرر","zh":"编辑器文本","ko":"편집기 텍스트","ja":"エディターのテキスト","de":"Editortext","it":"Testo dell’editor","tr":"Düzenleyici metni","pl":"Tekst edytora","hi":"एडिटर का पाठ","vi":"Văn bản trình chỉnh sửa","id":"Teks editor"};
  dictionary["Текст редактора ограничен 100000 символами."]={"en":"Editor text is limited to 100,000 characters.","kk":"Өңдегіш мәтіні 100 000 таңбамен шектеледі.","pt":"O texto do editor está limitado a 100.000 caracteres.","es":"El texto del editor está limitado a 100.000 caracteres.","fr":"Le texte de l’éditeur est limité à 100 000 caractères.","ar":"نص المحرر محدود بـ 100000 حرف.","zh":"编辑器文本最多 100000 个字符。","ko":"편집기 텍스트는 100,000자로 제한됩니다.","ja":"エディターのテキストは100,000文字までです。","de":"Der Editortext ist auf 100.000 Zeichen begrenzt.","it":"Il testo dell’editor è limitato a 100.000 caratteri.","tr":"Düzenleyici metni 100.000 karakterle sınırlıdır.","pl":"Tekst edytora jest ograniczony do 100 000 znaków.","hi":"एडिटर का पाठ 100,000 अक्षरों तक सीमित है।","vi":"Văn bản trình chỉnh sửa giới hạn 100.000 ký tự.","id":"Teks editor dibatasi hingga 100.000 karakter."};
  dictionary["Лимит черновиков редактора в этой вкладке."]={"en":"Editor draft limit reached in this tab.","kk":"Осы қойындыдағы өңдегіш нобайларының шегіне жеттіңіз.","pt":"Limite de rascunhos do editor atingido nesta aba.","es":"Se alcanzó el límite de borradores del editor en esta pestaña.","fr":"Limite de brouillons atteinte dans cet onglet.","ar":"تم بلوغ حد مسودات المحرر في علامة التبويب هذه.","zh":"此标签页的编辑器草稿已达到上限。","ko":"이 탭의 편집기 초안 한도에 도달했습니다.","ja":"このタブのエディターの下書き上限に達しました。","de":"Entwurfslimit des Editors in diesem Tab erreicht.","it":"Limite delle bozze dell’editor raggiunto in questa scheda.","tr":"Bu sekmedeki düzenleyici taslak sınırına ulaşıldı.","pl":"Osiągnięto limit szkiców edytora w tej karcie.","hi":"इस टैब में एडिटर के ड्राफ़्ट की सीमा पूरी हो गई है।","vi":"Đã đạt giới hạn bản nháp trong thẻ này.","id":"Batas draf editor di tab ini tercapai."};
  dictionary["Черновик хранится только в этой вкладке. Исходный ответ не изменяется."]={"en":"The draft stays in this tab only. The original answer remains unchanged.","kk":"Нобай тек осы қойындыда сақталады. Бастапқы жауап өзгермейді.","pt":"O rascunho fica apenas nesta aba. A resposta original permanece intacta.","es":"El borrador solo se guarda en esta pestaña. La respuesta original no cambia.","fr":"Le brouillon reste dans cet onglet uniquement. La réponse d’origine reste intacte.","ar":"تبقى المسودة في علامة التبويب هذه فقط. لا تتغير الإجابة الأصلية.","zh":"草稿仅保存在此标签页中。原始回答保持不变。","ko":"초안은 이 탭에만 저장됩니다. 원래 답변은 변경되지 않습니다.","ja":"下書きはこのタブ内にのみ保存されます。元の回答は変更されません。","de":"Der Entwurf bleibt nur in diesem Tab. Die ursprüngliche Antwort bleibt unverändert.","it":"La bozza rimane solo in questa scheda. La risposta originale non cambia.","tr":"Taslak yalnızca bu sekmede kalır. Orijinal yanıt değişmez.","pl":"Szkic pozostaje tylko w tej karcie. Oryginalna odpowiedź nie zmienia się.","hi":"ड्राफ़्ट केवल इस टैब में रहता है। मूल उत्तर नहीं बदलता।","vi":"Bản nháp chỉ lưu trong thẻ này. Câu trả lời gốc không thay đổi.","id":"Draf hanya tersimpan di tab ini. Jawaban asli tidak berubah."};
  dictionary["Заменить черновик выбранным ответом"]={"en":"Replace draft with selected answer","kk":"Нобайды таңдалған жауаппен ауыстыру","pt":"Substituir rascunho pela resposta selecionada","es":"Reemplazar borrador por la respuesta seleccionada","fr":"Remplacer le brouillon par la réponse sélectionnée","ar":"استبدال المسودة بالإجابة المحددة","zh":"用所选回答替换草稿","ko":"선택한 답변으로 초안 바꾸기","ja":"下書きを選択した回答で置き換える","de":"Entwurf durch ausgewählte Antwort ersetzen","it":"Sostituisci bozza con risposta selezionata","tr":"Taslağı seçili yanıtla değiştir","pl":"Zastąp szkic wybraną odpowiedzią","hi":"ड्राफ़्ट को चुने गए उत्तर से बदलें","vi":"Thay bản nháp bằng câu trả lời đã chọn","id":"Ganti draf dengan jawaban terpilih"};
  dictionary["Ответ загружен в редактор."]={"en":"Answer loaded into editor.","kk":"Жауап өңдегішке жүктелді.","pt":"Resposta carregada no editor.","es":"Respuesta cargada en el editor.","fr":"Réponse chargée dans l’éditeur.","ar":"تم تحميل الإجابة في المحرر.","zh":"回答已加载到编辑器。","ko":"답변이 편집기에 로드되었습니다.","ja":"回答がエディターに読み込まれました。","de":"Antwort im Editor geladen.","it":"Risposta caricata nell’editor.","tr":"Yanıt düzenleyiciye yüklendi.","pl":"Odpowiedź wczytana do edytora.","hi":"उत्तर एडिटर में लोड हो गया।","vi":"Đã tải câu trả lời vào trình chỉnh sửa.","id":"Jawaban dimuat ke editor."};
  dictionary["Текст добавлен в черновик сообщения."]={"en":"Text added to message draft.","kk":"Мәтін хабар нобайына қосылды.","pt":"Texto adicionado ao rascunho da mensagem.","es":"Texto añadido al borrador del mensaje.","fr":"Texte ajouté au brouillon du message.","ar":"تمت إضافة النص إلى مسودة الرسالة.","zh":"文本已添加到消息草稿。","ko":"텍스트가 메시지 초안에 추가되었습니다.","ja":"テキストがメッセージの下書きに追加されました。","de":"Text zum Nachrichtenentwurf hinzugefügt.","it":"Testo aggiunto alla bozza del messaggio.","tr":"Metin mesaj taslağına eklendi.","pl":"Tekst dodano do szkicu wiadomości.","hi":"पाठ संदेश के ड्राफ़्ट में जोड़ दिया गया।","vi":"Đã thêm văn bản vào bản nháp tin nhắn.","id":"Teks ditambahkan ke draf pesan."};
  dictionary["Экспорт документа"]={"en":"Export document","kk":"Құжатты экспорттау","pt":"Exportar documento","es":"Exportar documento","fr":"Exporter le document","ar":"تصدير المستند","zh":"导出文档","ko":"문서 내보내기","ja":"文書をエクスポート","de":"Dokument exportieren","it":"Esporta documento","tr":"Belgeyi dışa aktar","pl":"Eksportuj dokument","hi":"दस्तावेज़ निर्यात करें","vi":"Xuất tài liệu","id":"Ekspor dokumen"};
  dictionary["Вставить в сообщение"]={"en":"Insert into message","kk":"Хабарға енгізу","pt":"Inserir na mensagem","es":"Insertar en el mensaje","fr":"Insérer dans le message","ar":"إدراج في الرسالة","zh":"插入消息","ko":"메시지에 삽입","ja":"メッセージに挿入","de":"In Nachricht einfügen","it":"Inserisci nel messaggio","tr":"Mesaja ekle","pl":"Wstaw do wiadomości","hi":"संदेश में डालें","vi":"Chèn vào tin nhắn","id":"Sisipkan ke pesan"};
  dictionary["Текст не помещается в сообщение. Сократите результат."]={"en":"Text does not fit in the message. Shorten the result.","kk":"Мәтін хабарға сыймайды. Нәтижені қысқартыңыз.","pt":"O texto não cabe na mensagem. Reduza o resultado.","es":"El texto no cabe en el mensaje. Acorta el resultado.","fr":"Le texte dépasse la taille du message. Raccourcissez le résultat.","ar":"النص أطول من حد الرسالة. اختصر النتيجة.","zh":"文本超出消息长度限制。请缩短结果。","ko":"텍스트가 메시지 길이 제한을 초과합니다. 결과를 줄이세요.","ja":"メッセージの長さ制限を超えています。結果を短くしてください。","de":"Der Text passt nicht in die Nachricht. Kürzen Sie das Ergebnis.","it":"Il testo supera il limite del messaggio. Riduci il risultato.","tr":"Metin mesaja sığmıyor. Sonucu kısaltın.","pl":"Tekst nie mieści się w wiadomości. Skróć wynik.","hi":"पाठ संदेश में नहीं समाता। परिणाम छोटा करें।","vi":"Văn bản vượt giới hạn tin nhắn. Hãy rút ngắn kết quả.","id":"Teks tidak muat dalam pesan. Persingkat hasil."};
  const selectors=[
    ".primary-nav", ".sidebar-header", ".new-chat-button",".sidebar-footer",".sidebar-recent-header",
    "#view-about",
    ".topbar", "#view-history .panel-heading","#view-history .search-bar",
    "#view-projects .panel-heading","#projectsWorkspace","#historyList","#recentChats","#view-tools .panel-heading",
    "#view-tools .search-bar","#view-settings .panel-heading",
    '[data-is-panel="general"] .merged-settings-list','[data-is-panel="appearance"] .merged-settings-list','[data-is-panel="personal"] .merged-settings-list','[data-is-panel="export"] .merged-settings-list','[data-is-panel="account"] .merged-settings-list', "#toolGroups",
    "#attachMenu","#reasonMenu","#fontMenu","#languageMenu",
    "#modalOverlay","#googleOverlay","#chatSideEditor","#chatMediaResults",".composer-region","#sessionOverlay","#statusBanner","#sessionRetry","#toast"
  ];
  const captured=new WeakMap();
  // Preserve authored accessible names across RU/EN/KK switches. A dynamic
  // label containing a chat title remains untouched unless it is an exact key.
  const originalAria=new WeakMap();
  let language="ru";
  function shouldSkip(node){
    const parent=node.parentElement;
    return !parent||Boolean(parent.closest("input,textarea,option,script,style,[data-session='open-chat'],.session-project-title,.session-project-chat,.session-chat-name,.session-chat-label,.session-search-snippet,.session-recent,.session-calc-output,.session-chat-ops [data-id] .session-user-label,.chat-media-content,.voice-turn-content,.memory-consent-text"));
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
      ["#view-welcome","Главная Kaz AI"],["#view-chat","Переписка"],
      ["#settingsNavigation","Разделы настроек"],["#internalSettingsRoot","Разделы настроек"]]){
      const region=document.querySelector(selector);
      if(!region)continue;
      const translated=language==="ru"?original:(dictionary[original]?.[language]||dictionary[original]?.en||original);
      if(region.getAttribute("aria-label")!==translated)region.setAttribute("aria-label",translated);
    }
    // These authored tooltips are static, unlike user chat/project names and
    // request-specific titles which are updated by their own modules.
    for(const [selector,original] of [['[data-action="toggle-theme"]',"Переключить тему"]]){
      const control=document.querySelector(selector);
      if(control){const title=translateFor(language,original);if(control.title!==title)control.title=title}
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
  window.KazI18n={set,refresh,translateRoot:translateText,translate:value=>translateFor(language,value),
    translateFor,get language(){return language}};
  window.addEventListener("DOMContentLoaded",()=>{
    refresh();
    for(const selector of selectors){
      const root=document.querySelector(selector);
      if(root){observedRoots.push(root);observer.observe(root,{childList:true,characterData:true,subtree:true})}
    }
  },{once:true});
})();
