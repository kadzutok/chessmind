import fs from 'fs';
import path from 'path';

const players = [
  { id: 'alisher_suleimenov', wiki: 'Сулейменов,_Алишер_Ермекович', lang: 'ru' },
  { id: 'darmen_sadvakasov', wiki: 'Садвакасов,_Дармен_Канатович', lang: 'ru' },
  { id: 'meruert_kamalidenova', wiki: 'Камалиденова,_Меруерт_Ерхановна', lang: 'ru' },
  { id: 'petr_kostenko', wiki: 'Костенко,_Пётр_Евгеньевич', lang: 'ru' },
  { id: 'anatoly_karpov', wiki: 'Карпов,_Анатолий_Евгеньевич', lang: 'ru' },
  { id: 'garry_kasparov', wiki: 'Каспаров,_Гарри_Кимович', lang: 'ru' }
];

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const dir = path.join(process.cwd(), 'public', 'players');

async function getWikiImageUrl(slug, lang) {
  try {
    const response = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`, {
      headers: { 'User-Agent': USER_AGENT }
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data.thumbnail?.source || data.originalimage?.source;
  } catch (err) {
    return null;
  }
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function download() {
  console.log('Final targeted fetch for missing players...');
  for (const player of players) {
    const dest = path.join(dir, `${player.id}.jpg`);
    const url = await getWikiImageUrl(player.wiki, player.lang);
    if (!url) {
        console.log(`Still no URL for ${player.id}`);
        continue;
    }

    console.log(`Downloading ${player.id}...`);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          'Referer': 'https://ru.wikipedia.org/'
        }
      });
      if (res.ok) {
        const ab = await res.arrayBuffer();
        fs.writeFileSync(dest, Buffer.from(ab));
        console.log(`Saved ${player.id} (${ab.byteLength} bytes)`);
      } else {
        console.error(`Failed ${player.id}: ${res.status}`);
      }
    } catch (e) {
      console.error(`Error ${player.id}: ${e.message}`);
    }
    await sleep(5000);
  }
  console.log('Done.');
}

download();
