const fs = require('fs');

async function testModel(modelName) {
  const nvidiaKey = (process.env.NVIDIA_API_KEY || '').trim();
  const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${nvidiaKey}`,
    },
    body: JSON.stringify({
      model: modelName,
      messages: [{ role: 'user', content: 'Say hello in JSON' }],
      max_tokens: 10,
      response_format: { type: 'json_object' }
    })
  });
  
  console.log(`Model: ${modelName} -> Status: ${res.status}`);
  if (!res.ok) {
    console.log(await res.text());
  } else {
    console.log("SUCCESS");
  }
}

async function run() {
  await testModel('meta/llama-3.1-8b-instruct');
  await testModel('meta/llama-3.2-3b-instruct');
}

run();
