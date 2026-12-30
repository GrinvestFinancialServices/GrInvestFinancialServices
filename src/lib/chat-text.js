// Texts of the chat window in the two languages that a visitor can choose. English is the first choice.
export const chatLanguages = [["en", "English"], ["hi", "हिंदी"]];
export const chatLanguage = (v) => (v === "hi" ? "hi" : "en");

export const chatText = {
  en: {
    note: "AI, not a person", choose: "Chat language", restart: "Start a new chat", close: "Close chat", log: "Conversation", writing: "Writing an answer",
    label: "Your message", placeholder: "Type your question…", send: "Send", lost: "The connection was lost. Please try again.", form: "Contact form",
    rules: "General information, not advice. AI can make mistakes. Do not share PAN, Aadhaar or OTP.", policy: "AI policy", whatsapp: "Continue on WhatsApp", pdf: "Save as PDF", book: "Book a free consultation",
    starters: ["What is a SIP?", "Which calculator should I use for retirement?", "What is the waiting period in health insurance?", "I want to talk to the team"],
  },
  hi: {
    note: "AI है, इंसान नहीं", choose: "चैट की भाषा", restart: "नई चैट शुरू करें", close: "चैट बंद करें", log: "बातचीत", writing: "जवाब लिखा जा रहा है",
    label: "आपका संदेश", placeholder: "अपना सवाल लिखें…", send: "भेजें", lost: "कनेक्शन टूट गया। कृपया फिर से कोशिश करें।", form: "संपर्क फ़ॉर्म",
    rules: "यह सामान्य जानकारी है, सलाह नहीं। AI से गलती हो सकती है। PAN, आधार या OTP न बताएं।", policy: "AI नीति", whatsapp: "WhatsApp पर बात करें", pdf: "PDF सेव करें", book: "मुफ़्त अपॉइंटमेंट बुक करें",
    starters: ["SIP क्या होता है?", "रिटायरमेंट के लिए कौन सा कैलकुलेटर सही है?", "हेल्थ इंश्योरेंस में वेटिंग पीरियड क्या होता है?", "मुझे टीम से बात करनी है"],
  },
};

/** Fixed answers of the server, by language. */
export const chatReplies = {
  en: {
    length: "Please write a message of up to 800 characters.", off: "The assistant is switched off. Please use the contact form.", fast: "You are sending messages very quickly. Please wait a little and try again.",
    down: "The assistant is not available right now. Please use the contact form.", private: "For your safety, please do not share your PAN, Aadhaar, card number, password or OTP here. I have not saved or sent that message. Please ask again without it.",
    long: "We have covered a lot in this chat. Please start a new chat, or [talk to our team](/contact) for personal help.", refused: "I cannot help with that here. Please [talk to our team](/contact).",
    unfinished: "I could not finish that answer. Please try again.", failed: "The assistant could not answer just now. Please try again, or use the contact form.",
    resting: "The AI assistant is taking a break right now. These pages can help:", calculator: (n) => `${n} calculator`, team: "Talk to our team",
  },
  hi: {
    length: "कृपया 800 अक्षरों तक का संदेश लिखें।", off: "असिस्टेंट अभी बंद है। कृपया संपर्क फ़ॉर्म भरें।", fast: "आप बहुत जल्दी-जल्दी संदेश भेज रहे हैं। कृपया थोड़ा रुककर फिर कोशिश करें।",
    down: "असिस्टेंट अभी उपलब्ध नहीं है। कृपया संपर्क फ़ॉर्म भरें।", private: "आपकी सुरक्षा के लिए, यहां PAN, आधार, कार्ड नंबर, पासवर्ड या OTP न लिखें। वह संदेश न सेव हुआ है, न आगे भेजा गया है। कृपया इनके बिना फिर से पूछें।",
    long: "इस चैट में काफ़ी बात हो चुकी है। कृपया नई चैट शुरू करें, या निजी मदद के लिए [हमारी टीम से बात करें](/contact)।", refused: "मैं यहां इसमें मदद नहीं कर सकता। कृपया [हमारी टीम से बात करें](/contact)।",
    unfinished: "जवाब पूरा नहीं हो पाया। कृपया फिर से कोशिश करें।", failed: "असिस्टेंट अभी जवाब नहीं दे पाया। कृपया फिर से कोशिश करें, या संपर्क फ़ॉर्म भरें।",
    resting: "AI असिस्टेंट अभी उपलब्ध नहीं है। ये पेज आपकी मदद कर सकते हैं:", english: "इस सवाल का जवाब अभी सिर्फ़ अंग्रेज़ी में है:", calculator: (n) => `${n} कैलकुलेटर`, team: "हमारी टीम से बात करें",
  },
};
