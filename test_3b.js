const start = Date.now();
fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer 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',
  },
  body: JSON.stringify({
    model: 'meta/llama-3.2-3b-instruct',
    messages: [{ role: 'user', content: 'Describe a chess blunder in 1 sentence in Russian.' }],
    max_tokens: 100
  })
}).then(r => r.json()).then(j => {
  console.log(`Time: ${Date.now() - start}ms`);
  console.log(j.choices[0].message.content);
});
