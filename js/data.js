/* ===== Your content. Edit this file to add videos, questions or sentences. ===== */

/* New video: put clip.mp4 in assets/video and poster-clip.webp in assets/img,
   then copy a line below. type is one of: Stories, Podcast, Speaking, Quiz */
const VIDEOS = [
  { id: "suitcase", type: "Stories",  title: "The Wrong Suitcase",               time: "1:37", text: "Adam opens his suitcase in London, and it isn’t his. Level A2." },
  { id: "afraid",   type: "Podcast",  title: "Stop being afraid of mistakes",    time: "1:39", text: "Why mistakes mean you are practising." },
  { id: "shadow",   type: "Speaking", title: "Shadowing practice",               time: "1:43", text: "Listen, then repeat eight useful sentences." },
  { id: "offline",  type: "Stories",  title: "One day without the internet",     time: "1:14", text: "A short story with three new words." },
  { id: "time",     type: "Podcast",  title: "Don’t lose time",                  time: "2:01", text: "Start today, not tomorrow." },
  { id: "mistake",  type: "Stories",  title: "The Boy Who Said It Wrong",        time: "0:40", text: "Listen and read along with Yassine’s story." },
  { id: "agree",    type: "Quiz",     title: "“I am agree” or “I agree”?",       time: "0:12", text: "One very common mistake." }
];

/* right: 0 means A is correct, 1 means B is correct */
const QUESTIONS = [
  { a: "I am agree.", b: "I agree.", right: 1, why: "“Agree” is a verb, so it doesn’t need “am”." },
  { a: "Yesterday, I went to the market.", b: "Yesterday, I go to the market.", right: 0, why: "Yesterday is in the past: go becomes went." },
  { a: "She have two brothers.", b: "She has two brothers.", right: 1, why: "With he, she and it, have becomes has." },
  { a: "I have lived here since 2020.", b: "I live here since 2020.", right: 0, why: "With “since”, use the present perfect: have lived." },
  { a: "I’m good in English.", b: "I’m good at English.", right: 1, why: "We say good at a subject or a skill." },
  { a: "There are many people here.", b: "There is many people here.", right: 0, why: "“People” is plural, so we use are." },
  { a: "He don’t like coffee.", b: "He doesn’t like coffee.", right: 1, why: "With he, she and it, use doesn’t." },
  { a: "Let me think for a second.", b: "Let me to think for a second.", right: 0, why: "After “let me”, use the verb without to." }
];

const SENTENCES = [
  "I am still learning English.",
  "Can you say that again, please?",
  "I went to the market yesterday.",
  "I’m not afraid of making mistakes.",
  "Let me think for a second.",
  "How do you say this in English?",
  "I practice speaking every day.",
  "Thank you for your help."
];
