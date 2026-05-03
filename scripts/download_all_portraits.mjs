import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const players = [
  { id: 'magnus_carlsen', wiki: 'Magnus_Carlsen' },
  { id: 'hikaru_nakamura', wiki: 'Hikaru_Nakamura' },
  { id: 'vishy_anand', wiki: 'Viswanathan_Anand' },
  { id: 'levon_aronian', wiki: 'Аронян,_Левон_Григорьевич', lang: 'ru' },
  { id: 'ian_nepomniachtchi', wiki: 'Непомнящий,_Ян_Александрович', lang: 'ru' },
  { id: 'fabiano_caruana', wiki: 'Каруана,_Фабиано', lang: 'ru' },
  { id: 'ding_liren', wiki: 'Дин_Лижэнь', lang: 'ru' },
  { id: 'anish_giri', wiki: 'Anish_Giri' },
  { id: 'alireza_firouzja', wiki: 'Alireza_Firouzja' },
  { id: 'wesley_so', wiki: 'Wesley_So' },
  { id: 'judit_polgar', wiki: 'Judit_Polgar' },
  { id: 'hou_yifan', wiki: 'Хоу_Ифань', lang: 'ru' },
  { id: 'koneru_humpy', wiki: 'Конеру,_Хампи', lang: 'ru' },
  { id: 'abhimanyu_mishra', wiki: 'Мишра,_Абхиманью', lang: 'ru' },
  { id: 'gukesh_d', wiki: 'Gukesh_D' },
  { id: 'praggnanandhaa_r', wiki: 'Прагнанандха,_Рамешбабу', lang: 'ru' },
  { id: 'nodirbek_abdusattorov', wiki: 'Абдусатторов,_Нодирбек', lang: 'ru' },
  { id: 'arjun_erigaisi', wiki: 'Эригайси,_Арджун', lang: 'ru' },
  { id: 'nihal_sarin', wiki: 'Сарин,_Нихал', lang: 'ru' },
  { id: 'vidit_gujrathi', wiki: 'Видит_Сантош_Гуджрати', lang: 'ru' },
  { id: 'vaishali_r', wiki: 'Вайшали,_Рамешбабу', lang: 'ru' },
  { id: 'zhansaya_abdumalik', wiki: 'Абдумалик,_Жансая_Данияровна', lang: 'ru' },
  { id: 'bibisara_assaubayeva', wiki: 'Асаубаева,_Бибисара_Ерхановна', lang: 'ru' },
  { id: 'dinara_saduakassova', wiki: 'Садуакасова,_Динара_Рамазановна', lang: 'ru' },
  { id: 'rinat_jumabayev', wiki: 'Джумабаев,_Ринат_Атогалиевич', lang: 'ru' },
  { id: 'alisher_suleimenov', wiki: 'Сулейменов,_Алишер_Ермекович', lang: 'ru' },
  { id: 'darmen_sadvakasov', wiki: 'Садвакасов,_Дармен_Канатович', lang: 'ru' },
  { id: 'murtas_kazhgaleyev', wiki: 'Кажгалеев,_Муртас_Муратович', lang: 'ru' },
  { id: 'meruert_kamalidenova', wiki: 'Камалиденова,_Меруерт_Ерхановна', lang: 'ru' },
  { id: 'petr_kostenko', wiki: 'Костенко,_Пётр_Евгеньевич', lang: 'ru' },
  { id: 'garry_kasparov', wiki: 'Каспаров,_Гарри_Кимович', lang: 'ru' },
  { id: 'bobby_fischer', wiki: 'Bobby_Fischer' },
  { id: 'mikhail_tal', wiki: 'Mikhail_Tal' },
  { id: 'anatoly_karpov', wiki: 'Карпов,_Анатолий_Евгеньевич', lang: 'ru' },
  { id: 'jose_raul_capablanca', wiki: 'José_Raúl_Capablanca' },
  { id: 'alexander_alekhine', wiki: 'Алехин,_Александр_Александрович', lang: 'ru' },
  { id: 'mikhail_botvinnik', wiki: 'Ботвинник,_Михаил_Моисеевич', lang: 'ru' },
  { id: 'vladimir_kramnik', wiki: 'Vladimir_Kramnik' }
];

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const dir = path.join(process.cwd(), 'public', 'players');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

async function getWikiImageUrl(slug, lang = 'en') {
  try {
    const response = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`, {
      headers: {
        'User-Agent': USER_AGENT
      }
    });
    if (!response.ok) {
        if (lang === 'en') return getWikiImageUrl(slug, 'ru');
        return null;
    }
    const data = await response.json();
    return data.originalimage?.source || data.thumbnail?.source;
  } catch (err) {
    console.error(`Error fetching wiki for ${slug} (${lang}): ${err.message}`);
    return null;
  }
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function download() {
  console.log('Starting downloads with 3s delays...');

  for (const player of players) {
    const dest = path.join(dir, `${player.id}.jpg`);
    
    if (fs.existsSync(dest)) {
        const stats = fs.statSync(dest);
        if (stats.size > 10000) {
            console.log(`Skipping ${player.id}, already downloaded (${stats.size} bytes).`);
            continue;
        }
    }

    const url = await getWikiImageUrl(player.wiki, player.lang || 'en');

    if (!url) {
      console.error(`No image URL found for ${player.id}`);
      await sleep(3000);
      continue;
    }

    console.log(`Downloading ${player.id} from ${url}...`);
    
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT
        }
      });
      if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      fs.writeFileSync(dest, Buffer.from(arrayBuffer));
      console.log(`Successfully downloaded ${player.id} (${arrayBuffer.byteLength} bytes)`);
    } catch (err) {
      console.error(`Error downloading ${player.id}: ${err.message}`);
    }
    
    await sleep(3000); // 3 seconds delay
  }

  console.log('Finished downloads.');
}

download();
