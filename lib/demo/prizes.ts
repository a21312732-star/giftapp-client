import { casesData, type CasePrize } from "./casesData";

export type Prize = CasePrize;

// Every NFT/Telegram gift that appears in at least one case.
export const prizes: Prize[] = [
  ...new Map(
    casesData
      .flatMap((item) => item.prizes)
      .map((prize) => [prize.id, prize])
  ).values(),
];

export const starPrizes: Prize[] = [];

export const poolFor = (slug: string): Prize[] =>
  casesData.find((item) => item.slug === slug)?.prizes ?? [];

export const starName = (value: number) => {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return `${value} звезда`;
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
    return `${value} звезды`;
  }
  return `${value} звёзд`;
};
