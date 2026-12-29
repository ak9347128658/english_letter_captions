// Converts text in ANY language/script into English letters (romanization).
//   Hindi  आज हम सीखेंगे   -> aaj hum seekhenge
//   Tamil  வணக்கம்          -> vanakkam
//   Urdu   سلام دوستو      -> slaam dosto
//   Russian Привет          -> Privet
// Runs fully offline. Works in the browser (content script) and in Node (for testing).
(function (root) {
  const anyAscii = root.anyAscii || (typeof require !== 'undefined' ? require('./vendor/any-ascii.js') : null);

  /* ------------------------------------------------------------------ *
   * 1) Indian scripts. Bengali, Gurmukhi, Gujarati, Odia, Tamil, Telugu,
   *    Kannada and Malayalam share Devanagari's Unicode layout, so every
   *    letter is shifted to its Devanagari twin and the same engine runs.
   * ------------------------------------------------------------------ */
  const CONS = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'ऩ': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ऱ': 'r', 'ल': 'l', 'ळ': 'l', 'ऴ': 'zh', 'व': 'v',
    'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
    'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z',
    'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f', 'य़': 'y'
  };
  const NUKTA_MAP = { 'क': 'q', 'ख': 'kh', 'ग': 'gh', 'ज': 'z', 'ड': 'd', 'ढ': 'dh', 'फ': 'f', 'य': 'y' };
  const VOWELS = {
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
    'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऍ': 'e', 'ऎ': 'e', 'ऒ': 'o'
  };
  const MATRAS = {
    'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e', 'ॆ': 'e', 'ॊ': 'o', 'ॗ': 'au'
  };
  const VIRAMA = '्', NUKTA = '़', ANUSVARA = 'ं', CHANDRA = 'ँ', VISARGA = 'ः';
  const LABIAL = new Set(['p', 'ph', 'b', 'bh', 'm']);

  // Block start -> { drop silent "a"?, extra letters not in the shared layout }
  const INDIC = {
    0x0900: { name: 'Devanagari', schwa: true },
    0x0980: { name: 'Bengali', schwa: true, extra: { 0x09CE: 'त्' } },                      // khanda ta
    0x0A00: { name: 'Gurmukhi', schwa: true, extra: { 0x0A70: 'ं', 0x0A71: '' } },          // tippi, addak
    0x0A80: { name: 'Gujarati', schwa: true },
    0x0B00: { name: 'Odia', schwa: false },
    0x0B80: { name: 'Tamil', schwa: false },
    0x0C00: { name: 'Telugu', schwa: false },
    0x0C80: { name: 'Kannada', schwa: false },
    0x0D00: { name: 'Malayalam', schwa: false,
              extra: { 0x0D7A: 'ण्', 0x0D7B: 'न्', 0x0D7C: 'र्', 0x0D7D: 'ल्', 0x0D7E: 'ळ्', 0x0D7F: 'क्' } } // chillu
  };

  // Common Hindi words, written the way people usually type them in Hinglish
  const COMMON_HI = {
    'हम': 'hum', 'यह': 'yeh', 'वह': 'woh', 'ये': 'ye', 'वो': 'wo', 'इसलिए': 'isliye',
    'लिए': 'liye', 'किए': 'kiye', 'दिए': 'diye', 'चाहिए': 'chahiye', 'कहाँ': 'kahan',
    'यहाँ': 'yahan', 'वहाँ': 'wahan', 'हाँ': 'haan', 'मैं': 'main', 'वाला': 'wala', 'वाले': 'wale', 'वाली': 'wali'
  };

  function indicBlock(cp) {
    if (cp < 0x0900 || cp > 0x0D7F) return null;
    return cp & ~0x7F;
  }

  // Convert a Bengali/Tamil/... word into Devanagari letters
  function toDevanagari(word, base) {
    if (base === 0x0900) return word;
    const extra = INDIC[base].extra || {};
    let out = '';
    for (const ch of word) {
      const cp = ch.codePointAt(0);
      if (extra[cp] !== undefined) out += extra[cp];
      else if (cp >= base && cp < base + 0x80) out += String.fromCodePoint(cp - base + 0x0900);
      else out += ch;
    }
    return out;
  }

  function unit(c, v, inherent) {
    return { c, v, inherent, nasal: false, visarga: false };
  }

  function parse(word) {
    const units = [];
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const last = units[units.length - 1];
      if (CONS[ch] !== undefined) {
        let c = CONS[ch];
        if (word[i + 1] === NUKTA) {
          if (NUKTA_MAP[ch]) c = NUKTA_MAP[ch];
          i++;
        }
        units.push(unit(c, 'a', true));
      } else if (VOWELS[ch] !== undefined) {
        units.push(unit('', VOWELS[ch], false));
      } else if (MATRAS[ch] !== undefined) {
        if (last && last.c && last.inherent) { last.v = MATRAS[ch]; last.inherent = false; }
        else units.push(unit('', MATRAS[ch], false));
      } else if (ch === VIRAMA) {
        if (last) { last.v = ''; last.inherent = false; }
      } else if (ch === ANUSVARA || ch === CHANDRA) {
        if (last) last.nasal = true; else { const u = unit('', '', false); u.nasal = true; units.push(u); }
      } else if (ch === VISARGA) {
        if (last) last.visarga = true;
      }
    }
    return units;
  }

  const hasVowel = (u) => u.v !== '';

  // Hindi drops the hidden "a" in many places: karna (not karana), samay (not samaya)
  function deleteSchwa(units) {
    const n = units.length;
    if (n === 0) return;
    const last = units[n - 1];
    if (n > 1 && last.inherent && !last.nasal && !last.visarga && hasVowel(units[n - 2])) last.v = '';
    for (let i = n - 2; i >= 1; i--) {
      const u = units[i];
      if (!u.inherent || u.nasal || u.visarga || !u.c) continue;
      const prev = units[i - 1], next = units[i + 1];
      if (hasVowel(prev) && next.c && hasVowel(next)) u.v = '';
    }
  }

  function render(units, hinglishEndings) {
    let out = '';
    units.forEach((u, i) => {
      const isLast = i === units.length - 1;
      let v = u.v;
      if (hinglishEndings && isLast && u.c && !u.nasal) {
        if (v === 'aa') v = 'a';        // kya, karna
        else if (v === 'ee') v = 'i';   // bhi, ki
        else if (v === 'oo') v = 'u';   // tu
      }
      out += u.c + v;
      if (u.nasal) {
        if (hinglishEndings && isLast && v === 'e') out += 'in';                 // mein, karein
        else if (hinglishEndings && isLast && v === 'ee') out = out.slice(0, -2) + 'in'; // nahin
        else if (!hinglishEndings && isLast) out += 'm';                         // namaskaaram (South Indian)
        else {
          const next = units[i + 1];
          out += next && LABIAL.has(next.c) ? 'm' : 'n';
        }
      }
      if (u.visarga) out += 'h';
    });
    return out;
  }

  function indicWord(word, base) {
    if (base === 0x0900 && COMMON_HI[word]) return COMMON_HI[word];
    const info = INDIC[base];
    const units = parse(toDevanagari(word, base));
    if (info.schwa) deleteSchwa(units);
    return render(units, info.schwa);
  }

  /* ------------------------------------------------------------------ *
   * 2) Urdu / Arabic / Persian: written mostly without short vowels, so
   *    we spell the long vowels (ا و ی ے) out clearly.
   * ------------------------------------------------------------------ */
  const ARABIC = {
    'ب': 'b', 'پ': 'p', 'ت': 't', 'ٹ': 't', 'ث': 's', 'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh',
    'د': 'd', 'ڈ': 'd', 'ذ': 'z', 'ر': 'r', 'ڑ': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh',
    'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': '', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ک': 'k',
    'ك': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ں': 'n', 'ء': '', 'ئ': 'i', 'ؤ': 'o',
    'ة': 'a', 'ۃ': 'a', 'ھ': 'h', 'ٰ': 'a'
  };
  const HARAKAT = { 'َ': 'a', 'ِ': 'i', 'ُ': 'u', 'ً': 'an', 'ٍ': 'in', 'ٌ': 'un', 'ْ': '' };

  // Common Urdu words, written the way people usually type Roman Urdu
  const COMMON_UR = {
    'ہے': 'hai', 'ہیں': 'hain', 'ہوں': 'hoon', 'ہو': 'ho', 'تھا': 'tha', 'تھی': 'thi', 'تھے': 'the',
    'میں': 'main', 'ہم': 'hum', 'تم': 'tum', 'آپ': 'aap', 'یہ': 'yeh', 'وہ': 'woh', 'اور': 'aur',
    'کیا': 'kya', 'کیسے': 'kaise', 'کیوں': 'kyun', 'کب': 'kab', 'کہاں': 'kahan', 'نہیں': 'nahin',
    'کے': 'ke', 'کی': 'ki', 'کا': 'ka', 'سے': 'se', 'کو': 'ko', 'پر': 'par', 'بھی': 'bhi', 'ہی': 'hi',
    'بہت': 'bahut', 'شکریہ': 'shukriya', 'ٹھیک': 'theek', 'ہاں': 'haan', 'اچھا': 'acha', 'جی': 'ji',
    'سلام': 'salaam', 'مرحبا': 'marhaba', 'اب': 'ab', 'جب': 'jab', 'سب': 'sab', 'کچھ': 'kuch',
    'لیے': 'liye', 'رہا': 'raha', 'رہے': 'rahe', 'رہی': 'rahi', 'کر': 'kar', 'کرنا': 'karna'
  };

  function arabicWord(word) {
    if (COMMON_UR[word]) return COMMON_UR[word];
    const chars = [...word];
    let out = '';
    chars.forEach((ch, i) => {
      const first = i === 0, last = i === chars.length - 1;
      if (ch === 'ا' || ch === 'أ' || ch === 'إ') out += first ? 'a' : 'aa';
      else if (ch === 'آ') out += 'aa';
      else if (ch === 'و') out += first ? 'w' : 'o';
      else if (ch === 'ی' || ch === 'ي' || ch === 'ى') out += first ? 'y' : 'i';
      else if (ch === 'ے') out += 'e';
      else if (ch === 'ہ' || ch === 'ه') out += last && !first ? 'a' : 'h';
      else if (ch === 'ّ') out += out.slice(-1);       // shadda: double the letter
      else if (HARAKAT[ch] !== undefined) out += HARAKAT[ch];
      else if (ARABIC[ch] !== undefined) out += ARABIC[ch];
      else out += anyAscii ? anyAscii(ch) : '';
    });
    return out;
  }

  /* ------------------------------------------------------------------ *
   * 3) Everything else (Russian, Greek, Chinese, Japanese, Korean, Thai,
   *    Hebrew, Georgian, ...) uses the any-ascii library.
   * ------------------------------------------------------------------ */

  // A "word" = a run of non-Latin letters (plus combining marks).
  // Latin text, accents (é, ü), digits, punctuation and emoji are left alone.
  const WORD_RE = /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}][^\p{Script=Latin}\p{Script=Common}]*/gu;
  const NEEDS_CONVERT = /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u;

  function convertWord(word) {
    const cp = word.codePointAt(0);
    const base = indicBlock(cp);
    if (base !== null && [...word].every((c) => indicBlock(c.codePointAt(0)) === base || /[‌‍]/.test(c))) {
      return indicWord(word, base);
    }
    if (cp >= 0x0600 && cp <= 0x06FF) return arabicWord(word);
    return anyAscii ? anyAscii(word) : word;
  }

  function transliterateText(text) {
    if (!text || !NEEDS_CONVERT.test(text)) return text;
    // Digits from any script -> 0-9 (done first so they are not eaten as letters)
    let out = text.replace(/\p{Nd}/gu, (d) => (/[0-9]/.test(d) ? d : (anyAscii ? anyAscii(d) : d)));
    out = out.replace(WORD_RE, convertWord);
    return out
      .replace(/[।॥]/g, '.')   // । ॥
      .replace(/[،]/g, ',')         // Arabic comma
      .replace(/[؟]/g, '?')         // Arabic question mark
      .replace(/[。]/g, '. ')        // 。
      .replace(/[，、]/g, ', ')  // ， 、
      .replace(/？/g, '?')           // ？
      .replace(/！/g, '!');          // ！
  }

  const api = { transliterateText, NEEDS_CONVERT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HinglishTranslit = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
