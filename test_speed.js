// No require needed for fetch in Node 22

async function testApi() {
  const nvidiaKey = process.env.NVIDIA_API_KEY;
  const start = Date.now();
  console.log('Sending request...');
  const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${nvidiaKey}`,
    },
    body: JSON.stringify({
      model: 'meta/llama-3.1-8b-instruct',
      messages: [
        { role: 'system', content: 'You analyze chess games and return ONLY a valid JSON object. ALL text values MUST be in Russian language. No markdown, no code fences — just raw JSON.' },
        { role: 'user', content: `Analyze this chess game and return ONLY a JSON object matching this exact schema (all fields required):

{
  "thinkingStyle": "2-3 слова например 'Агрессивный тактик'",
  "styleSummary": "2-3 предложения на русском о стиле игрока",
  "overallScore": <целое число 40-95>,
  "strengthPattern": "одно предложение на русском о сильной стороне",
  "growthArea": "одно предложение на русском о зоне роста",
  "cognitiveProfile": {
    "riskTaking": <целое число 10-90 отражающее реальную игру>,
    "patience": <целое число 10-90>,
    "creativity": <целое число 10-90>,
    "pressureHandling": <целое число 10-90>,
    "strategicDepth": <целое число 10-90>
  },
  "keyMoments": [
    {
      "moveNumber": <целое число>,
      "playerMove": "какой ход сыграл игрок (по-русски)",
      "betterMove": "описание лучшего хода (по-русски)",
      "betterMoveAlgebraic": "лучший ход например Nf6",
      "cognitiveInsight": "психологический инсайт (по-русски)",
      "interviewParallel": "параллель с реальной жизнью или интервью (по-русски)",
      "severity": "blunder",
      "options": [
        {"label": "A", "move": "ПЕРВЫЙ ход в алгебраической нотации", "description": "краткое описание на русском"},
        {"label": "B", "move": "ВТОРОЙ совершенно другой ход", "description": "краткое описание на русском"},
        {"label": "C", "move": "ТРЕТИЙ совершенно другой ход", "description": "краткое описание на русском"}
      ],
      "correctOption": "A"
    }
  ]
}

Game data:
- Ходы: 1. e4 e5 2. Nf3 Nc6
- Цвет игрока: white
- Результат: 1-0
- Всего ходов: 4

ВАЖНО: 1) ВСЕ текстовые поля ТОЛЬКО на русском языке. 2) cognitiveProfile — реальные числа из игры. 3) Ровно один (1) самый важный keyMoment. 4) Варианты A, B, C — ОБЯЗАТЕЛЬНО три РАЗНЫХ хода. 5) Вернуть ТОЛЬКО JSON.` }
      ],
      max_tokens: 1000,
      temperature: 0.2,
      // response_format: { type: 'json_object' }
    })
  });
  
  const end = Date.now();
  console.log(`Finished in ${end - start}ms with status: ${res.status}`);
  const text = await res.text();
  console.log(text.substring(0, 500));
}

testApi();
