import fs from 'fs';
import path from 'path';

const players = [
  { id: 'magnus_carlsen', wiki: 'Magnus_Carlsen' },
  { id: 'hikaru_nakamura', wiki: 'Hikaru_Nakamura' },
  { id: 'vishy_anand', wiki: 'Viswanathan_Anand' },
  { id: 'levon_aronian', wiki: 'Levon_Aronian' },
  { id: 'ian_nepomniachtchi', wiki: 'Ian_Nepomniachtchi' },
  { id: 'fabiano_caruana', wiki: 'Fabiano_Caruana' },
  { id: 'ding_liren', wiki: 'Ding_Liren' },
  { id: 'anish_giri', wiki: 'Anish_Giri' },
  { id: 'alireza_firouzja', wiki: 'Alireza_Firouzja' },
  { id: 'wesley_so', wiki: 'Wesley_So' },
  { id: 'judit_polgar', wiki: 'Judit_Polgar' },
  { id: 'hou_yifan', wiki: 'Hou_Yifan' },
  { id: 'koneru_humpy', wiki: 'Koneru_Humpy' },
  { id: 'abhimanyu_mishra', wiki: 'Abhimanyu_Mishra' },
  { id: 'gukesh_d', wiki: 'Gukesh_D' },
  { id: 'praggnanandhaa_r', wiki: 'Rameshbabu_Praggnanandhaa' },
  { id: 'nodirbek_abdusattorov', wiki: 'Nodirbek_Abdusattorov' },
  { id: 'arjun_erigaisi', wiki: 'Arjun_Erigaisi' },
  { id: 'nihal_sarin', wiki: 'Nihal_Sarin' },
  { id: 'vidit_gujrathi', wiki: 'Vidit_Gujrathi' },
  { id: 'vaishali_r', wiki: 'Rameshbabu_Vaishali' },
  { id: 'zhansaya_abdumalik', wiki: 'Zhansaya_Abdumalik' },
  { id: 'bibisara_assaubayeva', wiki: 'Bibisara_Assaubayeva' },
  { id: 'dinara_saduakassova', wiki: 'Dinara_Saduakassova' },
  { id: 'rinat_jumabayev', wiki: 'Rinat_Jumabayev' },
  { id: 'alisher_suleimenov', wiki: 'Alisher_Suleymenov' },
  { id: 'darmen_sadvakasov', wiki: 'Darmen_Sadvakasov' },
  { id: 'murtas_kazhgaleyev', wiki: 'Murtas_Kazhgaleyev' },
  { id: 'meruert_kamalidenova', wiki: 'Meruert_Kamalidenova' },
  { id: 'petr_kostenko', wiki: 'Petr_Kostenko' },
  { id: 'garry_kasparov', wiki: 'Garry_Kasparov' },
  { id: 'bobby_fischer', wiki: 'Bobby_Fischer' },
  { id: 'mikhail_tal', wiki: 'Mikhail_Tal' },
  { id: 'anatoly_karpov', wiki: 'Anatoly_Karpov' },
  { id: 'jose_raul_capablanca', wiki: 'José_Raúl_Capablanca' },
  { id: 'alexander_alekhine', wiki: 'Alexander_Alekhine' },
  { id: 'mikhail_botvinnik', wiki: 'Mikhail_Botvinnik' },
  { id: 'vladimir_kramnik', wiki: 'Vladimir_Kramnik' }
];

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const dir = path.join(process.cwd(), 'public', 'players');

async function getWikiImageUrl(slug) {
  try {
    const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`, {
      headers: { 'User-Agent': USER_AGENT }
    });
    if (!response.ok) return null;
    const data = await response.json();
    // Prefer thumbnail for smaller size and better bot compliance
    return data.thumbnail?.source || data.originalimage?.source;
  } catch (err) {
    return null;
  }
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function download() {
  console.log('Final attempt via Wikipedia with 5s delays...');
  for (const player of players) {
    const dest = path.join(dir, `${player.id}.jpg`);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) continue;

    const url = await getWikiImageUrl(player.wiki);
    if (!url) {
        console.log(`No URL for ${player.id}`);
        continue;
    }

    console.log(`Downloading ${player.id}...`);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          'Referer': 'https://www.google.com/'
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
