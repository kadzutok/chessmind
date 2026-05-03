const fs = require('fs');
const { Chess } = require('chess.js');

const game = new Chess();
const pgn = `[Event "Live Chess"]
[Site "Chess.com"]
[Date "2024.11.05"]
[Round "?"]
[White "KKadzuto"]
[Black "alchemist137"]
[Result "0-1"]
[ECO "C41"]
[WhiteElo "834"]
[BlackElo "840"]
[TimeControl "180"]
[EndTime "16:21:49 PDT"]
[Termination "alchemist137 won by checkmate"]

1. e4 e5 2. Nf3 d6 3. Bc4 Nc6 4. d3 Nf6 5. Bg5 Be7 6. O-O O-O 7. Re1 a6 8. c3 h6 9. Bxf6 Bxf6 10. d4 exd4 11. cxd4 Bg4 12. d5 Bxf3 13. Qxf3 Ne5 14. Qe2 b5 15. Bb3 c5 16. Nc3 c4 17. Bc2 Rb8 18. a3 a5 19. Nd1 Qc7 20. Rb1 b4 21. axb4 axb4 22. Ne3 b3 23. Bd1 Nd3 24. Rf1 Rfe8 25. Bxb3 Rxb3 26. f3 Bd4 27. Kh1 Bxe3 28. Qxe3 Rxb2 29. Rxb2 Nxb2 30. Qc3 Rb8 31. Rb1 Qb6 32. h3 Qb3 33. Qa5 Qc2 34. Rg1 c3 35. Qc7 Rf8 36. Qxd6 Qd2 37. Qc5 c2 38. d6 Nd3 39. Qc4 c1=Q 40. Rxc1 Qxc1+ 41. Qxc1 Nxc1 0-1`;

game.loadPgn(pgn);
const history = game.history({ verbose: true });
const playerColor = 'white';

const data = JSON.parse(fs.readFileSync('mistral_debug.json', 'utf8'));
const analysis = JSON.parse(data.choices[0].message.content);

console.log("Testing FEN Generation...");
try {
  analysis.keyMoments = analysis.keyMoments.map(moment => {
    const tempGame = new Chess();
    const moveNum = moment.moveNumber || 1;
    const targetPly = (moveNum - 1) * 2 + (playerColor === 'white' ? 0 : 1);
    console.log(`moveNumber: ${moveNum}, targetPly: ${targetPly}`);
    for (let i = 0; i < targetPly && i < history.length; i++) {
      tempGame.move(history[i].san);
    }
    return { ...moment, fen: tempGame.fen() };
  });
  console.log("FEN Generation SUCCESS!");
} catch (e) {
  console.error("FEN Generation ERROR:", e);
}
