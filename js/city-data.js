/* The town. Edit this file to add places, things to buy and voice lines.
   item: [picture, words after "Can I have", the words that must be in the answer, the task] */
const PLACES = [
  { id: "restaurant", name: "restaurant", sign: "Restaurant", pic: "🍽️", at: [2, 2], color: "#c7061c", keeper: "waiter",
    items: [["☕", "a coffee", "coffee", "Order a coffee."], ["🍕", "a pizza", "pizza", "Order a pizza."], ["🍲", "some soup", "soup", "Order some soup."]] },
  { id: "cafe", name: "café", sign: "Café", pic: "☕", at: [0, 1], color: "#8a4b22", keeper: "waiter",
    items: [["🍵", "a cup of tea", "tea", "Order a cup of tea."], ["🍰", "a piece of cake", "cake", "Order a piece of cake."], ["🧃", "an apple juice", "juice", "Order an apple juice."]] },
  { id: "market", name: "market", sign: "Market", pic: "🍎", at: [1, 1], color: "#19803f", keeper: "seller",
    items: [["🍌", "a banana", "banana", "Buy a banana."], ["🍊", "an orange", "orange", "Buy an orange."], ["🍅", "some tomatoes", "tomatoes", "Buy some tomatoes."]] },
  { id: "bakery", name: "bakery", sign: "Bakery", pic: "🍞", at: [1, 2], color: "#d9791a", keeper: "baker",
    items: [["🍞", "some bread", "bread", "Buy some bread."], ["🥐", "a croissant", "croissant", "Buy a croissant."], ["🍪", "some biscuits", "biscuits", "Buy some biscuits."]] },
  { id: "pharmacy", name: "pharmacy", sign: "Pharmacy", pic: "💊", at: [3, 1], color: "#0b8f6a", keeper: "pharmacist",
    items: [["💊", "some medicine", "medicine", "Buy some medicine."], ["🧼", "some soap", "soap", "Buy some soap."], ["🪥", "a toothbrush", "toothbrush", "Buy a toothbrush."]] },
  { id: "bookshop", name: "bookshop", sign: "Bookshop", pic: "📚", at: [0, 3], color: "#1c4fae", keeper: "shop assistant",
    items: [["📖", "a book", "book", "Buy a book."], ["🖊️", "a pen", "pen", "Buy a pen."], ["🗺️", "a map", "map", "Buy a map."]] },
  { id: "clothes", name: "clothes shop", sign: "Clothes shop", pic: "👕", at: [3, 2], color: "#a32a7c", keeper: "shop assistant",
    items: [["👕", "a T-shirt", "shirt", "Buy a T-shirt."], ["👒", "a hat", "hat", "Buy a hat."], ["👟", "some shoes", "shoes", "Buy some shoes."]] },
  { id: "post", name: "post office", sign: "Post office", pic: "✉️", at: [3, 0], color: "#b01225", keeper: "clerk",
    items: [["✉️", "an envelope", "envelope", "Buy an envelope."], ["📦", "a box", "box", "Buy a box."], ["🏞️", "a postcard", "postcard", "Buy a postcard."]] },
  { id: "station", name: "train station", sign: "Train station", pic: "🚆", at: [4, 1], color: "#33507f", keeper: "clerk",
    items: [["🎡", "a ticket to London", "ticket london", "Buy a ticket to London."], ["🗼", "a ticket to Paris", "ticket paris", "Buy a ticket to Paris."], ["🏛️", "a ticket to Rome", "ticket rome", "Buy a ticket to Rome."]] },
  { id: "hotel", name: "hotel", sign: "Hotel", pic: "🛏️", at: [0, 0], color: "#6a3fa0", keeper: "receptionist",
    items: [["🛏️", "a room", "room", "Ask for a room."], ["🔑", "a key", "key", "Ask for a key."], ["☂️", "an umbrella", "umbrella", "Ask for an umbrella."]] },
  { id: "cinema", name: "cinema", sign: "Cinema", pic: "🎬", at: [2, 0], color: "#22262f", keeper: "clerk",
    items: [["🎟️", "a ticket", "ticket", "Ask for a ticket."], ["🍿", "some popcorn", "popcorn", "Ask for some popcorn."], ["🥤", "a cold drink", "drink", "Ask for a cold drink."]] },
  { id: "flowers", name: "flower shop", sign: "Flower shop", pic: "🌷", at: [3, 3], color: "#d6407a", keeper: "seller",
    items: [["🌹", "a rose", "rose", "Buy a rose."], ["💐", "some flowers", "flowers", "Buy some flowers."], ["🪴", "a plant", "plant", "Buy a plant."]] }
];
/* Recorded lines in assets/audio/city.mp3: [start, end] in seconds. The browser reads all the other lines. */
const VOICE = {
  "Go to the restaurant.": [.1, 1.6], "Go to the café.": [3.05, 4.2], "Go to the market.": [5.45, 6.82], "Go to the bakery.": [7.69, 9.15],
  "Go to the pharmacy.": [10.01, 11.46], "Go to the bookshop.": [12.25, 13.68], "Go to the clothes shop.": [14.49, 16.02], "Go to the post office.": [16.81, 18.48],
  "Go to the train station.": [19.29, 20.96], "Go to the hotel.": [21.77, 23.22], "Go to the cinema.": [24.01, 25.3], "Go to the flower shop.": [26.09, 27.68],
  "Well done!": [28.6, 29.56], "Now go outside.": [30.25, 31.9]
};

/* Reads what the learner wrote. Returns { kind, item, tip }:
   ok (right), short (right word, no sentence), spell (nearly the word), other (a different thing), again (nothing found) */
const WAYS = /\b(give me|can i|can we|could i|may i|i would like|i d like|id like|i want|i will have|i ll have|ill have|i need|i will take|i ll take|get me|please|do you have|have you got)\b/;
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const far = (a, b) => { /* how many letters are different */
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { let old = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const up = row[j]; row[j] = Math.min(up + 1, row[j - 1] + 1, old + (a[i - 1] === b[j - 1] ? 0 : 1)); old = up; } }
  return row[b.length];
};
const same = (a, b) => a === b || a + "s" === b || a === b + "s" || a + "es" === b;
const COMMON = "can could may i have a an the some please me my give want would like need to for of in is it and you do get take with one cup piece cold hello hi thanks thank ticket".split(" ");
const readAnswer = (text, items, goal) => {
  const t = plain(text), words = t.split(" ");
  const keys = it => it[2].split(" "), all = f => items.filter(it => keys(it).every(k => words.some(w => f(w, k))));
  const good = w => COMMON.includes(w) || items.some(it => keys(it).some(k => same(w, k)));
  const exact = all(same);
  let item = exact.find(it => it === goal) || exact[0];
  if (!item) {
    const near = all((w, k) => same(w, k) || (!good(w) && w.length > 2 && far(w, k) <= (k.length > 5 ? 2 : 1)));
    item = near.find(it => it === goal) || near[0];
    return item ? { kind: "spell", item } : { kind: "again" };
  }
  if (goal && item !== goal) return { kind: "other", item };
  if (!WAYS.test(t)) return { kind: "short", item };
  const art = item[1].split(" ")[0], bad = art === "an" ? "a" : art === "a" ? "an" : "", noun = plain(item[1]).split(" ")[1];
  const tip = bad && new RegExp(`\\b${bad} ${noun}`).test(t) ? `Say “${item[1]}”.`
    : !/please|would like|\bi ?d like/.test(t) ? `Good! More polite: “Can I have ${item[1]}, please?”` : "";
  return { kind: "ok", item, tip };
};

/* Houses with a locked door. From level 2, the first task of each level is one of these, in this order.
   mark: a flag colour or a picture on the pole. The door opens when the learner solves the puzzle. */
const HOUSES = [
  { mark: "#d3122a", name: "house with the red flag", at: [1, 0], puzzle: "I have hands, but I cannot clap. I tell you the time. What am I?", items: [["⏰", "a clock", "clock|watch"]] },
  { mark: "⭐", name: "house with the star", at: [4, 2], puzzle: "Put the letters in order. It is a very big animal: P L E E H N A T", items: [["🐘", "an elephant", "elephant"]] },
  { mark: "#1f63d6", name: "house with the blue flag", at: [0, 2], puzzle: "I fall from the sky, but I never get hurt. Take an umbrella! What am I?", items: [["🌧️", "rain", "rain|the rain"]] },
  { mark: "🌙", name: "house with the moon", at: [1, 3], puzzle: "I have four legs, but I cannot walk. You sit on me. What am I?", items: [["🪑", "a chair", "chair"]] },
  { mark: "#f5b400", name: "house with the yellow flag", at: [4, 0], puzzle: "You can open me and close me, and look at the street through me. I am made of glass. What am I?", items: [["🪟", "a window", "window"]] },
  { mark: "❤️", name: "house with the heart", at: [4, 3], puzzle: "The more you take, the more you leave behind you when you walk. What are they?", items: [["👣", "footsteps", "footsteps|steps|footprints"]] }
].map((h, i) => ({ ...h, id: "house" + i, house: true, sign: "Welcome home", pic: "🏠", color: ["#a8323a", "#3b5fa8", "#2f7d6b", "#5a468c", "#b9782a", "#b5476b"][i], keeper: "owner" }));
const readKey = (text, h) => { /* the answer to a puzzle: ok, spell or again */
  const words = plain(text).split(" "), keys = h.items[0][2].split("|").map(k => k.split(" ").pop());
  if (keys.some(k => words.some(w => same(w, k)))) return "ok";
  return words.some(w => w.length > 3 && far(w, keys[0]) <= (keys[0].length > 5 ? 2 : 1)) ? "spell" : "again";
};
