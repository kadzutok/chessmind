import fs from 'fs';
import readline from 'readline';
import path from 'path';

const csvPath = path.join(process.cwd(), 'scripts', 'lichess_db_puzzle.csv');
const outPath = path.join(process.cwd(), 'app', 'puzzles', 'treeData.json');

async function processPuzzles() {
  console.log('Reading CSV...');
  
  const fileStream = fs.createReadStream(csvPath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  const puzzles = [];
  let isHeader = true;
  
  // We want to build a long tree, let's say 50 levels
  const targetCount = 50;
  
  for await (const line of rl) {
    if (isHeader) {
      isHeader = false;
      continue;
    }
    
    // PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags
    const parts = line.split(',');
    if (parts.length < 9) continue;
    
    const puzzleId = parts[0];
    const fen = parts[1];
    const moves = parts[2];
    const rating = parseInt(parts[3], 10);
    const popularity = parseInt(parts[5], 10);
    const themes = parts[7].split(' ');
    
    // Filter for decent puzzles to make a good tree (easy to hard)
    if (popularity > 80 && rating > 800) {
        puzzles.push({
            id: puzzleId,
            puzzleId: puzzleId,
            fen: fen,
            moves: moves,
            rating: rating,
            themes: themes,
            title: `Уровень ${puzzles.length + 1}`
        });
    }
    
    if (puzzles.length >= targetCount) {
        break;
    }
  }

  // Sort them by rating to simulate progression
  puzzles.sort((a, b) => a.rating - b.rating);
  
  // Reassign titles after sorting
  puzzles.forEach((p, index) => {
      p.title = `Уровень ${index + 1}`;
      p.id = `level_${index + 1}`;
      
      // Calculate zig-zag coordinates for a long vertical scroll
      // Y goes down. e.g., 0, 100, 200, 300 (absolute pixels instead of %)
      // X zig-zags between 20% and 80%
      p.y = index * 120 + 50; // 120px gap between levels
      p.x = 50 + Math.sin(index * 0.8) * 35; // Sine wave for zig-zag (15% to 85%)
  });

  fs.writeFileSync(outPath, JSON.stringify(puzzles, null, 2));
  console.log(`Generated ${puzzles.length} puzzles into treeData.json!`);
}

processPuzzles().catch(console.error);
