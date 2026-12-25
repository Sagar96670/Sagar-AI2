import { isNegatedCallPhrase, containsCallLanguage } from "./safety.js";

const greetings = /^(hi|hello|hey|namaste|नमस्ते|हेलो|हाय)[!. ]*$/i;

export function buildLocalReply({ latestUserMessage, messages }) {
  const text = latestUserMessage.trim();
  if (isNegatedCallPhrase(text)) {
    return "Samajh gaya — aap call nahi karna chahte. Main koi call action trigger nahi karunga. Bataiye, main aur kis tarah help kar sakta hoon?";
  }
  if (greetings.test(text)) {
    return "Namaste! Main Sagar AI hoon. Aap mujhse Hindi ya Hinglish mein kuch bhi pooch sakte hain.";
  }
  if (containsCallLanguage(text)) {
    return "Aapke message mein call ka zikr hai. Safety ke liye main yahan se koi phone call place nahi karta. Agar aapko kisi contact ya calling process ke baare mein jaankari chahiye, bataiye.";
  }
  if (/\b(thank you|thanks|shukriya|धन्यवाद)\b/i.test(text)) {
    return "Aapka swagat hai! Aur kisi cheez mein help chahiye ho to bataiye.";
  }

  const priorUserTurns = messages.filter((message) => message.role === "user").length;
  return `Samajh gaya. Aapne kaha: “${text.slice(0, 700)}”. Main Sagar AI ka local assistant mode use kar raha hoon. Is backend mein custom rules aur conversation context available hain; advanced AI answers ke liye deployment par optional upstream model configure kar sakte hain. (Conversation turns: ${priorUserTurns})`;
}
