export type Language = 'en' | 'he' | 'ru'

export const contact = {
  email: 'chef@olivia.kitchen',
  phone: '054-505-5199',
  phoneE164: '+972545055199',
  whatsappNumber: '+972545055199',
}

export const content = {
  en: {
    skip: 'Skip to content', stamp: ['Three kitchens.', 'One beautiful table.'],
    nav: ['The experience', 'Services', 'My kitchens', 'Gallery', 'Contact'], book: 'Let’s plan your table',
    eyebrow: 'PRIVATE CHEF · HAIFA TO NETANYA & THE NORTH', hero: ['A big soul.', 'A lot of flavour.'],
    intro: 'Israeli, Italian and Caucasian food, cooked for your table from Haifa to Netanya and across the North.',
    explore: 'Discover my kitchens', scroll: 'See what I cook', photoNote: 'GOOD FOOD. GOOD COMPANY.',
    ribbon: ['Cooked with care', 'Seasonal ingredients', 'Your table, your occasion', 'A menu built around you'],
    experienceLabel: 'WELCOME TO MY TABLE', experienceTitle: 'A menu made\nfor your table.',
    experienceText: 'I’m Olivia, a private chef. I cook Israeli, Italian and Caucasian food, and we plan the menu together around your guests, your taste and your occasion.',
    experienceEnd: 'You bring the people. I’ll bring the flavour.', signature: 'With love, Olivia', portraitAlt: 'Olivia, private chef, in a black chef’s jacket',
    kitchensLabel: 'THREE ROOTS. ONE KITCHEN.', kitchensTitle: 'Three kitchens,\none menu.',
    kitchensIntro: 'Pick one kitchen, or mix them in a single menu.',
    cuisineNames: ['Israeli', 'Italian', 'Caucasian'],
    cuisineNotes: ['Fresh and generous', 'Simple and seasonal', 'Warm and aromatic'],
    cuisineDescriptions: ['Mezze, fresh herbs and good produce. A table for sharing.', 'Pasta, seasonal produce and a long, unhurried meal.', 'Saffron rice, fresh herbs and hearty, comforting dishes. A tradition of hospitality.'],
    galleryLabel: 'FROM THE KITCHEN', galleryTitle: 'Dishes I’ve cooked.', galleryText: 'Starters, mains and desserts.', all: 'All flavours', savoury: 'Starters & mains', desserts: 'Desserts',
    imageDisclosure: 'Photographs of dishes I prepared. © JonathanKrav', viewImage: 'View image', close: 'Close',
    contactLabel: 'REQUEST A MENU', contactTitle: 'Tell me about\nyour event.',
    contactText: 'Write the date, the number of guests and any dietary needs, and I’ll reply with menu ideas.',
    emailLabel: 'WRITE TO ME', whatsapp: 'Connect on WhatsApp', whatsappUnavailable: 'Leave your WhatsApp number in the form and request a reply there, or reach me by email.', share: 'Share on WhatsApp',
    name: 'Your name', email: 'Email address', phone: 'Phone / WhatsApp', date: 'Preferred date', guests: 'Number of guests', cuisine: 'Your favourite kitchen', choose: 'Inspire me', message: 'Tell me about your occasion',
    namePlaceholder: 'How should I call you?', phonePlaceholder: '+9725xxxxxxxx', emailError: 'Please enter a valid email, like name@example.com.', phoneError: 'Please enter a valid phone number with country code, like +9725xxxxxxxx.', dateError: 'Please choose today or a later date.', guestsError: 'Please enter a number of guests from 1 to 999.', messagePlaceholder: 'The occasion, your ideas, dietary needs…',
    optional: 'optional', send: 'Send my inquiry', sending: 'Sending your inquiry…', privacy: 'Your details are only used to respond to your inquiry.',
    success: 'Your inquiry is on its way!', successText: 'Thank you for inviting me to your table. I’ll be in touch by email to talk about your plans.', another: 'Send another inquiry', error: 'Your inquiry couldn’t be sent. Please try again or email chef@olivia.kitchen.',
    contactsLabel: 'CONTACT', contactsTitle: 'Let’s talk.', contactsText: 'Call, write or message me. I will get back to you to talk through your event.', callLabel: 'CALL', writeLabel: 'WRITE', chatLabel: 'MESSAGE', areaLabel: 'WHERE I WORK', areaValue: 'Haifa to Netanya and the North',
    slogan: 'Three kitchens. Two formats. One chef.',
    footer: 'Good food brings us together.', rights: 'Olivia’s Kitchen. Made with love.', menu: 'Open menu', language: 'Choose language', top: 'Back to top',
  },
  he: {
    skip: 'דילוג לתוכן', stamp: ['שלושה מטבחים.', 'שולחן יפה אחד.'],
    nav: ['החוויה', 'שירותים', 'המטבחים שלי', 'גלריה', 'יצירת קשר'], book: 'נתכנן את הארוחה שלכם',
    eyebrow: 'שפית פרטית · מחיפה ועד נתניה והצפון', hero: ['הרבה נשמה.', 'הרבה טעם.'],
    intro: 'מטבח ישראלי, איטלקי וקווקזי, מבושל לשולחן שלכם מחיפה ועד נתניה ובצפון.',
    explore: 'גלו את המטבחים שלי', scroll: 'ראו מה אני מבשלת', photoNote: 'אוכל טוב. חברה טובה.',
    ribbon: ['מבושל בתשומת לב', 'חומרי גלם עונתיים', 'השולחן שלכם, האירוע שלכם', 'תפריט שנבנה סביבכם'],
    experienceLabel: 'ברוכים הבאים לשולחן שלי', experienceTitle: 'תפריט שנבנה\nלשולחן שלכם.',
    experienceText: 'אני אוליביה, שפית פרטית. אני מבשלת אוכל ישראלי, איטלקי וקווקזי, ובונים יחד תפריט שמתאים לאורחים, לטעם ולאירוע שלכם.',
    experienceEnd: 'אתם מביאים את האנשים. אני אביא את הטעם.', signature: 'באהבה, אוליביה', portraitAlt: 'אוליביה, שפית פרטית, במעיל שף שחור',
    kitchensLabel: 'שלושה שורשים. מטבח אחד.', kitchensTitle: 'שלושה מטבחים,\nתפריט אחד.',
    kitchensIntro: 'בחרו מטבח אחד, או שלבו ביניהם בתפריט אחד.',
    cuisineNames: ['ישראלי', 'איטלקי', 'קווקזי'],
    cuisineNotes: ['טרי ונדיב', 'פשוט ועונתי', 'חם וארומטי'],
    cuisineDescriptions: ['מזטים, עשבי תיבול טריים וחומרי גלם טובים. שולחן שנועד לחלוק.', 'פסטה, תוצרת עונתית וארוחה ארוכה ונינוחה.', 'אורז זעפרן, עשבי תיבול טריים ומנות מנחמות ומשביעות. מסורת של אירוח.'],
    galleryLabel: 'מהמטבח', galleryTitle: 'מנות שהכנתי.', galleryText: 'פתיחות, עיקריות וקינוחים.', all: 'כל הטעמים', savoury: 'פתיחות ועיקריות', desserts: 'קינוחים',
    imageDisclosure: 'צילומי מנות שהכנתי. © JonathanKrav', viewImage: 'הצגת תמונה', close: 'סגירה',
    contactLabel: 'בקשת תפריט', contactTitle: 'ספרו לי\nעל האירוע.',
    contactText: 'כתבו תאריך, מספר אורחים והעדפות תזונה, ואחזור אליכם עם רעיונות לתפריט.',
    emailLabel: 'כתבו לי', whatsapp: 'יצירת קשר בוואטסאפ', whatsappUnavailable: 'השאירו בטופס את מספר הוואטסאפ שלכם ובקשו מענה שם, או פנו אליי במייל.', share: 'שיתוף בוואטסאפ',
    name: 'השם שלכם', email: 'כתובת אימייל', phone: 'טלפון / וואטסאפ', date: 'תאריך מועדף', guests: 'מספר אורחים', cuisine: 'המטבח המועדף', choose: 'הפתיעי אותי', message: 'ספרו לי על האירוע שלכם',
    namePlaceholder: 'איך לקרוא לכם?', phonePlaceholder: '+9725xxxxxxxx', emailError: 'נא להזין כתובת אימייל תקינה, למשל name@example.com.', phoneError: 'נא להזין מספר טלפון תקין עם קידומת מדינה, למשל \u200E+9725xxxxxxxx', dateError: 'נא לבחור את התאריך של היום או תאריך מאוחר יותר.', guestsError: 'נא להזין מספר אורחים בין 1 ל-999.', messagePlaceholder: 'האירוע, הרעיונות שלכם, צרכים תזונתיים…',
    optional: 'לא חובה', send: 'שליחת פנייה', sending: 'הפנייה נשלחת…', privacy: 'הפרטים שלכם ישמשו רק למענה לפנייה.',
    success: 'הפנייה שלכם בדרך!', successText: 'תודה שהזמנתם אותי לשולחן שלכם. אצור קשר באימייל כדי לדבר על התוכניות.', another: 'שליחת פנייה נוספת', error: 'לא ניתן לשלוח את הפנייה. נסו שוב או כתבו לכתובת chef@olivia.kitchen.',
    contactsLabel: 'יצירת קשר', contactsTitle: 'בואו נדבר.', contactsText: 'אפשר להתקשר, לכתוב או לשלוח הודעה. אחזור אליכם כדי לדבר על האירוע.', callLabel: 'טלפון', writeLabel: 'אימייל', chatLabel: 'הודעה', areaLabel: 'איפה אני עובדת', areaValue: 'מחיפה ועד נתניה והצפון',
    slogan: 'שלושה מטבחים. שני פורמטים. שפית אחת.',
    footer: 'אוכל טוב מחבר בינינו.', rights: 'Olivia’s Kitchen. נוצר באהבה.', menu: 'פתיחת תפריט', language: 'בחירת שפה', top: 'חזרה לראש העמוד',
  },
  ru: {
    skip: 'Перейти к содержимому', stamp: ['Три кухни.', 'Один прекрасный стол.'],
    nav: ['Впечатления', 'Услуги', 'Мои кухни', 'Галерея', 'Контакты'], book: 'Спланируем ваш вечер',
    eyebrow: 'ЛИЧНЫЙ ШЕФ · ОТ ХАЙФЫ ДО НЕТАНИИ И СЕВЕР', hero: ['Много души.', 'Много вкуса.'],
    intro: 'Израильская, итальянская и кавказская кухня для вашего стола от Хайфы до Нетании и на севере.',
    explore: 'Откройте мои кухни', scroll: 'Что я готовлю', photoNote: 'ХОРОШАЯ ЕДА. ПРИЯТНАЯ КОМПАНИЯ.',
    ribbon: ['Готовлю с вниманием', 'Сезонные продукты', 'Ваш стол, ваш повод', 'Меню под ваших гостей'],
    experienceLabel: 'ДОБРО ПОЖАЛОВАТЬ К МОЕМУ СТОЛУ', experienceTitle: 'Меню для\nвашего стола.',
    experienceText: 'Я Оливия, частный шеф. Готовлю израильскую, итальянскую и кавказскую кухню, а меню мы составляем вместе: под ваших гостей, ваши вкусы и повод.',
    experienceEnd: 'Вы приглашаете гостей. Я добавляю вкус.', signature: 'С любовью, Оливия', portraitAlt: 'Оливия, частный шеф, в чёрном поварском кителе',
    kitchensLabel: 'ТРИ ТРАДИЦИИ. ОДНА КУХНЯ.', kitchensTitle: 'Три кухни,\nодно меню.',
    kitchensIntro: 'Выберите одну кухню или соберите несколько в одном меню.',
    cuisineNames: ['Израильская', 'Итальянская', 'Кавказская'],
    cuisineNotes: ['Свежая и щедрая', 'Простая и сезонная', 'Тёплая и ароматная'],
    cuisineDescriptions: ['Мезе, свежая зелень и хорошие продукты. Стол, за которым делятся.', 'Паста, сезонные продукты и неспешный ужин.', 'Шафрановый плов, свежая зелень и сытные, домашние блюда. Традиция гостеприимства.'],
    galleryLabel: 'ИЗ КУХНИ', galleryTitle: 'Блюда из моей кухни.', galleryText: 'Закуски, горячее и десерты.', all: 'Все вкусы', savoury: 'Закуски и горячее', desserts: 'Десерты',
    imageDisclosure: 'Фотографии блюд, приготовленных мной. © JonathanKrav', viewImage: 'Открыть изображение', close: 'Закрыть',
    contactLabel: 'ЗАПРОСИТЬ МЕНЮ', contactTitle: 'Расскажите\nо вашем событии.',
    contactText: 'Напишите дату, число гостей и пожелания по питанию, и я отвечу с идеями меню.',
    emailLabel: 'НАПИШИТЕ МНЕ', whatsapp: 'Связаться в WhatsApp', whatsappUnavailable: 'Оставьте в форме номер WhatsApp и попросите ответить там или напишите мне по электронной почте.', share: 'Поделиться в WhatsApp',
    name: 'Ваше имя', email: 'Электронная почта', phone: 'Телефон / WhatsApp', date: 'Желаемая дата', guests: 'Количество гостей', cuisine: 'Любимая кухня', choose: 'Удивите меня', message: 'Расскажите о вашем событии',
    namePlaceholder: 'Как к вам обращаться?', phonePlaceholder: '+9725xxxxxxxx', emailError: 'Введите настоящий адрес почты, например name@example.com.', phoneError: 'Введите номер телефона с кодом страны, например +9725xxxxxxxx.', dateError: 'Выберите сегодняшнюю или более позднюю дату.', guestsError: 'Укажите число гостей от 1 до 999.', messagePlaceholder: 'Повод, ваши идеи, пожелания по питанию…',
    optional: 'необязательно', send: 'Отправить запрос', sending: 'Отправляем запрос…', privacy: 'Ваши данные используются только для ответа на запрос.',
    success: 'Ваш запрос отправлен!', successText: 'Спасибо за приглашение к вашему столу. Я свяжусь с вами по электронной почте, чтобы обсудить планы.', another: 'Отправить ещё один запрос', error: 'Не удалось отправить запрос. Попробуйте ещё раз или напишите на chef@olivia.kitchen.',
    contactsLabel: 'КОНТАКТЫ', contactsTitle: 'Давайте поговорим.', contactsText: 'Позвоните, напишите или отправьте сообщение. Я свяжусь с вами, чтобы обсудить ваше событие.', callLabel: 'ТЕЛЕФОН', writeLabel: 'ПОЧТА', chatLabel: 'СООБЩЕНИЕ', areaLabel: 'ГДЕ Я РАБОТАЮ', areaValue: 'От Хайфы до Нетании и север',
    slogan: 'Три кухни. Два формата. Один шеф.',
    footer: 'Хорошая еда объединяет.', rights: 'Olivia’s Kitchen. Создано с любовью.', menu: 'Открыть меню', language: 'Выбрать язык', top: 'Наверх',
  },
}

export const galleryPhotos = [
  { file: 'caprese-heirloom-tomatoes-mozzarella', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Caprese with heirloom tomatoes, mozzarella, basil and balsamic', he: 'קפרזה עם עגבניות צבעוניות, מוצרלה, בזיליקום ובלסמי', ru: 'Капрезе с разноцветными томатами, моцареллой, базиликом и бальзамиком' } },
  { file: 'salmon-carpaccio-balsamic-radish', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Salmon carpaccio with balsamic, radish and cherry tomato', he: 'קרפצ׳יו סלמון עם בלסמי, צנונית ועגבנייה', ru: 'Карпаччо из лосося с бальзамиком, редисом и черри' } },
  { file: 'caesar-salad-chicken-parmesan', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Caesar salad with chicken, egg and parmesan', he: 'סלט קיסר עם עוף, ביצה ופרמזן', ru: 'Салат Цезарь с курицей, яйцом и пармезаном' } },
  { file: 'italian-starters-table', width: 1280, height: 1600, smWidth: 800, smHeight: 1000, group: 'savoury', captions: { en: 'Italian starters on the table: caprese, salmon carpaccio and Caesar', he: 'פתיחות איטלקיות על השולחן: קפרזה, קרפצ׳יו סלמון וקיסר', ru: 'Итальянские закуски на столе: капрезе, карпаччо из лосося и Цезарь' } },
  { file: 'grilled-rib-steak', width: 1600, height: 1600, smWidth: 800, smHeight: 800, group: 'savoury', captions: { en: 'Grilled rib steak with roasted vegetables', he: 'סטייק צלעות על האש עם ירקות צלויים', ru: 'Стейк на кости на гриле с запечёнными овощами' } },
  { file: 'bagel-egg-avocado', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Bagel with egg, avocado, salmon and mozzarella', he: 'בייגל עם ביצה, אבוקדו, סלמון ומוצרלה', ru: 'Бейгль с яйцом, авокадо, лососем и моцареллой' } },
  { file: 'fish-burger', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Fish burger with lettuce and tartar sauce', he: 'פישבורגר עם חסה לאליק ורוטב טרטר', ru: 'Фишбургер с салатом лалик и соусом тартар' } },
  { file: 'fish-burger-potatoes', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Fish burger with fresh cucumber salad, home-style potatoes and tartar sauce', he: 'פישבורגר עם סלט מלפפונים טרי, תפוחי אדמה ביתיים ורוטב טרטר', ru: 'Фишбургер с салатом из свежих огурцов, картошкой по-домашнему и соусом тартар' } },
  { file: 'ratatouille', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Ratatouille', he: 'רטטוי', ru: 'Рататуй' } },
  { file: 'tropical-millefeuille', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'desserts', captions: { en: 'Layered dessert with tropical fruit and raspberries', he: 'קינוח שכבות עם פירות טרופיים ופטל', ru: 'Слоёный десерт с тропическими фруктами и малиной' } },
  { file: 'lamb-and-beef-platter', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Lamb chops and beef medallions with roasted vegetables', he: 'צלעות טלה ומדליוני בקר עם ירקות צלויים', ru: 'Бараньи рёбрышки и медальоны из говядины с овощами' } },
  { file: 'eggplant-rolls', width: 1200, height: 1214, smWidth: 800, smHeight: 809, group: 'savoury', captions: { en: 'Eggplant rolls with tomato filling, tahini and grated cheese', he: 'רולדות חצילים במילוי עגבניות, טחינה וגבינה מגורדת', ru: 'Рулеты из баклажана с томатной начинкой, тахини и тёртым сыром' } },
  { file: 'tomato-bruschetta', width: 1496, height: 1392, smWidth: 800, smHeight: 744, group: 'savoury', captions: { en: 'Bruschetta with roasted cherry tomatoes, fresh cheese and basil', he: 'ברושטה עם עגבניות שרי צלויות, גבינה טרייה ובזיליקום', ru: 'Брускетты с запечёнными черри, свежим сыром и базиликом' } },
  { file: 'mozzarella-pesto-salad', width: 1440, height: 1060, smWidth: 800, smHeight: 589, group: 'savoury', captions: { en: 'Mozzarella salad with tomatoes, pesto and balsamic', he: 'סלט מוצרלה עם עגבניות, פסטו ובלסמי', ru: 'Салат с моцареллой, томатами, песто и бальзамиком' } },
  { file: 'seared-salmon-puree', width: 1280, height: 1600, smWidth: 800, smHeight: 1000, group: 'savoury', captions: { en: 'Seared salmon with silky purée', he: 'סלמון צרוב עם פירה קטיפתי', ru: 'Лосось с нежным пюре' } },
  { file: 'strawberry-cheesecake', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'desserts', captions: { en: 'Cheesecake with strawberries and passion fruit', he: 'עוגת גבינה עם תותים ופסיפלורה', ru: 'Чизкейк с клубникой и маракуйей' } },
  { file: 'burrata-heirloom-tomatoes', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Burrata with heirloom tomatoes and basil', he: 'בוראטה עם עגבניות צבעוניות ובזיליקום', ru: 'Буррата с разноцветными томатами и базиликом' } },
  { file: 'sorbet-meringue-dessert', width: 1600, height: 1600, smWidth: 800, smHeight: 800, group: 'desserts', captions: { en: 'Plated dessert with sorbet, meringue and an edible flower', he: 'קינוח מצופה עם סורבה, מרנג ופרח אכיל', ru: 'Десерт с сорбетом, меренгой и съедобным цветком' } },
  { file: 'beef-carpaccio', width: 1600, height: 1600, smWidth: 800, smHeight: 800, group: 'savoury', captions: { en: 'Beef carpaccio with pine nuts and radish', he: 'קרפצ׳יו בקר עם צנוברים וצנונית', ru: 'Карпаччо из говядины с кедровыми орешками и редисом' } },
  { file: 'crispy-skin-fish', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Fish with crisp skin and fresh salad', he: 'דג עם עור פריך וסלט טרי', ru: 'Рыба с хрустящей кожицей и свежим салатом' } },
  { file: 'chocolate-plated-dessert', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'desserts', captions: { en: 'Chocolate plated dessert with an edible flower', he: 'קינוח שוקולד מצופה עם פרח אכיל', ru: 'Шоколадный десерт с съедобным цветком' } },
  { file: 'carpaccio-radish-microherbs', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Beef carpaccio with radish and micro herbs', he: 'קרפצ׳יו בקר עם צנונית ועלי מיקרו', ru: 'Карпаччо из говядины с редисом и микрозеленью' } },
  { file: 'strawberry-tartlets', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'desserts', captions: { en: 'Strawberry tartlets', he: 'טארטלטים תותים', ru: 'Тарталетки с клубникой' } },
  { file: 'warm-starter-red-currants', width: 1600, height: 1200, smWidth: 800, smHeight: 600, group: 'savoury', captions: { en: 'Warm starter with red currants and micro herbs', he: 'מנה ראשונה חמה עם דומדמניות אדומות ועלי מיקרו', ru: 'Тёплая закуска с красной смородиной и микрозеленью' } },
  { file: 'chocolate-strawberry-tart', width: 1280, height: 1600, smWidth: 800, smHeight: 1000, group: 'desserts', captions: { en: 'Chocolate cream tart with strawberries and gilded hazelnuts', he: 'טארט קרם שוקולד עם תותים ואגוזי לוז מוזהבים', ru: 'Шоколадный тарт с клубникой и позолоченным фундуком' } },
  { file: 'peanut-caramel-bars', width: 1280, height: 1600, smWidth: 800, smHeight: 1000, group: 'desserts', captions: { en: 'Chocolate bars with peanut caramel', he: 'חטיפי שוקולד עם קרמל בוטנים', ru: 'Шоколадные батончики с арахисовой карамелью' } },
] as const

export const videoClips = [
  { file: 'bagel-process', poster: 'bagel-process-poster', width: 1280, height: 714, duration: 'PT19S', uploadDate: '2026-10-19T12:00:00+03:00', captions: { en: 'Bagel with salmon, avocado, egg and mozzarella', he: 'בייגל עם סלמון, אבוקדו, ביצה ומוצרלה', ru: 'Бейгль с лососем, авокадо, яйцом и моцареллой' } },
] as const

export const siteUrl = 'https://olivia.kitchen'

export const seo = {
  en: {
    path: '/en',
    locale: 'en_US',
    title: 'Private Chef from Haifa to Netanya & Northern Israel | Olivia’s Kitchen',
    description: 'I’m Olivia, a private chef from Haifa to Netanya and in the North. Israeli, Italian and Caucasian menus for family events, corporate dinners and friends. Request a menu.',
    serviceType: 'Private chef',
  },
  he: {
    path: '/',
    locale: 'he_IL',
    title: 'שף פרטי חיפה, נתניה והצפון | שפית פרטית מחיפה ועד נתניה | Olivia’s Kitchen',
    description: 'שף פרטי מחיפה ועד נתניה ובצפון: אני אוליביה, שפית פרטית. מטבח ישראלי, איטלקי וקווקזי לאירועים משפחתיים, אירועי חברה וערבי חברים. השאירו פנייה לתפריט.',
    serviceType: 'שפית פרטית',
  },
  ru: {
    path: '/ru',
    locale: 'ru_RU',
    title: 'Частный шеф от Хайфы до Нетании и на севере Израиля | Olivia’s Kitchen',
    description: 'Я Оливия, частный шеф от Хайфы до Нетании и на севере. Израильская, итальянская и кавказская кухня для семейных праздников, корпоративов и друзей. Запросите меню.',
    serviceType: 'Частный шеф',
  },
}

export const sections = {
  en: {
    alts: ['Lamb chops, beef medallions and roasted vegetables on a platter', 'Seared salmon with silky purée', 'Burrata with heirloom tomatoes and basil', 'Grilled lamb ribs with rice and roasted vegetables'],
    video: { label: 'VIDEO', title: 'How it\ncomes together.', intro: 'A few seconds of the process: watch a dish come together.', sound: 'Turn sound on', duration: 'Video, 19 seconds' },
    services: {
      label: 'EVENTS & SERVICE', title: 'Your table for\nup to 40 guests.',
      intro: 'I cook and provide catering for groups of up to 40 guests: family celebrations, corporate events and evenings with friends. You decide how much to take on and what kind of evening you want.',
      guests: ['up to 40', 'guests'],
      groups: [
        { title: 'Occasions', items: [
          { title: 'Family celebrations', text: 'Birthdays, holidays and special dates around one table.' },
          { title: 'Corporate events', text: 'Team lunches and dinners, and receptions for colleagues and clients.' },
          { title: 'Evenings with friends', text: 'A relaxed table for your friends, with no time spent in the kitchen.' },
        ] },
        { title: 'Level of service', items: [
          { title: 'Full service', text: 'I cook and serve the dishes, so you can stay with your guests.' },
          { title: 'Cooking only', text: 'I prepare the food and the serving stays with you.' },
        ] },
        { title: 'Menu format', items: [
          { title: 'Full menu', text: 'A seated meal served course by course, from starters to dessert.' },
          { title: 'Buffet', text: 'A table full of dishes that guests enjoy at their own pace.' },
        ] },
      ],
      note: 'Tell me the date, the number of guests and the format you prefer, and I will plan the menu with you.', button: 'Let’s plan your table',
    },
    kashrut: {
      label: 'KASHRUT', title: 'A kitchen that fits\nyour home.',
      intro: 'Every home keeps its own rules, so the menu is built around yours. There are three options.',
      options: [
        { title: 'Kosher', text: 'A menu planned around the kashrut rules of your home, including the separation of meat and dairy.' },
        { title: 'Kosher-style', text: 'No pork or shellfish and no mixing of meat and dairy.' },
        { title: 'Not kosher', text: 'A menu without kashrut limits: meat and dairy can share one table. No pork.' },
      ],
    },
    menu: {
      label: 'MENU', title: 'A taste of\nthe menu.',
      intro: 'A sample of what I cook. We shape the final menu together around your evening.',
      categories: [
        { title: 'Cold dishes & starters', items: ['Caesar salad', 'Vegetable salad', 'Burrata salad', 'Halloumi salad', 'Caprese salad', 'Artichoke salad', 'Mangal salad', 'Battered fried eggplant with salsa', 'Salmon carpaccio', 'Eggplant rolls filled with cheese', 'Coal-roasted eggplant with tahini', 'Niçoise salad'] },
        { title: 'Main dishes', items: ['Salmon steak', 'Azerbaijani plov (rice served separately)', 'Pulled beef', 'Dolma in eggplant and in tomatoes', 'Beef braised in beer', 'Goulash', 'Oven-baked fish', 'Grilled chicken', 'Fish burgers', 'Moroccan-style fish in tomato sauce', 'Conchiglioni with cheese'] },
        { title: 'Sides', items: ['Ratatouille', 'Fried rice', 'Baked potatoes with cheese and sour cream sauce', 'Mashed potatoes', 'Sweet potato mash', 'Roasted vegetables', 'Green beans in wine'] },
        { title: 'Pasta', items: ['Cream pasta', 'Tomato pasta', 'Salmon pasta', 'Cream and mushroom pasta', 'Rosé pasta', 'Bolognese'] },
        { title: 'Breakfasts', items: ['Bagel with salmon and egg', 'Eggs Benedict', 'Cheese spreads', 'Cheese platter', 'Vegetable platter', 'Fruit platter'] },
      ],
    },
    areas: {
      label: 'WHERE I WORK', title: 'Haifa to Netanya\nand the North.',
      text: 'I work from Haifa to Netanya and across Northern Israel. If you are somewhere else in Israel, write to me and I will check.',
      cities: ['Haifa', 'The Krayot', 'Nesher', 'Zichron Yaakov', 'Caesarea', 'Hadera', 'Netanya', 'Karmiel', 'Nahariya', 'Akko'],
      links: [{ label: 'Private chef in Haifa', to: '/en/haifa' }, { label: 'Private chef for events in the North', to: '/en/north' }, { label: 'Private chef in Hadera', to: '/en/hadera' }, { label: 'Private chef in Netanya', to: '/en/netanya' }],
    },
    faq: {
      label: 'GOOD TO KNOW', title: 'Frequently\nasked questions.',
      items: [
        { q: 'Where do I work?', a: 'From Haifa to Netanya and across Northern Israel: Haifa, the Krayot, Nesher, Zichron Yaakov, Caesarea, Hadera, Netanya, Karmiel, Nahariya, Akko and the surrounding area. If you are elsewhere in Israel, write to me and I will check.' },
        { q: 'Is kosher food available?', a: 'Yes. There are three options: kosher, kosher-style and not kosher. Tell me in your inquiry what suits your home.' },
        { q: 'Which cuisines can I choose?', a: 'Israeli, Italian and Caucasian. Pick one kitchen or combine them in a single menu.' },
        { q: 'What kind of occasions is this for?', a: 'Family celebrations, corporate events and evenings with friends, for groups of up to 40 guests. Choose full service or cooking only, and a full menu or a buffet.' },
        { q: 'What about allergies and dietary needs?', a: 'Mention them in the inquiry form and I will adapt the menu in a personal conversation.' },
        { q: 'How much does it cost?', a: 'The price depends on the menu, the number of guests and the date. Send an inquiry and you will receive a personal offer.' },
        { q: 'What is Olivia’s Kitchen?', a: 'Olivia’s Kitchen is a private chef service from Haifa to Netanya and across Northern Israel. Olivia cooks Israeli, Italian and Caucasian menus and brings them to your table for groups of up to 40 guests.' },
        { q: 'Is the menu pork-free?', a: 'Yes. I do not cook with pork. Menus can be kosher, kosher-style or not kosher.' },
        { q: 'How do I book?', a: 'Fill in the inquiry form, write to chef@olivia.kitchen or message on WhatsApp. I will get back to you to plan the details.' },
      ],
    },
  },
  he: {
    alts: ['צלעות טלה, מדליוני בקר וירקות צלויים על מגש', 'סלמון צרוב עם פירה קטיפתי', 'בוראטה עם עגבניות צבעוניות ובזיליקום', 'צלעות טלה על האש עם אורז וירקות צלויים'],
    video: { label: 'וידאו', title: 'ככה זה\nנעשה.', intro: 'כמה שניות מהתהליך: ככה מרכיבים מנה.', sound: 'הפעלת צליל', duration: 'סרטון, 19 שניות' },
    services: {
      label: 'אירועים ושירות', title: 'שולחן לקבוצות\nשל עד 40 אורחים.',
      intro: 'אני מבשלת ומספקת קייטרינג לקבוצות של עד 40 אורחים: אירועים משפחתיים, אירועי חברה וערבים עם חברים. אתם בוחרים כמה לקחת על עצמכם ואיזה ערב אתם רוצים.',
      guests: ['עד 40', 'אורחים'],
      groups: [
        { title: 'סוגי אירועים', items: [
          { title: 'אירועים משפחתיים', text: 'ימי הולדת, חגים ותאריכים מיוחדים סביב שולחן אחד.' },
          { title: 'אירועי חברה', text: 'ארוחות צוות וערבי אירוח לעמיתים וללקוחות.' },
          { title: 'מפגשי חברים', text: 'שולחן נינוח לחברים, בלי לבלות את הערב במטבח.' },
        ] },
        { title: 'רמת שירות', items: [
          { title: 'שירות מלא', text: 'אני מבשלת ומגישה את המנות, ואתם נשארים עם האורחים.' },
          { title: 'הכנת האוכל בלבד', text: 'אני מכינה את האוכל, וההגשה נשארת אצלכם.' },
        ] },
        { title: 'סגנון התפריט', items: [
          { title: 'תפריט מלא', text: 'ארוחה מסודרת מנה אחר מנה, מהמנות הראשונות ועד הקינוח.' },
          { title: 'בופה', text: 'שולחן עמוס מנות, שהאורחים נהנים ממנו בקצב שלהם.' },
        ] },
      ],
      note: 'ספרו לי על התאריך, מספר האורחים והסגנון שמתאים לכם, ונבנה את התפריט יחד.', button: 'נתכנן את הארוחה שלכם',
    },
    kashrut: {
      label: 'כשרות', title: 'מטבח שמתאים\nלבית שלכם.',
      intro: 'כל בית שומר על כללים משלו, ולכן התפריט נבנה לפי מה שמתאים לכם. יש שלוש אפשרויות.',
      options: [
        { title: 'מטבח כשר', text: 'תפריט שמתוכנן לפי כללי הכשרות של הבית שלכם, כולל הפרדה בין בשרי לחלבי.' },
        { title: 'בסגנון כשר', text: 'בלי בשר חזיר ופירות ים ובלי ערבוב בשר וחלב.' },
        { title: 'לא כשר', text: 'תפריט ללא מגבלות כשרות: אפשר לשלב בשר וחלב באותו שולחן. בלי חזיר.' },
      ],
    },
    menu: {
      label: 'תפריט', title: 'טעימה\nמהתפריט.',
      intro: 'דוגמה למנות שאני מכינה. את התפריט הסופי נבנה יחד לפי הערב שלכם.',
      categories: [
        { title: 'מנות קרות ופתיחות', items: ['סלט קיסר', 'סלט ירקות', 'סלט בוראטה', 'סלט חלומי', 'סלט קפרזה', 'סלט ארטישוק', 'סלט מנגל', 'חציל מטוגן בבלילה עם סלסה', 'קרפצ’יו סלמון', 'רולדות חציל במילוי גבינה', 'חציל על גחלים עם טחינה', 'סלט ניסואז'] },
        { title: 'מנות עיקריות', items: ['סטייק סלמון', 'פלוב אזרבייג’ני (האורז מוגש בנפרד)', 'בקר מפורק', 'דולמה בחציל ובעגבנייה', 'בקר מבושל בבירה', 'גולאש', 'דג אפוי בתנור', 'עוף בגריל', 'פישבורגר', 'דג ברוטב עגבניות בסגנון מרוקאי', 'קונצ’יליוני בגבינה'] },
        { title: 'תוספות', items: ['רטטוי', 'אורז מוקפץ', 'תפוחי אדמה אפויים בגבינה עם רוטב שמנת חמוצה', 'פירה תפוחי אדמה', 'פירה עם בטטה', 'ירקות אפויים', 'שעועית ירוקה ביין'] },
        { title: 'פסטות', items: ['פסטה שמנת', 'פסטה עגבניות', 'פסטה סלמון', 'פסטה שמנת ופטריות', 'פסטה רוזה', 'פסטה בולונז'] },
        { title: 'ארוחות בוקר', items: ['בייגל עם סלמון וביצה', 'ארוחת בוקר בנדיקט', 'ממרחי גבינה', 'פלטת גבינות', 'פלטת ירקות', 'פלטת פירות'] },
      ],
    },
    areas: {
      label: 'אזורי שירות', title: 'מחיפה ועד נתניה\nובצפון.',
      text: 'אני עובדת מחיפה ועד נתניה ובצפון הארץ. אם אתם במקום אחר בישראל, כתבו לי ונבדוק יחד.',
      cities: ['חיפה', 'הקריות', 'נשר', 'זכרון יעקב', 'קיסריה', 'חדרה', 'נתניה', 'כרמיאל', 'נהריה', 'עכו'],
      links: [{ label: 'שף פרטי בחיפה', to: '/haifa' }, { label: 'שף פרטי לאירועים בצפון', to: '/north' }, { label: 'שף פרטי בחדרה', to: '/hadera' }, { label: 'שף פרטי בנתניה', to: '/netanya' }],
    },
    faq: {
      label: 'טוב לדעת', title: 'שאלות\nנפוצות.',
      items: [
        { q: 'באילו אזורים אני עובדת?', a: 'מחיפה ועד נתניה ובצפון: חיפה, הקריות, נשר, זכרון יעקב, קיסריה, חדרה, נתניה, כרמיאל, נהריה, עכו והסביבה. אם אתם במקום אחר בישראל, כתבו לי ואבדוק.' },
        { q: 'האם אפשר לקבל אוכל כשר?', a: 'כן. יש שלוש אפשרויות: מטבח כשר, בסגנון כשר ולא כשר. כתבו בפנייה מה מתאים לבית שלכם.' },
        { q: 'אילו מטבחים אפשר לבחור?', a: 'ישראלי, איטלקי וקווקזי. אפשר לבחור מטבח אחד או לשלב ביניהם בתפריט אחד.' },
        { q: 'לאילו אירועים זה מתאים?', a: 'אירועים משפחתיים, אירועי חברה וערבים עם חברים, לקבוצות של עד 40 אורחים. אפשר לבחור שירות מלא או הכנת האוכל בלבד, ותפריט מלא או בופה.' },
        { q: 'מה לגבי אלרגיות והעדפות תזונתיות?', a: 'ציינו אותן בטופס הפנייה, ואני אתאים את התפריט בשיחה אישית.' },
        { q: 'כמה זה עולה?', a: 'המחיר תלוי בתפריט, במספר האורחים ובמועד האירוע. השאירו פנייה ותקבלו הצעה אישית.' },
        { q: 'מה זה Olivia’s Kitchen?', a: 'Olivia’s Kitchen הוא שירות שף פרטי מחיפה ועד נתניה ובצפון. אוליביה מבשלת תפריטים ישראליים, איטלקיים וקווקזיים ומגישה אותם לשולחן שלכם, לקבוצות של עד 40 אורחים.' },
        { q: 'האם התפריט ללא חזיר?', a: 'כן. אני לא מבשלת עם בשר חזיר. התפריט יכול להיות כשר, בסגנון כשר או לא כשר.' },
        { q: 'איך מזמינים?', a: 'ממלאים את טופס הפנייה באתר, כותבים ל־chef@olivia.kitchen או פונים בוואטסאפ. אחזור אליכם לתיאום הפרטים.' },
      ],
    },
  },
  ru: {
    alts: ['Бараньи рёбрышки, медальоны из говядины и запечённые овощи на блюде', 'Лосось с нежным пюре', 'Буррата с разноцветными томатами и базиликом', 'Бараньи рёбрышки на гриле с рисом и запечёнными овощами'],
    video: { label: 'ВИДЕО', title: 'Как это\nготовится.', intro: 'Несколько секунд процесса: смотрите, как собирается блюдо.', sound: 'Включить звук', duration: 'Видео, 19 секунд' },
    services: {
      label: 'МЕРОПРИЯТИЯ И СЕРВИС', title: 'Стол для компании\nдо 40 человек.',
      intro: 'Я готовлю и делаю кейтеринг для компаний до 40 человек: семейные праздники, корпоративы и встречи с друзьями. Вы выбираете, сколько забот взять на себя и каким будет вечер.',
      guests: ['до 40', 'человек'],
      groups: [
        { title: 'Какие события', items: [
          { title: 'Семейные праздники', text: 'Дни рождения, праздники и важные даты за одним столом.' },
          { title: 'Корпоративы', text: 'Обеды и ужины для команды, приёмы для коллег и клиентов.' },
          { title: 'Встречи с друзьями', text: 'Спокойный вечер за столом без хлопот на кухне.' },
        ] },
        { title: 'Уровень сервиса', items: [
          { title: 'Полное обслуживание', text: 'Я готовлю и подаю блюда, а вы остаётесь с гостями.' },
          { title: 'Только приготовление', text: 'Я готовлю еду, а подача остаётся за вами.' },
        ] },
        { title: 'Формат меню', items: [
          { title: 'Полное меню', text: 'Ужин с подачей блюд по порядку: от закусок до десерта.' },
          { title: 'Фуршет', text: 'Стол с большим выбором блюд, из которых гости выбирают сами и в своём темпе.' },
        ] },
      ],
      note: 'Напишите дату, число гостей и желаемый формат, а меню я составлю вместе с вами.', button: 'Спланируем ваш вечер',
    },
    kashrut: {
      label: 'КАШРУТ', title: 'Кухня, которая подходит\nвашему дому.',
      intro: 'В каждом доме свои правила, поэтому меню строится под ваши. Есть три варианта.',
      options: [
        { title: 'Кошерная кухня', text: 'Меню по правилам кашрута вашего дома, включая разделение мясного и молочного.' },
        { title: 'Кошер-стайл', text: 'Без свинины и морепродуктов и без смешивания мясного с молочным.' },
        { title: 'Некошерная кухня', text: 'Меню без ограничений кашрута: мясное и молочное можно сочетать за одним столом. Без свинины.' },
      ],
    },
    menu: {
      label: 'МЕНЮ', title: 'Что можно\nпопробовать.',
      intro: 'Примерный список блюд. Итоговое меню мы составляем вместе под ваш вечер.',
      categories: [
        { title: 'Холодные блюда и закуски', items: ['Салат «Цезарь»', 'Овощной салат', 'Салат с бураттой', 'Салат с халуми', 'Салат «Капрезе»', 'Салат с артишоками', 'Салат «Мангал»', 'Жареный баклажан в кляре с сальсой', 'Карпаччо из лосося', 'Баклажановые рулетики с сырной начинкой', 'Баклажан на углях с тхиной', 'Салат «Нисуаз»'] },
        { title: 'Основные блюда', items: ['Стейк из лосося', 'Плов по-азербайджански (рис отдельно)', 'Рваная говядина', 'Долма в баклажане и в помидорах', 'Говядина, тушёная в пиве', 'Гуляш', 'Рыба, запечённая в духовке', 'Курица гриль', 'Фишбургеры', 'Рыба в томатном соусе по-мароккански', 'Конкильони с сыром'] },
        { title: 'Гарниры', items: ['Рататуй', 'Жареный рис', 'Запечённый картофель под сыром со сметанным соусом', 'Картофельное пюре', 'Пюре с бататом', 'Запечённые овощи', 'Стручковая фасоль в вине'] },
        { title: 'Пасты', items: ['Паста со сливочным соусом', 'Паста с томатами', 'Паста с лососем', 'Паста со сливками и грибами', 'Паста «Розе»', 'Паста «Болоньезе»'] },
        { title: 'Завтраки', items: ['Бейгль с лососем и яйцом', 'Завтрак «Бенедикт»', 'Сырные намазки', 'Сырная тарелка', 'Овощная тарелка', 'Фруктовая тарелка'] },
      ],
    },
    areas: {
      label: 'ГДЕ Я РАБОТАЮ', title: 'От Хайфы до Нетании\nи на севере.',
      text: 'Работаю от Хайфы до Нетании и на севере Израиля. Если вы в другом месте Израиля, напишите мне, и я проверю.',
      cities: ['Хайфа', 'Крайот', 'Нешер', 'Зихрон-Яаков', 'Кейсария', 'Хадера', 'Нетания', 'Кармиэль', 'Нагария', 'Акко'],
      links: [{ label: 'Частный шеф в Хайфе', to: '/ru/haifa' }, { label: 'Частный шеф для мероприятий на севере', to: '/ru/north' }, { label: 'Частный шеф в Хадере', to: '/ru/hadera' }, { label: 'Частный шеф в Нетании', to: '/ru/netanya' }],
    },
    faq: {
      label: 'ПОЛЕЗНО ЗНАТЬ', title: 'Частые\nвопросы.',
      items: [
        { q: 'Где я работаю?', a: 'От Хайфы до Нетании и на севере Израиля: Хайфа, Крайот, Нешер, Зихрон-Яаков, Кейсария, Хадера, Нетания, Кармиэль, Нагария, Акко и окрестности. Если вы в другом месте Израиля, напишите мне, и я проверю.' },
        { q: 'Можно ли заказать кошерное меню?', a: 'Да. Есть три варианта: кошерная кухня, кошер-стайл и некошерная. Напишите в запросе, что подходит вашему дому.' },
        { q: 'Какие кухни можно выбрать?', a: 'Израильская, итальянская и кавказская. Можно выбрать одну или объединить их в одном меню.' },
        { q: 'Для каких событий это подходит?', a: 'Семейные праздники, корпоративы и встречи с друзьями для компаний до 40 человек. Можно выбрать полное обслуживание или только приготовление, а также полное меню или фуршет.' },
        { q: 'Что с аллергиями и пожеланиями по питанию?', a: 'Укажите их в форме запроса, и я подберу меню в личном разговоре.' },
        { q: 'Сколько это стоит?', a: 'Цена зависит от меню, количества гостей и даты. Отправьте запрос, и вы получите индивидуальное предложение.' },
        { q: 'Что такое Olivia’s Kitchen?', a: 'Olivia’s Kitchen — сервис личного шефа от Хайфы до Нетании и на севере Израиля. Оливия готовит израильское, итальянское и кавказское меню и привозит его к вашему столу для компаний до 40 человек.' },
        { q: 'Есть ли в меню свинина?', a: 'Нет, я не готовлю со свининой. Меню может быть кошерным, в стиле кошер или некошерным.' },
        { q: 'Как заказать?', a: 'Заполните форму запроса, напишите на chef@olivia.kitchen или в WhatsApp. Я свяжусь с вами, чтобы обсудить детали.' },
      ],
    },
  },
}

export const localPages = {
  haifa: {
    paths: { he: '/haifa', en: '/en/haifa', ru: '/ru/haifa' },
    heroImage: { file: 'hero', width: 1600, height: 1143, altIndex: 0 },
    he: {
      title: 'שף פרטי חיפה והקריות | שף פרטי בחיפה לארוחות ואירועים | Olivia’s Kitchen',
      description: 'שף פרטי חיפה: אני, אוליביה, שפית פרטית בחיפה ובקריות. אני מבשלת מטבח ישראלי, איטלקי וקווקזי, עם אפשרויות כשר, בסגנון כשר ולא כשר. השאירו פנייה לתפריט מותאם.',
      eyebrow: 'שף פרטי · חיפה',
      heading: 'שף פרטי\nבחיפה',
      paragraphs: [
        'שף פרטי חיפה והקריות, עד הבית: אני אוליביה, שפית פרטית בחיפה. אני מכינה שולחן שמותאם לאירוע, לאורחים ולטעם שלכם: ארוחת ערב אינטימית, חגיגה משפחתית או סתם סיבה להיפגש.',
        'התפריט נבנה מהמטבח הישראלי, האיטלקי והקווקזי, בנפרד או בשילוב ביניהם. אפשר לבחור מטבח כשר, בסגנון כשר או לא כשר, ולציין אלרגיות והעדפות תזונתיות.',
        'אני עובדת בחיפה, בקריות, בנשר ובסביבה. מחפשים שף פרטי באזור חיפה? כתבו לי ונתאים תפריט לאירוע שלכם.',
      ],
      linkLabel: 'שף פרטי בחיפה',
    },
    en: {
      title: 'Private Chef in Haifa | Dinners and Events | Olivia’s Kitchen',
      description: 'Private chef in Haifa: I’m Olivia, and I cook Israeli, Italian and Caucasian menus. Kosher, kosher-style and non-kosher options. Send a request for a menu made for your evening.',
      eyebrow: 'Private chef · Haifa',
      heading: 'Private chef\nin Haifa',
      paragraphs: [
        'I am Olivia, a private chef in Haifa. I prepare a table built around your occasion, your guests and your taste: an intimate dinner, a family celebration or simply a reason to get together.',
        'The menu draws on Israeli, Italian and Caucasian cuisine, separately or combined. You can choose a kosher kitchen, kosher-style or non-kosher, and tell me about allergies and dietary preferences.',
        'I work in Haifa, the Krayot, Nesher and the surrounding area.',
      ],
      linkLabel: 'Private chef in Haifa',
    },
    ru: {
      title: 'Частный шеф в Хайфе | Ужины и мероприятия | Olivia’s Kitchen',
      description: 'Частный шеф в Хайфе: я, Оливия, готовлю израильскую, итальянскую и кавказскую кухню. Кошерная, в кошерном стиле и некошерная кухня. Оставьте заявку на меню под ваш вечер.',
      eyebrow: 'Частный шеф · Хайфа',
      heading: 'Частный шеф\nв Хайфе',
      paragraphs: [
        'Я Оливия, частный шеф в Хайфе. Я готовлю стол под ваш повод, ваших гостей и ваш вкус: камерный ужин, семейный праздник или просто повод встретиться.',
        'Меню строится на израильской, итальянской и кавказской кухне, по отдельности или вместе. Можно выбрать кошерную кухню, кухню в кошерном стиле или некошерную, а также сообщить об аллергиях и пожеланиях по питанию.',
        'Я работаю в Хайфе, Крайот, Нешере и окрестностях.',
      ],
      linkLabel: 'Частный шеф в Хайфе',
    },
  },
  north: {
    paths: { he: '/north', en: '/en/north', ru: '/ru/north' },
    heroImage: { file: 'burrata-heirloom-tomatoes', width: 1600, height: 1200, altIndex: 2 },
    he: {
      title: 'שף פרטי לאירועים בצפון | כרמיאל, נהריה, עכו | Olivia’s Kitchen',
      description: 'שפית פרטית לאירועים בצפון: כרמיאל, נהריה, עכו והסביבה. מטבח ישראלי, איטלקי וקווקזי, עם אפשרויות כשר, בסגנון כשר ולא כשר.',
      eyebrow: 'שפית פרטית · הצפון',
      heading: 'שף פרטי\nלאירועים בצפון',
      paragraphs: [
        'אני אוליביה, שפית פרטית מחיפה, ואני עובדת בכל צפון הארץ: בכרמיאל, בנהריה, בעכו ובסביבה.',
        'ארוחת ערב אינטימית או חגיגה משפחתית: מתכננים יחד תפריט ישראלי, איטלקי או קווקזי, או שילוב ביניהם. יש אפשרות למטבח כשר, בסגנון כשר או לא כשר.',
        'אם אתם במקום אחר בישראל, כתבו ונבדוק יחד.',
      ],
      linkLabel: 'שף פרטי לאירועים בצפון',
    },
    en: {
      title: 'Private Chef for Events in the North | Karmiel, Nahariya, Akko | Olivia’s Kitchen',
      description: 'Private chef for events in Northern Israel: Karmiel, Nahariya, Akko and the surrounding area. Israeli, Italian and Caucasian menus with kosher, kosher-style and non-kosher options.',
      eyebrow: 'Private chef · The North',
      heading: 'Private chef\nfor events in the North',
      paragraphs: [
        'I am Olivia, a private chef from Haifa, and I work across Northern Israel: Karmiel, Nahariya, Akko and the surrounding area.',
        'An intimate dinner or a family celebration: together we plan an Israeli, Italian or Caucasian menu, or a mix of them. Kosher, kosher-style and non-kosher kitchens are all possible.',
        'If you are elsewhere in Israel, write to me and we will check together.',
      ],
      linkLabel: 'Private chef for events in the North',
    },
    ru: {
      title: 'Частный шеф для мероприятий на севере | Кармиэль, Нагария, Акко | Olivia’s Kitchen',
      description: 'Частный шеф для мероприятий на севере Израиля: Кармиэль, Нагария, Акко и окрестности. Израильская, итальянская и кавказская кухня, кошерная, в кошерном стиле и некошерная.',
      eyebrow: 'Частный шеф · Север',
      heading: 'Частный шеф\nдля мероприятий на севере',
      paragraphs: [
        'Я Оливия, частный шеф из Хайфы, и работаю по всему северу страны: Кармиэль, Нагарию, Акко и окрестности.',
        'Камерный ужин или семейный праздник: вместе составим меню израильской, итальянской или кавказской кухни или соединим их. Можно выбрать кошерную кухню, кухню в кошерном стиле или некошерную.',
        'Если вы в другом месте Израиля, напишите, и мы вместе всё проверим.',
      ],
      linkLabel: 'Частный шеф для мероприятий на севере',
    },
  },
  hadera: {
    paths: { he: '/hadera', en: '/en/hadera', ru: '/ru/hadera' },
    heroImage: { file: 'lamb-and-beef-platter', width: 1600, height: 1200 },
    he: {
      title: 'שף פרטי בחדרה | ארוחות ואירועים | Olivia’s Kitchen',
      description: 'שף פרטי בחדרה: אני, אוליביה, מבשלת מטבח ישראלי, איטלקי וקווקזי, עם אפשרויות כשר, בסגנון כשר ולא כשר. השאירו פנייה לתפריט מותאם לערב שלכם.',
      eyebrow: 'שף פרטי · חדרה',
      heading: 'שף פרטי\nבחדרה',
      paragraphs: [
        'אני אוליביה, שפית פרטית, ואני מבשלת לשולחנות בחדרה. אני בונה את הערב סביב האירוע, האורחים והטעם שלכם: ארוחת ערב אינטימית, חגיגה משפחתית או סתם סיבה להיפגש.',
        'התפריט נבנה מהמטבח הישראלי, האיטלקי והקווקזי, בנפרד או בשילוב ביניהם. אפשר לבחור מטבח כשר, בסגנון כשר או לא כשר, ולציין אלרגיות והעדפות תזונתיות.',
        'אני עובדת בחדרה ובסביבה. אם אתם באזור, כתבו לי ונתכנן יחד את התפריט.',
      ],
      linkLabel: 'שף פרטי בחדרה',
    },
    en: {
      title: 'Private Chef in Hadera | Dinners and Events | Olivia’s Kitchen',
      description: 'Private chef in Hadera: I’m Olivia, and I cook Israeli, Italian and Caucasian menus. Kosher, kosher-style and non-kosher options. Send a request for a menu made for your evening.',
      eyebrow: 'Private chef · Hadera',
      heading: 'Private chef\nin Hadera',
      paragraphs: [
        'I am Olivia, a private chef, and I cook for tables in Hadera. I build the evening around your occasion, your guests and your taste: an intimate dinner, a family celebration or simply a reason to get together.',
        'The menu draws on Israeli, Italian and Caucasian cuisine, separately or combined. You can choose a kosher kitchen, kosher-style or non-kosher, and tell me about allergies and dietary preferences.',
        'I work in Hadera and the surrounding area. If you are nearby, write to me and we will plan the menu together.',
      ],
      linkLabel: 'Private chef in Hadera',
    },
    ru: {
      title: 'Частный шеф в Хадере | Ужины и мероприятия | Olivia’s Kitchen',
      description: 'Частный шеф в Хадере: я, Оливия, готовлю израильскую, итальянскую и кавказскую кухню. Кошерная, в кошерном стиле и некошерная кухня. Оставьте заявку на меню под ваш вечер.',
      eyebrow: 'Частный шеф · Хадера',
      heading: 'Частный шеф\nв Хадере',
      paragraphs: [
        'Я Оливия, частный шеф, и готовлю для столов в Хадере. Я строю вечер вокруг вашего повода, ваших гостей и вашего вкуса: камерный ужин, семейный праздник или просто повод встретиться.',
        'Меню строится на израильской, итальянской и кавказской кухне, по отдельности или вместе. Можно выбрать кошерную кухню, кухню в кошерном стиле или некошерную, а также сообщить об аллергиях и пожеланиях.',
        'Я работаю в Хадере и окрестностях. Если вы рядом, напишите мне, и мы вместе составим меню.',
      ],
      linkLabel: 'Частный шеф в Хадере',
    },
  },
  netanya: {
    paths: { he: '/netanya', en: '/en/netanya', ru: '/ru/netanya' },
    heroImage: { file: 'crispy-skin-fish', width: 1600, height: 1200 },
    he: {
      title: 'שף פרטי בנתניה | ארוחות ואירועים | Olivia’s Kitchen',
      description: 'שף פרטי בנתניה: אני, אוליביה, מבשלת מטבח ישראלי, איטלקי וקווקזי, עם אפשרויות כשר, בסגנון כשר ולא כשר. השאירו פנייה לתפריט מותאם לערב שלכם.',
      eyebrow: 'שף פרטי · נתניה',
      heading: 'שף פרטי\nבנתניה',
      paragraphs: [
        'אני אוליביה, שפית פרטית, ואני מבשלת לשולחנות בנתניה. אני בונה את הערב סביב האירוע, האורחים והטעם שלכם: ארוחת ערב אינטימית, חגיגה משפחתית או סתם סיבה להיפגש.',
        'התפריט נבנה מהמטבח הישראלי, האיטלקי והקווקזי, בנפרד או בשילוב ביניהם. אפשר לבחור מטבח כשר, בסגנון כשר או לא כשר, ולציין אלרגיות והעדפות תזונתיות.',
        'אני עובדת בנתניה ובסביבה. אם אתם באזור, כתבו לי ונתכנן יחד את התפריט.',
      ],
      linkLabel: 'שף פרטי בנתניה',
    },
    en: {
      title: 'Private Chef in Netanya | Dinners and Events | Olivia’s Kitchen',
      description: 'Private chef in Netanya: I’m Olivia, and I cook Israeli, Italian and Caucasian menus. Kosher, kosher-style and non-kosher options. Send a request for a menu made for your evening.',
      eyebrow: 'Private chef · Netanya',
      heading: 'Private chef\nin Netanya',
      paragraphs: [
        'I am Olivia, a private chef, and I cook for tables in Netanya. I build the evening around your occasion, your guests and your taste: an intimate dinner, a family celebration or simply a reason to get together.',
        'The menu draws on Israeli, Italian and Caucasian cuisine, separately or combined. You can choose a kosher kitchen, kosher-style or non-kosher, and tell me about allergies and dietary preferences.',
        'I work in Netanya and the surrounding area. If you are nearby, write to me and we will plan the menu together.',
      ],
      linkLabel: 'Private chef in Netanya',
    },
    ru: {
      title: 'Частный шеф в Нетании | Ужины и мероприятия | Olivia’s Kitchen',
      description: 'Частный шеф в Нетании: я, Оливия, готовлю израильскую, итальянскую и кавказскую кухню. Кошерная, в кошерном стиле и некошерная кухня. Оставьте заявку на меню под ваш вечер.',
      eyebrow: 'Частный шеф · Нетания',
      heading: 'Частный шеф\nв Нетании',
      paragraphs: [
        'Я Оливия, частный шеф, и готовлю для столов в Нетании. Я строю вечер вокруг вашего повода, ваших гостей и вашего вкуса: камерный ужин, семейный праздник или просто повод встретиться.',
        'Меню строится на израильской, итальянской и кавказской кухне, по отдельности или вместе. Можно выбрать кошерную кухню, кухню в кошерном стиле или некошерную, а также сообщить об аллергиях и пожеланиях.',
        'Я работаю в Нетании и окрестностях. Если вы рядом, напишите мне, и мы вместе составим меню.',
      ],
      linkLabel: 'Частный шеф в Нетании',
    },
  },
}

export type LocalPageKey = keyof typeof localPages

const cityNames = ['Haifa', 'Krayot', 'Nesher', 'Zichron Yaakov', 'Caesarea', 'Hadera', 'Netanya', 'Karmiel', 'Nahariya', 'Akko']

function videoSchemas(language: Language) {
  return videoClips.map(clip => ({
    '@type': 'VideoObject',
    name: clip.captions[language],
    description: clip.captions[language],
    thumbnailUrl: [`${siteUrl}/video/${clip.poster}.webp`],
    uploadDate: clip.uploadDate,
    duration: clip.duration,
    contentUrl: `${siteUrl}/video/${clip.file}.mp4`,
    inLanguage: language,
    author: { '@type': 'Person', name: 'Olivia', url: siteUrl },
  }))
}

function faqSchema(language: Language) {
  return {
    '@type': 'FAQPage',
    inLanguage: language,
    mainEntity: sections[language].faq.items.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

function menuSchema(language: Language, extras: { ru: string; en?: string; he?: string; category: number }[]) {
  return {
    '@type': 'Menu',
    '@id': `${siteUrl}/#menu`,
    name: sections[language].menu.title.replace(/\n/g, ' '),
    inLanguage: language,
    provider: { '@id': `${siteUrl}/#business` },
    hasMenuSection: sections[language].menu.categories.map((category, index) => ({
      '@type': 'MenuSection',
      name: category.title,
      hasMenuItem: [
        ...category.items.map(item => ({ '@type': 'MenuItem', name: item })),
        ...extras.filter(dish => dish.category === index).map(dish => ({ '@type': 'MenuItem', name: dish[language] || dish.ru })),
      ],
    })),
  }
}

function foodService(serviceType: string) {
  return {
    '@type': 'FoodService',
    '@id': `${siteUrl}/#business`,
    name: 'Olivia’s Kitchen',
    url: siteUrl,
    image: `${siteUrl}/img/hero.webp`,
    logo: `${siteUrl}/apple-touch-icon.png`,
    email: contact.email,
    telephone: contact.phoneE164,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: contact.email,
      telephone: contact.phoneE164,
      availableLanguage: ['Hebrew', 'English', 'Russian'],
    },
    founder: { '@id': `${siteUrl}/#olivia` },
    sameAs: ['https://www.facebook.com/olivia.kitchen.il'],
    knowsAbout: ['Israeli cuisine', 'Italian cuisine', 'Caucasian cuisine', 'Kosher cooking', 'Private dining'],
    description: 'Private chef service by Olivia from Haifa to Netanya and across Northern Israel: Israeli, Italian and Caucasian menus prepared by the chef and brought to your table for groups of up to 40 guests.',
    serviceType,
    inLanguage: ['en', 'he', 'ru'],
    areaServed: [
      ...cityNames.map(name => ({ '@type': 'City', name })),
      { '@type': 'AdministrativeArea', name: 'Northern Israel' },
    ],
    alternateName: ['שף פרטי חיפה', 'שף פרטי בחיפה', 'שפית פרטית בחיפה', 'שף פרטי נתניה', 'שף פרטי חדרה', 'Private chef Haifa', 'Private chef Netanya', 'Private chef Hadera'],
    keywords: 'private chef, Haifa, Netanya, Hadera, Caesarea, Zichron Yaakov, Northern Israel, kosher, kosher-style, Israeli cuisine, Italian cuisine, Caucasian cuisine, שף פרטי חיפה, שף פרטי בחיפה, שפית פרטית בחיפה, שף פרטי נתניה, שף פרטי חדרה',
  }
}

function personSchema() {
  return {
    '@type': 'Person',
    '@id': `${siteUrl}/#olivia`,
    name: 'Olivia',
    url: siteUrl,
    jobTitle: 'Private chef',
    worksFor: { '@id': `${siteUrl}/#business` },
  }
}

function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    name: 'Olivia’s Kitchen',
    url: siteUrl,
    inLanguage: ['he', 'en', 'ru'],
    dateModified: '2026-11-17',
    publisher: { '@id': `${siteUrl}/#business` },
  }
}

const homePaths: Record<Language, string> = { en: '/en', he: '/', ru: '/ru' }

function breadcrumbSchema(page: { path: string; title: string }, language: Language) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Olivia’s Kitchen', item: `${siteUrl}${homePaths[language]}` },
      { '@type': 'ListItem', position: 2, name: page.title.split(' | ')[0], item: `${siteUrl}${page.path}` },
    ],
  }
}

function buildHead(page: { path: string; title: string; description: string; locale: string }, serviceType: string, language: Language, alternates: { hrefLang: string; href: string }[], breadcrumb: boolean, extras: { ru: string; en?: string; he?: string; category: number }[] | null = null) {
  const url = `${siteUrl}${page.path === '/' ? '/' : page.path}`
  const graph = { '@context': 'https://schema.org', '@graph': [foodService(serviceType), personSchema(), websiteSchema(), faqSchema(language), ...(extras ? [menuSchema(language, extras)] : []), ...videoSchemas(language), ...(breadcrumb ? [breadcrumbSchema(page, language)] : [])] }
  return {
    meta: [
      { title: page.title },
      { name: 'description', content: page.description },
      { property: 'og:title', content: page.title },
      { property: 'og:description', content: page.description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: url },
      { property: 'og:site_name', content: 'Olivia’s Kitchen' },
      { property: 'og:locale', content: page.locale },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: page.title },
      { name: 'twitter:description', content: page.description },
    ],
    links: [
      { rel: 'canonical', href: url },
      ...alternates.map(alternate => ({ rel: 'alternate', hrefLang: alternate.hrefLang, href: alternate.href })),
    ],
    scripts: [{ type: 'application/ld+json', children: JSON.stringify(graph) }],
  }
}

export function seoHead(language: Language, extras: { ru: string; en?: string; he?: string; category: number }[] = []) {
  const page = seo[language]
  const alternates = [
    { hrefLang: 'en', href: `${siteUrl}/en` },
    { hrefLang: 'he', href: `${siteUrl}/` },
    { hrefLang: 'ru', href: `${siteUrl}/ru` },
    { hrefLang: 'x-default', href: `${siteUrl}/` },
  ]
  return buildHead(page, page.serviceType, language, alternates, false, extras)
}

export function localSeoHead(key: LocalPageKey, language: Language) {
  const page = localPages[key]
  const copy = page[language]
  const alternates = [
    { hrefLang: 'en', href: `${siteUrl}${page.paths.en}` },
    { hrefLang: 'he', href: `${siteUrl}${page.paths.he}` },
    { hrefLang: 'ru', href: `${siteUrl}${page.paths.ru}` },
    { hrefLang: 'x-default', href: `${siteUrl}${page.paths.he}` },
  ]
  return buildHead({ path: page.paths[language], title: copy.title, description: copy.description, locale: seo[language].locale }, seo[language].serviceType, language, alternates, true)
}
