import {
  Gift,
  PaymentStatus,
  Transaction,
  TransactionType,
  User,
} from "@/types/types";
import { DEMO_USER_ID } from "@/lib/telegram";
import WebApp from "@/lib/telegram";
import promo_caseCaseImg from "@/assets/cases-cropped/promo-case.png";
import promo_caseItemImg from "@/assets/gifts/teddy.png";
import farm_caseCaseImg from "@/assets/cases-cropped/farm-case.png";
import farm_caseItemImg from "@/assets/gifts/birthday-cake.png";
import flex_caseCaseImg from "@/assets/cases-cropped/flex-case.png";
import flex_caseItemImg from "@/assets/gifts/trophy.png";
import fresh_caseCaseImg from "@/assets/cases-cropped/fresh-case.png";
import fresh_caseItemImg from "@/assets/gifts/rose.png";
import regular_caseCaseImg from "@/assets/cases-cropped/regular-case.png";
import regular_caseItemImg from "@/assets/gifts/golden-ring.png";
import elite_caseCaseImg from "@/assets/cases-cropped/elite-case.png";
import elite_caseItemImg from "@/assets/gifts/top-hat.png";
import pride_caseCaseImg from "@/assets/cases-cropped/pride-case.png";
import pride_caseItemImg from "@/assets/gifts/pot-of-gold.png";
import vision_caseCaseImg from "@/assets/cases-cropped/vision-case.png";
import vision_caseItemImg from "@/assets/gifts/crystal-ball.png";
import star_caseCaseImg from "@/assets/cases-cropped/star-case.png";
import star_caseItemImg from "@/assets/gifts/lucky-star.png";
import rgb_castle_caseCaseImg from "@/assets/cases-cropped/rgb-castle-case.png";
import rgb_castle_caseItemImg from "@/assets/gifts/diamond.png";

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
    id: "gift_promo_case",
    name: "Promo Case",
    slug: "promo-case",
    price: 5,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 300,
    sold: 142,
    color: "#f2547d",
    image: promo_caseItemImg,
    caseImage: promo_caseCaseImg,
  },
  {
    id: "gift_farm_case",
    name: "Farm Case",
    slug: "farm-case",
    price: 15,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 250,
    sold: 96,
    color: "#f2b01e",
    image: farm_caseItemImg,
    caseImage: farm_caseCaseImg,
  },
  {
    id: "gift_flex_case",
    name: "Flex Case",
    slug: "flex-case",
    price: 25,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 200,
    sold: 74,
    color: "#8f6ee6",
    image: flex_caseItemImg,
    caseImage: flex_caseCaseImg,
  },
  {
    id: "gift_fresh_case",
    name: "Fresh Case",
    slug: "fresh-case",
    price: 50,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 150,
    sold: 51,
    color: "#6fcf97",
    image: fresh_caseItemImg,
    caseImage: fresh_caseCaseImg,
  },
  {
    id: "gift_regular_case",
    name: "Regular Case",
    slug: "regular-case",
    price: 99,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 120,
    sold: 47,
    color: "#8b97a5",
    image: regular_caseItemImg,
    caseImage: regular_caseCaseImg,
  },
  {
    id: "gift_elite_case",
    name: "Elite Case",
    slug: "elite-case",
    price: 99,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 120,
    sold: 38,
    color: "#f2c94c",
    image: elite_caseItemImg,
    caseImage: elite_caseCaseImg,
  },
  {
    id: "gift_pride_case",
    name: "Pride Case",
    slug: "pride-case",
    price: 99,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 120,
    sold: 29,
    color: "#dbe6f2",
    image: pride_caseItemImg,
    caseImage: pride_caseCaseImg,
  },
  {
    id: "gift_vision_case",
    name: "Vision Case",
    slug: "vision-case",
    price: 299,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 80,
    sold: 22,
    color: "#56ccf2",
    image: vision_caseItemImg,
    caseImage: vision_caseCaseImg,
  },
  {
    id: "gift_star_case",
    name: "Star Case",
    slug: "star-case",
    price: 299,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 80,
    sold: 19,
    color: "#f2c94c",
    image: star_caseItemImg,
    caseImage: star_caseCaseImg,
  },
  {
    id: "gift_rgb_castle_case",
    name: "RGB Castle Case",
    slug: "rgb-castle-case",
    price: 499,
    currency: "STARS",
    lottieID: "9bb4660fd33a9a1f04204dafbba1b44f",
    patternID: "2da562330154b75d2212a2554cd1f754",
    totalAvailable: 50,
    sold: 11,
    color: "#8f6ee6",
    image: rgb_castle_caseItemImg,
    caseImage: rgb_castle_caseCaseImg,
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
