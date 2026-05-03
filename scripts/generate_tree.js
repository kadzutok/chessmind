const fs = require('fs');
const path = require('path');
const readline = require('readline');

const csvPath = path.join(__dirname, 'lichess_db_puzzle.csv');
const outputPath = path.join(__dirname, '..', 'app', 'puzzles', 'treeData.json');

async function generateTree() {
  const puzzles = [];
  const fileStream = fs.createReadStream(csvPath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let count = 0;
  for await (const line of rl) {
    if (count === 0) { count++; continue; }
    const [PuzzleId, FEN, Moves, Rating, RatingDeviation, Popularity, NbPlays, Themes, GameUrl, OpeningTags] = line.split(',');
    puzzles.push({
      puzzleId: PuzzleId,
      fen: FEN,
      moves: Moves,
      rating: parseInt(Rating),
      themes: Themes.split(' '),
      title: `${Rating} ELO`
    });
    count++;
    if (count > 1000) break; 
  }

  // Sort by rating for perfect linear progression
  puzzles.sort((a, b) => a.rating - b.rating);

  const tree = [];
  const totalPuzzles = 150; // Limited to 150 for clarity
  const VERTICAL_GAP = 180;
  
  for (let i = 0; i < totalPuzzles; i++) {
    const p = puzzles[i];
    
    // Create a "snake" or "winding" path
    const xOffset = Math.sin(i * 0.5) * 10; // Gentle winding
    
    tree.push({
      ...p,
      id: `node_${i}`,
      parentId: i > 0 ? `node_${i-1}` : null,
      x: 50 + xOffset, // Center (50%) + winding
      y: 150 + i * VERTICAL_GAP,
    });
  }

  fs.writeFileSync(outputPath, JSON.stringify(tree, null, 2));
  console.log(`Generated linear path with ${tree.length} nodes.`);
}

generateTree();
