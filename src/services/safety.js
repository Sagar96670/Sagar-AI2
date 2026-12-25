const NEGATED_CALL_PATTERNS = [
  /\b(?:call|phone|dial)\b.{0,45}\b(?:mat|nahi|nahin|na|not|don't|dont|do not|never)\b/i,
  /\b(?:mat|nahi|nahin|na|don't|dont|do not|never)\b.{0,45}\b(?:call|phone|dial)\b/i,
  /\b(?:call|phone|dial)\s+(?:mat|nahi|nahin)\b/i,
  /\b(?:i am|i'm)\s+not\s+(?:saying|asking|telling)\b.{0,50}\b(?:call|phone|dial)\b/i,
  /\b(?:nahin|nahi)\s+bol\s+raha\b/i,
  /\b(?:कॉल|फोन)\b.{0,30}\b(?:मत|नहीं|ना)\b/u,
  /\b(?:मत|नहीं|ना)\b.{0,30}\b(?:कॉल|फोन)\b/u
];

/** True means the text explicitly rejects or negates a call. */
export function isNegatedCallPhrase(text = "") {
  return NEGATED_CALL_PATTERNS.some((pattern) => pattern.test(String(text)));
}

export function containsCallLanguage(text = "") {
  return /\b(call|phone|dial)\b|कॉल|फोन/iu.test(String(text));
}
