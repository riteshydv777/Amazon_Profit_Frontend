const HINGLISH_MARKERS = new Set([
  "hai", "hain", "nahi", "nhi", "kya", "kyun", "kyu", "kyunki", "kaise",
  "aapka", "aapki", "aapke", "mera", "meri", "mere", "tumhara", "tumra",
  "samjhao", "batayein", "batao", "dikhao", "nikalo", "chaliye", "rupaye",
  "zyada", "jyada", "behtar", "nuksan", "munafa", "karo", "kijiye",
  "lekin", "bilkul", "shukriya", "namaste", "seedha", "aasan", "thoda", "abhi",
]);

export function detectSpokenLanguage(text = "", fallbackLocale = "en-IN", langPref = "auto") {
  const pref = String(langPref || "auto").toLowerCase();
  if (pref === "hi" || pref === "hi-in") return "hi-IN";
  if (pref === "hinglish") return "hinglish";
  if (pref === "en" || pref === "en-in" || pref === "en-us") return "en-IN";

  if (/[\u0900-\u097F]/.test(text)) {
    return "hi-IN";
  }

  const words = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/);
  let hits = 0;
  for (const w of words) {
    if (HINGLISH_MARKERS.has(w)) hits += 1;
  }
  if (hits >= 2) return "hinglish";

  if (String(fallbackLocale || "").toLowerCase().startsWith("hi")) {
    return "hinglish";
  }
  return "en-IN";
}

const MD_TABLE_SEP = new RegExp("^\\s*\\|[-:|\\s]+\\|\\s*$", "gm");

export function buildNaturalSpeechText(displayText = "", spokenLang = "en-IN") {
  if (!displayText) return "";
  const isHindiOrHinglish = spokenLang === "hi-IN" || spokenLang === "hinglish";
  const unitCurrency = isHindiOrHinglish ? "rupaye" : "rupees";

  let s = String(displayText)
    .replace(MD_TABLE_SEP, ". ")
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/https?:\/\/\S+/g, "reference link")
    .replace(/\*\*|__|`/g, "")
    .replace(/^\s*[•\-*]\s+/gm, "")
    .replace(/^\s*(\d+)\.\s+/gm, "Step $1, ")
    .replace(/->|→/g, ", meaning ")
    .replace(/=>/g, ", leading to ")
    .replace(/\|/g, ", ")
    .replace(/—/g, ", ")
    .replace(/•/g, ". ");

  s = s.replace(/-\s*(?:₹|Rs\.?|INR)\s*([0-9][0-9,]*(?:\.[0-9]+)?)/g, (_, num) => `minus ${num.replace(/,/g, "")} ${unitCurrency}`);
  s = s.replace(/(?:₹|Rs\.?|INR)\s*([0-9][0-9,]*(?:\.[0-9]+)?)/g, (_, num) => `${num.replace(/,/g, "")} ${unitCurrency}`);
  s = s.replace(/\$\s*([0-9][0-9,]*(?:\.[0-9]+)?)/g, (_, num) => `${num.replace(/,/g, "")} dollars`);
  s = s.replace(/(-?[0-9][0-9,]*(?:\.[0-9]+)?)\s*%/g, "$1 percent");
  s = s.replace(/([0-9]+(?:\.[0-9]+)?)x\b/g, "$1 times");

  s = s
    .replace(/\bProductIQ\b/gi, "Product I Q")
    .replace(/\bRITRON\b/g, "Ritron")
    .replace(/\bTACoS\b/gi, "tay-coss")
    .replace(/\bACoS\b/gi, "ay-coss")
    .replace(/\bROAS\b/gi, "roh-as")
    .replace(/\bCOGS\b/gi, "cost of goods")
    .replace(/\bP&L\b/gi, "profit and loss")
    .replace(/\bRTO\b/gi, "R T O")
    .replace(/\bCOD\b/gi, "cash on delivery")
    .replace(/\bFBA\b/gi, "F B A")
    .replace(/\bFBM\b/gi, "F B M")
    .replace(/\bIXD\b/gi, "I X D")
    .replace(/\bGST\b/gi, "G S T")
    .replace(/\bITC\b/gi, "input tax credit")
    .replace(/\bMRP\b/gi, "M R P")
    .replace(/\bBSR\b/gi, "B S R")
    .replace(/\bMOQ\b/gi, "M O Q")
    .replace(/\bCVR\b/gi, "conversion rate")
    .replace(/\bCTR\b/gi, "click-through rate")
    .replace(/\bASIN\b/gi, "A-sin")
    .replace(/\bSKUs\b/g, "S K Us")
    .replace(/\bSKU\b/gi, "S K U")
    .replace(/\bvs\./gi, "versus")
    .replace(/\be\.g\./gi, "for example")
    .replace(/\bi\.e\./gi, "that is")
    .replace(/f'\(x\)/gi, "f prime of x ")
    .replace(/d\/dx/gi, "d by d x of ")
    .replace(/∫/g, " integral of ")
    .replace(/√/g, " square root of ")
    .replace(/π/g, " pi ")
    .replace(/θ/g, " theta ")
    .replace(/±/g, " plus or minus ")
    .replace(/÷/g, " divided by ")
    .replace(/×/g, " times ")
    .replace(/²/g, " squared")
    .replace(/³/g, " cubed")
    .replace(/\^2\b/g, " squared")
    .replace(/\^3\b/g, " cubed")
    .replace(/\^(\d+)/g, " to the power $1")
    .replace(/ = /g, " equals ")
    .replace(/ & /g, " and ")
    .replace(/_/g, " ")
    .replace(/\r?\n+/g, ". ")
    .replace(/\s*\.\s*\.+/g, ".")
    .replace(/,\s*\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (s.length > 650) {
    const cut = s.lastIndexOf(".", 650);
    if (cut >= 280) {
      s = s.substring(0, cut + 1);
    }
  }
  return s;
}

/**
 * Splits speech into natural <=175 char sentence chunks so Web Speech API browsers (e.g. Chrome)
 * do not suffer silent ~15-second mid-utterance clipping on longer replies.
 */
export function chunkSpeechSentences(speechText = "", maxChunkLen = 175) {
  const clean = String(speechText || "").trim();
  if (!clean) return [];
  const rawSentences = clean.split(/(?<=[.!?।])\s+/);
  const chunks = [];
  let buf = "";

  for (const sent of rawSentences) {
    if (!sent) continue;
    if ((buf + " " + sent).trim().length <= maxChunkLen) {
      buf = (buf ? buf + " " : "") + sent;
    } else {
      if (buf) chunks.push(buf.trim());
      if (sent.length <= maxChunkLen) {
        buf = sent;
      } else {
        const subParts = sent.split(/(?<=,)\s+/);
        let subBuf = "";
        for (const p of subParts) {
          if ((subBuf + " " + p).trim().length <= maxChunkLen) {
            subBuf = (subBuf ? subBuf + " " : "") + p;
          } else {
            if (subBuf) chunks.push(subBuf.trim());
            subBuf = p;
          }
        }
        buf = subBuf;
      }
    }
  }
  if (buf) chunks.push(buf.trim());
  return chunks;
}
