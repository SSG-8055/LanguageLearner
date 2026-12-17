/**
 * Core phrase bank used for offline lessons, duels and rooms.
 * Every language lists the same 35 concepts in the same order, separated by "|".
 * Languages written in non-Latin scripts also carry a romanization line.
 */

export type Topic = "greetings" | "politeness" | "intro" | "food" | "numbers" | "people" | "travel" | "time";

export const CONCEPTS: { en: string; topic: Topic; emoji: string }[] = [
  { en: "Hello", topic: "greetings", emoji: "👋" },
  { en: "Goodbye", topic: "greetings", emoji: "🫡" },
  { en: "Good morning", topic: "greetings", emoji: "🌅" },
  { en: "Good night", topic: "greetings", emoji: "🌙" },
  { en: "How are you?", topic: "greetings", emoji: "🙂" },
  { en: "I'm fine, thanks", topic: "greetings", emoji: "😊" },
  { en: "Thank you", topic: "politeness", emoji: "🙏" },
  { en: "Please", topic: "politeness", emoji: "🥺" },
  { en: "Sorry", topic: "politeness", emoji: "😔" },
  { en: "Yes", topic: "politeness", emoji: "✅" },
  { en: "No", topic: "politeness", emoji: "❌" },
  { en: "What is your name?", topic: "intro", emoji: "🪪" },
  { en: "Nice to meet you", topic: "intro", emoji: "🤝" },
  { en: "I don't understand", topic: "intro", emoji: "🤔" },
  { en: "Water", topic: "food", emoji: "💧" },
  { en: "Food", topic: "food", emoji: "🍲" },
  { en: "Coffee", topic: "food", emoji: "☕" },
  { en: "Bread", topic: "food", emoji: "🍞" },
  { en: "Delicious", topic: "food", emoji: "😋" },
  { en: "One", topic: "numbers", emoji: "1️⃣" },
  { en: "Two", topic: "numbers", emoji: "2️⃣" },
  { en: "Three", topic: "numbers", emoji: "3️⃣" },
  { en: "Four", topic: "numbers", emoji: "4️⃣" },
  { en: "Five", topic: "numbers", emoji: "5️⃣" },
  { en: "Friend", topic: "people", emoji: "🧑‍🤝‍🧑" },
  { en: "Family", topic: "people", emoji: "👨‍👩‍👧" },
  { en: "Mother", topic: "people", emoji: "👩" },
  { en: "Father", topic: "people", emoji: "👨" },
  { en: "I love you", topic: "people", emoji: "❤️" },
  { en: "Where is the bathroom?", topic: "travel", emoji: "🚻" },
  { en: "How much is it?", topic: "travel", emoji: "💸" },
  { en: "Help!", topic: "travel", emoji: "🆘" },
  { en: "Today", topic: "time", emoji: "📅" },
  { en: "Tomorrow", topic: "time", emoji: "⏭️" },
  { en: "Let's go!", topic: "travel", emoji: "🚀" },
];

type Bank = { t: string; r?: string };

const RAW: Record<string, Bank> = {
  en: { t: "Hello|Goodbye|Good morning|Good night|How are you?|I'm fine, thanks|Thank you|Please|Sorry|Yes|No|What is your name?|Nice to meet you|I don't understand|Water|Food|Coffee|Bread|Delicious|One|Two|Three|Four|Five|Friend|Family|Mother|Father|I love you|Where is the bathroom?|How much is it?|Help!|Today|Tomorrow|Let's go!" },
  es: { t: "Hola|Adiós|Buenos días|Buenas noches|¿Cómo estás?|Estoy bien, gracias|Gracias|Por favor|Lo siento|Sí|No|¿Cómo te llamas?|Mucho gusto|No entiendo|Agua|Comida|Café|Pan|Delicioso|Uno|Dos|Tres|Cuatro|Cinco|Amigo|Familia|Madre|Padre|Te quiero|¿Dónde está el baño?|¿Cuánto cuesta?|¡Ayuda!|Hoy|Mañana|¡Vamos!" },
  fr: { t: "Salut|Au revoir|Bonjour|Bonne nuit|Comment ça va ?|Ça va bien, merci|Merci|S'il vous plaît|Désolé|Oui|Non|Comment tu t'appelles ?|Enchanté|Je ne comprends pas|Eau|Nourriture|Café|Pain|Délicieux|Un|Deux|Trois|Quatre|Cinq|Ami|Famille|Mère|Père|Je t'aime|Où sont les toilettes ?|C'est combien ?|Au secours !|Aujourd'hui|Demain|On y va !" },
  de: { t: "Hallo|Tschüss|Guten Morgen|Gute Nacht|Wie geht's?|Mir geht's gut, danke|Danke|Bitte|Entschuldigung|Ja|Nein|Wie heißt du?|Freut mich|Ich verstehe nicht|Wasser|Essen|Kaffee|Brot|Lecker|Eins|Zwei|Drei|Vier|Fünf|Freund|Familie|Mutter|Vater|Ich liebe dich|Wo ist die Toilette?|Wie viel kostet das?|Hilfe!|Heute|Morgen|Los geht's!" },
  it: { t: "Ciao|Arrivederci|Buongiorno|Buonanotte|Come stai?|Sto bene, grazie|Grazie|Per favore|Mi dispiace|Sì|No|Come ti chiami?|Piacere|Non capisco|Acqua|Cibo|Caffè|Pane|Delizioso|Uno|Due|Tre|Quattro|Cinque|Amico|Famiglia|Madre|Padre|Ti amo|Dov'è il bagno?|Quanto costa?|Aiuto!|Oggi|Domani|Andiamo!" },
  pt: { t: "Olá|Tchau|Bom dia|Boa noite|Como vai?|Estou bem, obrigado|Obrigado|Por favor|Desculpe|Sim|Não|Qual é o seu nome?|Prazer em conhecê-lo|Não entendo|Água|Comida|Café|Pão|Delicioso|Um|Dois|Três|Quatro|Cinco|Amigo|Família|Mãe|Pai|Eu te amo|Onde fica o banheiro?|Quanto custa?|Socorro!|Hoje|Amanhã|Vamos!" },
  ja: {
    t: "こんにちは|さようなら|おはようございます|おやすみなさい|お元気ですか？|元気です、ありがとう|ありがとう|お願いします|すみません|はい|いいえ|お名前は何ですか？|はじめまして|わかりません|水|食べ物|コーヒー|パン|おいしい|一|二|三|四|五|友達|家族|母|父|愛してる|トイレはどこですか？|いくらですか？|助けて！|今日|明日|行こう！",
    r: "konnichiwa|sayōnara|ohayō gozaimasu|oyasumi nasai|o-genki desu ka?|genki desu, arigatō|arigatō|onegai shimasu|sumimasen|hai|iie|o-namae wa nan desu ka?|hajimemashite|wakarimasen|mizu|tabemono|kōhī|pan|oishii|ichi|ni|san|yon|go|tomodachi|kazoku|haha|chichi|aishiteru|toire wa doko desu ka?|ikura desu ka?|tasukete!|kyō|ashita|ikō!",
  },
  ko: {
    t: "안녕하세요|안녕히 가세요|좋은 아침이에요|안녕히 주무세요|어떻게 지내세요?|잘 지내요, 고마워요|감사합니다|부탁합니다|죄송합니다|네|아니요|이름이 뭐예요?|만나서 반가워요|이해가 안 돼요|물|음식|커피|빵|맛있어요|하나|둘|셋|넷|다섯|친구|가족|어머니|아버지|사랑해요|화장실이 어디예요?|얼마예요?|도와주세요!|오늘|내일|가자!",
    r: "annyeonghaseyo|annyeonghi gaseyo|joeun achimieyo|annyeonghi jumuseyo|eotteoke jinaeseyo?|jal jinaeyo, gomawoyo|gamsahamnida|butakhamnida|joesonghamnida|ne|aniyo|ireumi mwoyeyo?|mannaseo bangawoyo|ihaega an dwaeyo|mul|eumsik|keopi|ppang|masisseoyo|hana|dul|set|net|daseot|chingu|gajok|eomeoni|abeoji|saranghaeyo|hwajangsiri eodiyeyo?|eolmayeyo?|dowajuseyo!|oneul|naeil|gaja!",
  },
  zh: {
    t: "你好|再见|早上好|晚安|你好吗？|我很好，谢谢|谢谢|请|对不起|是|不是|你叫什么名字？|很高兴认识你|我不明白|水|食物|咖啡|面包|好吃|一|二|三|四|五|朋友|家人|妈妈|爸爸|我爱你|洗手间在哪里？|多少钱？|救命！|今天|明天|我们走吧！",
    r: "nǐ hǎo|zàijiàn|zǎoshang hǎo|wǎn'ān|nǐ hǎo ma?|wǒ hěn hǎo, xièxie|xièxie|qǐng|duìbuqǐ|shì|bú shì|nǐ jiào shénme míngzi?|hěn gāoxìng rènshi nǐ|wǒ bù míngbai|shuǐ|shíwù|kāfēi|miànbāo|hǎochī|yī|èr|sān|sì|wǔ|péngyou|jiārén|māma|bàba|wǒ ài nǐ|xǐshǒujiān zài nǎlǐ?|duōshao qián?|jiùmìng!|jīntiān|míngtiān|wǒmen zǒu ba!",
  },
  yue: {
    t: "你好|拜拜|早晨|早唞|你好嗎？|我幾好，多謝|多謝|唔該|對唔住|係|唔係|你叫咩名？|好高興認識你|我唔明|水|食物|咖啡|麵包|好食|一|二|三|四|五|朋友|屋企人|媽媽|爸爸|我愛你|廁所喺邊度？|幾多錢？|救命！|今日|聽日|我哋走啦！",
    r: "nei5 hou2|baai1 baai3|zou2 san4|zou2 tau2|nei5 hou2 maa3?|ngo5 gei2 hou2, do1 ze6|do1 ze6|m4 goi1|deoi3 m4 zyu6|hai6|m4 hai6|nei5 giu3 me1 meng2?|hou2 gou1 hing3 jing6 sik1 nei5|ngo5 m4 ming4|seoi2|sik6 mat6|gaa3 fe1|min6 baau1|hou2 sik6|jat1|ji6|saam1|sei3|ng5|pang4 jau5|uk1 kei2 jan4|maa4 maa1|baa4 baa1|ngo5 oi3 nei5|ci3 so2 hai2 bin1 dou6?|gei2 do1 cin2?|gau3 meng6!|gam1 jat6|ting1 jat6|ngo5 dei6 zau2 laa1!",
  },
  hi: {
    t: "नमस्ते|अलविदा|सुप्रभात|शुभ रात्रि|आप कैसे हैं?|मैं ठीक हूँ, धन्यवाद|धन्यवाद|कृपया|माफ़ कीजिए|हाँ|नहीं|आपका नाम क्या है?|आपसे मिलकर खुशी हुई|मुझे समझ नहीं आया|पानी|खाना|कॉफ़ी|रोटी|स्वादिष्ट|एक|दो|तीन|चार|पाँच|दोस्त|परिवार|माँ|पिता|मैं तुमसे प्यार करता हूँ|शौचालय कहाँ है?|यह कितने का है?|बचाओ!|आज|कल|चलो!",
    r: "namaste|alvida|suprabhat|shubh ratri|aap kaise hain?|main theek hoon, dhanyavaad|dhanyavaad|kripya|maaf kijiye|haan|nahin|aapka naam kya hai?|aapse milkar khushi hui|mujhe samajh nahin aaya|paani|khaana|coffee|roti|swaadisht|ek|do|teen|chaar|paanch|dost|parivaar|maa|pita|main tumse pyaar karta hoon|shauchaalay kahaan hai?|yah kitne ka hai?|bachao!|aaj|kal|chalo!",
  },
  ar: {
    t: "مرحبا|مع السلامة|صباح الخير|تصبح على خير|كيف حالك؟|أنا بخير، شكرا|شكرا|من فضلك|آسف|نعم|لا|ما اسمك؟|تشرفنا|لا أفهم|ماء|طعام|قهوة|خبز|لذيذ|واحد|اثنان|ثلاثة|أربعة|خمسة|صديق|عائلة|أم|أب|أحبك|أين الحمام؟|بكم هذا؟|النجدة!|اليوم|غدا|هيا بنا!",
    r: "marhaban|ma'a as-salama|sabah al-khayr|tusbih 'ala khayr|kayfa haluk?|ana bikhayr, shukran|shukran|min fadlak|asif|na'am|la|ma ismuk?|tasharrafna|la afham|ma'|ta'am|qahwa|khubz|ladhidh|wahid|ithnan|thalatha|arba'a|khamsa|sadiq|'a'ila|umm|ab|uhibbuk|ayna al-hammam?|bikam hadha?|an-najda!|al-yawm|ghadan|hayya bina!",
  },
  ru: {
    t: "Привет|До свидания|Доброе утро|Спокойной ночи|Как дела?|Хорошо, спасибо|Спасибо|Пожалуйста|Извините|Да|Нет|Как тебя зовут?|Приятно познакомиться|Я не понимаю|Вода|Еда|Кофе|Хлеб|Вкусно|Один|Два|Три|Четыре|Пять|Друг|Семья|Мама|Папа|Я тебя люблю|Где туалет?|Сколько это стоит?|Помогите!|Сегодня|Завтра|Пошли!",
    r: "privet|do svidaniya|dobroye utro|spokoynoy nochi|kak dela?|khorosho, spasibo|spasibo|pozhaluysta|izvinite|da|net|kak tebya zovut?|priyatno poznakomitsya|ya ne ponimayu|voda|yeda|kofe|khleb|vkusno|odin|dva|tri|chetyre|pyat'|drug|sem'ya|mama|papa|ya tebya lyublyu|gde tualet?|skol'ko eto stoit?|pomogite!|segodnya|zavtra|poshli!",
  },
  tr: { t: "Merhaba|Hoşça kal|Günaydın|İyi geceler|Nasılsın?|İyiyim, teşekkürler|Teşekkür ederim|Lütfen|Özür dilerim|Evet|Hayır|Adın ne?|Memnun oldum|Anlamıyorum|Su|Yemek|Kahve|Ekmek|Lezzetli|Bir|İki|Üç|Dört|Beş|Arkadaş|Aile|Anne|Baba|Seni seviyorum|Tuvalet nerede?|Ne kadar?|İmdat!|Bugün|Yarın|Hadi gidelim!" },
  nl: { t: "Hallo|Doei|Goedemorgen|Goedenacht|Hoe gaat het?|Goed, dank je|Dank je|Alsjeblieft|Sorry|Ja|Nee|Hoe heet je?|Leuk je te ontmoeten|Ik begrijp het niet|Water|Eten|Koffie|Brood|Lekker|Een|Twee|Drie|Vier|Vijf|Vriend|Familie|Moeder|Vader|Ik hou van jou|Waar is het toilet?|Hoeveel kost het?|Help!|Vandaag|Morgen|Kom op, we gaan!" },
  sv: { t: "Hej|Hej då|God morgon|God natt|Hur mår du?|Jag mår bra, tack|Tack|Snälla|Förlåt|Ja|Nej|Vad heter du?|Trevligt att träffas|Jag förstår inte|Vatten|Mat|Kaffe|Bröd|Gott|Ett|Två|Tre|Fyra|Fem|Vän|Familj|Mamma|Pappa|Jag älskar dig|Var är toaletten?|Hur mycket kostar det?|Hjälp!|Idag|Imorgon|Nu kör vi!" },
  no: { t: "Hei|Ha det|God morgen|God natt|Hvordan har du det?|Jeg har det bra, takk|Takk|Vær så snill|Unnskyld|Ja|Nei|Hva heter du?|Hyggelig å møte deg|Jeg forstår ikke|Vann|Mat|Kaffe|Brød|Deilig|En|To|Tre|Fire|Fem|Venn|Familie|Mor|Far|Jeg elsker deg|Hvor er toalettet?|Hvor mye koster det?|Hjelp!|I dag|I morgen|Kom igjen!" },
  da: { t: "Hej|Farvel|Godmorgen|Godnat|Hvordan har du det?|Jeg har det godt, tak|Tak|Vær så venlig|Undskyld|Ja|Nej|Hvad hedder du?|Rart at møde dig|Jeg forstår ikke|Vand|Mad|Kaffe|Brød|Lækker|En|To|Tre|Fire|Fem|Ven|Familie|Mor|Far|Jeg elsker dig|Hvor er toilettet?|Hvad koster det?|Hjælp!|I dag|I morgen|Lad os gå!" },
  fi: { t: "Hei|Näkemiin|Hyvää huomenta|Hyvää yötä|Mitä kuuluu?|Hyvää, kiitos|Kiitos|Ole hyvä|Anteeksi|Kyllä|Ei|Mikä sinun nimesi on?|Hauska tutustua|En ymmärrä|Vesi|Ruoka|Kahvi|Leipä|Herkullinen|Yksi|Kaksi|Kolme|Neljä|Viisi|Ystävä|Perhe|Äiti|Isä|Minä rakastan sinua|Missä on vessa?|Paljonko se maksaa?|Apua!|Tänään|Huomenna|Mennään!" },
  pl: { t: "Cześć|Do widzenia|Dzień dobry|Dobranoc|Jak się masz?|Dobrze, dziękuję|Dziękuję|Proszę|Przepraszam|Tak|Nie|Jak masz na imię?|Miło mi|Nie rozumiem|Woda|Jedzenie|Kawa|Chleb|Pyszne|Jeden|Dwa|Trzy|Cztery|Pięć|Przyjaciel|Rodzina|Matka|Ojciec|Kocham cię|Gdzie jest toaleta?|Ile to kosztuje?|Pomocy!|Dzisiaj|Jutro|Chodźmy!" },
  uk: {
    t: "Привіт|До побачення|Доброго ранку|На добраніч|Як справи?|Добре, дякую|Дякую|Будь ласка|Вибачте|Так|Ні|Як тебе звати?|Приємно познайомитися|Я не розумію|Вода|Їжа|Кава|Хліб|Смачно|Один|Два|Три|Чотири|П'ять|Друг|Сім'я|Мама|Тато|Я тебе кохаю|Де туалет?|Скільки це коштує?|Допоможіть!|Сьогодні|Завтра|Ходімо!",
    r: "pryvit|do pobachennia|dobroho ranku|na dobranich|yak spravy?|dobre, diakuiu|diakuiu|bud' laska|vybachte|tak|ni|yak tebe zvaty?|pryiemno poznaiomytysia|ya ne rozumiiu|voda|yizha|kava|khlib|smachno|odyn|dva|try|chotyry|p'iat'|druh|sim'ia|mama|tato|ya tebe kokhaiu|de tualet?|skil'ky tse koshtuie?|dopomozhit'!|s'ohodni|zavtra|khodimo!",
  },
  cs: { t: "Ahoj|Na shledanou|Dobré ráno|Dobrou noc|Jak se máš?|Mám se dobře, díky|Děkuji|Prosím|Promiňte|Ano|Ne|Jak se jmenuješ?|Těší mě|Nerozumím|Voda|Jídlo|Káva|Chléb|Výborné|Jedna|Dvě|Tři|Čtyři|Pět|Přítel|Rodina|Matka|Otec|Miluji tě|Kde je toaleta?|Kolik to stojí?|Pomoc!|Dnes|Zítra|Jdeme!" },
  ro: { t: "Salut|La revedere|Bună dimineața|Noapte bună|Ce faci?|Bine, mulțumesc|Mulțumesc|Te rog|Îmi pare rău|Da|Nu|Cum te cheamă?|Încântat de cunoștință|Nu înțeleg|Apă|Mâncare|Cafea|Pâine|Delicios|Unu|Doi|Trei|Patru|Cinci|Prieten|Familie|Mamă|Tată|Te iubesc|Unde este toaleta?|Cât costă?|Ajutor!|Astăzi|Mâine|Hai să mergem!" },
  hu: { t: "Szia|Viszlát|Jó reggelt|Jó éjszakát|Hogy vagy?|Jól vagyok, köszönöm|Köszönöm|Kérem|Bocsánat|Igen|Nem|Hogy hívnak?|Örülök, hogy megismertelek|Nem értem|Víz|Étel|Kávé|Kenyér|Finom|Egy|Kettő|Három|Négy|Öt|Barát|Család|Anya|Apa|Szeretlek|Hol van a mosdó?|Mennyibe kerül?|Segítség!|Ma|Holnap|Gyerünk!" },
  el: {
    t: "Γεια σου|Αντίο|Καλημέρα|Καληνύχτα|Τι κάνεις;|Καλά, ευχαριστώ|Ευχαριστώ|Παρακαλώ|Συγγνώμη|Ναι|Όχι|Πώς σε λένε;|Χάρηκα|Δεν καταλαβαίνω|Νερό|Φαγητό|Καφές|Ψωμί|Νόστιμο|Ένα|Δύο|Τρία|Τέσσερα|Πέντε|Φίλος|Οικογένεια|Μητέρα|Πατέρας|Σ' αγαπώ|Πού είναι η τουαλέτα;|Πόσο κοστίζει;|Βοήθεια!|Σήμερα|Αύριο|Πάμε!",
    r: "geia sou|antio|kalimera|kalinychta|ti kaneis?|kala, efcharisto|efcharisto|parakalo|syngnomi|nai|ochi|pos se lene?|charika|den katalaveno|nero|fagito|kafes|psomi|nostimo|ena|dyo|tria|tessera|pente|filos|oikogeneia|mitera|pateras|s' agapo|pou einai i toualeta?|poso kostizei?|voitheia!|simera|avrio|pame!",
  },
  he: {
    t: "שלום|להתראות|בוקר טוב|לילה טוב|מה שלומך?|אני בסדר, תודה|תודה|בבקשה|סליחה|כן|לא|איך קוראים לך?|נעים מאוד|אני לא מבין|מים|אוכל|קפה|לחם|טעים|אחת|שתיים|שלוש|ארבע|חמש|חבר|משפחה|אמא|אבא|אני אוהב אותך|איפה השירותים?|כמה זה עולה?|הצילו!|היום|מחר|יאללה!",
    r: "shalom|lehitra'ot|boker tov|laila tov|ma shlomkha?|ani beseder, toda|toda|bevakasha|slicha|ken|lo|ech kor'im lekha?|na'im me'od|ani lo mevin|mayim|okhel|kafe|lekhem|ta'im|akhat|shtayim|shalosh|arba|khamesh|khaver|mishpakha|ima|aba|ani ohev otakh|eifo ha-sherutim?|kama ze ole?|hatsilu!|hayom|makhar|yalla!",
  },
  fa: {
    t: "سلام|خداحافظ|صبح بخیر|شب بخیر|حالت چطوره؟|خوبم، ممنون|ممنون|لطفا|ببخشید|بله|نه|اسمت چیه؟|از آشنایی‌ات خوشوقتم|نمی‌فهمم|آب|غذا|قهوه|نان|خوشمزه|یک|دو|سه|چهار|پنج|دوست|خانواده|مادر|پدر|دوستت دارم|دستشویی کجاست؟|قیمتش چنده؟|کمک!|امروز|فردا|بریم!",
    r: "salam|khodahafez|sobh bekheir|shab bekheir|halet chetoreh?|khubam, mamnun|mamnun|lotfan|bebakhshid|bale|na|esmet chiye?|az ashnayit khoshvaghtam|nemifahmam|ab|ghaza|ghahve|nan|khoshmaze|yek|do|se|chahar|panj|dust|khanevade|madar|pedar|dustet daram|dastshuyi kojast?|gheymatesh chande?|komak!|emruz|farda|berim!",
  },
  ur: {
    t: "السلام علیکم|خدا حافظ|صبح بخیر|شب بخیر|آپ کیسے ہیں؟|میں ٹھیک ہوں، شکریہ|شکریہ|براہ کرم|معاف کیجیے|ہاں|نہیں|آپ کا نام کیا ہے؟|آپ سے مل کر خوشی ہوئی|مجھے سمجھ نہیں آیا|پانی|کھانا|کافی|روٹی|مزیدار|ایک|دو|تین|چار|پانچ|دوست|خاندان|ماں|والد|میں تم سے پیار کرتا ہوں|بیت الخلا کہاں ہے؟|یہ کتنے کا ہے؟|بچاؤ!|آج|کل|چلو!",
    r: "assalamu alaikum|khuda hafiz|subh bakhair|shab bakhair|aap kaise hain?|main theek hoon, shukriya|shukriya|barah-e-karam|maaf kijiye|haan|nahin|aap ka naam kya hai?|aap se mil kar khushi hui|mujhe samajh nahin aaya|paani|khaana|coffee|roti|mazedaar|ek|do|teen|chaar|paanch|dost|khaandaan|maan|waalid|main tum se pyaar karta hoon|bait-ul-khala kahaan hai?|yeh kitne ka hai?|bachao!|aaj|kal|chalo!",
  },
  bn: {
    t: "নমস্কার|বিদায়|সুপ্রভাত|শুভ রাত্রি|আপনি কেমন আছেন?|আমি ভালো আছি, ধন্যবাদ|ধন্যবাদ|দয়া করে|দুঃখিত|হ্যাঁ|না|আপনার নাম কী?|আপনার সাথে দেখা হয়ে ভালো লাগলো|আমি বুঝতে পারছি না|জল|খাবার|কফি|রুটি|সুস্বাদু|এক|দুই|তিন|চার|পাঁচ|বন্ধু|পরিবার|মা|বাবা|আমি তোমাকে ভালোবাসি|বাথরুম কোথায়?|এটার দাম কত?|বাঁচাও!|আজ|আগামীকাল|চলো যাই!",
    r: "nomoshkar|biday|suprobhat|shubho ratri|apni kemon achhen?|ami bhalo achhi, dhonnobad|dhonnobad|doya kore|dukkhito|hyan|na|apnar nam ki?|apnar sathe dekha hoye bhalo laglo|ami bujhte parchhi na|jol|khabar|kofi|ruti|susvadu|ek|dui|tin|char|panch|bondhu|poribar|ma|baba|ami tomake bhalobashi|bathroom kothay?|etar dam koto?|banchao!|aj|agamikal|cholo jai!",
  },
  pa: {
    t: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ|ਅਲਵਿਦਾ|ਸ਼ੁਭ ਸਵੇਰ|ਸ਼ੁਭ ਰਾਤ|ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?|ਮੈਂ ਠੀਕ ਹਾਂ, ਧੰਨਵਾਦ|ਧੰਨਵਾਦ|ਕਿਰਪਾ ਕਰਕੇ|ਮਾਫ਼ ਕਰਨਾ|ਹਾਂ|ਨਹੀਂ|ਤੁਹਾਡਾ ਨਾਮ ਕੀ ਹੈ?|ਤੁਹਾਨੂੰ ਮਿਲ ਕੇ ਖੁਸ਼ੀ ਹੋਈ|ਮੈਨੂੰ ਸਮਝ ਨਹੀਂ ਆਈ|ਪਾਣੀ|ਖਾਣਾ|ਕੌਫ਼ੀ|ਰੋਟੀ|ਸੁਆਦੀ|ਇੱਕ|ਦੋ|ਤਿੰਨ|ਚਾਰ|ਪੰਜ|ਦੋਸਤ|ਪਰਿਵਾਰ|ਮਾਂ|ਪਿਤਾ|ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ|ਬਾਥਰੂਮ ਕਿੱਥੇ ਹੈ?|ਇਹ ਕਿੰਨੇ ਦਾ ਹੈ?|ਬਚਾਓ!|ਅੱਜ|ਕੱਲ੍ਹ|ਚੱਲੋ!",
    r: "sat sri akal|alvida|shubh saver|shubh raat|tusi kiven ho?|main theek haan, dhannvaad|dhannvaad|kirpa karke|maaf karna|haan|nahin|tuhada naam ki hai?|tuhanu mil ke khushi hoi|mainu samajh nahin aayi|paani|khaana|coffee|roti|suaadi|ikk|do|tinn|chaar|panj|dost|parivaar|maa|pita|main tainu pyaar karda haan|bathroom kitthe hai?|ih kinne da hai?|bachao!|ajj|kall|chalo!",
  },
  ta: {
    t: "வணக்கம்|போய் வருகிறேன்|காலை வணக்கம்|இனிய இரவு|எப்படி இருக்கிறீர்கள்?|நான் நன்றாக இருக்கிறேன், நன்றி|நன்றி|தயவுசெய்து|மன்னிக்கவும்|ஆம்|இல்லை|உங்கள் பெயர் என்ன?|உங்களை சந்தித்ததில் மகிழ்ச்சி|எனக்கு புரியவில்லை|தண்ணீர்|உணவு|காபி|ரொட்டி|சுவையானது|ஒன்று|இரண்டு|மூன்று|நான்கு|ஐந்து|நண்பன்|குடும்பம்|அம்மா|அப்பா|நான் உன்னை காதலிக்கிறேன்|கழிவறை எங்கே?|இது எவ்வளவு?|உதவி!|இன்று|நாளை|போகலாம்!",
    r: "vanakkam|poi varugiren|kaalai vanakkam|iniya iravu|eppadi irukkireergal?|naan nandraaga irukkiren, nandri|nandri|thayavuseithu|mannikkavum|aam|illai|ungal peyar enna?|ungalai santhithathil magizhchi|enakku puriyavillai|thanneer|unavu|kaapi|rotti|suvaiyaanathu|ondru|irandu|moondru|naangu|ainthu|nanban|kudumbam|amma|appa|naan unnai kaadhalikkiren|kazhivarai enge?|idhu evvalavu?|udhavi!|indru|naalai|pogalaam!",
  },
  te: {
    t: "నమస్కారం|వెళ్ళొస్తాను|శుభోదయం|శుభ రాత్రి|మీరు ఎలా ఉన్నారు?|నేను బాగున్నాను, ధన్యవాదాలు|ధన్యవాదాలు|దయచేసి|క్షమించండి|అవును|కాదు|మీ పేరు ఏమిటి?|మిమ్మల్ని కలవడం సంతోషం|నాకు అర్థం కాలేదు|నీళ్ళు|ఆహారం|కాఫీ|రొట్టె|రుచికరమైన|ఒకటి|రెండు|మూడు|నాలుగు|ఐదు|స్నేహితుడు|కుటుంబం|అమ్మ|నాన్న|నేను నిన్ను ప్రేమిస్తున్నాను|బాత్రూమ్ ఎక్కడ ఉంది?|ఇది ఎంత?|సహాయం!|ఈరోజు|రేపు|వెళ్దాం!",
    r: "namaskaaram|vellostaanu|shubhodayam|shubha raatri|meeru ela unnaaru?|nenu baagunnaanu, dhanyavaadaalu|dhanyavaadaalu|dayachesi|kshaminchandi|avunu|kaadu|mee peru emiti?|mimmalni kalavadam santosham|naaku artham kaaledu|neellu|aahaaram|kaafi|rotte|ruchikaramaina|okati|rendu|moodu|naalugu|aidu|snehitudu|kutumbam|amma|naanna|nenu ninnu premistunnaanu|bathroom ekkada undi?|idi enta?|sahaayam!|eeroju|repu|veldaam!",
  },
  mr: {
    t: "नमस्कार|पुन्हा भेटू|सुप्रभात|शुभ रात्री|तुम्ही कसे आहात?|मी ठीक आहे, धन्यवाद|धन्यवाद|कृपया|माफ करा|हो|नाही|तुमचे नाव काय आहे?|तुम्हाला भेटून आनंद झाला|मला समजले नाही|पाणी|जेवण|कॉफी|भाकरी|चविष्ट|एक|दोन|तीन|चार|पाच|मित्र|कुटुंब|आई|वडील|माझं तुझ्यावर प्रेम आहे|शौचालय कुठे आहे?|हे किती आहे?|वाचवा!|आज|उद्या|चला!",
    r: "namaskaar|punha bhetu|suprabhaat|shubh raatri|tumhi kase aahaat?|mi theek aahe, dhanyavaad|dhanyavaad|kripaya|maaf karaa|ho|naahi|tumche naav kaay aahe?|tumhaalaa bhetun aanand jhaalaa|malaa samajle naahi|paani|jevan|coffee|bhaakri|chavishta|ek|don|teen|chaar|paach|mitra|kutumb|aai|vadil|maajha tujhyaavar prem aahe|shauchaalay kuthe aahe?|he kiti aahe?|vaachvaa!|aaj|udyaa|chalaa!",
  },
  gu: {
    t: "નમસ્તે|આવજો|સુપ્રભાત|શુભ રાત્રી|તમે કેમ છો?|હું મજામાં છું, આભાર|આભાર|કૃપા કરીને|માફ કરશો|હા|ના|તમારું નામ શું છે?|તમને મળીને આનંદ થયો|મને સમજાયું નહીં|પાણી|ખોરાક|કૉફી|રોટલી|સ્વાદિષ્ટ|એક|બે|ત્રણ|ચાર|પાંચ|મિત્ર|પરિવાર|માતા|પિતા|હું તને પ્રેમ કરું છું|બાથરૂમ ક્યાં છે?|આ કેટલાનું છે?|બચાવો!|આજે|આવતીકાલે|ચાલો!",
    r: "namaste|aavjo|suprabhaat|shubh raatri|tame kem chho?|hun majaamaa chhun, aabhaar|aabhaar|krupaa karine|maaf karsho|haa|naa|tamaarun naam shun chhe?|tamne maline aanand thayo|mane samjaayun nahin|paani|khoraak|coffee|rotli|svaadisht|ek|be|tran|chaar|paanch|mitra|parivaar|maataa|pitaa|hun tane prem karun chhun|bathroom kyaan chhe?|aa ketlaanun chhe?|bachaavo!|aaje|aavtikaale|chaalo!",
  },
  kn: {
    t: "ನಮಸ್ಕಾರ|ಹೋಗಿ ಬರುತ್ತೇನೆ|ಶುಭೋದಯ|ಶುಭ ರಾತ್ರಿ|ನೀವು ಹೇಗಿದ್ದೀರಿ?|ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದಗಳು|ಧನ್ಯವಾದಗಳು|ದಯವಿಟ್ಟು|ಕ್ಷಮಿಸಿ|ಹೌದು|ಇಲ್ಲ|ನಿಮ್ಮ ಹೆಸರೇನು?|ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಿ ಸಂತೋಷವಾಯಿತು|ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ|ನೀರು|ಊಟ|ಕಾಫಿ|ರೊಟ್ಟಿ|ರುಚಿಯಾಗಿದೆ|ಒಂದು|ಎರಡು|ಮೂರು|ನಾಲ್ಕು|ಐದು|ಸ್ನೇಹಿತ|ಕುಟುಂಬ|ಅಮ್ಮ|ಅಪ್ಪ|ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ|ಶೌಚಾಲಯ ಎಲ್ಲಿದೆ?|ಇದು ಎಷ್ಟು?|ಸಹಾಯ!|ಇಂದು|ನಾಳೆ|ಹೋಗೋಣ!",
    r: "namaskaara|hogi baruttene|shubhodaya|shubha raatri|neevu hegiddeeri?|naanu chennaagiddene, dhanyavaadagalu|dhanyavaadagalu|dayavittu|kshamisi|haudu|illa|nimma hesarenu?|nimmannu bhetiyaagi santoshavaayitu|nanage arthavaagalilla|neeru|oota|kaafi|rotti|ruchiyaagide|ondu|eradu|mooru|naalku|aidu|snehita|kutumba|amma|appa|naanu ninnannu preetisuttene|shauchaalaya ellide?|idu eshtu?|sahaaya!|indu|naale|hogona!",
  },
  ml: {
    t: "നമസ്കാരം|പോയി വരാം|സുപ്രഭാതം|ശുഭരാത്രി|സുഖമാണോ?|എനിക്ക് സുഖമാണ്, നന്ദി|നന്ദി|ദയവായി|ക്ഷമിക്കണം|അതെ|ഇല്ല|നിങ്ങളുടെ പേരെന്താണ്?|പരിചയപ്പെട്ടതിൽ സന്തോഷം|എനിക്ക് മനസ്സിലായില്ല|വെള്ളം|ഭക്ഷണം|കാപ്പി|റൊട്ടി|രുചികരം|ഒന്ന്|രണ്ട്|മൂന്ന്|നാല്|അഞ്ച്|സുഹൃത്ത്|കുടുംബം|അമ്മ|അച്ഛൻ|ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു|ശുചിമുറി എവിടെയാണ്?|ഇതിന് എത്രയാണ്?|സഹായിക്കൂ!|ഇന്ന്|നാളെ|നമുക്ക് പോകാം!",
    r: "namaskaaram|poyi varaam|suprabhaatham|shubharaathri|sukhamaano?|enikku sukhamaanu, nanni|nanni|dayavaayi|kshamikkanam|athe|illa|ningalude perenthaanu?|parichayappettathil santhosham|enikku manassilaayilla|vellam|bhakshanam|kaappi|rotti|ruchikaram|onnu|randu|moonnu|naalu|anchu|suhruthu|kudumbam|amma|achan|njaan ninne snehikkunnu|shuchimuri evideyaanu?|ithinu ethrayaanu?|sahaayikkoo!|innu|naale|namukku pokaam!",
  },
  ne: {
    t: "नमस्ते|फेरि भेटौंला|शुभ प्रभात|शुभ रात्री|तपाईंलाई कस्तो छ?|म ठीक छु, धन्यवाद|धन्यवाद|कृपया|माफ गर्नुहोस्|हो|होइन|तपाईंको नाम के हो?|तपाईंलाई भेटेर खुसी लाग्यो|मैले बुझिनँ|पानी|खाना|कफी|रोटी|मीठो|एक|दुई|तीन|चार|पाँच|साथी|परिवार|आमा|बुबा|म तिमीलाई माया गर्छु|शौचालय कहाँ छ?|यो कति हो?|बचाउनुहोस्!|आज|भोलि|जाऔं!",
    r: "namaste|pheri bhetaunla|shubha prabhaat|shubha raatri|tapaainlaai kasto chha?|ma theek chhu, dhanyabaad|dhanyabaad|kripaya|maaf garnuhos|ho|hoina|tapaainko naam ke ho?|tapaainlaai bhetera khusi laagyo|maile bujhina|paani|khaana|coffee|roti|meetho|ek|dui|teen|chaar|paanch|saathi|parivaar|aamaa|bubaa|ma timilaai maayaa garchhu|shauchaalaya kahaan chha?|yo kati ho?|bachaaunuhos!|aaja|bholi|jaaun!",
  },
  vi: { t: "Xin chào|Tạm biệt|Chào buổi sáng|Chúc ngủ ngon|Bạn khỏe không?|Tôi khỏe, cảm ơn|Cảm ơn|Làm ơn|Xin lỗi|Vâng|Không|Bạn tên là gì?|Rất vui được gặp bạn|Tôi không hiểu|Nước|Đồ ăn|Cà phê|Bánh mì|Ngon|Một|Hai|Ba|Bốn|Năm|Bạn bè|Gia đình|Mẹ|Bố|Anh yêu em|Nhà vệ sinh ở đâu?|Bao nhiêu tiền?|Cứu tôi với!|Hôm nay|Ngày mai|Đi thôi!" },
  th: {
    t: "สวัสดี|ลาก่อน|อรุณสวัสดิ์|ราตรีสวัสดิ์|สบายดีไหม|สบายดี ขอบคุณ|ขอบคุณ|กรุณา|ขอโทษ|ใช่|ไม่|คุณชื่ออะไร|ยินดีที่ได้รู้จัก|ฉันไม่เข้าใจ|น้ำ|อาหาร|กาแฟ|ขนมปัง|อร่อย|หนึ่ง|สอง|สาม|สี่|ห้า|เพื่อน|ครอบครัว|แม่|พ่อ|ฉันรักคุณ|ห้องน้ำอยู่ที่ไหน|ราคาเท่าไหร่|ช่วยด้วย|วันนี้|พรุ่งนี้|ไปกันเถอะ",
    r: "sawatdee|la gon|arun sawat|ratri sawat|sabai dee mai?|sabai dee, khop khun|khop khun|karuna|kho thot|chai|mai|khun chue arai?|yin dee tee dai roo jak|chan mai khao jai|nam|ahan|kafae|khanom pang|aroi|nueng|song|sam|si|ha|phuean|khrop khrua|mae|pho|chan rak khun|hong nam yu tee nai?|rakha thao rai?|chuay duay!|wan nee|phrung nee|pai kan thoe!",
  },
  id: { t: "Halo|Selamat tinggal|Selamat pagi|Selamat malam|Apa kabar?|Baik, terima kasih|Terima kasih|Tolong|Maaf|Ya|Tidak|Siapa nama kamu?|Senang bertemu denganmu|Saya tidak mengerti|Air|Makanan|Kopi|Roti|Enak|Satu|Dua|Tiga|Empat|Lima|Teman|Keluarga|Ibu|Ayah|Aku cinta kamu|Di mana kamar mandi?|Berapa harganya?|Bantu saya!|Hari ini|Besok|Ayo pergi!" },
  ms: { t: "Helo|Selamat tinggal|Selamat pagi|Selamat malam|Apa khabar?|Khabar baik, terima kasih|Terima kasih|Sila|Maaf|Ya|Tidak|Siapa nama awak?|Gembira bertemu awak|Saya tidak faham|Air|Makanan|Kopi|Roti|Sedap|Satu|Dua|Tiga|Empat|Lima|Kawan|Keluarga|Ibu|Bapa|Saya cinta awak|Di mana tandas?|Berapa harganya?|Tolong!|Hari ini|Esok|Jom pergi!" },
  tl: { t: "Kumusta|Paalam|Magandang umaga|Magandang gabi|Kumusta ka?|Mabuti, salamat|Salamat|Pakiusap|Pasensya na|Oo|Hindi|Ano ang pangalan mo?|Ikinagagalak kitang makilala|Hindi ko maintindihan|Tubig|Pagkain|Kape|Tinapay|Masarap|Isa|Dalawa|Tatlo|Apat|Lima|Kaibigan|Pamilya|Nanay|Tatay|Mahal kita|Nasaan ang banyo?|Magkano ito?|Tulong!|Ngayon|Bukas|Tara na!" },
  sw: { t: "Jambo|Kwaheri|Habari za asubuhi|Usiku mwema|Habari yako?|Nzuri, asante|Asante|Tafadhali|Samahani|Ndiyo|Hapana|Jina lako ni nani?|Nafurahi kukutana nawe|Sielewi|Maji|Chakula|Kahawa|Mkate|Kitamu|Moja|Mbili|Tatu|Nne|Tano|Rafiki|Familia|Mama|Baba|Nakupenda|Choo kiko wapi?|Ni bei gani?|Msaada!|Leo|Kesho|Twende!" },
  zu: { t: "Sawubona|Sala kahle|Ekuseni omuhle|Ulale kahle|Unjani?|Ngiyaphila, ngiyabonga|Ngiyabonga|Ngicela|Uxolo|Yebo|Cha|Ubani igama lakho?|Ngiyajabula ukukwazi|Angiqondi|Amanzi|Ukudla|Ikhofi|Isinkwa|Kumnandi|Kunye|Kubili|Kuthathu|Kune|Kuhlanu|Umngane|Umndeni|Umama|Ubaba|Ngiyakuthanda|Iphi indlu yangasese?|Kubiza malini?|Ngisize!|Namuhla|Kusasa|Asihambe!" },
  yo: { t: "Ẹ n lẹ|O dabọ|Ẹ kaarọ|O daarọ|Bawo ni?|Mo wa daadaa, ẹ ṣeun|Ẹ ṣeun|Jọwọ|Ma binu|Bẹẹni|Rara|Kini orukọ rẹ?|Inu mi dun lati pade rẹ|Ko ye mi|Omi|Ounjẹ|Kọfi|Burẹdi|O dun|Ọkan|Meji|Mẹta|Mẹrin|Marun|Ọrẹ|Ẹbi|Iya|Baba|Mo nifẹẹ rẹ|Nibo ni ile igbọnsẹ wa?|Elo ni?|Ẹ gba mi!|Oni|Ọla|Ẹ jẹ ka lọ!" },
  ca: { t: "Hola|Adéu|Bon dia|Bona nit|Com estàs?|Estic bé, gràcies|Gràcies|Si us plau|Ho sento|Sí|No|Com et dius?|Encantat|No ho entenc|Aigua|Menjar|Cafè|Pa|Deliciós|U|Dos|Tres|Quatre|Cinc|Amic|Família|Mare|Pare|T'estimo|On és el lavabo?|Quant costa?|Ajuda!|Avui|Demà|Som-hi!" },
  ga: { t: "Dia duit|Slán|Maidin mhaith|Oíche mhaith|Conas atá tú?|Táim go maith, go raibh maith agat|Go raibh maith agat|Le do thoil|Tá brón orm|Tá|Níl|Cad is ainm duit?|Is deas bualadh leat|Ní thuigim|Uisce|Bia|Caife|Arán|Blasta|A haon|A dó|A trí|A ceathair|A cúig|Cara|Teaghlach|Máthair|Athair|Tá grá agam duit|Cá bhfuil an leithreas?|Cé mhéad atá air?|Cabhair!|Inniu|Amárach|Seo linn!" },
  cy: { t: "Helo|Hwyl fawr|Bore da|Nos da|Sut wyt ti?|Dw i'n iawn, diolch|Diolch|Os gwelwch yn dda|Mae'n ddrwg gen i|Ie|Na|Beth yw dy enw di?|Braf cwrdd â ti|Dw i ddim yn deall|Dŵr|Bwyd|Coffi|Bara|Blasus|Un|Dau|Tri|Pedwar|Pump|Ffrind|Teulu|Mam|Tad|Dw i'n dy garu di|Ble mae'r toiled?|Faint yw e?|Help!|Heddiw|Yfory|Awn ni!" },
  la: { t: "Salve|Vale|Bonum mane|Bonam noctem|Quid agis?|Bene, gratias|Gratias tibi|Quaeso|Ignosce mihi|Ita|Minime|Quid est nomen tibi?|Gaudeo te convenire|Non intellego|Aqua|Cibus|Coffea|Panis|Delectabilis|Unus|Duo|Tres|Quattuor|Quinque|Amicus|Familia|Mater|Pater|Te amo|Ubi est latrina?|Quanti constat?|Auxilium!|Hodie|Cras|Eamus!" },
  eo: { t: "Saluton|Ĝis revido|Bonan matenon|Bonan nokton|Kiel vi fartas?|Mi fartas bone, dankon|Dankon|Bonvolu|Pardonon|Jes|Ne|Kiel vi nomiĝas?|Estas plezuro koni vin|Mi ne komprenas|Akvo|Manĝaĵo|Kafo|Pano|Bongusta|Unu|Du|Tri|Kvar|Kvin|Amiko|Familio|Patrino|Patro|Mi amas vin|Kie estas la necesejo?|Kiom ĝi kostas?|Helpu!|Hodiaŭ|Morgaŭ|Ni iru!" },
  sa: {
    t: "नमस्ते|पुनर्मिलामः|सुप्रभातम्|शुभरात्रिः|कथम् अस्ति भवान्?|अहं कुशली, धन्यवादः|धन्यवादः|कृपया|क्षम्यताम्|आम्|न|भवतः नाम किम्?|भवता सह मिलित्वा आनन्दः|अहं न अवगच्छामि|जलम्|भोजनम्|काफी|रोटिका|स्वादिष्टम्|एकम्|द्वे|त्रीणि|चत्वारि|पञ्च|मित्रम्|कुटुम्बम्|माता|पिता|अहं त्वां स्निह्यामि|शौचालयः कुत्र अस्ति?|एतस्य मूल्यं कियत्?|रक्षतु!|अद्य|श्वः|गच्छामः!",
    r: "namaste|punarmilaamah|suprabhaatam|shubharaatrih|katham asti bhavaan?|aham kushalee, dhanyavaadah|dhanyavaadah|kripayaa|kshamyataam|aam|na|bhavatah naama kim?|bhavataa saha militvaa aanandah|aham na avagacchaami|jalam|bhojanam|kaaphee|rotikaa|svaadishtam|ekam|dve|treeni|chatvaari|pancha|mitram|kutumbam|maataa|pitaa|aham tvaam snihyaami|shauchaalayah kutra asti?|etasya moolyam kiyat?|rakshatu!|adya|shvah|gacchaamah!",
  },
  haw: { t: "Aloha|A hui hou|Aloha kakahiaka|Aloha ahiahi|Pehea ʻoe?|Maikaʻi au, mahalo|Mahalo|E ʻoluʻolu|E kala mai|ʻAe|ʻAʻole|ʻO wai kou inoa?|Hauʻoli ka hui ʻana|ʻAʻole maopopo iaʻu|Wai|Meaʻai|Kope|Palaoa|ʻOno|ʻEkahi|ʻElua|ʻEkolu|ʻEhā|ʻElima|Hoaaloha|ʻOhana|Makuahine|Makuakāne|Aloha au iā ʻoe|Aia i hea ka lua?|ʻEhia ke kumukūʻai?|Kōkua!|I kēia lā|ʻApōpō|E hele kākou!" },
};

export type Phrase = {
  idx: number;
  en: string;
  emoji: string;
  topic: Topic;
  text: string;
  roman?: string;
};

const cache = new Map<string, Phrase[]>();

export function hasBank(lang: string) {
  return !!RAW[lang];
}

export function getPhrases(lang: string): Phrase[] {
  const hit = cache.get(lang);
  if (hit) return hit;
  const raw = RAW[lang] ?? RAW.en;
  const t = raw.t.split("|");
  const r = raw.r?.split("|");
  const list = CONCEPTS.map((c, i) => ({
    idx: i,
    en: c.en,
    emoji: c.emoji,
    topic: c.topic,
    text: t[i] ?? c.en,
    roman: r?.[i],
  }));
  cache.set(lang, list);
  return list;
}

/** Meaning of a concept in the learner's mother tongue (falls back to English). */
export function meaningIn(native: string, idx: number, target: string): string {
  if (native && native !== target && RAW[native]) return getPhrases(native)[idx].text;
  return CONCEPTS[idx].en;
}

export function bankCounts() {
  return Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, v.t.split("|").length]));
}
