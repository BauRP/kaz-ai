"use strict";
/* Kaz AI internal settings shell. Payment, identity and security are UI-only.
   Never manufacture account details, token balances or payment-card digits. */
(function(){
  const qs=(s,root=document)=>root.querySelector(s);
  const qa=(s,root=document)=>Array.from(root.querySelectorAll(s));
  const languages=[
    ["ru","Русский"],["kk","Қазақ тілі"],["en","English"],["pt","Português"],
    ["es","Español"],["fr","Français"],["ar","العربية"],["zh","中文"],
    ["ko","한국어"],["ja","日本語"],["de","Deutsch"],["it","Italiano"],
    ["tr","Türkçe"],["pl","Polski"],["hi","हिन्दी"],["vi","Tiếng Việt"],
    ["id","Bahasa Indonesia"]
  ];
  const languageNames=Object.fromEntries(languages);
  const codes=new Set(Object.keys(languageNames));
  const labels={
    ru:["внутренности настроек","Общие","Учётная запись","Безопасность и вход","Использование","Оплата","Внешний вид","Уведомления","Автоматически"],
    en:["Internal settings","General","Account","Security & sign-in","Usage","Billing","Appearance","Notifications","Automatic"],
    kk:["Ішкі параметрлер","Жалпы","Есептік жазба","Қауіпсіздік және кіру","Пайдалану","Төлем","Сыртқы көрініс","Хабарландырулар","Автоматты"],
    pt:["Configurações internas","Geral","Conta","Segurança e login","Uso","Pagamentos","Aparência","Notificações","Automático"],
    es:["Configuración interna","General","Cuenta","Seguridad e inicio de sesión","Uso","Facturación","Apariencia","Notificaciones","Automático"],
    fr:["Paramètres internes","Général","Compte","Sécurité et connexion","Utilisation","Facturation","Apparence","Notifications","Automatique"],
    ar:["الإعدادات الداخلية","عام","الحساب","الأمان وتسجيل الدخول","الاستخدام","الفوترة","المظهر","الإشعارات","تلقائي"],
    zh:["内部设置","常规","账户","安全与登录","使用情况","账单","外观","通知","自动"],
    ko:["내부 설정","일반","계정","보안 및 로그인","사용량","결제","모양","알림","자동"],
    ja:["内部設定","一般","アカウント","セキュリティとログイン","使用状況","請求","外観","通知","自動"],
    de:["Interne Einstellungen","Allgemein","Konto","Sicherheit und Anmeldung","Nutzung","Abrechnung","Aussehen","Benachrichtigungen","Automatisch"],
    it:["Impostazioni interne","Generale","Account","Sicurezza e accesso","Utilizzo","Fatturazione","Aspetto","Notifiche","Automatico"],
    tr:["Dahili ayarlar","Genel","Hesap","Güvenlik ve giriş","Kullanım","Ödeme","Görünüm","Bildirimler","Otomatik"],
    pl:["Ustawienia wewnętrzne","Ogólne","Konto","Bezpieczeństwo i logowanie","Wykorzystanie","Płatności","Wygląd","Powiadomienia","Automatycznie"],
    hi:["आंतरिक सेटिंग्स","सामान्य","खाता","सुरक्षा और साइन-इन","उपयोग","बिलिंग","दिखावट","सूचनाएँ","स्वचालित"],
    vi:["Cài đặt nội bộ","Chung","Tài khoản","Bảo mật và đăng nhập","Sử dụng","Thanh toán","Giao diện","Thông báo","Tự động"],
    id:["Pengaturan internal","Umum","Akun","Keamanan & masuk","Penggunaan","Penagihan","Tampilan","Notifikasi","Otomatis"]
  };

  // Translate authored UI strings, never user data or account information.
  // EN is a readable fallback until all 17 locale dictionaries are complete.
  const copy={
    "Параметры интерфейса работают в этом браузере. Аккаунт, платежи и безопасность подключим позже.":["Interface preferences work in this browser. Accounts, payments and security will be connected later.","Интерфейс баптаулары осы браузерде жұмыс істейді. Аккаунт, төлемдер және қауіпсіздік кейін қосылады."],
    "Язык интерфейса":["Interface language","Интерфейс тілі"],
    "Автоматически по языку браузера или выбранный вручную. Полный перевод остальных экранов добавляется постепенно.":["Use your browser language or choose manually. Other screens are being translated gradually.","Браузер тілін автоматты түрде пайдаланыңыз немесе қолмен таңдаңыз. Қалған экрандар біртіндеп аударылады."],
    "Арабский текст читается справа налево. Расположение элементов сайта не меняется. Если перевод ещё не добавлен, используется английский.":["Arabic text reads right to left without moving the interface. English is used where a translation is not yet available.","Араб мәтіні оңнан солға оқылады, интерфейс элементтері орнында қалады. Аударма жоқ жерде ағылшын тілі қолданылады."],
    "Google-вход пока не подключён. Не показываем личные данные со скриншотов как данные действующего аккаунта.":["Google sign-in is not connected. No account information is being simulated.","Google арқылы кіру әлі қосылмаған. Аккаунттың жеке деректері ойдан көрсетілмейді."],
    "Имя":["Name","Аты"],
    "Имя владельца аккаунта":["Account holder's name","Аккаунт иесінің аты"],
    "Имя пользователя":["Username","Пайдаланушы аты"],
    "Уникальное имя в Kaz AI":["Unique Kaz AI username","Kaz AI жүйесіндегі бірегей пайдаланушы аты"],
    "Электронная почта":["Email address","Электрондық пошта"],
    "Адрес подтверждённого аккаунта":["Verified account email","Расталған аккаунттың поштасы"],
    "План":["Plan","Жоспар"],
    "Действующий тариф":["Current subscription plan","Ағымдағы жазылым"],
    "Возраст":["Age","Жас"],
    "Возрастная категория после регистрации":["Age category after registration","Тіркелгеннен кейінгі жас санаты"],
    "Профиль создателя GPT":["GPT creator profile","GPT жасаушысының профилі"],
    "Будущая функция аккаунта":["Future account feature","Аккаунттың болашақ мүмкіндігі"],
    "Удалить учётную запись":["Delete account","Аккаунтты жою"],
    "Появится после подключения аккаунтов":["Available after accounts are enabled","Аккаунттар қосылғаннан кейін қолжетімді"],
    "Удалить":["Delete","Жою"],
    "Не подключено":["Not connected","Қосылмаған"],
    "Без подписки":["No subscription","Жазылым жоқ"],
    "Не указано":["Not provided","Көрсетілмеген"],
    "Данные о входах и устройствах будут доступны только после настоящей авторизации.":["Sign-in and device details will only be available after real account authorization.","Кірулер мен құрылғылар туралы деректер аккаунтқа шынайы кіргеннен кейін қолжетімді болады."],
    "Пароль":["Password","Құпиясөз"],
    "Управление паролем аккаунта":["Manage your account password","Аккаунт құпиясөзін басқару"],
    "Управлять":["Manage","Басқару"],
    "Активные сеансы":["Active sessions","Белсенді сеанстар"],
    "Устройства, на которых открыт аккаунт":["Devices signed in to this account","Аккаунт ашылған құрылғылар"],
    "Просмотреть":["View","Қарау"],
    "История безопасности":["Security history","Қауіпсіздік тарихы"],
    "Входы и выходы с датой и временем":["Sign-ins and sign-outs with date and time","Күні мен уақыты көрсетілген кірулер мен шығулар"],
    "Открыть":["Open","Ашу"],
    "Текущий план":["Current plan","Ағымдағы жоспар"],
    "Бесплатная версия, платные тарифы пока не действуют":["Free version. Paid subscriptions are not yet available.","Тегін нұсқа. Ақылы жазылымдар әзірге қолжетімсіз."],
    "Подключить тариф":["Choose a plan","Жоспарды таңдау"],
    "Использовано токенов":["Tokens used","Пайдаланылған токендер"],
    "Осталось токенов":["Tokens remaining","Қалған токендер"],
    "Запросов за период":["Requests this period","Осы кезеңдегі сұраулар"],
    "Попыток запросов ИИ в этой вкладке":["AI request attempts in this tab","Осы қойындыдағы ЖИ сұрауларының әрекеттері"],
    "Успешных ответов":["Completed responses","Аяқталған жауаптар"],
    "Ошибок запросов":["Failed requests","Қате сұраулар"],
    "Остановлено":["Stopped","Тоқтатылды"],
    "Статистика относится только к этой вкладке и сбрасывается после обновления страницы.":["These counters apply only to this tab and reset on page reload.","Бұл есеп тек осы қойындыға қатысты және бетті жаңартқанда нөлге түседі."],
    "Точная статистика появится после подключения серверного учёта. Сейчас показаны прочерки, а не выдуманные цифры.":["Accurate usage statistics require server-side accounting. Dashes are shown instead of invented numbers.","Нақты статистика серверлік есеп іске қосылғаннан кейін көрсетіледі. Ойдан шығарылған сандардың орнына сызықша көрсетілген."],
    "Оплата и подписки отключены. Никакие деньги не списываются через эти настройки.":["Payments and subscriptions are disabled. These settings cannot charge money.","Төлемдер мен жазылымдар өшірілген. Бұл баптаулар ақша алмайды."],
    "История транзакций":["Transaction history","Төлемдер тарихы"],
    "Платежи и возвраты":["Payments and refunds","Төлемдер мен қайтарымдар"],
    "Информация для выставления счетов":["Billing information","Төлем деректемелері"],
    "Платёжные реквизиты":["Billing details","Төлем деректемелері"],
    "Подключённая карта":["Linked card","Қосылған карта"],
    "Последние 4 цифры будут показаны только для настоящей карты":["Only a real linked card can show its last four digits","Тек шынайы қосылған картаның соңғы төрт саны көрсетіледі"],
    "Отменить подписку":["Cancel subscription","Жазылымды тоқтату"],
    "Доступно только при активной подписке":["Available only with an active subscription","Тек белсенді жазылым болса қолжетімді"],
    "Режим":["Mode","Режим"],
    "Системный, светлый или тёмный":["System, light or dark","Жүйелік, ашық немесе күңгірт"],
    "Авто":["Auto","Авто"],
    "Светлый":["Light","Ашық"],
    "Тёмный":["Dark","Күңгірт"],
    "Тема":["Theme","Тақырып"],
    "10 вариантов цветов и стиля":["10 color and style presets","10 түс пен стиль нұсқасы"],
    "Акцентный цвет":["Accent color","Ерекшелеу түсі"],
    "Фон":["Background","Фон"],
    "Цвет переднего плана":["Foreground color","Алдыңғы жоспар түсі"],
    "Сбросить оформление":["Reset appearance","Көріністі қалпына келтіру"],
    "О выполненных задачах ИИ":["AI tasks completed","ЖИ тапсырмалары аяқталғаны туралы"],
    "О завершении ответа в открытой вкладке":["When an answer finishes in the open tab","Ашық қойындыдағы жауап аяқталғанда"],
    "Об ошибках ИИ":["AI errors","ЖИ қателері"],
    "Уведомления о неудачных запросах":["Notifications for failed requests","Орындалмаған сұраулар туралы хабарламалар"],
    "О новых возможностях":["New features","Жаңа мүмкіндіктер"],
    "Будущие обновления Kaz AI":["Future Kaz AI updates","Kaz AI жүйесінің болашақ жаңартулары"],
    "О событиях безопасности":["Security events","Қауіпсіздік оқиғалары"],
    "После подключения аккаунтов":["After accounts are connected","Аккаунттар қосылғаннан кейін"],
    "Параметры сохраняются только в этом браузере. Push и электронные письма не подключены.":["Preferences are saved only in this browser. Push and email notifications are not connected.","Баптаулар тек осы браузерде сақталады. Push және электрондық пошта хабарламалары қосылмаған."],
    "Тарифы Kaz AI":["Kaz AI plans","Kaz AI тарифтері"],
    "Тарифы показаны для ознакомления. Цены не установлены, оформление и оплата отключены.":["Plans are for preview only. Prices are not set, and checkout and payments are disabled.","Тарифтер тек танысу үшін көрсетіледі. Бағалар белгіленбеген, рәсімдеу мен төлем өшірілген."],
    "Бесплатный":["Free","Тегін"],
    "Расширенный":["Extended","Кеңейтілген"],
    "Максимальный":["Maximum","Максималды"],
    "Текущий доступ к сайту, в пределах лимитов провайдера ИИ":["Current access, subject to AI provider limits","ЖИ провайдерінің лимиттері шегіндегі ағымдағы қолжетімділік"],
    "Будущий тариф. Цена и условия пока не утверждены":["Future plan. Pricing and terms are not yet approved","Болашақ тариф. Баға мен шарттар әлі бекітілмеген"],
    "Бесплатно":["Free","Тегін"],
    "Недоступно":["Unavailable","Қолжетімсіз"],
    "Если вход выполняется через Google, пароль меняется только в настройках Google. Kaz AI не получает и не хранит пароль. Отдельный пароль появится только при создании собственной системы аккаунтов.":["Google passwords are managed by Google, not Kaz AI. Kaz AI cannot access or store them. A separate password would require its own account system.","Google құпиясөзі тек Google баптауларында өзгертіледі. Kaz AI оны алмайды және сақтамайды. Жеке құпиясөз үшін бөлек аккаунт жүйесі қажет."],
    "Список устройств и активных входов появится после подключения авторизации. Сейчас нет достоверной истории сеансов.":["Device and active session lists will be available after sign-in is implemented. No real session history is available yet.","Құрылғылар мен белсенді сеанстар тізімі кіру жүйесі қосылғаннан кейін көрсетіледі. Әзірге нақты тарих жоқ."],
    "После подключения аккаунтов здесь будут даты, время и устройства входов и выходов. Пока записи недоступны.":["Sign-in and sign-out dates, times and devices will appear after accounts are connected. No records are available yet.","Аккаунттар қосылғаннан кейін кіру мен шығудың күні, уақыты және құрылғылар көрсетіледі. Әзірге жазбалар жоқ."],
    "Платёжная система не подключена. Достоверной истории платежей нет.":["Payment processing is not connected. There is no genuine transaction history.","Төлем жүйесі қосылмаған. Нақты төлемдер тарихы жоқ."],
    "Платёжные данные появятся после подключения настоящего платёжного сервиса. Сейчас ввод данных отключён.":["Billing details will appear after a real payment service is connected. Entering payment information is disabled.","Төлем деректері нақты төлем қызметі қосылғаннан кейін көрсетіледі. Деректерді енгізу өшірілген."],
    "Активной подписки Kaz AI нет. Кнопка подготовлена для будущей системы оплаты, отменять пока нечего.":["There is no active Kaz AI subscription. Cancellation is only a placeholder.","Белсенді Kaz AI жазылымы жоқ. Жазылымды тоқтату батырмасы әзірге үлгі ғана."],
    "Сервис аккаунтов ещё не подключён. Поэтому удалять нечего. Мы не выдаём демонстрацию за настоящее удаление.":["Accounts are not connected. This is only a preview, not actual account deletion.","Аккаунттар әлі қосылмаған. Бұл тек үлгі, нақты аккаунт жойылмайды."],
    "Ответ ИИ готов.":["AI response is ready.","ЖИ жауабы дайын."],
    "Не удалось выполнить запрос ИИ.":["AI request failed.","ЖИ сұрауын орындау мүмкін болмады."],
    "Оформление сброшено":["Appearance reset.","Көрініс қалпына келтірілді."],
    "Закрыть":["Close","Жабу"],
    "Закрыть окно":["Close dialog","Терезені жабу"]
  };
  const arabicCopy={
  "Параметры интерфейса работают в этом браузере. Аккаунт, платежи и безопасность подключим позже.": "تعمل تفضيلات الواجهة في هذا المتصفح. ستُربط الحسابات والمدفوعات والأمان لاحقًا.",
  "Язык интерфейса": "لغة الواجهة",
  "Автоматически по языку браузера или выбранный вручную. Полный перевод остальных экранов добавляется постепенно.": "اختر لغة المتصفح تلقائيًا أو حدد اللغة يدويًا. تُضاف ترجمات بقية الشاشات تدريجيًا.",
  "Арабский текст читается справа налево. Расположение элементов сайта не меняется. Если перевод ещё не добавлен, используется английский.": "يُقرأ النص العربي من اليمين إلى اليسار دون تغيير مواضع عناصر الموقع. تُستخدم الإنجليزية عند عدم توفر الترجمة.",
  "Google-вход пока не подключён. Не показываем личные данные со скриншотов как данные действующего аккаунта.": "لم يُفعّل تسجيل الدخول عبر Google بعد. لا نعرض بيانات شخصية من لقطات الشاشة على أنها بيانات حساب فعلي.",
  "Имя": "الاسم",
  "Имя владельца аккаунта": "اسم صاحب الحساب",
  "Имя пользователя": "اسم المستخدم",
  "Уникальное имя в Kaz AI": "اسم فريد في Kaz AI",
  "Электронная почта": "البريد الإلكتروني",
  "Адрес подтверждённого аккаунта": "عنوان البريد الإلكتروني للحساب المؤكد",
  "План": "الخطة",
  "Действующий тариф": "خطة الاشتراك الحالية",
  "Возраст": "العمر",
  "Возрастная категория после регистрации": "الفئة العمرية بعد التسجيل",
  "Профиль создателя GPT": "ملف منشئ GPT",
  "Будущая функция аккаунта": "ميزة مستقبلية للحساب",
  "Удалить учётную запись": "حذف الحساب",
  "Появится после подключения аккаунтов": "متاح بعد تفعيل الحسابات",
  "Удалить": "حذف",
  "Не подключено": "غير متصل",
  "Без подписки": "بلا اشتراك",
  "Не указано": "غير محدد",
  "Данные о входах и устройствах будут доступны только после настоящей авторизации.": "ستتوفر بيانات تسجيل الدخول والأجهزة بعد تفعيل المصادقة الفعلية.",
  "Пароль": "كلمة المرور",
  "Управление паролем аккаунта": "إدارة كلمة مرور الحساب",
  "Управлять": "إدارة",
  "Активные сеансы": "الجلسات النشطة",
  "Устройства, на которых открыт аккаунт": "الأجهزة المسجل فيها الدخول إلى الحساب",
  "Просмотреть": "عرض",
  "История безопасности": "سجل الأمان",
  "Входы и выходы с датой и временем": "عمليات الدخول والخروج مع التاريخ والوقت",
  "Открыть": "فتح",
  "Текущий план": "الخطة الحالية",
  "Бесплатная версия, платные тарифы пока не действуют": "الإصدار مجاني، والخطط المدفوعة غير متاحة بعد.",
  "Подключить тариф": "اختيار خطة",
  "Использовано токенов": "الرموز المستخدمة",
  "Осталось токенов": "الرموز المتبقية",
  "Запросов за период": "الطلبات خلال الفترة",
  "Попыток запросов ИИ в этой вкладке": "محاولات طلبات الذكاء الاصطناعي في هذه التبويبة",
  "Успешных ответов": "الردود المكتملة",
  "Ошибок запросов": "الطلبات الفاشلة",
  "Остановлено": "المتوقفة",
  "Статистика относится только к этой вкладке и сбрасывается после обновления страницы.": "تخص هذه الإحصاءات التبويبة الحالية فقط وتُصفّر عند تحديث الصفحة.",
  "Точная статистика появится после подключения серверного учёта. Сейчас показаны прочерки, а не выдуманные цифры.": "ستتوفر إحصاءات دقيقة بعد تفعيل القياس على الخادم. تُعرض الآن شرطات بدلًا من أرقام مختلقة.",
  "Оплата и подписки отключены. Никакие деньги не списываются через эти настройки.": "المدفوعات والاشتراكات غير مفعّلة. لا تُخصم أي أموال عبر هذه الإعدادات.",
  "История транзакций": "سجل المعاملات",
  "Платежи и возвраты": "المدفوعات والمبالغ المستردة",
  "Информация для выставления счетов": "معلومات الفوترة",
  "Платёжные реквизиты": "بيانات الدفع",
  "Подключённая карта": "البطاقة المرتبطة",
  "Последние 4 цифры будут показаны только для настоящей карты": "تُعرض الأرقام الأربعة الأخيرة فقط لبطاقة حقيقية مرتبطة.",
  "Отменить подписку": "إلغاء الاشتراك",
  "Доступно только при активной подписке": "متاح فقط مع اشتراك نشط",
  "Режим": "الوضع",
  "Системный, светлый или тёмный": "حسب النظام أو فاتح أو داكن",
  "Авто": "تلقائي",
  "Светлый": "فاتح",
  "Тёмный": "داكن",
  "Тема": "السمة",
  "10 вариантов цветов и стиля": "10 خيارات للألوان والأسلوب",
  "Акцентный цвет": "لون التمييز",
  "Фон": "الخلفية",
  "Цвет переднего плана": "لون النص الأمامي",
  "Сбросить оформление": "إعادة ضبط المظهر",
  "О выполненных задачах ИИ": "مهام الذكاء الاصطناعي المكتملة",
  "О завершении ответа в открытой вкладке": "عند اكتمال الرد في التبويبة المفتوحة",
  "Об ошибках ИИ": "أخطاء الذكاء الاصطناعي",
  "Уведомления о неудачных запросах": "إشعارات الطلبات الفاشلة",
  "О новых возможностях": "الميزات الجديدة",
  "Будущие обновления Kaz AI": "تحديثات Kaz AI المستقبلية",
  "О событиях безопасности": "أحداث الأمان",
  "После подключения аккаунтов": "بعد تفعيل الحسابات",
  "Параметры сохраняются только в этом браузере. Push и электронные письма не подключены.": "تُحفظ التفضيلات في هذا المتصفح فقط. إشعارات الدفع والبريد الإلكتروني غير مفعّلة.",
  "Тарифы Kaz AI": "خطط Kaz AI",
  "Тарифы показаны для ознакомления. Цены не установлены, оформление и оплата отключены.": "تُعرض الخطط للاطلاع فقط. الأسعار غير محددة وإتمام الاشتراك والدفع غير مفعّلين.",
  "Бесплатный": "مجاني",
  "Расширенный": "موسّع",
  "Максимальный": "أقصى",
  "Текущий доступ к сайту, в пределах лимитов провайдера ИИ": "الوصول الحالي إلى الموقع ضمن حدود مزود الذكاء الاصطناعي",
  "Будущий тариф. Цена и условия пока не утверждены": "خطة مستقبلية. لم تُعتمد الأسعار والشروط بعد.",
  "Бесплатно": "مجانًا",
  "Недоступно": "غير متاح",
  "Если вход выполняется через Google, пароль меняется только в настройках Google. Kaz AI не получает и не хранит пароль. Отдельный пароль появится только при создании собственной системы аккаунтов.": "تُدار كلمة مرور Google في إعدادات Google فقط. لا يحصل Kaz AI عليها ولا يخزنها. تتطلب كلمة مرور مستقلة نظام حسابات خاصًا.",
  "Список устройств и активных входов появится после подключения авторизации. Сейчас нет достоверной истории сеансов.": "ستتوفر قائمة الأجهزة والجلسات النشطة بعد تفعيل تسجيل الدخول. لا يوجد حاليًا سجل جلسات موثوق.",
  "После подключения аккаунтов здесь будут даты, время и устройства входов и выходов. Пока записи недоступны.": "ستظهر هنا تواريخ وأوقات وأجهزة تسجيل الدخول والخروج بعد تفعيل الحسابات. السجلات غير متاحة الآن.",
  "Платёжная система не подключена. Достоверной истории платежей нет.": "نظام الدفع غير مفعّل. لا يوجد سجل مدفوعات فعلي.",
  "Платёжные данные появятся после подключения настоящего платёжного сервиса. Сейчас ввод данных отключён.": "ستظهر بيانات الفوترة بعد ربط خدمة دفع فعلية. إدخال بيانات الدفع معطّل حاليًا.",
  "Активной подписки Kaz AI нет. Кнопка подготовлена для будущей системы оплаты, отменять пока нечего.": "لا يوجد اشتراك نشط في Kaz AI. زر الإلغاء مخصص لنظام الدفع المستقبلي.",
  "Сервис аккаунтов ещё не подключён. Поэтому удалять нечего. Мы не выдаём демонстрацию за настоящее удаление.": "خدمة الحسابات غير مفعّلة بعد. هذه معاينة فقط وليست حذفًا فعليًا للحساب.",
  "Ответ ИИ готов.": "رد الذكاء الاصطناعي جاهز.",
  "Не удалось выполнить запрос ИИ.": "تعذر تنفيذ طلب الذكاء الاصطناعي.",
  "Оформление сброшено": "تمت إعادة ضبط المظهر.",
  "Закрыть": "إغلاق",
  "Закрыть окно": "إغلاق النافذة"
};
  const authoredText=new WeakMap();
  const t=value=>{
    const entry=copy[value];
    if(!entry)return window.KazI18n?.translate?.(value)||value;
    const lang=resolveLanguage();
    if(lang==="ru")return value;
    if(lang==="ar"&&Object.hasOwn(arabicCopy,value))return arabicCopy[value];
    if(!["en","kk"].includes(lang)){
      const translated=window.KazI18n?.translateFor?.(lang,value);
      if(translated&&translated!==value)return translated;
    }
    return entry[lang==="kk"?1:0];
  };
  function refreshBodyCopy(){
    const root=qs("#internalSettingsRoot");
    if(!root)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let part;
    while((part=walker.nextNode())){
      const parent=part.parentElement;
      if(!parent||parent.closest("h3,#innerSettingsTitle,[data-is-tab],script,style,option"))continue;
      const original=authoredText.get(part)||part.nodeValue.trim();
      if(parent.closest(".merged-settings-list"))continue;
      if(!copy[original])continue;
      if(!authoredText.has(part))authoredText.set(part,original);
      const wanted=t(original);
      if(part.nodeValue!==wanted)part.nodeValue=wanted;
    }
    for(const el of root.querySelectorAll("[aria-label]")){
      if(el.closest(".merged-settings-list"))continue;
      if(!el.dataset.isOriginalAria)el.dataset.isOriginalAria=el.getAttribute("aria-label");
      const result=t(el.dataset.isOriginalAria);
      if(el.getAttribute("aria-label")!==result)el.setAttribute("aria-label",result);
    }
  }

  const themePresets=[
    ["kaz","Kaz AI","#42e2fa","#030c1e","#eaf7ff"],
    ["ocean","Океан","#38bdf8","#071e30","#ecfeff"],
    ["aurora","Северное сияние","#3ddc97","#081c20","#e8fff4"],
    ["sapphire","Сапфир","#6289ff","#0c1230","#ebf0ff"],
    ["forest","Лес","#9aca59","#102018","#f2fbea"],
    ["sunset","Закат","#ff9263","#2b1516","#fff1e5"],
    ["violet","Фиолетовый","#b78aff","#1e1631","#f7efff"],
    ["rose","Розовое золото","#ec83b9","#2a1827","#ffebf5"],
    ["sand","Песчаный","#cc9960","#292018","#fff3df"],
    ["graphite","Графит","#acb8cb","#171b23","#f1f4fa"]
  ];
  const themeNames={
    kaz:["Kaz AI","Kaz AI"],ocean:["Ocean","Мұхит"],aurora:["Aurora","Шұғыла"],
    sapphire:["Sapphire","Сапфир"],forest:["Forest","Орман"],sunset:["Sunset","Күн батуы"],
    violet:["Violet","Күлгін"],rose:["Rose gold","Қызғылт алтын"],
    sand:["Sand","Құм"],graphite:["Graphite","Графит"]
  };
  const nativeThemeNames={
    "pt": [
      "Oceano",
      "Aurora",
      "Safira",
      "Floresta",
      "Pôr do sol",
      "Violeta",
      "Ouro rosé",
      "Areia",
      "Grafite"
    ],
    "es": [
      "Océano",
      "Aurora",
      "Zafiro",
      "Bosque",
      "Atardecer",
      "Violeta",
      "Oro rosa",
      "Arena",
      "Grafito"
    ],
    "fr": [
      "Océan",
      "Aurore boréale",
      "Saphir",
      "Forêt",
      "Coucher du soleil",
      "Violet",
      "Or rose",
      "Sable",
      "Graphite"
    ],
    "ar": [
      "المحيط",
      "الشفق القطبي",
      "الياقوت الأزرق",
      "الغابة",
      "الغروب",
      "البنفسجي",
      "الذهب الوردي",
      "الرمل",
      "الجرافيت"
    ],
    "zh": [
      "海洋",
      "极光",
      "蓝宝石",
      "森林",
      "日落",
      "紫罗兰",
      "玫瑰金",
      "沙色",
      "石墨"
    ],
    "ko": [
      "바다",
      "오로라",
      "사파이어",
      "숲",
      "노을",
      "보라",
      "로즈 골드",
      "모래",
      "흑연"
    ],
    "ja": [
      "海",
      "オーロラ",
      "サファイア",
      "森",
      "夕焼け",
      "バイオレット",
      "ローズゴールド",
      "砂色",
      "グラファイト"
    ],
    "de": [
      "Ozean",
      "Polarlicht",
      "Saphir",
      "Wald",
      "Sonnenuntergang",
      "Violett",
      "Roségold",
      "Sand",
      "Graphit"
    ],
    "it": [
      "Oceano",
      "Aurora",
      "Zaffiro",
      "Foresta",
      "Tramonto",
      "Viola",
      "Oro rosa",
      "Sabbia",
      "Grafite"
    ],
    "tr": [
      "Okyanus",
      "Kuzey ışıkları",
      "Safir",
      "Orman",
      "Gün batımı",
      "Menekşe",
      "Pembe altın",
      "Kum",
      "Grafit"
    ],
    "pl": [
      "Ocean",
      "Zorza polarna",
      "Szafir",
      "Las",
      "Zachód słońca",
      "Fiolet",
      "Różowe złoto",
      "Piasek",
      "Grafit"
    ],
    "hi": [
      "महासागर",
      "ध्रुवीय ज्योति",
      "नीलम",
      "वन",
      "सूर्यास्त",
      "बैंगनी",
      "गुलाबी सोना",
      "रेत",
      "ग्रेफाइट"
    ],
    "vi": [
      "Đại dương",
      "Cực quang",
      "Lam ngọc",
      "Rừng",
      "Hoàng hôn",
      "Tím",
      "Vàng hồng",
      "Cát",
      "Than chì"
    ],
    "id": [
      "Samudra",
      "Aurora",
      "Safir",
      "Hutan",
      "Matahari terbenam",
      "Ungu",
      "Emas mawar",
      "Pasir",
      "Grafit"
    ]
  };
  const nativeThemeOrder=["ocean","aurora","sapphire","forest","sunset","violet","rose","sand","graphite"];
  const preset=Object.fromEntries(themePresets.map(([key,name,accent,bg,fg])=>[key,{name,accent,bg,fg}]));
  const defaultPrefs=()=>({language:"auto",mode:"dark",theme:"kaz",accent:null,bg:null,fg:null,
    notifications:{completed:false,failed:false,news:false,security:false}});
  const PREF_KEY="kaz-ai-internal-settings-v1";
  const parsePrefs=raw=>{
    const result=defaultPrefs();
    let stored;
    try{stored=JSON.parse(raw||"null")}catch{return result}
    if(stored&&typeof stored==="object"&&!Array.isArray(stored)){
      if(stored.language==="auto"||codes.has(stored.language))result.language=stored.language;
      if(["system","light","dark"].includes(stored.mode))result.mode=stored.mode;
      if(typeof stored.theme==="string"&&Object.prototype.hasOwnProperty.call(preset,stored.theme))result.theme=stored.theme;
      for(const k of ["accent","bg","fg"])if(typeof stored[k]==="string"&&/^#[0-9a-fA-F]{6}$/.test(stored[k]))result[k]=stored[k];
      if(stored.notifications&&typeof stored.notifications==="object")
        for(const key of Object.keys(result.notifications))
          result.notifications[key]=stored.notifications[key]===true;
    }
    return result;
  };
  let prefs=defaultPrefs(),themeWatch=null,dialogOpener=null,dialogKind=null,active="general",languageChangeInside=false;
  let unsavedChanges=null;
  try{prefs=parsePrefs(localStorage.getItem(PREF_KEY))}catch{}
  const mergePrefs=(base,changes)=>({...base,...changes,notifications:{...base.notifications,...changes.notifications}});
  const save=changes=>{
    let base=prefs;
    try{base=parsePrefs(localStorage.getItem(PREF_KEY))}catch{}
    // Keep explicit local edits when a write fails, even if reads still work.
    const pending=unsavedChanges?mergePrefs(unsavedChanges,changes):changes;
    const merged=mergePrefs(base,pending);
    try{localStorage.setItem(PREF_KEY,JSON.stringify(merged));unsavedChanges=null}
    catch{unsavedChanges=pending}
    return merged;
  };
  // Merge changed fields with the latest saved preferences, not a stale tab snapshot.
  const adoptPrefs=(incoming,applyLanguage=true)=>{
    const previousLanguage=prefs.language;
    const appearanceChanged=["mode","theme","accent","bg","fg"].some(key=>prefs[key]!==incoming[key]);
    prefs=incoming;
    // Notification or language changes do not need to reapply colors.
    if(appearanceChanged)applyAppearance();
    for(const el of qa("[data-is-notify]"))el.checked=prefs.notifications[el.dataset.isNotify];
    if(applyLanguage&&previousLanguage!==prefs.language)chooseLanguage(prefs.language,true,false);
    else{qs("#innerLanguage").value=prefs.language;refreshLabels()}
  };
  const changePrefs=changes=>adoptPrefs(save(changes));
  const resolveLanguage=()=>{
    if(prefs.language!=="auto")return prefs.language;
    // Follow the first supported browser preference, not just its first entry.
    for(const locale of [...(navigator.languages||[]),navigator.language||"ru"]){
      const browser=String(locale).toLowerCase().split(/[-_]/)[0];
      if(codes.has(browser))return browser;
    }
    return "en";
  };
  const extraLabels={
    ru:["Личные инструкции","Экспорт истории"],en:["Personal instructions","Export history"],kk:["Жеке нұсқаулар","Тарихты экспорттау"],
    pt:["Instruções pessoais","Exportar histórico"],es:["Instrucciones personales","Exportar historial"],fr:["Instructions personnelles","Exporter l’historique"],
    ar:["التعليمات الشخصية","تصدير السجل"],zh:["个人指令","导出历史"],ko:["개인 지침","기록 내보내기"],ja:["個人用指示","履歴のエクスポート"],
    de:["Persönliche Anweisungen","Verlauf exportieren"],it:["Istruzioni personali","Esporta cronologia"],tr:["Kişisel talimatlar","Geçmişi dışa aktar"],
    pl:["Instrukcje osobiste","Eksport historii"],hi:["व्यक्तिगत निर्देश","इतिहास निर्यात"],vi:["Hướng dẫn cá nhân","Xuất lịch sử"],id:["Instruksi pribadi","Ekspor riwayat"]
  };
  const tabIcons={general:"settings",account:"chat",security:"lock",usage:"clock",billing:"file",appearance:"sun",notifications:"spark",personal:"edit",export:"file"};
  const tabOrder=["general","account","security","usage","billing","appearance","notifications","personal","export"];
  const tabName=(name,lang)=>{
    const extra=extraLabels[lang]||extraLabels.en;
    if(name==="personal")return extra[0];
    if(name==="export")return extra[1];
    return (labels[lang]||labels.en)[tabOrder.indexOf(name)+1];
  };
  const rootTemplate=String.raw`

    <div class="is-workspace">
      <div class="is-panels">
        <section data-is-panel="general">
          <h3>Общие</h3>
          <div class="is-row">
            <div><strong>Язык интерфейса</strong><p>Автоматически по языку браузера или выбранный вручную. Полный перевод остальных экранов добавляется постепенно.</p></div>
            <div class="language-select-shell"><select id="innerLanguage" aria-label="Язык интерфейса"></select><span class="language-select-arrow" aria-hidden="true"><svg class="icon"><use href="#ic-chevron"/></svg></span></div>
          </div>
          <p class="is-footnote">Арабский текст читается справа налево. Расположение элементов сайта не меняется. Если перевод ещё не добавлен, используется английский.</p>
        </section>
        <section data-is-panel="account" hidden>
          <h3>Учётная запись</h3><p class="is-notice">Google-вход пока не подключён. Не показываем личные данные со скриншотов как данные действующего аккаунта.</p>
          <div class="is-row"><div><strong>Имя</strong><p>Имя владельца аккаунта</p></div><span class="is-dash">Не подключено</span></div>
          <div class="is-row"><div><strong>Имя пользователя</strong><p>Уникальное имя в Kaz AI</p></div><span class="is-dash">Не подключено</span></div>
          <div class="is-row"><div><strong>Электронная почта</strong><p>Адрес подтверждённого аккаунта</p></div><span class="is-dash">Не подключено</span></div>
          <div class="is-row"><div><strong>План</strong><p>Действующий тариф</p></div><span class="is-dash">Без подписки</span></div>
          <div class="is-row"><div><strong>Возраст</strong><p>Возрастная категория после регистрации</p></div><span class="is-dash">Не указано</span></div>
          <div class="is-row"><div><strong>Профиль создателя GPT</strong><p>Будущая функция аккаунта</p></div><span class="is-dash">Не подключено</span></div>
          <div class="is-row"><div><strong>Удалить учётную запись</strong><p>Появится после подключения аккаунтов</p></div><button type="button" data-is-dialog="delete">Удалить</button></div>
        </section>
        <section data-is-panel="security" hidden>
          <h3>Безопасность и вход</h3><p class="is-notice">Данные о входах и устройствах будут доступны только после настоящей авторизации.</p>
          <div class="is-row"><div><strong>Пароль</strong><p>Управление паролем аккаунта</p></div><button type="button" data-is-dialog="password">Управлять</button></div>
          <div class="is-row"><div><strong>Активные сеансы</strong><p>Устройства, на которых открыт аккаунт</p></div><button type="button" data-is-dialog="sessions">Просмотреть</button></div>
          <div class="is-row"><div><strong>История безопасности</strong><p>Входы и выходы с датой и временем</p></div><button type="button" data-is-dialog="securityHistory">Открыть</button></div>
        </section>
        <section data-is-panel="usage" hidden>
          <h3>Использование</h3>
          <div class="is-row"><div><strong>Текущий план</strong><p>Бесплатная версия, платные тарифы пока не действуют</p></div><button type="button" data-is-dialog="plans">Подключить тариф</button></div>
          <div class="is-meters"><div><span>Использовано токенов</span><strong>—</strong></div><div><span>Осталось токенов</span><strong>—</strong></div><div><span>Попыток запросов ИИ в этой вкладке</span><strong id="innerRequestsAttempted">0</strong></div><div><span>Успешных ответов</span><strong id="innerRequestsSucceeded">0</strong></div><div><span>Ошибок запросов</span><strong id="innerRequestsFailed">0</strong></div><div><span>Остановлено</span><strong id="innerRequestsStopped">0</strong></div></div>
          <p class="is-footnote">Статистика относится только к этой вкладке и сбрасывается после обновления страницы.</p>
          <p class="is-footnote">Точная статистика появится после подключения серверного учёта. Сейчас показаны прочерки, а не выдуманные цифры.</p>
        </section>
        <section data-is-panel="billing" hidden>
          <h3>Оплата</h3><p class="is-notice">Оплата и подписки отключены. Никакие деньги не списываются через эти настройки.</p>
          <div class="is-row"><div><strong>История транзакций</strong><p>Платежи и возвраты</p></div><button type="button" data-is-dialog="transactions">Открыть</button></div>
          <div class="is-row"><div><strong>Информация для выставления счетов</strong><p>Платёжные реквизиты</p></div><button type="button" data-is-dialog="invoice">Просмотреть</button></div>
          <div class="is-row"><div><strong>Подключённая карта</strong><p>Последние 4 цифры будут показаны только для настоящей карты</p></div><span class="is-dash" aria-label="Карта не подключена">•••• •••• •••• ••••</span></div>
          <div class="is-row"><div><strong>Отменить подписку</strong><p>Доступно только при активной подписке</p></div><button type="button" data-is-dialog="cancel">Отменить подписку</button></div>
        </section>
        <section data-is-panel="appearance" hidden>
          <h3>Внешний вид</h3>
          <div class="is-row"><div><strong>Режим</strong><p>Системный, светлый или тёмный</p></div>
            <fieldset class="is-mode" aria-label="Режим">
              <label class="is-mode-choice"><input type="radio" name="innerMode" value="system"><span class="is-mini-preview is-mini-system" aria-hidden="true"><i></i><i></i></span><span>Авто</span></label>
              <label class="is-mode-choice"><input type="radio" name="innerMode" value="light"><span class="is-mini-preview is-mini-light" aria-hidden="true"><i></i><i></i></span><span>Светлый</span></label>
              <label class="is-mode-choice"><input type="radio" name="innerMode" value="dark"><span class="is-mini-preview is-mini-dark" aria-hidden="true"><i></i><i></i></span><span>Тёмный</span></label>
            </fieldset></div>
          <div class="is-row"><div><strong>Тема</strong><p>10 вариантов цветов и стиля</p></div><select id="innerTheme" aria-label="Тема"></select></div>
          <div class="is-colors">
            <label>Акцентный цвет<input type="color" id="innerAccent" aria-label="Акцентный цвет"></label>
            <label>Фон<input type="color" id="innerBg" aria-label="Фон"></label>
            <label>Цвет переднего плана<input type="color" id="innerFg" aria-label="Цвет переднего плана"></label>
          </div>
          <button type="button" data-is-action="reset-appearance" class="is-reset">Сбросить оформление</button>
        </section>
        <section data-is-panel="personal" hidden><h3>Личные инструкции</h3></section>
        <section data-is-panel="export" hidden><h3>Экспорт истории</h3></section>
        <section data-is-panel="notifications" hidden>
          <h3>Уведомления</h3>
          <label class="is-row is-check"><span><strong>О выполненных задачах ИИ</strong><small>О завершении ответа в открытой вкладке</small></span><input type="checkbox" data-is-notify="completed"></label>
          <label class="is-row is-check"><span><strong>Об ошибках ИИ</strong><small>Уведомления о неудачных запросах</small></span><input type="checkbox" data-is-notify="failed"></label>
          <label class="is-row is-check"><span><strong>О новых возможностях</strong><small>Будущие обновления Kaz AI</small></span><input type="checkbox" data-is-notify="news"></label>
          <label class="is-row is-check"><span><strong>О событиях безопасности</strong><small>После подключения аккаунтов</small></span><input type="checkbox" data-is-notify="security"></label>
          <p class="is-footnote">Параметры сохраняются только в этом браузере. Push и электронные письма не подключены.</p>
        </section>
      </div>
    </div>
  `;
  const modalMarkup=String.raw`
    <div class="is-modal-head"><h2 id="innerDialogTitle"></h2><button type="button" aria-label="Закрыть окно" data-is-dialog-close>×</button></div>
    <div class="is-modal-body" id="innerDialogBody"></div>
    <div class="is-modal-foot"><button type="button" data-is-dialog-close>Закрыть</button></div>
  `;
  const dialogContent={
    password:["Пароль","Если вход выполняется через Google, пароль меняется только в настройках Google. Kaz AI не получает и не хранит пароль. Отдельный пароль появится только при создании собственной системы аккаунтов."],
    sessions:["Активные сеансы","Список устройств и активных входов появится после подключения авторизации. Сейчас нет достоверной истории сеансов."],
    securityHistory:["История безопасности","После подключения аккаунтов здесь будут даты, время и устройства входов и выходов. Пока записи недоступны."],
    transactions:["История транзакций","Платёжная система не подключена. Достоверной истории платежей нет."],
    invoice:["Информация для выставления счетов","Платёжные данные появятся после подключения настоящего платёжного сервиса. Сейчас ввод данных отключён."],
    cancel:["Отменить подписку","Активной подписки Kaz AI нет. Кнопка подготовлена для будущей системы оплаты, отменять пока нечего."],
    delete:["Удалить учётную запись","Сервис аккаунтов ещё не подключён. Поэтому удалять нечего. Мы не выдаём демонстрацию за настоящее удаление."]
  };
  const applyAppearance=()=>{
    const isLight=prefs.mode==="light"||(prefs.mode==="system"&&Boolean(themeWatch?.matches));
    if(typeof state!=="undefined"&&state.light!==isLight&&typeof toggleTheme==="function")toggleTheme(true);
    // The root also determines viewport-level native rendering, even on initial load.
    document.documentElement.style.colorScheme=isLight?"light":"dark";
    const color=preset[prefs.theme],bg=prefs.bg||(isLight?"#edf4fb":color.bg),fg=prefs.fg||(isLight?"#11273d":color.fg);
    document.body.dataset.kazTheme=prefs.theme;
    document.body.toggleAttribute("data-kaz-custom-colors",Boolean(prefs.bg||prefs.fg));
    if(prefs.theme!=="kaz"||prefs.bg||prefs.fg){
      document.body.style.setProperty("--panel",`color-mix(in srgb, ${bg} 90%, ${fg})`);
      document.body.style.setProperty("--panel2",`color-mix(in srgb, ${bg} 78%, ${fg})`);
    }else{
      document.body.style.removeProperty("--panel");
      document.body.style.removeProperty("--panel2");
    }
    document.body.style.setProperty("--accent",prefs.accent||color.accent);
    document.body.style.setProperty("--accent2",prefs.accent||color.accent);
    document.body.style.setProperty("--bg",bg);
    document.body.style.setProperty("--text",fg);
    qs("#innerAccent").value=prefs.accent||color.accent;
    qs("#innerBg").value=bg;
    qs("#innerFg").value=fg;
    qs("#innerTheme").value=prefs.theme;
    const radio=qs('input[name="innerMode"][value="'+prefs.mode+'"]');
    if(radio)radio.checked=true;
  };
  const refreshLabels=()=>{
    const lang=resolveLanguage(),translated=labels[lang]||labels.en;
    for(const tab of qa("[data-is-tab]")){
      const name=tabName(tab.dataset.isTab,lang);
      qs("span",tab).textContent=name;tab.title=name;tab.setAttribute("aria-label",name);
    }
    qs("#innerLanguage").options[0].textContent=translated[8];
    const themes=qs("#innerTheme");
    for(const option of themes.options){
      const key=option.value,source=preset[key];
      if(source)option.textContent=lang==="ru"?source.name:(nativeThemeNames[lang]?.[nativeThemeOrder.indexOf(key)]||themeNames[key]?.[lang==="kk"?1:0]||source.name);
    }
    qa("[data-is-panel]").forEach(panel=>{
      const heading=qs("h3",panel);
      if(heading)heading.textContent=tabName(panel.dataset.isPanel,lang);
    });
    const auto=qs('#languageMenu [data-language="auto"] strong');
    if(auto)auto.textContent=translated[8];
    for(const choice of qa("#languageMenu [data-language]")){
      const selected=choice.dataset.language===prefs.language;
      choice.classList.toggle("selected",selected);choice.setAttribute("aria-pressed",String(selected));
    }
    // Locale changes text, never the layout or navigation geometry.
    document.documentElement.dir="ltr";
    qs("#internalSettingsRoot").dir="ltr";
    refreshBodyCopy();
    const modal=qs("#innerSettingsDialog");
    if(dialogKind&&modal?.open)renderDialog(dialogKind);
  };
  const chooseLanguage=(v,quiet=false,persist=true)=>{
    if(v!=="auto"&&!codes.has(v))return;
    if(persist)adoptPrefs(save({language:v}),false);else prefs.language=v;
    const value=resolveLanguage();
    if(typeof selectLanguage==="function"){
      languageChangeInside=true;
      try{selectLanguage(value,quiet,!persist)}finally{languageChangeInside=false}
    }
    refreshLabels();
    qs("#innerLanguage").value=prefs.language;
  };
  const refreshUsage=()=>{
    const usage=window.KazSession?.usageSnapshot?.();
    for(const [id,key] of [["innerRequestsAttempted","requestsAttempted"],["innerRequestsSucceeded","requestsSucceeded"],["innerRequestsFailed","requestsFailed"],["innerRequestsStopped","requestsStopped"]]){
      const el=qs("#"+id);
      if(!el)continue;
      const count=usage?.[key];
      el.textContent=Number.isSafeInteger(count)&&count>=0?String(count):"—";
    }
  };
  const panelScroll=new Map();
  const rememberPanelPosition=()=>{if(state.screen==="settings")panelScroll.set(active,qs("#mainContent").scrollTop)};
  const restorePanelPosition=()=>{if(state.screen==="settings")qs("#mainContent").scrollTop=panelScroll.get(active)||0};
  const showTab=(name)=>{
    if(!tabOrder.includes(name)||!qs('[data-is-panel="'+name+'"]'))return;
    const switching=name!==active;
    if(switching)rememberPanelPosition();
    active=name;
    if(name==="usage")refreshUsage();
    qa("[data-is-panel]").forEach(p=>p.hidden=p.dataset.isPanel!==name);
    qa("[data-is-tab]").forEach(b=>{
      const picked=b.dataset.isTab===name;
      b.classList.toggle("selected",picked);
      b.classList.toggle("active",picked);
      if(picked)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
    });
    if(switching)restorePanelPosition();
  };
  const renderDialog=(kind)=>{
    const modal=qs("#innerSettingsDialog");
    const title=qs("#innerDialogTitle"),body=qs("#innerDialogBody");
    body.replaceChildren();
    if(kind==="plans"){
      title.textContent=t("Тарифы Kaz AI");
      const info=document.createElement("p");
      info.textContent=t("Тарифы показаны для ознакомления. Цены не установлены, оформление и оплата отключены.");
      body.append(info);
      for(const [name,details] of [
        ["Бесплатный","Текущий доступ к сайту, в пределах лимитов провайдера ИИ"],
        ["Расширенный","Будущий тариф. Цена и условия пока не утверждены"],
        ["Максимальный","Будущий тариф. Цена и условия пока не утверждены"]
      ]){
        const el=document.createElement("div");el.className="is-plan";
        const strong=document.createElement("strong");strong.textContent=t(name);
        const desc=document.createElement("p");desc.textContent=t(details);
        const status=document.createElement("span");status.textContent=t(name==="Бесплатный"?"Бесплатно":"Недоступно");
        el.append(strong,desc,status);body.append(el);
      }
    }else{
      const data=dialogContent[kind];if(!data)return;
      title.textContent=t(data[0]);
      const p=document.createElement("p");p.textContent=t(data[1]);body.append(p);
    }
    for(const close of qa("[data-is-dialog-close]",modal)){
      if(close.textContent.trim()==="Закрыть"||close.dataset.isDialogOriginal==="Закрыть"){
        close.dataset.isDialogOriginal="Закрыть";close.textContent=t("Закрыть");
      }
      if(close.hasAttribute("aria-label"))close.setAttribute("aria-label",t("Закрыть окно"));
    }
  };
  const showDialog=(kind)=>{
    if(kind!=="plans"&&!Object.hasOwn(dialogContent,kind))return;
    const modal=qs("#innerSettingsDialog");
    if(modal.open)return;
    dialogKind=kind;dialogOpener=document.activeElement;
    renderDialog(kind);
    if(typeof modal.showModal==="function")modal.showModal();else modal.hidden=false;
    qs("[data-is-dialog-close]",modal).focus();
  };
  const finishDialog=()=>{
    const opener=dialogOpener;
    dialogKind=null;dialogOpener=null;
    if(opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});
  };
  const closeDialog=()=>{
    const dialog=qs("#innerSettingsDialog");
    if(dialog.open)dialog.close();else dialog.hidden=true;
    finishDialog();
  };
  const showToast=(message)=>{
    if(typeof notify==="function")notify(message);
  };
  function setup(){
    const root=qs("#internalSettingsRoot");
    if(!root)return;
    root.innerHTML=rootTemplate; // Constant authored markup; never interpolate user or account data.
    const nav=qs("#settingsNavigation");
    for(const name of tabOrder){
      const btn=document.createElement("button");btn.type="button";btn.className="nav-item";btn.dataset.isTab=name;
      btn.append(icon(tabIcons[name]),document.createElement("span"));nav.append(btn);
    }
    nav.addEventListener("click",event=>{
      const tab=event.target.closest("[data-is-tab]");if(!tab)return;
      showTab(tab.dataset.isTab);setDrawer(false);
    });
    // Move existing controls, rather than clone or rebind them. All prior actions stay intact.
    const legacy=qs("#view-settings > .settings-list");
    for(const row of qa("[data-settings-destination]",legacy)){
      const panel=qs('[data-is-panel="'+row.dataset.settingsDestination+'"]',root);
      if(panel){let list=qs(".settings-list",panel);if(!list){list=document.createElement("div");list.className="settings-list merged-settings-list";panel.append(list)}list.append(row)}
    }
    legacy.remove();
    // The top-bar shortcut uses the same language preference, with all 17 languages and Auto.
    const menu=qs("#languageMenu"),hint=qs(".popover-hint",menu);
    for(const [key,name] of [["auto","Автоматически"],...languages]){
      if(qs('[data-language="'+key+'"]',menu))continue;
      const btn=document.createElement("button");btn.type="button";btn.className="language-option";btn.dataset.language=key;
      const code=document.createElement("span");code.className="language-code";code.textContent=key==="auto"?"A":key.toUpperCase();
      const desc=document.createElement("span"),strong=document.createElement("strong");strong.textContent=name;desc.append(strong);
      const check=icon("check");check.classList.add("language-check");btn.append(code,desc,check);menu.insertBefore(btn,hint);
    }
    const dialog=document.createElement("dialog");
    dialog.className="is-modal";dialog.id="innerSettingsDialog";dialog.setAttribute("aria-labelledby","innerDialogTitle");
    dialog.innerHTML=modalMarkup;
    document.body.append(dialog);
    dialog.addEventListener("click",event=>{if(event.target===dialog)closeDialog()});
    dialog.addEventListener("cancel",event=>{event.preventDefault();closeDialog()});
    // Native or programmatic closure must clear stale dialog state too.
    dialog.addEventListener("close",()=>{if(!dialog.open&&dialogKind)finishDialog()});
    dialog.addEventListener("click",event=>{if(event.target.closest("[data-is-dialog-close]"))closeDialog()});
    const language=qs("#innerLanguage");
    language.append(new Option(labels.ru[8],"auto"));
    for(const [key,name] of languages)language.append(new Option(name,key));
    language.value=prefs.language;
    for(const [key,info] of Object.entries(preset))
      qs("#innerTheme").append(new Option(info.name,key));
    root.addEventListener("click",event=>{
      const tab=event.target.closest("[data-is-tab]");
      if(tab){showTab(tab.dataset.isTab);return}
      const command=event.target.closest("[data-is-dialog]");
      if(command){showDialog(command.dataset.isDialog);return}
      if(event.target.closest('[data-is-action="reset-appearance"]')){
        changePrefs({theme:"kaz",mode:"dark",accent:null,bg:null,fg:null});showToast(t("Оформление сброшено"));return;
      }
    });
    language.addEventListener("change",()=>chooseLanguage(language.value));
    qs("#innerTheme").addEventListener("change",event=>{
      if(!Object.prototype.hasOwnProperty.call(preset,event.target.value))return;
      changePrefs({theme:event.target.value,accent:null,bg:null,fg:null});
    });
    for(const [key,id] of [["accent","innerAccent"],["bg","innerBg"],["fg","innerFg"]])
      qs("#"+id).addEventListener("input",event=>{if(/^#[0-9a-fA-F]{6}$/.test(event.target.value))changePrefs({[key]:event.target.value})});
    qa('input[name="innerMode"]').forEach(el=>el.addEventListener("change",()=>{
      if(el.checked&&["system","light","dark"].includes(el.value))changePrefs({mode:el.value})
    }));
    qa("[data-is-notify]").forEach(el=>{
      el.checked=prefs.notifications[el.dataset.isNotify];
      el.addEventListener("change",()=>changePrefs({notifications:{[el.dataset.isNotify]:el.checked}}));
    });
    if(typeof matchMedia==="function"){
      themeWatch=matchMedia("(prefers-color-scheme: light)");
      const onSystemTheme=()=>{if(prefs.mode==="system")applyAppearance()};
      if(typeof themeWatch.addEventListener==="function")themeWatch.addEventListener("change",onSystemTheme);
      else themeWatch.addListener?.(onSystemTheme);
    }
    showTab(active);
    refreshUsage();
    applyAppearance();
    refreshLabels();
    // Passive initialization and OS changes never overwrite a newer preference in another tab.
    chooseLanguage(prefs.language,true,false);
    window.addEventListener("languagechange",()=>{
      if(prefs.language==="auto")chooseLanguage("auto",true,false);
    });
    window.addEventListener("storage",event=>{
      if(event.key!==PREF_KEY&&event.key!==null)return;
      try{if(event.storageArea!==localStorage||localStorage.getItem(PREF_KEY)!==event.newValue)return}catch{return}
      const stored=parsePrefs(event.newValue);
      adoptPrefs(unsavedChanges?mergePrefs(stored,unsavedChanges):stored);
    });
  }
  window.KazInternalSettings={
    refreshUsage,
    chooseLanguage,
    rememberPanelPosition,
    restorePanelPosition,
    open:(panel="general")=>{
      if(!tabOrder.includes(panel))return;
      if(state.screen!=="settings"&&typeof showScreen==="function")showScreen("settings");
      showTab(panel);
      qs('[data-is-tab="'+panel+'"]')?.focus({preventScroll:true});
    },
    syncLanguage:value=>{
      if(!languageChangeInside)adoptPrefs(save({language:value}),false);
      const control=qs("#innerLanguage");
      if(control)control.value=prefs.language;
      // A top-bar language change is an explicit language selection.
      // Keep both menus and the 17-language workspace in sync.
      refreshLabels();
    },
    onLegacyThemeToggle:isLight=>{
      if(!qs("#internalSettingsRoot .is-workspace"))return;
      // A click on the old theme toggle becomes an explicit light/dark choice.
      changePrefs({mode:isLight?"light":"dark"});
    },
    notify:type=>{
      if(prefs.notifications[type])showToast(t(type==="completed"?"Ответ ИИ готов.":"Не удалось выполнить запрос ИИ."));
    },
    get selectedLanguage(){return prefs.language},
    get currentTheme(){return prefs.theme}
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});
  else setup();
})();