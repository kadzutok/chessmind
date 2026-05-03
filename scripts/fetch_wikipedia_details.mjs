import fs from 'fs';
import path from 'path';

const players = [
  { id: 'magnus_carlsen', wiki: 'Карлсен,_Магнус' },
  { id: 'hikaru_nakamura', wiki: 'Накамура,_Хикару' },
  { id: 'vishy_anand', wiki: 'Ананд,_Вишванатан' },
  { id: 'levon_aronian', wiki: 'Аронян,_Левон_Григорьевич' },
  { id: 'ian_nepomniachtchi', wiki: 'Непомнящий,_Ян_Александрович' },
  { id: 'fabiano_caruana', wiki: 'Каруана,_Фабиано' },
  { id: 'ding_liren', wiki: 'Дин_Лижэнь' },
  { id: 'anish_giri', wiki: 'Гири,_Аниш' },
  { id: 'alireza_firouzja', wiki: 'Фирузджа,_Алиреза' },
  { id: 'wesley_so', wiki: 'Со,_Уэсли' },
  { id: 'judit_polgar', wiki: 'Полгар,_Юдит' },
  { id: 'hou_yifan', wiki: 'Хоу_Ифань' },
  { id: 'koneru_humpy', wiki: 'Конеру,_Хампи' },
  { id: 'abhimanyu_mishra', wiki: 'Мишра,_Абхиманью' },
  { id: 'gukesh_d', wiki: 'Гукеш_Доммараджу' },
  { id: 'praggnanandhaa_r', wiki: 'Прагнанандха,_Рамешбабу' },
  { id: 'nodirbek_abdusattorov', wiki: 'Абдусатторов,_Нодирбек' },
  { id: 'arjun_erigaisi', wiki: 'Эригайси,_Арджун' },
  { id: 'nihal_sarin', wiki: 'Сарин,_Нихал' },
  { id: 'vidit_gujrathi', wiki: 'Гуджрати,_Видит' },
  { id: 'vaishali_r', wiki: 'Вайшали,_Рамешбабу' },
  { id: 'zhansaya_abdumalik', wiki: 'Абдумалик,_Жансая_Данияровна' },
  { id: 'bibisara_assaubayeva', wiki: 'Асаубаева,_Бибисара_Ерхановна' },
  { id: 'dinara_saduakassova', wiki: 'Садуакасова,_Динара_Рамазановна' },
  { id: 'rinat_jumabayev', wiki: 'Джумабаев,_Ринат_Атогалиевич' },
  { id: 'alisher_suleimenov', wiki: 'Сулейменов,_Алишер' },
  { id: 'darmen_sadvakasov', wiki: 'Садвакасов,_Дармен_Канатович' },
  { id: 'murtas_kazhgaleyev', wiki: 'Кажгалеев,_Муртас_Муратович' },
  { id: 'meruert_kamalidenova', wiki: 'Камалиденова,_Меруерт' },
  { id: 'petr_kostenko', wiki: 'Костенко,_Пётр_Евгеньевич' },
  { id: 'garry_kasparov', wiki: 'Каспаров,_Гарри_Кимович' },
  { id: 'bobby_fischer', wiki: 'Фишер,_Роберт_Джеймс' },
  { id: 'mikhail_tal', wiki: 'Таль,_Михаил_Нехемьевич' },
  { id: 'anatoly_karpov', wiki: 'Карпов,_Анатолий_Евгеньевич' },
  { id: 'jose_raul_capablanca', wiki: 'Капабланка,_Хосе_Рауль' },
  { id: 'alexander_alekhine', wiki: 'Алехин,_Александр_Александрович' },
  { id: 'mikhail_botvinnik', wiki: 'Ботвинник,_Михаил_Моисеевич' },
  { id: 'vladimir_kramnik', wiki: 'Крамник,_Владимир_Борисович' }
];

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const outputPath = path.join(process.cwd(), 'app/player/playersData.json');

async function fetchDetails() {
  const currentData = JSON.parse(fs.readFileSync(outputPath, 'utf8'));

  for (const player of players) {
    console.log(`Fetching ${player.id}...`);
    try {
      const encodedSlug = encodeURIComponent(player.wiki);
      
      const summaryRes = await fetch(`https://ru.wikipedia.org/api/rest_v1/page/summary/${encodedSlug}`, {
        headers: { 'User-Agent': USER_AGENT }
      });
      
      if (summaryRes.status === 200) {
        const summary = await summaryRes.json();
        currentData[player.id] = {
          ...currentData[player.id],
          title: summary.title,
          description: summary.description || currentData[player.id]?.description || "Гроссмейстер",
          extract: summary.extract,
          wikiUrl: summary.content_urls?.desktop?.page
        };
        console.log(`  Updated summary for ${player.id}`);
      } else {
        console.log(`  Failed summary for ${player.id}: ${summaryRes.status}`);
      }

      await new Promise(r => setTimeout(r, 2000));
    } catch (err) {
      console.error(`  Error ${player.id}: ${err.message}`);
    }
  }

  fs.writeFileSync(outputPath, JSON.stringify(currentData, null, 2));
  console.log("Done updating playersData.json");
}

fetchDetails();
