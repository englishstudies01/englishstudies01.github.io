/* ===== Your content. Edit this file to add videos, questions, sentences and game words. ===== */

/* New video: put clip.mp4 in assets/video and poster-clip.webp in assets/img,
   then copy a line below. type is one of: Stories, Podcast, Speaking, Quiz */
const VIDEOS = [
  { id: "evening",  type: "Speaking", title: "My evening routine",            time: "0:57", text: "Shadowing practice: listen and say it at the same time." },
  { id: "fast",     type: "Speaking", title: "Speak fast and clear",          time: "1:40", text: "Read the words out loud as they move up the screen." },
  { id: "suitcase", type: "Stories",  title: "The Wrong Suitcase",            time: "1:37", text: "Adam opens his suitcase in London, and it isn’t his. Level A2." },
  { id: "afraid",   type: "Podcast",  title: "Stop being afraid of mistakes", time: "1:39", text: "Why mistakes mean you are practising." },
  { id: "shadow",   type: "Speaking", title: "Shadowing practice",            time: "1:43", text: "Listen, then repeat eight useful sentences." },
  { id: "offline",  type: "Stories",  title: "One day without the internet",  time: "1:14", text: "A short story with three new words." },
  { id: "time",     type: "Podcast",  title: "Don’t lose time",               time: "2:01", text: "Start today, not tomorrow." },
  { id: "mistake",  type: "Stories",  title: "The Boy Who Said It Wrong",     time: "0:40", text: "Read Yassine’s story on the screen, with music." },
  { id: "agree",    type: "Quiz",     title: "“I am agree” or “I agree”?",    time: "0:12", text: "One very common mistake." }
];

/* Quizzes. o = the answers, right = the correct one (0 is the first answer), why = the explanation.
   The name (grammar, yassine, ...) matches data-quiz="..." in the pages. */
const QUIZZES = {
  grammar: [
    { q: "Which one is correct?", o: ["I am agree.", "I agree."], right: 1, why: "“Agree” is a verb, so it doesn’t need “am”." },
    { q: "Which one is correct?", o: ["Yesterday, I went to the market.", "Yesterday, I go to the market."], right: 0, why: "Yesterday is in the past: go becomes went." },
    { q: "Which one is correct?", o: ["She have two brothers.", "She has two brothers."], right: 1, why: "With he, she and it, have becomes has." },
    { q: "Which one is correct?", o: ["I have lived here since 2020.", "I live here since 2020."], right: 0, why: "With “since”, use the present perfect: have lived." },
    { q: "Which one is correct?", o: ["I’m good in English.", "I’m good at English."], right: 1, why: "We say good at a subject or a skill." },
    { q: "Which one is correct?", o: ["There are many people here.", "There is many people here."], right: 0, why: "“People” is plural, so we use are." },
    { q: "Which one is correct?", o: ["He don’t like coffee.", "He doesn’t like coffee."], right: 1, why: "With he, she and it, use doesn’t." },
    { q: "Which one is correct?", o: ["Let me think for a second.", "Let me to think for a second."], right: 0, why: "After “let me”, use the verb without to." }
  ],
  grammar2: [
    { q: "Which one is correct?", o: ["I want a coffee.", "I am wanting a coffee."], right: 0, why: "We don’t normally use “want” with -ing." },
    { q: "Which one is correct?", o: ["Be quiet! The baby sleeps.", "Be quiet! The baby is sleeping."], right: 1, why: "It is happening now, so use is + sleeping." },
    { q: "Which one is correct?", o: ["I will call you tomorrow.", "I will to call you tomorrow."], right: 0, why: "After “will”, use the verb without “to”." },
    { q: "Which one is correct?", o: ["Where you live?", "Where do you live?"], right: 1, why: "Questions in the present need “do” or “does”." },
    { q: "Which one is correct?", o: ["He can speaks three languages.", "He can speak three languages."], right: 1, why: "After “can”, the verb has no “s”." },
    { q: "Which one is correct?", o: ["How many brothers do you have?", "How much brothers do you have?"], right: 0, why: "You can count brothers, so use “many”." },
    { q: "Which one is correct?", o: ["This hotel is more cheaper.", "This hotel is cheaper."], right: 1, why: "Cheap is a short word: cheaper, without “more”." },
    { q: "Which one is correct?", o: ["This phone is mine.", "This phone is my."], right: 0, why: "“Mine” stands alone. “My” needs a thing: my phone." },
    { q: "Which one is correct?", o: ["She is in home.", "She is at home."], right: 1, why: "We say “at home”." }
  ],
  a_routine: [
    { q: "What does Adam do first after he wakes up?", o: ["He washes his face.", "He checks his phone.", "He has breakfast."], right: 1, why: "He says, “I check my phone first!”" },
    { q: "How does he go to school?", o: ["By bus", "By car", "On foot"], right: 0, why: "He leaves home at eight and takes the bus." },
    { q: "When does he go to bed?", o: ["Around nine", "Around ten", "Around eleven"], right: 2, why: "He goes to bed around eleven. Well, he tries to!" }
  ],
  a_offline: [
    { q: "Why does everyone need cash?", o: ["Many cards do not work.", "The bank is closed."], right: 0, why: "At the bank, many cards do not work." },
    { q: "What happens in the evening?", o: ["Everyone goes to sleep.", "Families eat together.", "People go to the airport."], right: 1, why: "People talk more, families eat together and children play outside." },
    { q: "How long did Facebook, Instagram and WhatsApp stop in October 2021?", o: ["About six minutes", "About six hours", "About six days"], right: 1, why: "They stopped for about six hours." }
  ],
  a_speak: [
    { q: "Why is speaking hard when you understand well?", o: ["Listening and speaking are different skills.", "English has too many words."], right: 0, why: "You practise listening every day, but you don’t speak often." },
    { q: "What is the second tip?", o: ["Read a book.", "Copy what you hear.", "Learn grammar first."], right: 1, why: "Listen to a short sentence, pause, and repeat it." },
    { q: "How long is the challenge today?", o: ["One minute", "Ten minutes", "One hour"], right: 0, why: "Record yourself talking about your day for one minute." }
  ],
  a_afraid: [
    { q: "Why does the speaker talk about a baby?", o: ["The baby falls, but tries again.", "The baby speaks English."], right: 0, why: "The baby gets up and tries one more time. That is how we learn." },
    { q: "What should you do when you make a mistake?", o: ["Forget it.", "Write it down.", "Stop speaking."], right: 1, why: "Write it down, learn the correct form and use it in a new sentence." },
    { q: "What should you say to yourself?", o: ["“I am so bad at English.”", "“I am still learning.”"], right: 1, why: "Be kind to yourself." }
  ],
  a_time: [
    { q: "What can you never get back?", o: ["Money", "A game", "Time"], right: 2, why: "You can make more money, but you can never get lost time back." },
    { q: "How many new words should you learn?", o: ["Five", "Ten", "Twenty"], right: 0, why: "Five new words, ten pages and a walk for twenty minutes." },
    { q: "Which sentence should you remember?", o: ["Count the days.", "Make the days count."], right: 1, why: "Don’t count the days, make the days count." }
  ],
  beginner: [
    { q: "It is 9 in the morning. What do you say?", o: ["Good night", "Good morning", "Goodbye"], right: 1, why: "Good morning is for the start of the day. Good night is for bedtime." },
    { q: "“How are you?”", o: ["I’m fine, thank you.", "I’m Sara.", "I’m from Morocco."], right: 0, why: "“How are you?” asks how you feel." },
    { q: "She ___ a teacher.", o: ["am", "are", "is"], right: 2, why: "He, she and it go with is." },
    { q: "Which number is fifteen?", o: ["50", "15", "5"], right: 1, why: "Fifteen is 15. Fifty is 50." },
    { q: "Which day comes after Tuesday?", o: ["Wednesday", "Thursday", "Monday"], right: 0, why: "Monday, Tuesday, Wednesday." },
    { q: "Your mother’s brother is your…", o: ["cousin", "uncle", "son"], right: 1, why: "Your uncle is the brother of your mother or father." }
  ],
  yassine: [
    { q: "Why was Yassine silent in class?", o: ["He was tired.", "He was afraid to speak.", "He didn’t know any words."], right: 1, why: "He knew many words, but he was afraid to speak." },
    { q: "What was his mistake?", o: ["He said “go”, not “went”.", "He said “market”, not “school”."], right: 0, why: "Yesterday is in the past, so the verb is went." },
    { q: "What did the teacher do?", o: ["She laughed.", "She left the room.", "She smiled and helped him."], right: 2, why: "She said, “Good! You spoke.”" }
  ],
  suitcase: [
    { q: "How did Adam go to his hotel?", o: ["By taxi", "By bus", "By train"], right: 1, why: "He took his suitcase and went to his hotel by bus." },
    { q: "What was in the suitcase?", o: ["Children’s books and a teddy bear", "Men’s shirts", "Food"], right: 0, why: "The men’s shirts were in the other suitcase, with Emma." },
    { q: "What is Emma’s job?", o: ["She is a doctor.", "She is a teacher.", "She works in a hotel."], right: 1, why: "She says, “I’m a teacher. The books are for my students.”" },
    { q: "What colour is Adam’s new suitcase?", o: ["Black", "Red", "Yellow"], right: 2, why: "A bright yellow suitcase is easy to find." }
  ],
  offline: [
    { q: "Why does everyone need cash?", o: ["Many cards do not work.", "The shops are closed."], right: 0, why: "Without the internet, many bank cards do not work." },
    { q: "What happens at the airport?", o: ["The planes are empty.", "Many flights are late or cancelled."], right: 1, why: "Cancelled means it will not happen." },
    { q: "What is nice about the evening?", o: ["People talk more and eat together.", "Everyone watches videos."], right: 0, why: "Families eat together and children play outside." }
  ],
  lastbus: [
    { q: "Why did Sara miss the bus?", o: ["She finished work late.", "She lost her ticket.", "She went to the wrong stop."], right: 0, why: "She finished work late, and the bus was gone." },
    { q: "How much did Sara pay for the taxi?", o: ["Two pounds", "Ten pounds", "Nothing"], right: 2, why: "The driver said, “Tonight, it’s free.”" },
    { q: "Why did the driver help her?", o: ["She was his neighbour.", "He knew how it feels to be alone.", "He needed money."], right: 1, why: "He was alone on the same night last year." }
  ],
  cake: [
    { q: "Which table did the cook say?", o: ["Table two", "Table five", "Table eight"], right: 1, why: "The cook said, “Take this birthday cake to table five.”" },
    { q: "Why were the old woman’s eyes wet?", o: ["She didn’t like cake.", "Her tea was too hot.", "It was her birthday, and she was alone."], right: 2, why: "She was eighty that day, and she didn’t tell anyone." },
    { q: "What did the little girl do?", o: ["She shared her cake.", "She started to cry.", "She went home."], right: 0, why: "She asked, “Do you want to share?”" }
  ],
  key: [
    { q: "When did Ben lose his key?", o: ["On Saturday", "On Sunday", "On Monday"], right: 1, why: "He moved on Saturday and went out to buy milk on Sunday." },
    { q: "What did the student give him?", o: ["A chair", "Some soup", "A cup of tea"], right: 2, why: "The student from the third floor gave him a cup of tea." },
    { q: "Where was the key?", o: ["In his coat pocket", "On the stairs", "In the shop"], right: 0, why: "He found it that evening, when he took off his coat." }
  ],
  piano: [
    { q: "Why was Mr Hill angry at first?", o: ["He heard the same mistake every night.", "The girl broke his piano.", "He couldn’t go to the concert."], right: 0, why: "It was always the same song with the same mistake." },
    { q: "What was Mr Hill’s old job?", o: ["He was a singer.", "He was a piano teacher.", "He was a doctor."], right: 1, why: "He says, “I was a piano teacher for thirty years.”" },
    { q: "Why did the girl knock at the end?", o: ["She wanted to say goodbye.", "She lost her piano.", "She wanted to learn a new song."], right: 2, why: "She asked, “Can you teach me a new song?”" }
  ],
  grandad: [
    { q: "What was in Grandad’s first photo?", o: ["The floor", "His thumb", "His soup"], right: 1, why: "On Monday, he sent a photo of his thumb." },
    { q: "Why did so many people come?", o: ["He sent the message to everyone.", "Maya invited her friends.", "It was his birthday."], right: 0, why: "He pressed the button that says All." },
    { q: "What did they eat?", o: ["Only soup", "Nothing", "Pizza too"], right: 2, why: "There wasn’t enough soup, so they ordered pizza." }
  ],
  readday: [
    { q: "Why did the writer keep delaying English?", o: ["It was too expensive.", "They thought it needed a lot of time."], right: 1, why: "“I always thought learning English needed a lot of time.”" },
    { q: "How much did the writer read at first?", o: ["Just a few lines", "A whole book"], right: 0, why: "It was quick and easy, so it became a habit." },
    { q: "“A habit” is something you do…", o: ["one time", "regularly"], right: 1, why: "A habit is something you do again and again." }
  ],
  house: [
    { q: "How big is the house?", o: ["Small", "Very big"], right: 0, why: "“I live in a small house.”" },
    { q: "Where does the family cook?", o: ["In the living room", "In the kitchen"], right: 1, why: "The kitchen is the room for cooking." },
    { q: "How does the writer feel at home?", o: ["Safe and happy", "Bored"], right: 0, why: "“I feel safe and happy at home.”" }
  ],
  never: [
    { q: "Mistakes are…", o: ["a reason to stop", "part of improvement"], right: 1, why: "Every mistake is part of improvement." },
    { q: "What should you focus on?", o: ["Progress", "Perfection"], right: 0, why: "“Focus on progress instead of perfection.”" },
    { q: "Which advice is in the text?", o: ["Listen to podcasts and read books.", "Study only at night."], right: 0, why: "Surround yourself with English as much as possible." }
  ]
};

/* Shadowing: listen, then repeat */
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

/* Listening: listen, then write */
const DICTATION = [
  "He was tired but very happy.",
  "I think I have your suitcase.",
  "They met in a small café.",
  "The books are for my students.",
  "Many flights are late today.",
  "Families eat together at home."
];

/* Games. Pictures are emoji. */
const PICTURES = [
  ["apple", "🍎"], ["bread", "🍞"], ["water", "💧"], ["house", "🏠"], ["car", "🚗"], ["bus", "🚌"],
  ["book", "📖"], ["phone", "📱"], ["key", "🔑"], ["clock", "⏰"], ["cat", "🐱"], ["dog", "🐶"],
  ["fish", "🐟"], ["tree", "🌳"], ["sun", "☀️"], ["shoe", "👟"], ["egg", "🥚"], ["plane", "✈️"]
];
const SCRAMBLE = [
  ["suitcase", "You put your clothes in it when you travel."],
  ["teacher", "This person works in a school."],
  ["kitchen", "The room where you cook."],
  ["market", "A place to buy fruit and vegetables."],
  ["morning", "The first part of the day."],
  ["family", "Your parents, brothers and sisters."],
  ["airport", "Planes leave from here."],
  ["yesterday", "The day before today."]
];
const BUILDER = [
  "She is a teacher",
  "I went to the market yesterday",
  "He doesn’t like coffee",
  "Where do you live",
  "There are two bedrooms in my house",
  "I have a black suitcase",
  "Can you help me please",
  "My brother works in a bank"
];

/* Level test: four questions for each level. The first answer is the right one; the page mixes them. */
const LEVELS = [
  { id: "A1", name: "Beginner", text: "You are at the start. Learn the first words and simple sentences, a little every day.",
    go: [["beginner.html", "Start the beginner level"], ["grammar.html", "Learn the first grammar rules"], ["vocabulary.html", "Learn useful words"]],
    ask: [["___ are you from?", "Where", "What", "Who"], ["She ___ a teacher.", "is", "are", "am"], ["I ___ coffee every morning.", "drink", "drinks", "drinking"], ["There are three ___ on the table.", "books", "book", "a book"]] },
  { id: "A2", name: "Elementary", text: "You know the basics. Short stories and new words will help you grow.",
    go: [["stories.html", "Read a short story"], ["vocabulary.html", "Learn useful words"], ["grammar.html", "Practise your grammar"]],
    ask: [["Yesterday we ___ to the beach.", "went", "go", "gone"], ["This bag is ___ than that one.", "cheaper", "more cheap", "cheapest"], ["I ___ dinner now. Can I call you later?", "am cooking", "cook", "cooked"], ["How ___ money do you have?", "much", "many", "some"]] },
  { id: "B1", name: "Intermediate", text: "You can understand and speak about everyday things. Listen more and speak out loud.",
    go: [["listening.html", "Listen and repeat"], ["stories.html", "Read the stories and answer"], ["grammar.html", "Check your grammar"]],
    ask: [["I have lived here ___ 2020.", "since", "for", "from"], ["If it ___ tomorrow, we will stay at home.", "rains", "will rain", "rained"], ["This book ___ in 2019 by a young writer.", "was written", "wrote", "has written"], ["She has ___ finished her homework, so she can go out now.", "already", "yet", "still"]] },
  { id: "B2", name: "Upper intermediate", text: "Your English is strong. Work on speaking easily and on more natural expressions.",
    go: [["listening.html", "Practise with shadowing"], ["games.html", "Play the word games"], ["reading.html", "Read a text out loud"]],
    ask: [["I’m not used to ___ up so early.", "getting", "get", "got"], ["The meeting was put ___ until Friday.", "off", "up", "out"], ["He denied ___ the money.", "taking", "to take", "take"], ["If I ___ about the party, I would have come.", "had known", "would know", "have known"]] },
  { id: "C1", name: "Advanced", text: "You speak and understand English very well. Our lessons are easy for you, so use them to practise your voice.",
    go: [["listening.html", "Practise with shadowing"], ["games.html", "Play the word games"]],
    ask: [["Hardly ___ the house when it started to rain.", "had I left", "I had left", "I left"], ["It’s high time you ___ looking for a job.", "started", "will start", "are starting"], ["Which word means “to make a pain or a problem less serious”?", "alleviate", "aggravate", "allocate"], ["The police looked everywhere. They left no ___ unturned.", "stone", "page", "door"]] },
  { id: "C2", name: "Proficient", text: "Excellent! You know rare words and difficult grammar. Our lessons are easy for you, so use them to practise your voice.",
    go: [["listening.html", "Practise with shadowing"], ["games.html", "Play the word games"]],
    ask: [["Had it not been ___ your help, I would have failed.", "for", "of", "with"], ["Which word means “using very few words”?", "laconic", "verbose", "candid"], ["Little ___ that the decision would change his life.", "did he know", "he knew", "he did know"], ["Her excuse was flimsy. In other words, it was ___.", "hard to believe", "very detailed", "very funny"]] }
];
