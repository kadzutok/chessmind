import requests
import json

headers = {
    'Authorization': 'Bearer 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',
    'Content-Type': 'application/json'
}

data = {
    'model': 'mistralai/mistral-nemotron',
    'messages': [
        {
            'role': 'system',
            'content': 'You are ChessMind AI Coach. You analyze chess games and return ONLY a valid JSON object. ALL text values MUST be in Russian language. No markdown, no code fences — just raw JSON. НЕ используй двойные кавычки (") внутри текстовых строк, используй одинарные кавычки (\'\') или ёлочки («»).'
        },
        {
            'role': 'user',
            'content': 'Analyze this chess game and return ONLY a JSON object matching this exact schema (all fields required):\n{\n  "thinkingStyle": "2-3 слова",\n  "styleSummary": "2-3 предложения",\n  "overallScore": 80,\n  "strengthPattern": "одно предложение",\n  "growthArea": "одно предложение",\n  "cognitiveProfile": {\n    "riskTaking": 50,\n    "patience": 50,\n    "creativity": 50,\n    "pressureHandling": 50,\n    "strategicDepth": 50\n  },\n  "keyMoments": [\n    {\n      "moveNumber": 1,\n      "playerMove": "ход",\n      "betterMove": "лучший",\n      "betterMoveAlgebraic": "Nf6",\n      "cognitiveInsight": "инсайт",\n      "interviewParallel": "параллель",\n      "severity": "blunder",\n      "options": [\n        {"label": "A", "move": "ход1", "description": "описание1"},\n        {"label": "B", "move": "ход2", "description": "описание2"},\n        {"label": "C", "move": "ход3", "description": "описание3"}\n      ],\n      "correctOption": "A"\n    }\n  ]\n}\n\nGame data:\n- Ходы: 1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. c3 d6 9. h3 Na5 10. Bc2 c5 11. d4 Qc7 12. Nbd2 cxd4 13. cxd4 Bd7 14. Nf1 Rac8 15. Ne3 Nc6 16. d5 Nb4 17. Bb1 a5 18. a3 Na6 19. Bd2 a4 20. Bd3 Qb7 21. Rc1 Nc5 22. Bb4 Nxd3 23. Qxd3 Rxc1 24. Rxc1 Rc8 25. Rxc8+ Qxc8 26. Bc3 Qc5 27. Nd2 Bd8 28. Bb4 Qc1+ 29. Kh2 Ne8 30. Qc3 Qxc3 31. Bxc3 Kf8 32. Kg3 Ke7 33. Kf3 Bb6 34. Nc2 g6 35. g4 f5 36. gxf5 gxf5 37. Ne3 f4 38. Nc2 Bxh3 39. b3 axb3 40. Nxb3 Bd7 41. Nb4 h5 42. Kg2 Nf6 43. f3 h4 44. Be1 h3+ 45. Kh2 Nh7 46. Bh4+ Kf7 47. Nc6 Bc5 48. Nb8 Bc8 49. Nc6 Bxa3 50. Nd8+ Ke8 51. Nc6 Bc5 52. Nba5 Kd7 53. Nb3 Ba3 54. Be1 Ng5 55. Nd2 Bb7 56. Bh4 Nh7 57. Na5 Ba6 58. Ndb3 Bb4 59. Nc6 Bc3 60. Nb8+ Kc8 61. Nxa6 b4 62. Be7 Kd7 63. Bh4 Kc8 64. Be7 Kd7 65. Bh4 Kc8\n- Цвет: white\n- Результат: 1/2-1/2'
        }
    ],
    'max_tokens': 4000,
    'response_format': {'type': 'json_object'}
}

r = requests.post('https://integrate.api.nvidia.com/v1/chat/completions', headers=headers, json=data)
open('mistral_debug.json', 'w', encoding='utf-8').write(r.text)
print("Saved to mistral_debug.json")
