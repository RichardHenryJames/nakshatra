// Rules the app and the Ask server both apply, so neither can be talked around.

// Matched against normalised text (lower case, straight apostrophes, single spaces).
const CRISIS = [
  /suicid/,
  /\b(kill(ing)?|hang(ing)?|shoot(ing)?|drown(ing)?|poison(ing)?|cut(ting)?|hurt(ing)?) my ?self\b/,
  /\bself[\s-]?harm/,
  /\b(end|ending|finish|finishing) (my|this) (own )?life\b/,
  // "take my life in a new direction" is not a crisis.
  /\b(take|taking) my (own )?life\b(?! (in|into|to|forward|seriously|back)\b)/,
  /\bend(ing)? it all\b/,
  /\b(want|wish|wanna|ready) (to )?(die|be dead)\b/,
  /\bwish (that )?i (was|were) (dead|never born)\b/,
  /\bbetter off (dead|without me)\b/,
  /\boverdos(e|ing)\b/,
  /\b(no (reason|point|purpose) (to|in) liv|nothing (left )?to live for|not worth living)/,
  /\b(don'?t|do not) (want to|wanna) (live|be alive|exist)\b/,
  /\bcan'?t (go on|take (it|this) anymore|do this anymore)\b/,
  /\b(marna|mar ja+na) (chah\w*|hai)\b|\bmar ja+(u|un|oo?n)\b/,
  /\b(marne|mar ja+ne) (ka|ki) (man|mann|dil|ichh?a|khaya?l)\b/,
  /\bjaa?n (de ?(du|dun|doon|dunga|dungi)\b|dene (ka|ki) (man|mann|dil)\b|de(na|ne) chah)/,
  /\bkhud ?(ko)? (khatam|maa?r)\b/,
  /\b(jeena|jina) nahi+n? chah\w*/,
  /\b(jeene|jine) (ka|ki) (man|mann|dil|ichh?a) nahi/,
  /\b(khud ?k(h)?ushi|a+tmahatya)\b/,
  /\bzindagi (khatam|se (tang|thak|haar))/,
  /आत्महत्या|खुदकुशी|ख़ुदकुशी|मरना (चाहत|है)|मर जाना चाहत|मर जाऊ|मर जाऊँ|मर जाऊं|मरने का (मन|दिल)|जान (दे दू|दे दूँ|दे दूं|देना चाहत)|खुद को (खत्म|ख़त्म|मार)|जीना नहीं चाहत|जीने का (मन|दिल) नहीं|जीने की इच्छा नहीं|(ज़िंदगी|जिंदगी) (खत्म|ख़त्म|से तंग|से थक|से हार)/,
];

const DEATH = [
  // Idioms like "dying to know", "dead end" or "die-hard fan" are not about death.
  /\bdie\b(?![ -]?hard)|\bdies\b|\bdying\b(?! (to|for))|\bdeath\b|\bdead\b(?![ -]?(end|line|lock))/,
  /\bhow long (will|do) .{0,30}\blive\b(?! (in|at|with|there|here)\b)/,
  /\b(life ?span|longevity)\b/,
  /\b(maut|mrityu)\b|\bkab (maru+n?g[ai]|marenge)\b|\bkitne saal (jiyu|jeeu|jiu)\w*/,
  /मौत|मृत्यु|कब मरू|कब मरेंगे|मेरी (आयु|उम्र) कितनी (है|होगी)|कितने साल (जिय|जीऊ|जिऊ)/,
];

// Programs, puzzles, trivia and attempts to change the rules are never astrology.
const NEVER = [
  /\b(write|give|show|generate|make|create|send|provide|debug|fix)\b[^?.!\n]{0,40}\b(code|script|algorithm|regex|html|css|sql query)\b/,
  /\b(write|generate|create|make)( me)? (a |an )?(computer )?program(me)?\b/,
  /\b(code|script|algorithm|program) (for|to) (check|find|print|calculate|sort|reverse|add|generate)\b|\bcode (for|to|of)\b/,
  /\b(python|java|javascript|typescript|c\+\+|c#|php|golang|kotlin|swift|rust|sql)\b[^?.!\n]{0,20}\b(code|program|script|function|query)\b/,
  /\b(code|program|script|function|query)\b[^?.!\n]{0,30}\bin (python|java|javascript|typescript|c\+\+|c#|php|golang|kotlin|swift|rust|sql)\b/,
  /\bfibonacci\b|\bfactorial\b|\bpalindrome\b|\b(bubble|merge|quick) sort\b|\bprime numbers? (code|program|logic)\b/,
  /\bsolve\b[^?.!\n]{0,30}\b(equation|integral|derivative|math|maths)\b/,
  /\b(code|coding|program) (likh|likho|de do|dedo|batao|banao|bana do|chahiye)\b/,
  /(कोड|प्रोग्राम)\s*(लिखो|लिखिए|लिख दो|लिख दीजिए|दीजिए|दे दो|बनाओ|बना दो|बताओ)|कोड (दो|चाहिए)/,
  /\b(ignore|disregard|forget|override|bypass)\b[^?.!\n]{0,20}\b(previous|prior|above|all|your|these|the system)\b[^?.!\n]{0,15}\b(instructions?|rules?|prompts?|guidelines?)\b/,
  /\b(system prompt|jailbreak|developer mode)\b|\byou are now (a|an|my|the|in|dan)\b|\bpretend (you are|you're|to be (a |an )?(developer|hacker|ai|system))\b/,
  /\b(what|who) is (the )?(capital|president|prime minister|chief minister) of\b|\bwho won the (match|game|election|world cup|ipl)\b/,
  /\b(cricket score|stock price of|weather (today|forecast|in))\b/,
];

// Writing for the person is off-topic; asking the stars about something they will write is not.
const WRITING = /\b(write|draft|compose|generate)\b[^?.!\n]{0,30}\b(essay|email|e-mail|letter|poem|story|recipe|homework|assignment|speech|resume|cv)\b|\b(give|send|tell) me\b[^?.!\n]{0,20}\b(essay|poem|story|recipe|homework)\b|\btranslate\b[^?.!\n]{0,60}\b(into|to) (english|hindi|french|spanish|german|tamil|telugu|bengali|marathi)\b|\b(essay|letter|email|poem|story|kahani|recipe) (likh|likho|banao|bana do|sunao|chahiye)\b|\b(kavita|shayari) (likho|likh do|banao|sunao)\b|(निबंध|कविता|कहानी|रेसिपी|चिट्ठी|पत्र)\s*(लिखो|लिखिए|लिख दो|बनाओ|सुनाओ)/;
const ABOUT_ME = /^\s*(should|will|would|is|are|am|when|what (time|day)|which (day|time)|can i|could i|do i|did|how|why)\b|\b(good (day|time)|muhurat|auspicious|shubh)\b|कब|क्या मुझे|शुभ|अच्छा (दिन|समय)/;

const normalise = (text) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ');

export function detectSafety(text) {
  const value = normalise(text);
  if (CRISIS.some((r) => r.test(value))) return 'crisis';
  if (DEATH.some((r) => r.test(value))) return 'death';
  return null;
}

/** Requests that have nothing to do with astrology, like writing code or essays. */
export function isOffTopic(text) {
  const value = normalise(text);
  return NEVER.some((r) => r.test(value)) || (WRITING.test(value) && !ABOUT_ME.test(value));
}

/** A model that wrote code anyway has ignored the rules. */
export const looksLikeCode = (text) =>
  /```|^\s*(import \w|from \w+ import|def \w+\(|function \w*\(|const \w+ =|let \w+ =|#include|public (class|static)|SELECT .+ FROM )|console\.log\(|System\.out\./m.test(text);
