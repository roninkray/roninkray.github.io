// Homemade TV's page in Hebrew and Russian, keyed by the exact English. The page itself is translated by
// ../assets/lang.js; what the scripts write (and draw on the television) goes through tr().
// "@something" at the end of a key only tells two uses of one English word apart.
(function () {
  var W = window.I18N = { he: {}, ru: {} };
  window.tr = function (key) {
    var args = arguments, d = W[document.documentElement.lang];
    var s = d && Object.prototype.hasOwnProperty.call(d, key) ? d[key] : String(key).replace(/@\w+$/, '');
    return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; });
  };
  function add(en, he, ru) { W.he[en] = he; W.ru[en] = ru; }

  // ── the page ──
  add('Skip to the download', 'דילוג להורדה', 'Перейти к скачиванию');
  add('More by Rōnin', 'עוד דברים של Rōnin', 'Ещё от Rōnin');
  add('Download', 'להורדה', 'Скачать');
  add('The television', 'הטלוויזיה', 'Телевизор');
  add('Channel', 'ערוץ', 'Канал');
  add('Volume', 'עוצמת קול', 'Громкость');
  add('Television on or off', 'הדלקה וכיבוי של הטלוויזיה', 'Включить или выключить телевизор');
  add('Sleep timer, off', 'טיימר שינה, כבוי', 'Таймер сна выключен');
  add('Download for Windows', 'הורדה ל-Windows', 'Скачать для Windows');
  add('Send the link to my computer', 'לשלוח את הקישור למחשב שלי', 'Отправить ссылку на компьютер');
  add('Free, <span data-size="">192 MB</span>. Nothing else to install on the computer.<span class="for-phone-in"> It runs on Windows, so grab it there.</span>',
    'חינם, <span data-size="" dir="ltr">192 MB</span>. לא צריך להתקין במחשב שום דבר נוסף.<span class="for-phone-in"> זה רץ על Windows, אז כדאי להוריד משם.</span>',
    'Бесплатно, <span data-size="">192 МБ</span>. Ничего больше на компьютер ставить не нужно.<span class="for-phone-in"> Работает на Windows, так что скачивайте там.</span>');
  add('Free, <span data-size="">192 MB</span>. Your browser opens with a three-step welcome.',
    'חינם, <span data-size="" dir="ltr">192 MB</span>. הדפדפן נפתח עם ברוכים הבאים בשלושה שלבים.',
    'Бесплатно, <span data-size="">192 МБ</span>. Откроется браузер с настройкой из трёх шагов.');
  add('Heads-up: to play smoothly, it saves the next episodes on your computer, up to 5 GB. You can change that, or clear them, in the app\'s Settings.',
    'שימו לב: כדי שהשידור יהיה חלק, התוכנה שומרת את הפרקים הבאים במחשב, עד 5 GB. אפשר לשנות את זה או למחוק אותם בהגדרות התוכנה.',
    'Важно: чтобы эфир шёл без пауз, программа сохраняет следующие серии на компьютере, до 5 ГБ. Это можно изменить или удалить их в настройках программы.');
  add('App language: English (dashboard, setup and the menu by the clock). The “Start here” page in the download is also in Hebrew.',
    'שפת התוכנה: אנגלית (לוח הבקרה, ההגדרה הראשונית והתפריט שליד השעון). דף ה-Start here שבהורדה קיים גם בעברית.',
    'Язык программы: английский (панель управления, первая настройка и меню у часов). Страница Start here в архиве есть также на иврите.');
  add("It's on, even when nobody's watching", 'זה משדר גם כשאף אחד לא צופה', 'Эфир идёт, даже когда никто не смотрит');
  add("Every channel runs by the clock, the way TV used to. You switch on halfway through something, you miss a bit, and there's always something next.",
    'כל ערוץ רץ לפי השעון, כמו פעם. מדליקים באמצע משהו, מפספסים קצת, ותמיד יש משהו אחר כך.',
    'Каждый канал идёт по часам, как раньше на телевидении. Включаете на середине, что-то пропускаете, а дальше всегда есть что посмотреть.');
  add('The next two days are already planned', 'היומיים הקרובים כבר מתוכננים', 'Ближайшие два дня уже расписаны');
  add('Homemade TV fills every channel 48 hours ahead and writes the TV guide to match. It shows up in your TV app like any other guide.',
    'Homemade TV ממלאת כל ערוץ 48 שעות קדימה וכותבת מדריך טלוויזיה בהתאם. הוא מופיע באפליקציית הטלוויזיה כמו כל מדריך אחר.',
    'Homemade TV заполняет каждый канал на 48 часов вперёд и составляет под это телепрограмму. В приложении на телевизоре она выглядит как обычная.');
  add('Look ahead', 'להציץ קדימה', 'Заглянуть вперёд');
  add("It starts empty. You decide what's on", 'בהתחלה זה ריק. אתם מחליטים מה משדרים', 'Сначала тут пусто. Что показывать, решаете вы');
  add("Type a show's name and Homemade TV looks for its episodes on the Internet Archive. Or press Open folder and put your own videos there, one folder per show.",
    'כתבו שם של תוכנית ו-Homemade TV תחפש את הפרקים ב-Internet Archive. או לחצו על Open folder ושימו שם סרטונים משלכם, תיקייה לכל תוכנית.',
    'Введите название передачи, и Homemade TV поищет серии в Internet Archive. Или нажмите Open folder и положите туда свои видео, по папке на передачу.');
  add('Add a show, search by title', 'להוספת תוכנית, חפשו לפי שם', 'Добавить передачу: поиск по названию');
  add('The shows on this page are made up, so you can play. In the real thing, only add what you have the right to watch.',
    'התוכניות בדף הזה מומצאות, כדי שאפשר יהיה לשחק. בדבר האמיתי, הוסיפו רק מה שמותר לכם לצפות בו.',
    'Передачи на этой странице выдуманы, чтобы можно было поиграть. В настоящей программе добавляйте только то, что вы вправе смотреть.');
  add('Mix your own channel', 'ערבבו ערוץ משלכם', 'Соберите свой канал');
  add("You start with one channel that plays everything you add. Make more, and say how often each show comes round, from rarely to lots. The schedule is rebuilt on the spot. What's on now gets to finish first.",
    'מתחילים עם ערוץ אחד שמשדר את כל מה שמוסיפים. אפשר ליצור עוד, ולקבוע כמה פעמים כל תוכנית חוזרת, מלעיתים רחוקות ועד המון. הלוח נבנה מחדש במקום. מה שמשודר עכשיו יסתיים קודם.',
    'Сначала есть один канал, где идёт всё, что вы добавили. Сделайте ещё и решите, как часто повторяется каждая передача: от редко до очень часто. Расписание перестраивается сразу. То, что идёт сейчас, доиграет до конца.');
  add('Channel 5', 'ערוץ 5', 'Канал 5');
  add('Name of channel 5', 'השם של ערוץ 5', 'Название канала 5');
  add('Channel 5 for the next 48 hours', 'ערוץ 5 ב-48 השעות הקרובות', 'Канал 5 на ближайшие 48 часов');
  add('Give your TV a name', 'תנו שם לטלוויזיה', 'Дайте телевидению имя');
  add('Type your own. The set gets a new name plate too.', 'כתבו שם משלכם. גם הטלוויזיה תקבל שלט חדש.', 'Впишите своё. На телевизоре тоже появится новая табличка.');
  add("It's the first thing Homemade TV asks. It goes on every channel's logo, and it's the name you'll see in your TV app.",
    'זה הדבר הראשון ש-Homemade TV שואלת. השם מופיע על הלוגו של כל ערוץ, וזה השם שתראו באפליקציית הטלוויזיה.',
    'Это первое, о чём спросит Homemade TV. Имя попадает на логотип каждого канала, и его же вы увидите в приложении на телевизоре.');
  add("e.g. Grandma's TV", 'למשל: הטלוויזיה של סבתא', 'например, «Бабушкино ТВ»');
  add('Name your TV', 'שם לטלוויזיה', 'Название вашего ТВ');
  add('Logo of channel 1, Saturday Morning', 'הלוגו של ערוץ 1, שבת בבוקר', 'Логотип канала 1, «Субботнее утро»');
  add('Logo of channel 2, Wind and Water', 'הלוגו של ערוץ 2, רוח ומים', 'Логотип канала 2, «Ветер и вода»');
  add('Logo of channel 4, Nothing Much', 'הלוגו של ערוץ 4, לא משהו מיוחד', 'Логотип канала 4, «Ничего особенного»');
  add('Then type one address into your TV', 'ואז מקלידים כתובת אחת בטלוויזיה', 'А потом вбиваете в телевизор один адрес');
  add('Get a TV app that plays IPTV', 'מתקינים אפליקציה שמנגנת IPTV', 'Поставьте приложение с поддержкой IPTV');
  add('On Android TV, install OTT Navigator or TiviMate from the Google Play Store.', 'ב-Android TV מתקינים את OTT Navigator או TiviMate מחנות Google Play.', 'На Android TV установите OTT Navigator или TiviMate из Google Play.');
  add('Add a playlist by its address', 'מוסיפים פלייליסט לפי הכתובת', 'Добавьте плейлист по адресу');
  add('Choose Add playlist, then Link or URL. Homemade TV shows you the address on your computer. It looks like this one:',
    'בוחרים Add playlist ואז Link או URL. את הכתובת Homemade TV מציגה במחשב. היא נראית ככה:',
    'Выберите Add playlist, затем Link или URL. Адрес Homemade TV покажет на компьютере. Выглядит он так:');
  add('Type the address into the TV', 'הקלדת הכתובת בטלוויזיה', 'Введите адрес в телевизор');
  add('Type it here', 'מקלידים כאן', 'Вводите сюда');
  add('Type it for me', 'להקליד בשבילי', 'Набрать за меня');
  add('Watch', 'וצופים', 'Смотрите');
  add('Your channels, their logos and the guide are in the app. The TV and the computer need to be on the same Wi-Fi.',
    'הערוצים, הלוגואים והמדריך נמצאים באפליקציה. הטלוויזיה והמחשב צריכים להיות באותו Wi-Fi.',
    'Ваши каналы, логотипы и телепрограмма будут в приложении. Телевизор и компьютер должны быть в одной сети Wi-Fi.');
  add('Get Homemade TV', 'להורדת Homemade TV', 'Скачать Homemade TV');
  add('Includes FFmpeg (GPLv3), source: <a href="https://ffmpeg.org">ffmpeg.org</a> and <a href="https://www.gyan.dev/ffmpeg/builds/">gyan.dev</a>. Show details from <a href="https://www.tvmaze.com">TVmaze</a> (CC BY-SA).',
    'כולל FFmpeg (רישיון GPLv3), קוד מקור: <a href="https://ffmpeg.org">ffmpeg.org</a> ו-<a href="https://www.gyan.dev/ffmpeg/builds/">gyan.dev</a>. פרטי התוכניות מ-<a href="https://www.tvmaze.com">TVmaze</a> (CC BY-SA).',
    'Внутри FFmpeg (GPLv3), исходный код: <a href="https://ffmpeg.org">ffmpeg.org</a> и <a href="https://www.gyan.dev/ffmpeg/builds/">gyan.dev</a>. Сведения о передачах с <a href="https://www.tvmaze.com">TVmaze</a> (CC BY-SA).');
  add('Good to know', 'טוב לדעת', 'Полезно знать');
  add('The computer has to stay on', 'המחשב צריך להישאר דלוק', 'Компьютер должен быть включён');
  add('It is the station. Homemade TV sits quietly by the clock and keeps the computer awake while someone is watching. When the computer is off or asleep, so is your TV.',
    'הוא התחנה. Homemade TV יושבת בשקט ליד השעון ולא נותנת למחשב להירדם כל עוד מישהו צופה. כשהמחשב כבוי או ישן, גם הטלוויזיה.',
    'Он и есть телецентр. Homemade TV тихо сидит возле часов и не даёт компьютеру уснуть, пока кто-то смотрит. Если компьютер выключен или спит, телевидение тоже.');
  add('Windows may warn you the first time', 'בפעם הראשונה Windows עשוי להזהיר', 'В первый раз Windows может предупредить');
  add("The app isn't signed, so Windows may say it protected your PC. Press More info, then Run anyway. When it asks about network access, tick both boxes and allow it, or your TV can't reach the computer.",
    'התוכנה לא חתומה, ולכן Windows עשוי להודיע שהוא הגן על המחשב. לוחצים על "מידע נוסף" ואז על "הפעל בכל זאת". כשמופיעה בקשה לגישה לרשת, מסמנים את שתי התיבות ומאשרים, אחרת הטלוויזיה לא תגיע למחשב.',
    'Программа не подписана, поэтому Windows может сообщить, что защитила компьютер. Нажмите «Подробнее», затем «Выполнить в любом случае». Когда спросят про доступ к сети, отметьте оба пункта и разрешите, иначе телевизор не достучится до компьютера.');
  add('TV apps to try', 'אפליקציות טלוויזיה שכדאי לנסות', 'Приложения для телевизора');
  add('Android TV, Google TV, Fire TV', 'Android TV, Google TV, Fire TV', 'Android TV, Google TV, Fire TV');
  add('Windows, Mac', 'Windows, Mac', 'Windows, Mac');
  add('Kodi, or VLC without the guide', 'Kodi, או VLC בלי מדריך', 'Kodi или VLC без телепрограммы');
  add("OTT Player takes the playlist as a file, and can't show your guide or logos.", 'OTT Player מקבלת את הפלייליסט כקובץ, ולא יודעת להציג את המדריך או הלוגואים.', 'OTT Player принимает плейлист только файлом и не показывает телепрограмму и логотипы.');
  add("It's for your home", 'זה מיועד לבית', 'Это для дома');
  add('There\'s no login, so anyone on your Wi-Fi can open its page. It needs the internet, and new versions don\'t install themselves. The app asks GitHub once a day if there\'s a newer one, and tells you.',
    'אין כניסה עם סיסמה, אז כל מי שמחובר ל-Wi-Fi שלכם יכול לפתוח את הדף. צריך אינטרנט, וגרסאות חדשות לא מותקנות לבד. פעם ביום התוכנה בודקת ב-GitHub אם יצאה גרסה חדשה, ומודיעה לכם.',
    'Входа по паролю нет, поэтому страницу может открыть любой в вашей сети Wi-Fi. Нужен интернет, а новые версии сами не устанавливаются. Раз в день программа проверяет на GitHub, не вышла ли новая, и сообщает вам.');
  add('Shows vary', 'זה תלוי בתוכנית', 'Передачи бывают разные');
  add('Some are easy to find on the Internet Archive, some have a handful of episodes, some have none. For those, your own files fill the gap. Videos under a minute are skipped. The first time you tune in to a show from the Archive, give it 15 to 20 seconds.',
    'חלק קל למצוא ב-Internet Archive, לחלק יש רק כמה פרקים, ולחלק אין בכלל. שם הקבצים שלכם משלימים את החסר. סרטונים קצרים מדקה מדולגים. בפעם הראשונה שעוברים לתוכנית מהארכיון, תנו לה 15 עד 20 שניות.',
    'Одни легко найти в Internet Archive, у других там всего несколько серий, а третьих нет совсем. Тогда выручают ваши файлы. Ролики короче минуты пропускаются. При первом включении передачи из архива дайте ей 15–20 секунд.');
  add("It doesn't run on coins", 'זה לא עובד על מטבעות', 'Монетки ему не нужны');
  add('Some old hotel TVs had a box like this on the side. Homemade TV is free, so this one is only for buying me a coffee.',
    'לחלק מהטלוויזיות הישנות במלונות הייתה קופסה כזו בצד. Homemade TV חינמית, אז הקופסה הזאת היא רק לקפה בשבילי.',
    'У некоторых старых гостиничных телевизоров сбоку была такая коробочка. Homemade TV бесплатна, так что эта коробочка только для того, чтобы угостить меня кофе.');
  add('COINS', 'מטבעות', 'МОНЕТЫ');
  add('Loading Ko-fi', 'Ko-fi בטעינה', 'Загружается Ko-fi');
  add("It's downloading. What happens next:", 'ההורדה התחילה. מה קורה עכשיו:', 'Скачивание началось. Что дальше:');
  add('Right-click the zip and choose <b>Extract All</b>. It takes about 480 MB, and won\'t start from inside the zip.',
    'לוחצים קליק ימני על ה-zip ובוחרים <b>חלץ הכל</b>. זה תופס בערך <span dir="ltr">480 MB</span>, ולא ירוץ מתוך ה-zip.',
    'Щёлкните по архиву правой кнопкой и выберите <b>Извлечь все</b>. Нужно около 480 МБ, а прямо из архива программа не запустится.');
  add('Open the <b>Homemade TV</b> folder and double-click <b>Homemade TV.exe</b>.', 'פותחים את התיקייה <b>Homemade TV</b> ולוחצים פעמיים על <b>Homemade TV.exe</b>.', 'Откройте папку <b>Homemade TV</b> и дважды щёлкните по <b>Homemade TV.exe</b>.');
  add('Windows may say it protected your PC. The app isn\'t signed, that\'s all. Have a go here: <span class="smart"><span class="smart-h">Windows protected your PC</span><button type="button" data-more="">More info</button><button type="button" data-run="" hidden="">Run anyway</button><span class="smart-ok" hidden="">That\'s it. Same two clicks on the real one.</span></span>',
    'ייתכן ש-Windows יודיע שהוא הגן על המחשב. זה רק כי התוכנה לא חתומה. אפשר להתאמן כאן: <span class="smart" dir="rtl"><span class="smart-h">Windows הגן על המחשב שלך</span><button type="button" data-more="">מידע נוסף</button><button type="button" data-run="" hidden="">הפעל בכל זאת</button><span class="smart-ok" hidden="">זהו. אותן שתי לחיצות גם בדבר האמיתי.</span></span>',
    'Windows может сообщить, что защитила компьютер. Дело лишь в том, что программа не подписана. Потренируйтесь: <span class="smart"><span class="smart-h">Система Windows защитила ваш компьютер</span><button type="button" data-more="">Подробнее</button><button type="button" data-run="" hidden="">Выполнить в любом случае</button><span class="smart-ok" hidden="">Вот и всё. В настоящем окне те же два щелчка.</span></span>');
  add('When Windows asks about network access, tick both boxes and allow it. Your TV needs it.', 'כש-Windows מבקש אישור לגישה לרשת, מסמנים את שתי התיבות ומאשרים. הטלוויזיה צריכה את זה.', 'Когда Windows спросит про доступ к сети, отметьте оба пункта и разрешите. Без этого телевизор не подключится.');
  add('Nothing happened? <a data-again="" href="https://github.com/roninkray/homemade-tv/releases/latest/download/HomemadeTV-Windows.zip">Start the download again</a>',
    'לא קרה כלום? <a data-again="" href="https://github.com/roninkray/homemade-tv/releases/latest/download/HomemadeTV-Windows.zip">להתחיל את ההורדה שוב</a>',
    'Ничего не произошло? <a data-again="" href="https://github.com/roninkray/homemade-tv/releases/latest/download/HomemadeTV-Windows.zip">Скачать ещё раз</a>');

  // ── written by the scripts: channels, buttons, the guide, what is read aloud ──
  add('Saturday Morning', 'שבת בבוקר', 'Субботнее утро'); add('Wind and Water', 'רוח ומים', 'Ветер и вода'); add('After Dark', 'אחרי החשכה', 'После заката');
  add('Nothing Much', 'שום דבר מיוחד', 'Ничего особенного'); add('My channel', 'הערוץ שלי', 'Мой канал'); add('My TV', 'הטלוויזיה שלי', 'Моё ТВ');
  add('Logo of channel 4, Nothing Much', 'הלוגו של ערוץ 4, שום דבר מיוחד', 'Логотип канала 4, «Ничего особенного»');
  add('Rarely', 'לעיתים רחוקות', 'Редко'); add('Less', 'פחות', 'Реже'); add('Normal', 'רגיל', 'Обычно'); add('More', 'יותר', 'Чаще'); add('Lots', 'המון', 'Очень часто');
  add('Today', 'היום', 'Сегодня'); add('Tomorrow', 'מחר', 'Завтра'); add('Now', 'עכשיו', 'Сейчас');
  add('Channel {0}', 'ערוץ {0}', 'Канал {0}'); add('Channel {0} is empty', 'ערוץ {0} ריק', 'Канал {0} пуст');
  add('Add a show and it starts', 'הוסיפו תוכנית וזה מתחיל', 'Добавьте передачу, и начнём'); add('Give it a show', 'תנו לו תוכנית', 'Дайте ему передачу');
  add('Nothing scheduled yet', 'עוד לא תוכנן כלום', 'Пока ничего не запланировано'); add('{0} to {1}', '{0} עד {1}', '{0} – {1}'); add('Nothing yet', 'עוד אין כלום', 'Пока пусто');
  add("You're watching", 'צופים עכשיו', 'Вы смотрите'); add('{0}, until {1}', '{0}, עד {1}', '{0}, до {1}'); add('Next: {0}', 'אחר כך: {0}', 'Далее: {0}'); add('Nothing on yet', 'עוד לא משודר כלום', 'Пока ничего не идёт');
  add('Add a playlist', 'הוספת פלייליסט', 'Добавить плейлист'); add('Playlist address', 'כתובת הפלייליסט', 'Адрес плейлиста'); add('Loading', 'בטעינה', 'Загрузка'); add('Add', 'להוסיף', 'Добавить');
  add('Check that against your computer', 'כדאי להשוות למה שבמחשב', 'Сверьте с компьютером'); add('Your apps', 'האפליקציות שלכם', 'Ваши приложения'); add('IPTV app', 'אפליקציית IPTV', 'IPTV-плеер');
  add('Installed. Press OK to open it.', 'הותקנה. לחצו OK כדי לפתוח.', 'Установлено. Нажмите OK, чтобы открыть.');
  add("That's all from us", 'זהו להיום מאיתנו', 'На этом всё'); add('Good night', 'לילה טוב', 'Спокойной ночи');
  add('Until {0}', 'עד {0}', 'До {0}'); add('Vol', 'קול', 'Звук');
  add('Sleep {0}', 'שינה {0}', 'Сон {0}'); add('Sleep off', 'טיימר כבוי', 'Сон выкл.'); add('Off at {0}', 'כיבוי ב-{0}', 'Выкл. в {0}');
  add('Volume {0}', 'עוצמה {0}', 'Громкость {0}'); add('Muted', 'מושתק', 'Без звука');
  add('Channel {0}, {1}, {2}', 'ערוץ {0}, {1}, {2}', 'Канал {0}, {1}, {2}'); add('Channel {0}, {1}, empty', 'ערוץ {0}, {1}, ריק', 'Канал {0}, {1}, пусто');
  add('You missed {0} seconds', 'התפספסו {0} שניות', 'Пропущено секунд: {0}'); add('You missed {0} minutes', 'התפספסו {0} דקות', 'Пропущено минут: {0}'); add('{0} of channel {1}.', '{0} בערוץ {1}.', '{0}, канал {1}.');
  add('Off for {0} second. It carried on', 'כבוי שנייה אחת. השידור המשיך', 'Выключено секунд: {0}. Эфир шёл дальше');
  add('Off for {0} seconds. It carried on', 'כבוי {0} שניות. השידור המשיך', 'Выключено секунд: {0}. Эфир шёл дальше');
  add('Off for {0} minutes. It carried on', 'כבוי {0} דקות. השידור המשיך', 'Выключено минут: {0}. Эфир шёл дальше');
  add('Television on.', 'הטלוויזיה דולקת.', 'Телевизор включён.'); add('Television off. The channels carry on.', 'הטלוויזיה כבויה. הערוצים ממשיכים.', 'Телевизор выключен. Каналы продолжают идти.');
  add('Sleep timer, {0} minutes', 'טיימר שינה, {0} דקות', 'Таймер сна: {0} минут'); add('Sleep timer set to {0} minutes.', 'טיימר השינה כוון ל-{0} דקות.', 'Таймер сна установлен на {0} минут.'); add('Sleep timer off.', 'טיימר השינה כבוי.', 'Таймер сна выключен.');
  add('The sleep timer switched the television off. Press anything to wake it.', 'טיימר השינה כיבה את הטלוויזיה. לחצו על משהו כדי להעיר אותה.', 'Таймер сна выключил телевизор. Нажмите что угодно, чтобы разбудить.');
  add('Next at {0}, {1}', 'ב-{0}: {1}', 'В {0}: {1}'); add('{0}, {1}', '{0}, {1}', '{0}, {1}');
  add('{0}, {1} to {2} on {3}, {4}', '{0}, {1} עד {2} בערוץ {3}, {4}', '{0}, {1} – {2}, канал {3}, {4}');
  add("Nothing scheduled yet. You'll fill this one further down.", 'עוד לא תוכנן כלום. את הערוץ הזה ממלאים בהמשך הדף.', 'Пока ничего не запланировано. Этот канал вы заполните ниже.');
  add('Nothing by that name on this page. Try “fish”, “bus” or “soup”.', 'אין בדף הזה משהו בשם כזה. נסו "דגים", "אוטובוס" או "מרק".', 'На этой странице такого нет. Попробуйте «рыб», «автобус» или «суп».');
  add('Added', 'נוסף', 'Добавлено'); add('Add {0}', 'להוסיף את {0}', 'Добавить: {0}');
  add('Your library is empty. Search above to add a show.', 'הספרייה ריקה. חפשו למעלה כדי להוסיף תוכנית.', 'Библиотека пуста. Найдите передачу выше и добавьте.');
  add('{0} on channel 5', '{0} בערוץ 5', '{0} на канале 5'); add('Show {0} less', 'לשדר פחות את {0}', 'Показывать реже: {0}'); add('Show {0} more', 'לשדר יותר את {0}', 'Показывать чаще: {0}'); add('{0}: {1}', '{0}: {1}', '{0}: {1}');
  add('Two shows just take turns. Add a third', 'שתי תוכניות פשוט מתחלפות. הוסיפו שלישית', 'Две передачи просто чередуются. Добавьте третью'); add('One show has it all to itself', 'תוכנית אחת תופסת את הכול', 'Весь канал достался одной передаче');
  add('{0} programmes in 48 hours, {1} of them {2}', '{0} שידורים ב-48 שעות, מתוכם {1} של {2}', 'Выпусков за 48 часов: {0}, из них «{2}»: {1}'); add('{0} {1}, {2}', '{0} {1}, {2}', '{0} {1}, {2}');
  add('From now', 'מעכשיו', 'С этой минуты'); add('The day after', 'ביום שאחרי', 'Следующие сутки');
  add('Link copied', 'הקישור הועתק', 'Ссылка скопирована'); add('A TV station for my computer', 'תחנת טלוויזיה למחשב שלי', 'Телеканал для моего компьютера');
  add('Connected. Your channels are on the TV.', 'מחובר. הערוצים בטלוויזיה.', 'Подключено. Ваши каналы на телевизоре.');

  // ── the made-up shows ──
  add('Snail Grand Prix', 'גרנד פרי החלזונות', 'Улиточное Гран-при'); add('Two snails, two metres, live commentary.', 'שני חלזונות, שני מטרים, פרשנות בשידור חי.', 'Две улитки, два метра, прямой репортаж.');
  add('Soup with Olga', 'מרק עם אולגה', 'Суп с Ольгой'); add('An octopus, a pot, whatever is in reach.', 'תמנון, סיר, וכל מה שבהישג זרוע.', 'Осьминог, кастрюля и всё, что попалось под щупальце.');
  add('Captain Mop', 'קפטן סמרטוט', 'Капитан Швабра'); add('One man, one bathtub, no land yet.', 'איש אחד, אמבטיה אחת, ועוד אין יבשה.', 'Один человек, одна ванна, земли пока нет.');
  add('The Weather, by Kevin', 'מזג האוויר עם קווין', 'Погода с Кевином'); add('A small cloud reads the forecast, and causes it.', 'ענן קטן מקריא את התחזית, וגם גורם לה.', 'Маленькая тучка читает прогноз и сама его устраивает.');
  add('Inspector Crumb', 'המפקח פירור', 'Инспектор Крошка'); add('The hardest slice on the force.', 'הפרוסה הכי קשוחה במשטרה.', 'Самый чёрствый ломоть во всей полиции.');
  add('Moon Laundry', 'מכבסת הירח', 'Лунная прачечная'); add('Someone has to hang it all out.', 'מישהו צריך לתלות את כל זה.', 'Кто-то же должен всё это развесить.');
  add('Ten Minutes of Fish', 'עשר דקות של דגים', 'Десять минут рыб'); add('It does what it says. Gerald reads the paper.', 'בדיוק מה שכתוב. ג\'רלד קורא עיתון.', 'Всё как в названии. Джеральд читает газету.');
  add('The Night Bus', 'אוטובוס הלילה', 'Ночной автобус'); add('A cat drives. Nobody asks where to.', 'חתול נוהג. אף אחד לא שואל לאן.', 'За рулём кот. Куда едем, никто не спрашивает.');
  [['The Long Straight', 'הישורת הארוכה', 'Длинная прямая'], ['Rain Stops Play', 'הגשם עוצר את המשחק', 'Гонка прервана дождём'], ['Doris Changes Lanes', 'דוריס מחליפה נתיב', 'Дорис меняет дорожку'], ['A Leaf on the Track', 'עלה על המסלול', 'Лист на трассе'], ['Photo Finish, Part One', 'פוטו פיניש, חלק ראשון', 'Фотофиниш, часть первая'], ['The Slow Lap', 'ההקפה האיטית', 'Медленный круг'],
    ['The Left Boot', 'המגף השמאלי', 'Левый сапог'], ['Eight Spoons', 'שמונה כפות', 'Восемь ложек'], ['Too Much Salt', 'יותר מדי מלח', 'Пересол'], ['Soup for Nobody', 'מרק לאף אחד', 'Суп ни для кого'], ['Thursday Broth', 'ציר של יום חמישי', 'Четверговый бульон'], ['The Lid Comes Off', 'המכסה עף', 'Крышка слетает'],
    ['Still No Land', 'עדיין אין יבשה', 'Земли всё нет'], ['The Closed Door', 'הדלת הסגורה', 'Закрытая дверь'], ['A Whale Called Susan', 'לווייתנית בשם סוזן', 'Кит по имени Сьюзан'], ['Out of Bubble Bath', 'נגמר הקצף', 'Пена кончилась'], ['The Sofa Incident', 'תקרית הספה', 'Происшествие с диваном'], ['Land, Possibly', 'יבשה, אולי', 'Возможно, земля'],
    ['Mostly Me', 'בעיקר אני', 'В основном я'], ['Outlook: Sorry', 'התחזית: סליחה', 'Прогноз: извините'], ['A Dry Spell in Dry End', 'בצורת בקצה היבש', 'Засуха в Сухом Тупике'], ['Umbrella, Of Course', 'מטרייה, ברור', 'Конечно же, зонтик'], ['The Week Behind', 'השבוע שהיה', 'Неделя позади'], ['Sunny, If I Leave', 'שמשי, אם אלך מפה', 'Солнечно, если уйти'],
    ['Butter Side Down', 'על צד החמאה', 'Маслом вниз'], ['The Warm Jam Affair', 'פרשת הריבה החמה', 'Дело о тёплом варенье'], ['A Crumpet Goes Missing', 'לחמנייה נעלמה', 'Пропала булочка'], ['Death by Toaster', 'מוות בטוסטר', 'Смерть в тостере'], ['The Marmalade Rang', 'המרמלדה התקשרה', 'Звонил мармелад'], ['Burnt', 'שרוף', 'Подгорел'],
    ['Nothing Dries', 'כלום לא מתייבש', 'Ничего не сохнет'], ['Whites Only', 'רק לבנים', 'Только белое'], ['The Other Sock', 'הגרב השנייה', 'Второй носок'], ['Spin Cycle', 'סחיטה', 'Отжим'], ['A Shirt in Orbit', 'חולצה במסלול', 'Рубашка на орбите'], ['Pegs', 'אטבים', 'Прищепки'],
    ['Fish', 'דגים', 'Рыбы'], ['More Fish', 'עוד דגים', 'Ещё рыбы'], ['Fish Again', 'שוב דגים', 'Опять рыбы'], ['The Crossword', 'התשבץ', 'Кроссворд'], ['Fish, Slightly to the Left', 'דגים, קצת שמאלה', 'Рыбы, чуть левее'], ['Gerald Looks Up', 'ג\'רלד מרים מבט', 'Джеральд поднимает глаза'],
    ['Not the 14', 'לא קו 14', 'Не 14-й'], ['The Potted Passenger', 'נוסע בעציץ', 'Пассажир в горшке'], ['Request Stop', 'תחנה לפי דרישה', 'Остановка по требованию'], ['Exact Change', 'כסף מדויק', 'Без сдачи'], ['Left Sock Lane', 'סמטת הגרב השמאלית', 'Переулок Левого Носка'], ['Last One Home', 'האחרון הביתה', 'Последним домой']
  ].forEach(function (r) { add(r[0], r[1], r[2]); });

  // ── drawn on the screen ──
  add('1 Turbo', '1 טורבו', '1 Турбо'); add('1 Doris', '1 דוריס', '1 Дорис'); add('{0} mm ahead', 'מוביל ב-{0} מ"מ', 'впереди на {0} мм'); add('{0} of 200 cm', '{0} מתוך 200 ס"מ', '{0} из 200 см'); add('{0}cm', '{0} ס"מ', '{0} см');
  add('Doris has blinked', 'דוריס מצמצה', 'Дорис моргнула'); add('Doris smells lettuce', 'דוריס מריחה חסה', 'Дорис чует салат'); add('Doris is doing sums', 'דוריס עושה חשבון', 'Дорис что-то подсчитывает');
  add('Turbo regrets breakfast', 'טורבו מתחרט על ארוחת הבוקר', 'Турбо жалеет о завтраке'); add('Look at that focus', 'איזה ריכוז', 'Какая сосредоточенность'); add('Turbo is giving it everything', 'טורבו נותן את הכול', 'Турбо выкладывается полностью');
  add('And they are still going', 'והם עדיין בתנועה', 'А они всё ещё ползут'); add('The pace is unbearable', 'הקצב בלתי נסבל', 'Темп невыносимый'); add('Nobody has overtaken since Tuesday', 'אין עקיפות מאז יום שלישי', 'Ни одного обгона со вторника'); add('A leaf. There is a leaf on the track', 'עלה. יש עלה על המסלול', 'Лист. На трассе лист'); add('The crowd has brought sandwiches', 'הקהל הביא סנדוויצ\'ים', 'Зрители пришли с бутербродами');
  add('one carrot', 'גזר אחד', 'одна морковка'); add('one boot, left', 'מגף אחד, שמאל', 'один сапог, левый'); add('a clock, finely chopped', 'שעון, קצוץ דק', 'будильник, мелко порубить'); add('an onion, no crying', 'בצל, בלי לבכות', 'луковица, без слёз'); add('duck, rubber', 'ברווז, מגומי', 'утка, резиновая'); add('a love letter', 'מכתב אהבה', 'любовное письмо');
  add('Next, {0}', 'ועכשיו, {0}', 'Дальше: {0}'); add('In the pot', 'בסיר', 'В кастрюле');
  add('Perfect', 'מושלם', 'Идеально'); add('Stir until it stops looking at you', 'לערבב עד שזה מפסיק להסתכל', 'Мешать, пока не перестанет на вас смотреть'); add("Season to taste. Whose taste, I can't say", 'לתבל לפי הטעם. של מי, קשה לדעת', 'Приправить по вкусу. По чьему, неизвестно'); add('More@soup', 'עוד', 'Ещё'); add('My mother used two boots', 'אמא שלי הייתה שמה שני מגפיים', 'Мама клала два сапога');
  add('Mop', 'מגב', 'Швабра'); add('Closed', 'סגור', 'Закрыто'); add('Day {0}. {1}', 'יום {0}. {1}', 'День {0}. {1}');
  add('Still no land', 'עדיין אין יבשה', 'Земли всё нет'); add('Saw a door. It was closed', 'ראיתי דלת. היא הייתה סגורה', 'Мимо проплыла дверь. Закрытая'); add('The whale has better manners than my crew', 'ללווייתנית יש נימוסים יותר טובים מלצוות שלי', 'У кита манеры лучше, чем у моей команды'); add('I have no crew', 'אין לי צוות', 'Нет у меня команды'); add('Used the last of the bubble bath', 'נגמר לי הקצף לאמבטיה', 'Пена для ванны кончилась'); add('The sea is wet again', 'הים שוב רטוב', 'Море опять мокрое');
  add('Little Soggy', 'כפר בוצית', 'Малая Сырость'); add('Upper Drizzle', 'טפטוף עילית', 'Верхняя Морось'); add('Port Damp', 'נמל הלחות', 'Порт Слякоть'); add('Dry End', 'הקצה היבש', 'Сухой Тупик'); add('Umbrella', 'מטרייה', 'Зонтик');
  add('Rain', 'גשם', 'Дождь'); add('Fine, for now', 'בינתיים נעים', 'Пока ясно'); add('Forecast {0}', 'תחזית {0}', 'Прогноз {0}');
  add("{0}. I'm so sorry", '{0}. ממש סליחה', '{0}. Простите, пожалуйста'); add('It follows me wherever I go', 'זה עוקב אחריי לכל מקום', 'Оно ходит за мной повсюду'); add('Heavy showers in {0}', 'ממטרים כבדים: {0}', '{0}: сильные ливни'); add('I had asked for sunshine', 'ביקשתי שמש', 'А заказ был на солнце'); add('Now over to {0}', 'ועוברים אל {0}', 'А теперь {0}');
  add('It was a wet night. For toast, that matters', 'לילה רטוב. לטוסט זה משנה', 'Ночь была мокрая. Для тоста это важно'); add('Somebody in this town had butter on their hands', 'למישהו בעיר הזאת יש חמאה על הידיים', 'У кого-то в этом городе руки в масле'); add('I kept to the dry side of the street', 'הלכתי בצד היבש של הרחוב', 'Только по сухой стороне улицы');
  add('IOU 1', 'חוב: 1', 'ДОЛГ: 1'); add('crumpet', 'לחמנייה', 'булочка'); add('Clue {0}', 'רמז {0}', 'Улика {0}');
  add('The jam was still warm', 'הריבה עוד הייתה חמה', 'Варенье было ещё тёплым'); add('A butter knife. Too clean', 'סכין חמאה. נקייה מדי', 'Нож для масла. Слишком чистый'); add('Crumbs. But not mine', 'פירורים. לא שלי', 'Крошки. Но не мои'); add('He owed somebody a crumpet', 'הוא היה חייב למישהו לחמנייה', 'Он задолжал кому-то булочку');
  add('Then the phone rang. It was the marmalade', 'ואז הטלפון צלצל. זו הייתה המרמלדה', 'Тут зазвонил телефон. Это был мармелад'); add('I needed a holiday. Somewhere without ducks', 'צריך חופשה. במקום בלי ברווזים', 'Нужен отпуск. Куда-нибудь без уток'); add('Every clue pointed to the fridge', 'כל הרמזים הובילו למקרר', 'Все улики вели к холодильнику');
  add('Socks lost {0}', 'גרביים שאבדו: {0}', 'Потеряно носков: {0}');
  add('Nothing dries up here', 'פה למעלה כלום לא מתייבש', 'Тут наверху ничего не сохнет'); add("It's very quiet", 'שקט פה מאוד', 'Очень тихо'); add('Whose are these?', 'של מי אלה?', 'Это чьё?'); add('I should have separated the colours', 'היה כדאי להפריד צבעים', 'Стоило разделить цветное'); add('Good view, though', 'אבל הנוף יפה', 'Зато вид хороший');
  add('Wet', 'רטוב', 'Мокро'); add('Minute one of fish', 'דקה ראשונה של דגים', 'Первая минута рыб'); add('{0} minute of fish', 'דקה {0} של דגים', 'Минут рыб: {0}'); add('{0} minutes of fish', '{0} דקות של דגים', 'Минут рыб: {0}');
  add('Fish@say', 'דגים', 'Рыбы'); add('Still fish', 'עדיין דגים', 'Всё ещё рыбы'); add('That one is Gerald', 'ההוא זה ג\'רלד', 'Вон тот — Джеральд'); add("He's on the crossword", 'הוא בתשבץ', 'Он разгадывает кроссворд'); add('One of them turned round', 'אחד מהם הסתובב', 'Одна из них развернулась');
  add('Somewhere Else', 'מקום אחר', 'Куда-то ещё'); add('The Big Chair', 'הכיסא הגדול', 'Большой стул'); add('Wrong Street', 'הרחוב הלא נכון', 'Не та улица'); add('The Long Way Round', 'הדרך הארוכה', 'Долгий объезд'); add('Nearly Home', 'כמעט בבית', 'Почти дома');
  add('Bus', 'אוטובוס', 'Автобус'); add('Next stop, {0}', 'התחנה הבאה: {0}', 'Следующая: {0}');
  add('Mind the gap. It\'s quite old', 'זהירות מהמרווח. הוא די ותיק', 'Осторожно, щель. Она довольно старая'); add('Evening', 'ערב טוב', 'Вечер добрый'); add("No, this isn't the 14", 'לא, זה לא קו 14', 'Нет, это не 14-й'); add('Have your ticket or a good story ready', 'להכין כרטיס או סיפור טוב', 'Приготовьте билет или хорошую историю');

  // ── make your own TV (first screen and settings) ──
  add('Homemade TV: make your own TV from your own shows', 'Homemade TV: טלוויזיה משלכם, מהתוכניות שלכם', 'Homemade TV: ваше телевидение из ваших передач');
  add('Streaming', 'סטרימינג', 'Стриминг');
  add('You pick every time', 'בוחרים בכל פעם', 'Выбираете каждый раз');
  add('You pick once', 'בוחרים פעם אחת', 'Выбираете один раз');
  add('Live TV', 'טלוויזיה חיה', 'Эфирное ТВ');
  add('Someone else picked', 'מישהו אחר בחר', 'Выбрали за вас');
  add('Make your own TV', 'תעשו לעצמכם טלוויזיה', 'Сделайте своё телевидение');
  add('Your shows, your station. Set it up once and it\'s just on, like live TV.', 'התוכניות שלכם, התחנה שלכם. מגדירים פעם אחת, ומאז זה פשוט משדר, כמו טלוויזיה חיה.', 'Ваши передачи, ваш канал. Настройте один раз, и он просто идёт, как обычный эфир.');
  add('Your shows', 'התוכניות שלכם', 'Ваши передачи');
  add('Your TV guide', 'לוח השידורים שלכם', 'Ваша телепрограмма');
  add('On now', 'עכשיו', 'Сейчас');
  add('{0} is on your TV', '{0} נוספה לטלוויזיה שלכם', '«{0}» теперь на вашем ТВ');
  add('{0} is off your TV', '{0} הוסרה מהטלוויזיה שלכם', '«{0}» убрано с вашего ТВ');
  add('Mix your own channels', 'מרכיבים ערוצים משלכם', 'Соберите свои каналы');
  add('Set it up the way a TV should be', 'מסדרים אותה כמו שטלוויזיה צריכה להיות', 'Настройте всё, как должно быть у телевизора');
  add('Channels', 'ערוצים', 'Каналы');
  add('Their names, numbers and order', 'השמות, המספרים והסדר שלהם', 'Названия, номера и порядок');
  add('Play order', 'סדר השידור', 'Порядок показа');
  add('Show by show, or every episode shuffled', 'תוכנית אחר תוכנית, או ערבוב של כל הפרקים', 'По передачам или все серии вперемешку');
  add('Logos', 'לוגואים', 'Логотипы');
  add('Made from your TV\'s name, or your own picture', 'נוצרים משם הטלוויזיה, או תמונה משלכם', 'Из названия вашего ТВ или своя картинка');
  add('On air', 'בשידור', 'В эфире');
  add('Skip an episode, reshuffle, or hide a show', 'מדלגים על פרק, מערבבים מחדש או מסתירים תוכנית', 'Пропустить серию, перемешать или скрыть передачу');
  add('Time of day', 'שעות היום', 'Время суток');
  add('Morning, afternoon, evening and night can each have their own shows', 'לבוקר, לצהריים, לערב וללילה אפשר לתת תוכניות משלהם', 'У утра, дня, вечера и ночи могут быть свои передачи');
  add('Disk space', 'מקום בדיסק', 'Место на диске');
  add('Choose how much saved episodes may use, or clear them', 'קובעים כמה מקום יתפסו הפרקים השמורים, או מוחקים אותם', 'Решайте, сколько занимают сохранённые серии, или удалите их');
  add('Backup', 'גיבוי', 'Копия');
  add('Save your channels and shows, and bring them back', 'שומרים את הערוצים והתוכניות ומשחזרים אותם', 'Сохраните каналы и передачи и верните их');
  add('You choose the shows once. Then it\'s just on, like live TV, only yours.', 'בוחרים תוכניות פעם אחת, ומאז זה פשוט משדר, כמו טלוויזיה חיה, רק שלכם.', 'Выберите передачи один раз, и они просто идут, как эфир, только ваш.');
  add('Pick your shows and name your station. Homemade TV plays it around the clock on your TV, like live TV, only yours. A free app for Windows.', 'בוחרים תוכניות, נותנים שם לתחנה, ו-Homemade TV משדרת אותה בטלוויזיה שלכם מסביב לשעון, כמו טלוויזיה חיה, רק שלכם. אפליקציה חינמית ל-Windows.', 'Выберите передачи и назовите канал. Homemade TV круглосуточно показывает его на вашем телевизоре, как эфир, только ваш. Бесплатное приложение для Windows.');
})();
