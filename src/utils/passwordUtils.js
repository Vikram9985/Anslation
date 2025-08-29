const AMBIGUOUS = new Set(["O","0","I","l","1","|","S","5","B","8","G","6","Z","2"]);

export const CHARSETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  number: "0123456789",
  special: "!@#$%^&*()_+-={}[]|:;\"'<>,.?/`~",
};

export function excludeAmbiguous(chars) {
  return Array.from(chars).filter((c) => !AMBIGUOUS.has(c)).join("");
}

function pick(chars) {
  const i = Math.floor(Math.random() * chars.length);
  return chars[i];
}

export function shuffle(str) {
  const a = Array.from(str);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.join("");
}

export function estimateEntropyBits(length, charsetSize) {
  if (length <= 0 || charsetSize <= 1) return 0;
  return length * Math.log2(charsetSize);
}

export function strengthLabel(bits) {
  if (bits < 40) return { label: "Weak", level: 1 };
  if (bits < 60) return { label: "Fair", level: 2 };
  if (bits < 80) return { label: "Strong", level: 3 };
  return { label: "Excellent", level: 4 };
}

export function buildCharset({ lower, upper, number, special, avoidAmbiguous }) {
  let chars = "";
  if (lower) chars += CHARSETS.lower;
  if (upper) chars += CHARSETS.upper;
  if (number) chars += CHARSETS.number;
  if (special) chars += CHARSETS.special;
  if (avoidAmbiguous) chars = excludeAmbiguous(chars);
  return chars;
}

export function generatePassword({ length, lower, upper, number, special, avoidAmbiguous }) {
  const chars = buildCharset({ lower, upper, number, special, avoidAmbiguous });
  if (!chars) throw new Error("Select at least one character set");
  if (length < 6) throw new Error("Minimum length is 6");

  const required = [];
  if (lower) required.push(pick(avoidAmbiguous ? excludeAmbiguous(CHARSETS.lower) : CHARSETS.lower));
  if (upper) required.push(pick(avoidAmbiguous ? excludeAmbiguous(CHARSETS.upper) : CHARSETS.upper));
  if (number) required.push(pick(avoidAmbiguous ? excludeAmbiguous(CHARSETS.number) : CHARSETS.number));
  if (special) required.push(pick(avoidAmbiguous ? excludeAmbiguous(CHARSETS.special) : CHARSETS.special));

  let out = required.join("");
  while (out.length < length) out += pick(chars);
  return shuffle(out);
}
