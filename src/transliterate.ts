/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ConsonantMapping, TransliterationMapping } from "./types";

// Independent Vowels (vowels at start of a syllable/word)
const INDEPENDENT_VOWELS: TransliterationMapping = {
  "aa": "ஆ", "A": "ஆ",
  "a": "அ",
  "ii": "ஈ", "I": "ஈ", "ee": "ஈ",
  "i": "இ",
  "uu": "ஊ", "U": "ஊ", "oo": "ஊ",
  "u": "உ",
  "ea": "ஏ", "ey": "ஏ", "EE": "ஏ",
  "e": "எ",
  "ai": "ஐ",
  "oa": "ஓ", "OO": "ஓ",
  "o": "ஒ",
  "au": "ஔ", "ou": "ஔ"
};

// Vowel Modifiers (applied to a preceding consonant)
const VOWEL_MODIFIERS: TransliterationMapping = {
  "aa": "ா", "A": "ா",
  "a": "", // Inherent vowel (no modifier)
  "ii": "ீ", "I": "ீ", "ee": "ீ",
  "i": "ி",
  "uu": "ூ", "U": "ூ", "oo": "ூ",
  "u": "ு",
  "ea": "ே", "ey": "ே", "EE": "ே",
  "e": "ெ",
  "ai": "ை",
  "oa": "ோ", "OO": "ோ",
  "o": "ொ",
  "au": "ௌ", "ou": "ௌ"
};

// Consonant definitions with standard bases and pure (virama/pulli) endings
const CONSONANTS: { [key: string]: ConsonantMapping } = {
  "zh": { base: "ழ", pure: "ழ்" },
  "sh": { base: "ஷ", pure: "ஷ்" },
  "ndr": { base: "ன்ற", pure: "ன்ற்" },
  "th": { base: "த", pure: "த்" },
  "nh": { base: "ந", pure: "ந்" },
  "nd": { base: "ந", pure: "ந்" },
  "nj": { base: "ஞ", pure: "ஞ்" },
  "ng": { base: "ங", pure: "ங்" },
  "lh": { base: "ள", pure: "ள்" },
  "kh": { base: "க", pure: "க்" },
  "k": { base: "க", pure: "க்" },
  "g": { base: "க", pure: "க்" },
  "ch": { base: "ச", pure: "ச்" },
  "c": { base: "ச", pure: "ச்" },
  "j": { base: "ஜ", pure: "ஜ்" },
  "t": { base: "ட", pure: "ட்" },
  "d": { base: "ட", pure: "ட்" },
  "N": { base: "ண", pure: "ண்" },
  "p": { base: "ப", pure: "ப்" },
  "b": { base: "ப", pure: "ப்" },
  "f": { base: "ப", pure: "ப்" },
  "m": { base: "ம", pure: "ம்" },
  "y": { base: "ய", pure: "ய்" },
  "r": { base: "ர", pure: "ர்" },
  "l": { base: "ல", pure: "ல்" },
  "v": { base: "வ", pure: "வ்" },
  "w": { base: "வ", pure: "வ்" },
  "L": { base: "ள", pure: "ள்" },
  "R": { base: "ற", pure: "ற்" },
  "n": { base: "ன", pure: "ன்" },
  "s": { base: "ஸ", pure: "ஸ்" },
  "h": { base: "ஹ", pure: "ஹ்" }
};

// List of sorted vowel and consonant keys in descending order of length to prevent greedy collision
const VOWEL_KEYS = Object.keys(INDEPENDENT_VOWELS).sort((a, b) => b.length - a.length);
const CONSONANT_KEYS = Object.keys(CONSONANTS).sort((a, b) => b.length - a.length);

/**
 * Transliterates a single English word into Tamil
 */
export function transliterateWord(word: string): string {
  if (!word) return "";

  // Check if word contains any non-alphabetic characters (we return them as is)
  if (!/^[a-zA-Z]+$/.test(word)) {
    return word;
  }

  let result = "";
  let i = 0;
  const len = word.length;

  while (i < len) {
    // 1. Try to match a consonant at position i
    let matchedConsonant: string | null = null;
    let consonantKey = "";

    for (const key of CONSONANT_KEYS) {
      if (word.startsWith(key, i)) {
        matchedConsonant = key;
        consonantKey = key;
        break;
      }
    }

    if (matchedConsonant !== null) {
      // We found a consonant! Look ahead to see if it's followed by a vowel
      const nextIdx = i + matchedConsonant.length;
      let matchedVowel: string | null = null;

      for (const vKey of VOWEL_KEYS) {
        if (word.startsWith(vKey, nextIdx)) {
          matchedVowel = vKey;
          break;
        }
      }

      // Determine the consonant mapping (handling starting 'n' vs internal 'n')
      let mapping = { ...CONSONANTS[consonantKey] };

      // Rule: 'n' at the beginning of a word is usually 'ந' (e.g. nandri, nallathu)
      // 'n' elsewhere is usually 'ன' (e.g. avan, maramudan)
      if (consonantKey === "n") {
        if (i === 0) {
          mapping.base = "ந";
          mapping.pure = "ந்";
        } else {
          // Rule of grammar: 'n' before 'k' or 'g' becomes 'ங்'
          const nextChar = word.charAt(i + 1);
          if (nextChar === "k" || nextChar === "g") {
            mapping.pure = "ங்";
          }
          // 'n' before 'c', 'j' or 'ch' becomes 'ஞ்'
          else if (nextChar === "c" || nextChar === "j") {
            mapping.pure = "ஞ்";
          }
          // 'n' before 't' or 'd' becomes 'ண்'
          else if (nextChar === "t" || nextChar === "d") {
            mapping.pure = "ண்";
            mapping.base = "ண";
          }
          // 'n' before 'th' becomes 'ந்'
          else if (word.startsWith("th", i + 1)) {
            mapping.pure = "ந்";
            mapping.base = "ந";
          } else {
            mapping.base = "ன";
            mapping.pure = "ன்";
          }
        }
      }

      if (matchedVowel !== null) {
        // Consonant + Vowel = Combined character
        const modifier = VOWEL_MODIFIERS[matchedVowel];
        result += mapping.base + modifier;
        i = nextIdx + matchedVowel.length;
      } else {
        // Standalone Consonant (pure form, i.e., with pulli/dot)
        result += mapping.pure;
        i = nextIdx;
      }
    } else {
      // 2. Try to match an independent vowel at position i
      let matchedVowel: string | null = null;

      for (const vKey of VOWEL_KEYS) {
        if (word.startsWith(vKey, i)) {
          matchedVowel = vKey;
          break;
        }
      }

      if (matchedVowel !== null) {
        result += INDEPENDENT_VOWELS[matchedVowel];
        i += matchedVowel.length;
      } else {
        // 3. Keep any unrecognized character as is
        result += word.charAt(i);
        i++;
      }
    }
  }

  return result;
}

/**
 * Transliterates an entire text paragraph, preserving formatting, spaces, and punctuation
 */
export function transliterateText(text: string): string {
  if (!text) return "";

  // Split text by words while preserving spacing and punctuation
  // Matches consecutive letters or any single non-letter character
  const tokens = text.match(/([a-zA-Z]+|[^a-zA-Z]+)/g);
  if (!tokens) return text;

  return tokens
    .map((token) => {
      // Only transliterate blocks of alphabetical characters
      if (/^[a-zA-Z]+$/.test(token)) {
        return transliterateWord(token);
      }
      return token;
    })
    .join("");
}
