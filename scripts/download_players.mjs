import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const players = [
  { id: 'hikaru_nakamura', fideId: '2016192' },
  { id: 'zhansaya_abdumalik', fideId: '13703544' },
  { id: 'bibisara_assaubayeva', fideId: '13708694' },
  { id: 'alisher_suleimenov', fideId: '13707833' },
  { id: 'vishy_anand', fideId: '5000017' },
  { id: 'levon_aronian', fideId: '13300030' },
  { id: 'rinat_jumabayev', fideId: '13702661' },
  { id: 'dinara_saduakassova', fideId: '13700090' },
  { id: 'darmen_sadvakasov', fideId: '13700464' },
  { id: 'murtas_kazhgaleyev', fideId: '13700316' },
  { id: 'ding_liren', fideId: '8603677' },
  { id: 'alireza_firouzja', fideId: '12573981' },
  { id: 'nepomniachtchi', fideId: '4168119' },
  { id: 'caruana', fideId: '2020009' },
  { id: 'giri', fideId: '24116068' },
  { id: 'wesley_so', fideId: '5202317' },
  { id: 'gukesh_d', fideId: '46616543' },
  { id: 'praggnanandhaa', fideId: '25059639' },
  { id: 'meruert_kamalidenova', fideId: '13712802' },
  { id: 'abdusattorov', fideId: '14204118' },
  { id: 'hou_yifan', fideId: '8602883' },
  { id: 'arjun_erigaisi', fideId: '35009192' },
  { id: 'nihal_sarin', fideId: '25092342' },
  { id: 'vidit_gujrathi', fideId: '5029465' },
  { id: 'vaishali', fideId: '25016530' },
  { id: 'humpy', fideId: '5007844' },
  { id: 'petr_kostenko', fideId: '13700669' },
  { id: 'abhimanyu_mishra', fideId: '30920019' },
  { id: 'judit_polgar', fideId: '700070' }
];

const dir = path.join(process.cwd(), 'public', 'players');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

console.log('Starting downloads via curl.exe...');

for (const player of players) {
  const url = `https://ratings.fide.com/image_profile.php?id=${player.fideId}`;
  const dest = path.join(dir, `${player.id}.jpg`);
  console.log(`Downloading ${player.id} (FIDE: ${player.fideId})...`);
  
  try {
    const command = `curl.exe -L -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36" -o "${dest}" "${url}"`;
    execSync(command, { stdio: 'inherit' });
    console.log(`Successfully downloaded ${player.id}`);
  } catch (err) {
    console.error(`Error downloading ${player.id}: ${err.message}`);
  }
}

console.log('Finished downloads.');
