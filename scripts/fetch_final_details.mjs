import fs from 'fs';
import path from 'path';

const players = [
  { id: 'hikaru_nakamura', wiki: 'Накамура,_Хикару' },
  { id: 'fabiano_caruana', wiki: 'Каруана,_Фабиано' },
  { id: 'praggnanandhaa_r', wiki: 'Рамешбабу_Прагнанандха' },
  { id: 'nihal_sarin', wiki: 'Сарин,_Нихал' },
  { id: 'vidit_gujrathi', wiki: 'Гуджрати,_Видит' },
  { id: 'vaishali_r', wiki: 'Вайшали,_Рамешбабу' }
];

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const outputPath = path.join(process.cwd(), 'app/player/playersData.json');

async function fetchFinal() {
  const currentData = JSON.parse(fs.readFileSync(outputPath, 'utf8'));

  for (const player of players) {
    console.log(`Fetching final missing ${player.id}...`);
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
        console.log(`  Updated ${player.id}`);
      } else {
        console.log(`  Failed ${player.id}: ${summaryRes.status}`);
      }

      await new Promise(r => setTimeout(r, 5000)); // Be very patient
    } catch (err) {
      console.error(`  Error ${player.id}: ${err.message}`);
    }
  }

  fs.writeFileSync(outputPath, JSON.stringify(currentData, null, 2));
  console.log("Final update done.");
}

fetchFinal();
