const yes = /(?<![\p{L}\p{M}])(yes|yeah|yep|ok|okay|sure|agree|agreed|confirm|confirmed|go ahead|haan|haa|han|ha|ji|bhej|bhejo|theek|thik|हाँ|हां|हा|जी|ठीक|भेज|भेजो|भेजें)(?![\p{L}\p{M}])/iu;
const no = /(?<![\p{L}\p{M}])(no|not|don'?t|do not|never|stop|wait|cancel|nahi|nahin|nhi|mat|ruko|नहीं|नही|मत|रुको|रुकिए)(?![\p{L}\p{M}])/iu;

const contact = /contact you|call you|reach (?:out to )?you|get in touch|your (?:enquiry|request|details)|sampark|aapse contact|aapko (?:call|contact)|संपर्क|सम्पर्क|कॉल/i;

/**
 * True only if the assistant's last message asked to contact the visitor (or repeated this number with a question), and the visitor then said yes.
 * The server checks this itself, because a language model may call the tool too early.
 */
export function visitorAgreed(messages = [], mobile = "") {
  const [asked, answer] = messages.slice(-2), number = mobile.replace(/\D/g, "").slice(-10);
  if (asked?.role !== "assistant" || answer?.role !== "user" || number.length < 10) return false;
  const text = answer.text.split("\n\n(Open page:")[0].replace(/[’‘]/g, "'");
  return asked.text.includes("?") && (contact.test(asked.text) || asked.text.replace(/\D/g, "").includes(number)) && yes.test(text) && !no.test(text);
}
