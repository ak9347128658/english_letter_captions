# English Letter Captions

A free Chrome / Edge extension that shows **captions and text in any language in English letters** on Udemy, YouTube and any other website.

For people who **understand a language when they hear it but can't read its script.** You know Hindi, Urdu or Tamil, but reading Devanagari, Nastaliq or Tamil script is hard. This extension rewrites those words in English letters as they appear on screen. The words stay in the same language; only the letters change.

```
Hindi     आज हम Python सीखेंगे।            ->  aaj hum Python seekhenge.
Urdu      آپ کیسے ہیں؟                    ->  aap kaise hain?
Punjabi   ਸਤ ਸ੍ਰੀ ਅਕਾਲ                     ->  sat sri akaal
Bengali   আমি তোমাকে ভালোবাসি             ->  aami tomaake bhaalobaasi
Tamil     வணக்கம்                        ->  vanakkam
Telugu    నమస్కారం                        ->  namaskaaram
Russian   Привет, как дела?               ->  Privet, kak dela?
Chinese   你好，世界。                       ->  NiHao, ShiJie.
```

- ✅ **100% free.** No account, no API key, no subscription.
- ✅ **Works offline.** Nothing is sent to any server; all conversion happens inside your browser.
- ✅ **Live.** Captions are converted the moment they appear.
- ✅ English words, accents (é, ü), numbers and emoji are left untouched.

---

## Table of contents

1. [Supported languages](#1-supported-languages)
2. [Install in Google Chrome](#2-install-in-google-chrome)
3. [Install in Microsoft Edge](#3-install-in-microsoft-edge)
4. [How to use](#4-how-to-use)
5. [Test that it works](#5-test-that-it-works)
6. [How it works](#6-how-it-works)
7. [Project files](#7-project-files)
8. [Customise and fix spellings](#8-customise-and-fix-spellings)
9. [Updating after you change the code](#9-updating-after-you-change-the-code)
10. [Run the tests](#10-run-the-tests)
11. [Push to GitHub](#11-push-to-github)
12. [Troubleshooting](#12-troubleshooting)
13. [Known limitations](#13-known-limitations)
14. [Credits and license](#14-credits-and-license)

---

## 1. Supported languages

| Quality | Languages |
|---------|-----------|
| ⭐⭐⭐ **Best** (custom rules, natural spelling) | Hindi, Marathi, Nepali (Devanagari), Punjabi (Gurmukhi), Bengali, Assamese, Gujarati, Odia, Tamil, Telugu, Kannada, Malayalam |
| ⭐⭐ **Good** (custom rules + common-word list) | Urdu, Arabic, Persian |
| ⭐⭐ **Good** (standard romanization) | Russian, Ukrainian, Bulgarian, Serbian, Greek, Korean, Japanese kana, Chinese (Pinyin), Thai, Georgian, Armenian, Amharic and **every other script in Unicode** |

---

## 2. Install in Google Chrome

> You only do this once. It takes about 1 minute.

1. **Get the code.**
   - If you have it on your computer already, skip to step 2.
   - From GitHub: click the green **Code** button, then **Download ZIP**, then unzip it. Or run `git clone <repo-url>`.
2. Open Chrome and type **`chrome://extensions`** in the address bar, then press **Enter**.
3. Turn on **Developer mode** (the switch in the **top-right** corner).
4. Click **Load unpacked** (top-left).
5. Select the **`english_letter_captions`** folder (the one that contains `manifest.json`) and click **Select Folder**.
6. **English Letter Captions** now appears in your list of extensions. ✅

### Pin the icon (recommended)

1. Click the **puzzle-piece icon** 🧩 to the right of the address bar.
2. Click the **pin** 📌 next to **English Letter Captions**.

The icon now sits next to the address bar with an **ON** / **OFF** badge.

---

## 3. Install in Microsoft Edge

1. Open **`edge://extensions`**.
2. Turn on **Developer mode** (switch on the **left** side).
3. Click **Load unpacked** and select the **`english_letter_captions`** folder.
4. Pin it from the **puzzle-piece icon** 🧩 in the toolbar.

> It also works in other Chromium browsers (Brave, Opera, Vivaldi) using the same steps on their extensions page.

---

## 4. How to use

### On Udemy
1. Open your course video.
2. Click the **CC** (captions) button and pick the language, for example **Hindi**.
3. **Refresh the page once** (needed only the first time after installing).
4. Captions now appear in English letters.

### On YouTube
1. Open the video and click **CC**, or open ⚙️ **Settings → Subtitles/CC** and pick the language.
2. Captions appear in English letters.

### On any other website
Nothing to do. Any non-English script on any page is converted automatically: articles, comments, menus and captions.

### Turn ON / OFF
Click the extension icon:

| Badge | Meaning |
|-------|---------|
| 🟢 **ON** | Text is converted to English letters |
| ⚪ **OFF** | Conversion stops. **Refresh the page** to see the original script again |

---

## 5. Test that it works

1. Drag **`test.html`** from the project folder into a Chrome tab.
2. With the extension **ON** you should see:
   - every language line in English letters
   - a black "caption" box that changes every 2 seconds, also in English letters

If you still see the original scripts, see [Troubleshooting](#12-troubleshooting).

> **Note:** to test pages opened from your computer (`file://...`), open the extension's **Details** page in `chrome://extensions` and turn on **Allow access to file URLs**.

---

## 6. How it works

```
 Udemy / YouTube page
        │  new caption text appears ("आज हम Python सीखेंगे")
        ▼
 content.js ── MutationObserver notices every text change on the page
        │
        ▼
 transliterate.js ── splits the text into words and picks a converter for each script
        │
        ├── Indian scripts ──► custom engine (letter map + "silent a" rules)
        ├── Urdu / Arabic ───► custom mapper + common-word list
        └── everything else ─► any-ascii library (vendor/any-ascii.js)
        │
        ▼
 the caption text is replaced in place ("aaj hum Python seekhenge")
```

### Indian scripts in detail
1. **One engine for all.** Bengali, Punjabi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam are laid out in Unicode exactly like Hindi (Devanagari), so each letter is shifted to its Hindi twin and the same engine runs.
2. **Letter mapping.** क→k, ख→kh, ा→aa, ि→i, े→e, ं→n/m and so on.
3. **Silent "a" (schwa deletion).** Hindi, Punjabi, Gujarati and Bengali drop the hidden "a" in many places: करना becomes *karna* (not *karana*) and समय becomes *samay* (not *samaya*). South Indian languages keep it: *namaskaaram*.
4. **Natural endings.** Hindi word endings follow everyday Hinglish spelling: *kya*, *bhi*, *mein*, *nahin*.
5. **Common words** use their popular spelling: *hum*, *yeh*, *isliye*, *chahiye*.

### Urdu / Arabic in detail
These scripts usually skip short vowels, so long vowels (ا و ی ے) are spelt out clearly and the most common words (ہیں → *hain*, کیسے → *kaise*, شکریہ → *shukriya*) come from a dictionary.

---

## 7. Project files

```
english_letter_captions/
├── manifest.json          Extension settings: name, permissions, which scripts run
├── background.js          ON/OFF toggle when you click the icon
├── content.js             Watches the page and converts text live
├── transliterate.js       The conversion engine (all languages)
├── vendor/
│   ├── any-ascii.js       Third-party romanization library (all other scripts)
│   └── any-ascii-LICENSE.txt
├── test.html              Demo page in many languages
├── tests.js               Automated tests (node tests.js)
└── README.md              This guide
```

**Permissions used:** only `storage`, to remember ON/OFF. The extension runs on all sites so it can convert captions anywhere, but it never sends data anywhere.

---

## 8. Customise and fix spellings

Open **`transliterate.js`** and find the word lists:

| List | Language |
|------|----------|
| `COMMON_HI` | Hindi (Devanagari) |
| `COMMON_UR` | Urdu |

Add a line in the form `'original word': 'how you want it spelt',`. For example:

```js
const COMMON_HI = {
  'हम': 'hum',
  'उदाहरण': 'udaharan',   // <- new word added
  ...
};
```

Then [reload the extension](#9-updating-after-you-change-the-code).

**Other tweaks** (also in `transliterate.js`):
- `CONS`, `VOWELS`, `MATRAS`: how each Indian letter is spelt (for example change `'व': 'v'` to `'व': 'w'`).
- `INDIC`: turn the silent-"a" rule on or off per script (`schwa: true/false`).

---

## 9. Updating after you change the code

1. Save your changes.
2. Go to `chrome://extensions` and click the **reload ↻** icon on the **English Letter Captions** card.
3. Refresh the Udemy / YouTube tab.

---

## 10. Run the tests

Requires [Node.js](https://nodejs.org) (free).

```bash
node tests.js
```

Expected output ends with `All 12 tests passed`. Add your own cases to the `cases` list in `tests.js`.

---

## 11. Push to GitHub

### First time
1. Create an empty repository on GitHub: **github.com → New repository**. Name it, for example, `english_letter_captions`. Do **not** add a README (this project already has one).
2. In a terminal inside the project folder:

```bash
git add .
git commit -m "English Letter Captions extension"
git remote add origin https://github.com/<your-username>/english_letter_captions.git
git push -u origin main
```

### Every time after that
```bash
git add .
git commit -m "Describe what you changed"
git push
```

> If `git push` asks you to log in, use your GitHub username and a **Personal Access Token** as the password (GitHub → Settings → Developer settings → Personal access tokens), or sign in through the browser window Git for Windows opens.

---

## 12. Troubleshooting

| Problem | Fix |
|---------|-----|
| Captions are still in the original script | Check the badge says **ON**, then **refresh the page** |
| Nothing happens on `test.html` | Turn on **Allow access to file URLs** in the extension's Details page |
| "Manifest file is missing or unreadable" | You picked the wrong folder. Select the folder that **directly** contains `manifest.json` |
| Error badge / "Errors" button on the extension card | Click **Errors** to see the message, fix it, then click **reload ↻** |
| A word looks odd | Add it to `COMMON_HI` / `COMMON_UR` ([section 8](#8-customise-and-fix-spellings)) |
| I turned it OFF but text is still converted | Refresh the page. OFF stops new conversions; it can't undo text already changed |
| Doesn't work in the Udemy / YouTube **phone app** | Expected. Browser extensions only work in desktop browsers |
| Captions are burned into the video picture | Can't be converted. Only text captions (selectable with **CC**) work |

---

## 13. Known limitations

- **Spelling is phonetic, not perfect.** Example: उदाहरण → *udaahran*. Fix any word with the common-word lists.
- **Urdu, Arabic and Hebrew** normally leave out short vowels, so rare words can look like consonants only (*mrhbaa*). Common Urdu words are handled by the dictionary.
- **Japanese kanji** are read the Chinese way (元気 → *YuanQi*, not *genki*). Hiragana and katakana are correct.
- **Chinese** comes out as Pinyin without tone marks.
- **It changes letters, not meaning.** It does not translate. If you don't know the language, use the site's English captions instead.
- Works only in desktop browsers, not in mobile apps.

---

## 14. Credits and license

- Indian-script, Urdu and Arabic conversion: custom code in `transliterate.js`.
- All other scripts: [any-ascii](https://anyascii.com) by Hunter WB, ISC License (see `vendor/any-ascii-LICENSE.txt`).
