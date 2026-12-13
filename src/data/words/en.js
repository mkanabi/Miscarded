// English word pairs. Each pair should be *close but different*: the MisCarded
// shouldn't be able to tell right away that their word is the odd one.
const en = [
  {
    id: 'food',
    emoji: '🍔',
    name: 'Food & Drink',
    pairs: [
      ['Coffee', 'Tea'], ['Pizza', 'Burger'], ['Pepsi', 'Coca-Cola'], ['Ice cream', 'Cake'],
      ['Rice', 'Pasta'], ['Kebab', 'Shawarma'], ['Chocolate', 'Candy'], ['Milk', 'Yogurt'],
      ['Honey', 'Jam'], ['Breakfast', 'Dinner'], ['Watermelon', 'Melon'], ['Orange', 'Mandarin'],
      ['Chips', 'Popcorn'], ['Soup', 'Stew'], ['Falafel', 'Hummus'], ['Lemon', 'Lime'],
    ],
  },
  {
    id: 'animals',
    emoji: '🐾',
    name: 'Animals',
    pairs: [
      ['Lion', 'Tiger'], ['Dog', 'Wolf'], ['Horse', 'Donkey'], ['Shark', 'Dolphin'],
      ['Eagle', 'Falcon'], ['Bee', 'Wasp'], ['Chicken', 'Duck'], ['Sheep', 'Goat'],
      ['Monkey', 'Gorilla'], ['Frog', 'Turtle'], ['Elephant', 'Rhino'], ['Mouse', 'Hamster'],
      ['Camel', 'Giraffe'], ['Spider', 'Scorpion'], ['Bear', 'Panda'], ['Cow', 'Buffalo'],
    ],
  },
  {
    id: 'home',
    emoji: '🏠',
    name: 'Around the House',
    pairs: [
      ['Sofa', 'Bed'], ['Fridge', 'Oven'], ['Pillow', 'Blanket'], ['Mirror', 'Window'],
      ['Spoon', 'Fork'], ['Toothbrush', 'Comb'], ['Shampoo', 'Soap'], ['Washing machine', 'Dishwasher'],
      ['Lamp', 'Candle'], ['Chair', 'Table'], ['Carpet', 'Curtain'], ['Key', 'Lock'],
      ['Clock', 'Calendar'], ['Kettle', 'Teapot'], ['Towel', 'Bathrobe'],
    ],
  },
  {
    id: 'places',
    emoji: '📍',
    name: 'Places',
    pairs: [
      ['Beach', 'Swimming pool'], ['Hospital', 'Pharmacy'], ['School', 'University'], ['Mall', 'Bazaar'],
      ['Airport', 'Train station'], ['Cinema', 'Theater'], ['Restaurant', 'Café'], ['Library', 'Bookstore'],
      ['Gym', 'Stadium'], ['Zoo', 'Farm'], ['Hotel', 'Apartment'], ['Park', 'Garden'],
      ['Bank', 'Post office'], ['Barbershop', 'Beauty salon'],
    ],
  },
  {
    id: 'jobs',
    emoji: '💼',
    name: 'Jobs',
    pairs: [
      ['Doctor', 'Nurse'], ['Teacher', 'Professor'], ['Police officer', 'Soldier'], ['Chef', 'Baker'],
      ['Pilot', 'Ship captain'], ['Firefighter', 'Traffic police'], ['Lawyer', 'Judge'], ['Dentist', 'Barber'],
      ['Photographer', 'Painter'], ['Singer', 'Actor'], ['Farmer', 'Gardener'], ['Taxi driver', 'Bus driver'],
      ['Plumber', 'Electrician'], ['Engineer', 'Builder'], ['YouTuber', 'TV presenter'], ['Mechanic', 'Carpenter'],
    ],
  },
  {
    id: 'sports',
    emoji: '⚽',
    name: 'Sports & Games',
    pairs: [
      ['Football', 'Handball'], ['Tennis', 'Badminton'], ['Chess', 'Dominoes'], ['Boxing', 'Wrestling'],
      ['Volleyball', 'Basketball'], ['Running', 'Cycling'], ['Bowling', 'Billiards'], ['PlayStation', 'Xbox'],
      ['Card games', 'Backgammon'], ['Karate', 'Judo'], ['Gym', 'Yoga'], ['Darts', 'Archery'],
      ['Skiing', 'Ice skating'], ['Swimming', 'Diving'],
    ],
  },
  {
    id: 'screen',
    emoji: '🎬',
    name: 'Movies & Shows',
    pairs: [
      ['Batman', 'Superman'], ['Harry Potter', 'The Lord of the Rings'], ['Titanic', 'Avatar'],
      ['Tom and Jerry', 'SpongeBob'], ['Spider-Man', 'Iron Man'], ['Frozen', 'Moana'],
      ['Squid Game', 'Money Heist'], ['Game of Thrones', 'Vikings'], ['Mr. Bean', 'Charlie Chaplin'],
      ['Shrek', 'Ice Age'], ['The Lion King', 'The Jungle Book'], ['Joker', 'Thanos'],
      ['Fast & Furious', 'Transformers'], ['Toy Story', 'Cars'],
    ],
  },
  {
    id: 'tech',
    emoji: '📱',
    name: 'Tech & Apps',
    pairs: [
      ['Instagram', 'TikTok'], ['WhatsApp', 'Telegram'], ['YouTube', 'Netflix'], ['iPhone', 'Samsung'],
      ['Google', 'Wikipedia'], ['Laptop', 'Tablet'], ['Headphones', 'Speaker'], ['Facebook', 'Snapchat'],
      ['Charger', 'Power bank'], ['Selfie', 'Video call'], ['Email', 'SMS'], ['Wi-Fi', 'Bluetooth'],
      ['Keyboard', 'Remote control'],
    ],
  },
  {
    id: 'life',
    emoji: '🎉',
    name: 'Life & Events',
    pairs: [
      ['Wedding', 'Engagement'], ['Birthday', 'Graduation'], ['Picnic', 'Road trip'], ['Vacation', 'Weekend'],
      ['First date', 'Job interview'], ['Exam', 'Homework'], ['Haircut', 'Shave'], ['Movie night', 'Game night'],
      ['Fasting', 'Diet'], ['Nap', 'Night sleep'], ['Moving house', 'Renovation'], ['Shopping', 'Window shopping'],
    ],
  },
  {
    id: 'famous',
    emoji: '⭐',
    name: 'Famous People & Characters',
    pairs: [
      ['Messi', 'Ronaldo'], ['Mbappé', 'Neymar'], ['Einstein', 'Newton'], ['Michael Jackson', 'Elvis Presley'],
      ['Shakira', 'Jennifer Lopez'], ['Elon Musk', 'Bill Gates'], ['Mickey Mouse', 'Bugs Bunny'],
      ['Sherlock Holmes', 'James Bond'], ['Aladdin', 'Sinbad'], ['Leonardo da Vinci', 'Picasso'],
      ['Mike Tyson', 'Muhammad Ali'], ['Taylor Swift', 'Ariana Grande'], ['Tom Cruise', 'Brad Pitt'],
    ],
  },
  {
    id: 'world',
    emoji: '🌍',
    name: 'Countries & Cities',
    pairs: [
      ['Paris', 'London'], ['Dubai', 'Istanbul'], ['Japan', 'China'], ['Egypt', 'Morocco'],
      ['Italy', 'Spain'], ['New York', 'Los Angeles'], ['Brazil', 'Argentina'], ['Germany', 'Austria'],
      ['Australia', 'New Zealand'], ['Switzerland', 'Sweden'], ['Mexico', 'Colombia'], ['Iceland', 'Greenland'],
    ],
  },
  {
    id: 'kurdistan',
    emoji: '☀️',
    name: 'Kurdistan',
    pairs: [
      ['Erbil', 'Sulaymaniyah'], ['Duhok', 'Zakho'], ['Dolma', 'Biryani'], ['Kubba', 'Kofta'],
      ['Kebab', 'Tikka'], ['Newroz', 'Eid'], ['Halparke', 'Dabke'], ['Tea', 'Mastaw'],
      ['Shivan Perwer', 'Hesen Zîrek'], ['Gali Ali Beg', 'Bekhal'], ['Kulicha', 'Baklava'],
      ['Mount Korek', 'Mount Safeen'],
    ],
  },
  {
    id: 'nature',
    emoji: '🌦️',
    name: 'Nature & Weather',
    pairs: [
      ['Rain', 'Snow'], ['Sun', 'Moon'], ['Mountain', 'Volcano'], ['River', 'Lake'],
      ['Forest', 'Jungle'], ['Thunder', 'Lightning'], ['Rainbow', 'Sunset'], ['Rose', 'Tulip'],
      ['Palm tree', 'Pine tree'], ['Tornado', 'Earthquake'], ['Cloud', 'Fog'], ['Waterfall', 'Fountain'],
      ['Spring', 'Autumn'], ['Star', 'Planet'],
    ],
  },
  {
    id: 'school',
    emoji: '🎒',
    name: 'School & Office',
    pairs: [
      ['Pen', 'Pencil'], ['Notebook', 'Textbook'], ['Eraser', 'Sharpener'], ['Backpack', 'Handbag'],
      ['Math', 'Physics'], ['History', 'Geography'], ['Whiteboard', 'Projector'], ['Stapler', 'Paper clip'],
      ['Recess', 'Lunch break'], ['Principal', 'Manager'], ['Printer', 'Scanner'], ['Ruler', 'Calculator'],
    ],
  },
];

export default en;
