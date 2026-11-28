import {
  Gift,
  PaymentStatus,
  Transaction,
  TransactionType,
  User,
} from "@/types/types";
import { DEMO_USER_ID } from "@/lib/telegram";
import WebApp from "@/lib/telegram";
import teddyImg from "@/assets/gifts/teddy.png";
import heartImg from "@/assets/gifts/heart.png";
import lucky_starImg from "@/assets/gifts/lucky-star.png";
import birthday_cakeImg from "@/assets/gifts/birthday-cake.png";
import rocketImg from "@/assets/gifts/rocket.png";
import bouquetImg from "@/assets/gifts/bouquet.png";
import love_potionImg from "@/assets/gifts/love-potion.png";
import crystal_ballImg from "@/assets/gifts/crystal-ball.png";
import snow_globeImg from "@/assets/gifts/snow-globe.png";
import golden_ringImg from "@/assets/gifts/golden-ring.png";
import handbagImg from "@/assets/gifts/handbag.png";
import trophyImg from "@/assets/gifts/trophy.png";
import perfumeImg from "@/assets/gifts/perfume.png";
import top_hatImg from "@/assets/gifts/top-hat.png";
import bow_tieImg from "@/assets/gifts/bow-tie.png";
import cloverImg from "@/assets/gifts/clover.png";
import pot_of_goldImg from "@/assets/gifts/pot-of-gold.png";
import roseImg from "@/assets/gifts/rose.png";
import lollipopImg from "@/assets/gifts/lollipop.png";
import diamondImg from "@/assets/gifts/diamond.png";
import teddy_bearCaseImg from "@/assets/cases/teddy-bear.png";
import heartCaseImg from "@/assets/cases/heart.png";
import lucky_starCaseImg from "@/assets/cases/lucky-star.png";
import birthday_cakeCaseImg from "@/assets/cases/birthday-cake.png";
import rocketCaseImg from "@/assets/cases/rocket.png";
import bouquetCaseImg from "@/assets/cases/bouquet.png";
import love_potionCaseImg from "@/assets/cases/love-potion.png";
import crystal_ballCaseImg from "@/assets/cases/crystal-ball.png";
import snow_globeCaseImg from "@/assets/cases/snow-globe.png";
import golden_ringCaseImg from "@/assets/cases/golden-ring.png";
import handbagCaseImg from "@/assets/cases/handbag.png";
import trophyCaseImg from "@/assets/cases/trophy.png";
import perfumeCaseImg from "@/assets/cases/perfume.png";
import top_hatCaseImg from "@/assets/cases/top-hat.png";
import bow_tieCaseImg from "@/assets/cases/bow-tie.png";
import cloverCaseImg from "@/assets/cases/clover.png";
import pot_of_goldCaseImg from "@/assets/cases/pot-of-gold.png";
import roseCaseImg from "@/assets/cases/rose.png";
import lollipopCaseImg from "@/assets/cases/lollipop.png";
import diamondCaseImg from "@/assets/cases/diamond.png";

/**
 * Deterministic demo data used when the app runs outside Telegram
 * (the original backend at giftapi.noaccess.xyz is no longer available).
 */

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const daysAgo = (days: number, hours = 0) =>
  new Date(NOW - days * DAY - hours * 60 * 60 * 1000);

export const gifts: Gift[] = [
  {
    id: "gift_teddy",
    name: "Teddy Bear",
    slug: "teddy-bear",
    price: 5,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 25,
    sold: 11,
    color: "#e0a86a",
    image: teddyImg,
    caseImage: teddy_bearCaseImg,
  },
  {
    id: "gift_heart",
    name: "Heart",
    slug: "heart",
    price: 8,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 62,
    sold: 35,
    color: "#ec5b7a",
    image: heartImg,
    caseImage: heartCaseImg,
  },
  {
    id: "gift_lucky_star",
    name: "Lucky Star",
    slug: "lucky-star",
    price: 10,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 99,
    sold: 70,
    color: "#f2c94c",
    image: lucky_starImg,
    caseImage: lucky_starCaseImg,
  },
  {
    id: "gift_birthday_cake",
    name: "Birthday Cake",
    slug: "birthday-cake",
    price: 12,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 136,
    sold: 114,
    color: "#f2994a",
    image: birthday_cakeImg,
    caseImage: birthday_cakeCaseImg,
  },
  {
    id: "gift_rocket",
    name: "Rocket",
    slug: "rocket",
    price: 15,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 173,
    sold: 81,
    color: "#5b8def",
    image: rocketImg,
    caseImage: rocketCaseImg,
  },
  {
    id: "gift_bouquet",
    name: "Bouquet",
    slug: "bouquet",
    price: 20,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 210,
    sold: 126,
    color: "#8f6ee6",
    image: bouquetImg,
    caseImage: bouquetCaseImg,
  },
  {
    id: "gift_love_potion",
    name: "Love Potion",
    slug: "love-potion",
    price: 25,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 247,
    sold: 180,
    color: "#f2547d",
    image: love_potionImg,
    caseImage: love_potionCaseImg,
  },
  {
    id: "gift_crystal_ball",
    name: "Crystal Ball",
    slug: "crystal-ball",
    price: 30,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 284,
    sold: 244,
    color: "#56ccf2",
    image: crystal_ballImg,
    caseImage: crystal_ballCaseImg,
  },
  {
    id: "gift_snow_globe",
    name: "Snow Globe",
    slug: "snow-globe",
    price: 35,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 321,
    sold: 157,
    color: "#dbe6f2",
    image: snow_globeImg,
    caseImage: snow_globeCaseImg,
  },
  {
    id: "gift_golden_ring",
    name: "Golden Ring",
    slug: "golden-ring",
    price: 50,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 358,
    sold: 221,
    color: "#f2b01e",
    image: golden_ringImg,
    caseImage: golden_ringCaseImg,
  },
  {
    id: "gift_handbag",
    name: "Handbag",
    slug: "handbag",
    price: 75,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 395,
    sold: 296,
    color: "#f2994a",
    image: handbagImg,
    caseImage: handbagCaseImg,
  },
  {
    id: "gift_trophy",
    name: "Trophy",
    slug: "trophy",
    price: 150,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 432,
    sold: 380,
    color: "#f2c94c",
    image: trophyImg,
    caseImage: trophyCaseImg,
  },
  {
    id: "gift_perfume",
    name: "Perfume",
    slug: "perfume",
    price: 200,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 469,
    sold: 239,
    color: "#f2a3c0",
    image: perfumeImg,
    caseImage: perfumeCaseImg,
  },
  {
    id: "gift_top_hat",
    name: "Top Hat",
    slug: "top-hat",
    price: 250,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 506,
    sold: 323,
    color: "#6b7a8f",
    image: top_hatImg,
    caseImage: top_hatCaseImg,
  },
  {
    id: "gift_bow_tie",
    name: "Bow Tie",
    slug: "bow-tie",
    price: 300,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 543,
    sold: 418,
    color: "#5b6ee0",
    image: bow_tieImg,
    caseImage: bow_tieCaseImg,
  },
  {
    id: "gift_clover",
    name: "Clover",
    slug: "clover",
    price: 500,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 580,
    sold: 522,
    color: "#6fcf97",
    image: cloverImg,
    caseImage: cloverCaseImg,
  },
  {
    id: "gift_pot_of_gold",
    name: "Pot of Gold",
    slug: "pot-of-gold",
    price: 1000,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 617,
    sold: 327,
    color: "#f2c94c",
    image: pot_of_goldImg,
    caseImage: pot_of_goldCaseImg,
  },
  {
    id: "gift_rose",
    name: "Rose",
    slug: "rose",
    price: 2000,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 654,
    sold: 431,
    color: "#ec5b7a",
    image: roseImg,
    caseImage: roseCaseImg,
  },
  {
    id: "gift_lollipop",
    name: "Lollipop",
    slug: "lollipop",
    price: 3000,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 691,
    sold: 545,
    color: "#f277c9",
    image: lollipopImg,
    caseImage: lollipopCaseImg,
  },
  {
    id: "gift_diamond",
    name: "Diamond",
    slug: "diamond",
    price: 5000,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 728,
    sold: 669,
    color: "#56ccf2",
    image: diamondImg,
    caseImage: diamondCaseImg,
  },
];

interface PersonSeed {
  id: number;
  first: string;
  last?: string;
  username?: string;
  premium?: boolean;
  gifts: number;
}

const people: PersonSeed[] = [
  { id: DEMO_USER_ID, first: "Alex", last: "Demo", username: "gifter_demo", premium: true, gifts: 34 },
  { id: 500100001, first: "Mira", last: "Volkova", username: "mira_v", premium: true, gifts: 212 },
  { id: 500100002, first: "Daniel", last: "Kerr", username: "dkerr", gifts: 187 },
  { id: 500100003, first: "Sofia", last: "Marchetti", username: "sofiam", premium: true, gifts: 164 },
  { id: 500100004, first: "Timur", last: "Akhmetov", username: "timur_a", gifts: 141 },
  { id: 500100005, first: "Nina", last: "Petrova", username: "ninap", gifts: 128 },
  { id: 500100006, first: "Oscar", last: "Lindqvist", username: "oscarl", premium: true, gifts: 117 },
  { id: 500100007, first: "Polina", last: "Sokolova", username: "polly_s", gifts: 102 },
  { id: 500100008, first: "Hugo", last: "Bernard", username: "hugob", gifts: 96 },
  { id: 500100009, first: "Aisha", last: "Rahman", username: "aishar", premium: true, gifts: 88 },
  { id: 500100010, first: "Kirill", last: "Morozov", username: "kmoroz", gifts: 74 },
  { id: 500100011, first: "Elena", last: "Costa", username: "elenac", gifts: 69 },
  { id: 500100012, first: "Marco", last: "Rossi", username: "marcor", gifts: 61 },
  { id: 500100013, first: "Anna", last: "Kovalenko", username: "annak", premium: true, gifts: 57 },
  { id: 500100014, first: "Leo", last: "Fischer", username: "leof", gifts: 48 },
  { id: 500100015, first: "Daria", last: "Belova", username: "dariab", gifts: 41 },
  { id: 500100016, first: "Ivan", last: "Serov", username: "ivans", gifts: 36 },
  { id: 500100017, first: "Yuki", last: "Tanaka", username: "yukit", premium: true, gifts: 29 },
  { id: 500100018, first: "Sara", last: "Nielsen", username: "saran", gifts: 22 },
  { id: 500100019, first: "Pavel", last: "Dvorak", username: "paveld", gifts: 17 },
];

const personById = new Map(people.map((p) => [p.id, p]));

const publicProfile = (seed: PersonSeed) => ({
  firstName: seed.first,
  lastName: seed.last,
  username: seed.username,
  totalGiftsCount: seed.gifts,
  isPremium: Boolean(seed.premium),
  telegramId: seed.id,
});

const makeTransaction = (
  index: number,
  gift: Gift,
  sender: PersonSeed,
  receiver: PersonSeed,
  event: TransactionType,
  days: number,
  status: Transaction["status"] = "COMPLETED"
): Transaction => ({
  id: `tx_${String(index).padStart(4, "0")}`,
  giftId: gift.id,
  gift,
  senderId: sender.id,
  receiverId: receiver.id,
  status,
  createdAt: daysAgo(days, index % 12),
  updatedAt: daysAgo(days, index % 12),
  paymentId: `demo-payment-${index}`,
  price: gift.price,
  currency: gift.currency,
  which: (index % gift.totalAvailable) + 1,
  sender: publicProfile(sender),
  receiver: publicProfile(receiver),
  event,
});

const demo = personById.get(DEMO_USER_ID)!;

const giftFeed: Transaction[] = Array.from({ length: 28 }, (_, i) => {
  const gift = gifts[i % gifts.length];
  const sender = people[(i * 3 + 2) % people.length];
  const receiver = people[(i * 5 + 4) % people.length];
  return makeTransaction(i + 1, gift, sender, receiver, TransactionType.RECEIVED, i * 0.6);
});

const demoTransactions: Transaction[] = Array.from({ length: 14 }, (_, i) => {
  const gift = gifts[(i * 2 + 1) % gifts.length];
  const other = people[(i * 4 + 3) % people.length];
  const event =
    i % 3 === 0
      ? TransactionType.RECEIVED
      : i % 3 === 1
      ? TransactionType.SENT
      : TransactionType.PURCHASED;
  const sender = event === TransactionType.RECEIVED ? other : demo;
  const receiver = event === TransactionType.SENT ? other : demo;
  return makeTransaction(100 + i, gift, sender, receiver, event, i, event === "PURCHASED" ? "COMPLETED" : "COMPLETED");
});

const demoGifts = demoTransactions.filter(
  (tx) => tx.receiverId === DEMO_USER_ID && tx.status === "COMPLETED"
);

const demoPendingGifts: Transaction[] = Array.from({ length: 3 }, (_, i) => {
  const gift = gifts[(i * 3 + 4) % gifts.length];
  const sender = people[(i * 6 + 5) % people.length];
  return makeTransaction(
    200 + i,
    gift,
    sender,
    demo,
    TransactionType.RECEIVED,
    i + 1,
    "PENDING"
  );
});

const makeUser = (seed: PersonSeed, rank?: number): User => {
  const own = seed.id === DEMO_USER_ID ? demoGifts : [];
  return {
    id: `user_${seed.id}`,
    telegramId: seed.id,
    username: seed.username ?? null,
    firstName: seed.first,
    lastName: seed.last,
    isPremium: Boolean(seed.premium),
    gifts: own,
    transactions: seed.id === DEMO_USER_ID ? demoTransactions : [],
    pendingGifts: seed.id === DEMO_USER_ID ? demoPendingGifts : [],
    totalGiftsCount: seed.gifts,
    createdAt: daysAgo(420),
    updatedAt: daysAgo(1),
    rank,
  };
};

export const leaderboardUsers: User[] = [...people]
  .sort((a, b) => b.gifts - a.gifts)
  .map((seed, index) => makeUser(seed, index + 1));

export const demoUser: User = leaderboardUsers.find(
  (user) => user.telegramId === DEMO_USER_ID
)!;

export const currentUserTransactions = demoTransactions;

export const findUser = (telegramId: number): User | undefined => {
  const known =
    leaderboardUsers.find((user) => user.telegramId === telegramId) ??
    (personById.has(telegramId)
      ? makeUser(personById.get(telegramId)!, undefined)
      : undefined);
  if (known) return known;

  // Real Telegram account opening the demo: keep its identity, demo stats.
  const tgUser = WebApp.initDataUnsafe?.user;
  return {
    ...demoUser,
    id: `user_${telegramId}`,
    telegramId,
    firstName: tgUser?.first_name || demoUser.firstName,
    lastName: tgUser?.last_name || demoUser.lastName,
    username: tgUser?.username ?? null,
    isPremium: Boolean(tgUser?.is_premium) || demoUser.isPremium,
    rank: undefined,
    gifts: demoGifts.map((tx) => ({ ...tx, receiverId: telegramId })),
    pendingGifts: demoPendingGifts.map((tx) => ({ ...tx, receiverId: telegramId })),
  };
};

export const findGift = (idOrSlug: string): Gift | undefined =>
  gifts.find((gift) => gift.id === idOrSlug || gift.slug === idOrSlug);

export const giftTransactions = (giftIdOrSlug: string): Transaction[] => {
  const gift = findGift(giftIdOrSlug);
  if (!gift) return [];
  return giftFeed.filter((tx) => tx.giftId === gift.id);
};

export const userGiftItems = (
  telegramId: number | undefined,
  pendingOnly: boolean
): Transaction[] => {
  const target = telegramId ?? DEMO_USER_ID;
  const isDemoOwner = target === DEMO_USER_ID;
  const isOtherDemoPerson = personById.has(target) && !isDemoOwner;
  if (isOtherDemoPerson) return [];

  return [...demoTransactions, ...demoPendingGifts]
    .filter((tx) => {
      if (tx.receiverId !== DEMO_USER_ID) return false;
      if (pendingOnly) return tx.status === "PENDING";
      return tx.status === "COMPLETED";
    })
    .map((tx) => ({ ...tx, receiverId: target }));
};

export const findTransaction = (id: string): Transaction | undefined =>
  [...demoTransactions, ...giftFeed].find((tx) => tx.id === id);

export const demoPaymentStatus: PaymentStatus = {
  status: "COMPLETED" as PaymentStatus["status"],
  amount: 15,
  createdAt: daysAgo(1),
  paidAt: daysAgo(1),
};
