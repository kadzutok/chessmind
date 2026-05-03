const fs = require('fs')

const data = JSON.parse(fs.readFileSync('mistral_debug.json', 'utf8'))
const content = data.choices[0].message.content

console.log("Extracted content:")
console.log(content)

let jsonStr = content
console.log("\nAttempting to parse original...")
try {
  JSON.parse(jsonStr)
  console.log("Original parsed SUCCESS!")
} catch (e) {
  console.error("Original parse FAILED:", e.message)
}

console.log("\nAttempting to parse sanitized...")
jsonStr = jsonStr.replace(/[\n\r\t]/g, ' ')
try {
  JSON.parse(jsonStr)
  console.log("Sanitized parsed SUCCESS!")
} catch (e) {
  console.error("Sanitized parse FAILED:", e.message)
}
