// Run with:  node tests.js
const { transliterateText } = require('./transliterate.js');

const cases = [
  ['आज हम Python सीखेंगे।', 'aaj hum Python seekhenge.'],
  ['क्या आप मेरी बात समझ रहे हैं?', 'kya aap meri baat samajh rahe hain?'],
  ['नहीं, मुझे नहीं पता', 'nahin, mujhe nahin pata'],
  ['१० मिनट में', '10 minat mein'],
  ['آپ کیسے ہیں؟', 'aap kaise hain?'],
  ['ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'sat sri akaal'],
  ['আমি তোমাকে ভালোবাসি', 'aami tomaake bhaalobaasi'],
  ['வணக்கம்', 'vanakkam'],
  ['నమస్కారం', 'namaskaaram'],
  ['Привет, как дела?', 'Privet, kak dela?'],
  ['你好，世界。', 'NiHao, ShiJie. '],
  ['Café déjà vu 😀 hello', 'Café déjà vu 😀 hello'],
];

let failed = 0;
for (const [input, expected] of cases) {
  const got = transliterateText(input);
  const ok = got === expected;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${input}  ->  ${got}${ok ? '' : `   (expected: ${expected})`}`);
}
console.log(failed ? `\n${failed} test(s) failed` : `\nAll ${cases.length} tests passed`);
process.exit(failed ? 1 : 0);
