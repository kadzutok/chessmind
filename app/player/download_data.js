const fs = require('fs');
const path = require('path');

const PLAYERS = [
  { name: 'Гарри Каспаров', id: 'Каспаров,_Гарри_Кимович' },
  { name: 'Магнус Карлсен', id: 'Карлсен,_Магнус' },
  { name: 'Бобби Фишер', id: 'Фишер,_Роберт_Джеймс' },
  { name: 'Михаил Таль', id: 'Таль,_Михаил_Нехемьевич' },
  { name: 'Анатолий Карпов', id: 'Карпов,_Анатолий_Евгеньевич' },
  { name: 'Хосе Рауль Капабланка', id: 'Капабланка,_Хосе_Рауль' }
];

async function downloadPlayerData() {
  const allData = {};

  for (const player of PLAYERS) {
    console.log(`Downloading ${player.name}...`);
    try {
      const encodedId = encodeURIComponent(player.id);
      
      // Fetch Summary
      const summaryRes = await fetch(`https://ru.wikipedia.org/api/rest_v1/page/summary/${encodedId}`);
      const summary = await summaryRes.json();
      
      // Fetch Full Content
      const sectionsRes = await fetch(`https://ru.wikipedia.org/api/rest_v1/page/mobile-sections/${encodedId}`);
      const sectionsData = await sectionsRes.json();
      
      const sections = [
        ...(sectionsData.lead?.sections || []),
        ...(sectionsData.remaining?.sections || [])
      ];

      allData[player.id] = {
        title: summary.title,
        description: summary.description,
        extract: summary.extract,
        imageUrl: summary.thumbnail?.source || summary.originalimage?.source,
        wikiUrl: summary.content_urls?.desktop?.page,
        sections: sections.map(s => ({ title: s.line, text: s.text }))
      };
      
    } catch (e) {
      console.error(`Failed to download ${player.name}`, e);
    }
  }

  const outputPath = path.join(process.cwd(), 'app/player/playersData.json');
  fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
  console.log(`Done! Saved to ${outputPath}`);
}

downloadPlayerData();
