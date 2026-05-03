import fs from 'fs';
import path from 'path';

const playersDataPath = path.join(process.cwd(), 'app', 'player', 'playersData.json');
const currentData = JSON.parse(fs.readFileSync(playersDataPath, 'utf8'));

const newPlayers = {
  "hikaru_nakamura": {
    "title": "Хикару Накамура",
    "description": "5-кратный чемпион США, король блица",
    "extract": "Хикару Накамура — американский шахматист, гроссмейстер, пятикратный чемпион США. Один из лучших игроков в мире в быстрые шахматы и блиц. Накамура также является популярным стримером и контент-мейкером.",
    "imageUrl": "/players/hikaru_nakamura.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Накамура,_Хикару"
  },
  "zhansaya_abdumalik": {
    "title": "Жансая Абдумалик",
    "description": "Первая женщина-гроссмейстер из Казахстана",
    "extract": "Жансая Данияровна Абдумалик — казахстанская шахматистка, гроссмейстер. Первая в истории Казахстана и Центральной Азии женщина, получившая звание мужского гроссмейстера.",
    "imageUrl": "/players/zhansaya_abdumalik.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Абдумалик,_Жансая_Данияровна"
  },
  "bibisara_assaubayeva": {
    "title": "Бибисара Асаубаева",
    "description": "Двукратная чемпионка мира по блицу",
    "extract": "Бибисара Ерхановна Асаубаева — казахстанская шахматистка, гроссмейстер среди женщин и международный мастер среди мужчин. Двукратная чемпионка мира по блицу.",
    "imageUrl": "/players/bibisara_assaubayeva.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Асаубаева,_Бибисара_Ерхановна"
  },
  "alisher_suleimenov": {
    "title": "Алишер Сулейменов",
    "description": "Гроссмейстер, победитель Магнуса Карлсена",
    "extract": "Алишер Сулейменов — казахстанский шахматист, гроссмейстер. Прославился на весь мир победой над Магнусом Карлсеном на турнире Qatar Masters 2023.",
    "imageUrl": "/players/alisher_suleimenov.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Сулейменов,_Алишер"
  },
  "vishy_anand": {
    "title": "Вишванатан Ананд",
    "description": "15-й чемпион мира, легенда Индии",
    "extract": "Вишванатан Ананд — индийский шахматист, гроссмейстер, 15-й чемпион мира. Первый гроссмейстер из Индии и один из самых универсальных игроков в истории.",
    "imageUrl": "/players/vishy_anand.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Ананд,_Вишванатан"
  },
  "levon_aronian": {
    "title": "Левон Аронян",
    "description": "Двукратный обладатель Кубка мира",
    "extract": "Левон Григорьевич Аронян — армянский шахматист, гроссмейстер. Известен своим креативным стилем игры и многочисленными победами на элитных турнирах.",
    "imageUrl": "/players/levon_aronian.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Аронян,_Левон_Григорьевич"
  },
  "rinat_jumabayev": {
    "title": "Ринат Джумабаев",
    "description": "Многократный чемпион Казахстана",
    "extract": "Ринат Джумабаев — казахстанский шахматист, гроссмейстер. Лидер сборной Казахстана и один из сильнейших игроков страны.",
    "imageUrl": "/players/rinat_jumabayev.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Джумабаев,_Ринат_Атогалиевич"
  },
  "dinara_saduakassova": {
    "title": "Динара Садуакасова",
    "description": "Чемпионка мира среди юниоров",
    "extract": "Динара Рамазановна Садуакасова — казахстанская шахматистка, гроссмейстер среди женщин. Многократная чемпионка мира в различных возрастных категориях.",
    "imageUrl": "/players/dinara_saduakassova.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Садуакасова,_Динара_Рамазановна"
  },
  "darmen_sadvakasov": {
    "title": "Дармен Садвакасов",
    "description": "Чемпион мира среди юниоров 1998 года",
    "extract": "Дармен Канатович Садвакасов — казахстанский шахматист, гроссмейстер. Одна из самых ярких звезд в истории казахстанских шахмат.",
    "imageUrl": "/players/darmen_sadvakasov.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Садвакасов,_Дармен_Канатович"
  },
  "murtas_kazhgaleyev": {
    "title": "Муртас Кажгалеев",
    "description": "Олимпийский чемпион в составе сборной Казахстана",
    "extract": "Муртас Муратович Кажгалеев — казахстанский шахматист, гроссмейстер. Победитель Азиатских игр и многих международных турниров.",
    "imageUrl": "/players/murtas_kazhgaleyev.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Кажгалеев,_Муртас_Муратович"
  },
  "ding_liren": {
    "title": "Дин Лижэнь",
    "description": "17-й чемпион мира по шахматам",
    "extract": "Дин Лижэнь — китайский шахматист, гроссмейстер, 17-й чемпион мира по шахматам. Первый в истории Китая чемпион мира в классических шахматах.",
    "imageUrl": "/players/ding_liren.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Дин_Лижэнь"
  },
  "alireza_firouzja": {
    "title": "Алиреза Фирузджа",
    "description": "Самый молодой игрок с рейтингом 2800+",
    "extract": "Алиреза Фирузджа — иранский и французский шахматист, гроссмейстер. Один из самых многообещающих талантов современности.",
    "imageUrl": "/players/alireza_firouzja.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Фирузджа,_Алиреза"
  },
  "nepomniachtchi": {
    "title": "Ян Непомнящий",
    "description": "Двукратный победитель турнира претендентов",
    "extract": "Ян Александрович Непомнящий — российский шахматист, гроссмейстер. Победитель турниров претендентов 2020 и 2022 годов.",
    "imageUrl": "/players/nepomniachtchi.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Непомнящий,_Ян_Александрович"
  },
  "caruana": {
    "title": "Фабиано Каруана",
    "description": "Претендент на звание чемпиона мира 2018",
    "extract": "Фабиано Луиджи Каруана — американский и итальянский шахматист, гроссмейстер. Один из сильнейших шахматистов XXI века.",
    "imageUrl": "/players/caruana.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Каруана,_Фабиано"
  },
  "giri": {
    "title": "Аниш Гири",
    "description": "Топовый гроссмейстер и теоретик",
    "extract": "Аниш Кумар Гири — нидерландский шахматист, гроссмейстер. Известен своей глубокой дебютной подготовкой и активностью в соцсетях.",
    "imageUrl": "/players/giri.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Гири,_Аниш"
  },
  "wesley_so": {
    "title": "Уэсли Со",
    "description": "Чемпион мира по шахматам Фишера",
    "extract": "Уэсли Барбаса Со — американский шахматист филиппинского происхождения, гроссмейстер. Известен своим солидным и точным стилем игры.",
    "imageUrl": "/players/wesley_so.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Со,_Уэсли"
  },
  "gukesh_d": {
    "title": "Гукеш Доммараджу",
    "description": "Победитель турнира претендентов 2024",
    "extract": "Гукеш Доммараджу — индийский шахматист, гроссмейстер. Самый молодой в истории победитель турнира претендентов.",
    "imageUrl": "/players/gukesh_d.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Гукеш_Доммараджу"
  },
  "praggnanandhaa": {
    "title": "Рамешбабу Прагнанандха",
    "description": "Юный вундеркинд из Индии",
    "extract": "Рамешбабу Прагнанандха — индийский шахматист, гроссмейстер. Стал гроссмейстером в возрасте 12 лет, один из лидеров нового поколения.",
    "imageUrl": "/players/praggnanandhaa.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Прагнанандха_Рамешбабу"
  },
  "azamat_utegaliyev": {
    "title": "Азамат Утегалиев",
    "description": "Казахстанский гроссмейстер",
    "extract": "Азамат Утегалиев — казахстанский шахматист, гроссмейстер. Активный участник международных турниров и член сборной.",
    "imageUrl": "/players/azamat_utegaliyev.jpg",
    "wikiUrl": "https://ratings.fide.com/profile/13702467"
  },
  "petr_kostenko": {
    "title": "Петр Костенко",
    "description": "Опытный казахстанский гроссмейстер",
    "extract": "Петр Костенко — казахстанский шахматист, гроссмейстер. Многократный призер чемпионатов Казахстана и известный тренер.",
    "imageUrl": "/players/petr_kostenko.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Костенко,_Пётр_Евгеньевич"
  },
  "kazybek_nogerbek": {
    "title": "Казыбек Ногербек",
    "description": "Чемпион мира до 20 лет 2024 года",
    "extract": "Казыбек Ногербек — казахстанский шахматист, гроссмейстер. Победитель чемпионата мира среди юниоров 2024 года.",
    "imageUrl": "/players/kazybek_nogerbek.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Ногербек,_Казыбек"
  },
  "meruert_kamalidenova": {
    "title": "Меруерт Камалиденова",
    "description": "Ведущая шахматистка Казахстана",
    "extract": "Меруерт Камалиденова — казахстанская шахматистка, гроссмейстер среди женщин. Победительница многих международных женских турниров.",
    "imageUrl": "/players/meruert_kamalidenova.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Камалиденова,_Меруерт"
  },
  "liya_kurmangaliyeva": {
    "title": "Лия Курмангалиева",
    "description": "Восходящая звезда Казахстана",
    "extract": "Лия Курмангалиева — казахстанская шахматистка, мастер ФИДЕ среди женщин. Призер чемпионатов мира среди молодежи.",
    "imageUrl": "/players/liya_kurmangaliyeva.jpg",
    "wikiUrl": "https://ratings.fide.com/profile/13725831"
  },
  "abhimanyu_mishra": {
    "title": "Абиманью Мишра",
    "description": "Самый молодой гроссмейстер в истории",
    "extract": "Абиманью Мишра — американский шахматист, гроссмейстер. Стал самым молодым гроссмейстером в истории в возрасте 12 лет 4 месяцев и 25 дней.",
    "imageUrl": "/players/abhimanyu_mishra.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Мишра,_Абиманью"
  },
  "judit_polgar": {
    "title": "Юдит Полгар",
    "description": "Сильнейшая шахматистка всех времен",
    "extract": "Юдит Полгар — венгерская шахматистка, гроссмейстер. Единственная женщина, входившая в топ-10 мирового рейтинга.",
    "imageUrl": "/players/judit_polgar.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Полгар,_Юдит"
  },
  "abdusattorov": {
    "title": "Нодирбек Абдусатторов",
    "description": "Чемпион мира по рапиду 2021",
    "extract": "Нодирбек Абдусатторов — узбекский шахматист, гроссмейстер. Один из самых молодых чемпионов мира в истории (по рапиду).",
    "imageUrl": "/players/abdusattorov.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Абдусатторов,_Нодирбек"
  },
  "hou_yifan": {
    "title": "Хоу Ифань",
    "description": "4-кратная чемпионка мира среди женщин",
    "extract": "Хоу Ифань — китайская шахматистка, гроссмейстер. Четырёхкратная чемпионка мира среди женщин, одна из сильнейших шахматисток в истории.",
    "imageUrl": "/players/hou_yifan.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Хоу_Ифань"
  },
  "arjun_erigaisi": {
    "title": "Арджун Эригайси",
    "description": "Индийский супергроссмейстер",
    "extract": "Арджун Эригайси — индийский шахматист, гроссмейстер. Один из лидеров шахматного бума в Индии.",
    "imageUrl": "/players/arjun_erigaisi.jpg",
    "wikiUrl": "https://en.wikipedia.org/wiki/Arjun_Erigaisi"
  },
  "nihal_sarin": {
    "title": "Нихал Сарин",
    "description": "Вундеркинд, мастер блица",
    "extract": "Нихал Сарин — индийский шахматист, гроссмейстер. Известен своей феноменальной скоростью игры в блиц и пулю.",
    "imageUrl": "/players/nihal_sarin.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Сарин,_Нихал"
  },
  "vidit_gujrathi": {
    "title": "Видит Гуджрати",
    "description": "Победитель FIDE Grand Swiss 2023",
    "extract": "Видит Сантош Гуджрати — индийский шахматист, гроссмейстер. Победитель престижных турниров и один из сильнейших игроков Индии.",
    "imageUrl": "/players/vidit_gujrathi.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Гуджрати,_Видит"
  },
  "pranesh": {
    "title": "Пранеш М",
    "description": "Молодой индийский гроссмейстер",
    "extract": "Пранеш М — индийский шахматист, гроссмейстер. Стал 79-м гроссмейстером Индии в возрасте 16 лет.",
    "imageUrl": "/players/pranesh.jpg",
    "wikiUrl": "https://en.wikipedia.org/wiki/Pranesh_M"
  },
  "vaishali": {
    "title": "Рамешбабу Вайшали",
    "description": "Гроссмейстер, сестра Прагнанандхи",
    "extract": "Рамешбабу Вайшали — индийская шахматистка, гроссмейстер. Третья женщина в истории Индии, получившая звание гроссмейстера.",
    "imageUrl": "/players/vaishali.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Вайшали_Рамешбабу"
  },
  "humpy": {
    "title": "Конеру Хампи",
    "description": "Чемпионка мира по рапиду 2019",
    "extract": "Конеру Хампи — индийская шахматистка, гроссмейстер. Одна из сильнейших шахматисток мира на протяжении двух десятилетий.",
    "imageUrl": "/players/humpy.jpg",
    "wikiUrl": "https://ru.wikipedia.org/wiki/Конеру,_Хампи"
  }
};

const mergedData = { ...currentData, ...newPlayers };
fs.writeFileSync(playersDataPath, JSON.stringify(mergedData, null, 2));
console.log('Successfully updated playersData.json with 33 new players.');
