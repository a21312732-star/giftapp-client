const ctx = require.context("../../assets/market", false, /\.png$/);

export interface Prize {
  id: string;
  name: string;
  price: number;
  image: string;
}

// name, price in stars (from the market screenshots)
const raw: Array<[string, number]> = [
  ["Resistance Dog · Resisted", 60000],
  ["Resistance Dog · Shinobi", 45000],
  ["Resistance Dog · Vandal", 30000],
  ["Loot Bag · Reptile Noir", 20000],
  ["Artisan Brick · Molten Core", 15000],
  ["Swiss Watch · Bruce Wayne", 12000],
  ["Swiss Watch · DeLorean", 9000],
  ["Bonded Ring · Black Hole", 7000],
  ["Sharp Tongue · Cold Bite", 5500],
  ["Signet Ring · Obsidian", 4000],
  ["Genie Lamp · Eternal Smoke", 3000],
  ["Genie Lamp · Dark Silver", 2200],
  ["Khabib’s Papakha · Buffalo", 1500],
  ["Top Hat · Grey Gatsby", 1000],
  ["Jelly Bunny · Jevil", 800],
  ["Myth Mask · Ghostface", 650],
  ["Myth Mask · Enderman", 500],
  ["Input Key · Ban Hammer", 400],
  ["Bunny Muffin · Photonegative", 300],
  ["Evil Eye · 8 Ball", 200],
  ["Genie Lamp", 2827],
  ["Crystal", 10858],
  ["Black Cat", 20753],
  ["Green Ball", 5453],
  ["Voodoo Doll", 3277],
  ["Gold Watch", 4675],
  ["Jeep", 6361],
  ["Pink Helmet", 3141],
  ["Skull", 2397],
  ["Gems", 6207],
  ["Gold Ring", 2185],
  ["Lips", 3791],
  ["Gem Ring", 5423],
  ["Rose Dome", 2249],
  ["Pink Heels", 1671],
  ["Love Potion", 1285],
  ["Ring Box", 2827],
  ["Heart Lock", 1831],
  ["Spider Heart", 1473],
  ["Boxing Gloves", 639],
  ["Pumpkin", 961],
  ["Lipstick", 1285],
  ["Chocolate Box", 736],
  ["Candle", 450],
  ["Bells", 829],
  ["Star", 771],
  ["Horse", 11437],
  ["Crystal Ball", 1028],
  ["Egg", 2249],
  ["Top Hat", 765],
  ["Heart Box", 1003],
  ["Notebook", 450],
  ["Wreath", 450],
  ["Witch Hat", 469],
  ["Carrot", 540],
  ["Snow Globe", 597],
  ["Bow Tie", 475],
  ["Cauldron", 450],
  ["Santa Hat", 636],
  ["Cupcake", 707],
  ["2025", 440],
  ["Cocoa", 450],
  ["Sword", 643],
  ["Lollipop", 450],
  ["Gift Box", 450],
  ["Sakura", 852],
  ["Book", 450],
  ["Wreath", 450],
  ["Witch Hat", 469],
  ["B-Day Card", 450],
  ["Love Box", 693],
  ["Heart Badge", 1125],
  ["Dumplings", 758],
  ["Wine", 450],
  ["Peach", 678],
  ["UFC Gloves", 1433],
  ["Pot of Gold", 450],
  ["Egg", 450],
  ["Moon", 527],
  ["Cake", 450],
  ["Rocket", 450],
  ["Eye", 571],
  ["Gingerbread", 450],
  ["Jar", 450],
  ["Flowers", 513],
  ["Monkey", 647],
  ["Tamagotchi", 450],
  ["Bunny Basket", 469],
  ["Lightsaber", 511],
  ["Jester Hat", 450],
  ["Sausage", 1277],
  ["Sparkler", 450],
  ["Money", 450],
  ["Medal", 450],
  ["Heart Badge", 514],
  ["Book", 450],
  ["Candy Cane", 450],
  ["Key", 450],
  ["Gift Box", 449],
  ["Socks", 450],
  ["B-Day Card", 450],
  ["Snake", 450],
  ["Cake", 450],
  ["Cookie Heart", 450],
  ["Moon", 501],
  ["Lollipop", 450],
  ["Ice Cream", 450],
  ["Flamingo", 450],
  ["Backpack", 450],
  ["Chips", 485],
  ["Poop", 450],
  ["2025", 439],
  ["Sundae", 430],
  ["Gnome", 438],
  ["Diamond", 100],
  ["Champagne", 50],
  ["Torch", 450],
  ["Ice Cream", 450],
  ["Mask", 668],
  ["Statue", 475],
  ["Dino", 488],
  ["Noodles", 450],
  ["Lantern", 450],
  ["Heart", 15],
  ["Bear", 15],
  ["Gift", 25],
  ["Rose", 25],
  ["Cake", 50],
  ["Bouquet", 50],
  ["Rocket", 50],
  ["Trophy", 100],
  ["Ring", 100],];

export const prizes: Prize[] = raw
  .map(([name, price], index) => {
    const id = String(index).padStart(3, "0");
    return { id, name, price, image: ctx(`./${id}.png`) as string };
  })
  .filter((prize) => !["Silver Hat", "RIP Tombstone"].includes(prize.name));

const ranges: Record<string, [number, number]> = {
  "promo-case": [0, 900],
  "farm-case": [0, 1300],
  "flex-case": [400, 2300],
  "fresh-case": [500, 3800],
  "regular-case": [800, 7000],
  "elite-case": [900, 12500],
  "pride-case": [1200, 23000],
  "vision-case": [2000, 37000],
  "star-case": [4000, 130000],
  "rgb-castle-case": [8000, 700000],
};

export const starName = (value: number) => {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return `${value} звезда`;
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
    return `${value} звезды`;
  }
  return `${value} звёзд`;
};

export const starPrizes: Prize[] = [
  1, 2, 3, 4, 5, 7, 10, 20, 40, 50, 100, 200, 300, 450, 500, 700, 1000,
]
  .sort((a, b) => b - a)
  .map((value) => ({
    id: `star_${value}`,
    name: starName(value),
    price: value,
    image: ctx("./star.png") as string,
  }));

export const poolFor = (slug: string): Prize[] => {
  const range = ranges[slug];
  if (!range) return [];
  const [min, max] = range;
  const items = prizes
    .filter((prize) => prize.price >= min && prize.price <= max)
    .sort((a, b) => b.price - a.price)
    .slice(0, 10);
  return [...items, ...starPrizes];
};
