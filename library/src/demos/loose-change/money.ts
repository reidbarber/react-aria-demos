/** What there is to pay with, from the most to the least, in cents. Coins have a size, next to a bill's width. */
const MONEY = [
  {cents: 10000, text: '100'},
  {cents: 5000, text: '50'},
  {cents: 2000, text: '20'},
  {cents: 1000, text: '10'},
  {cents: 500, text: '5'},
  {cents: 100, text: '1'},
  {cents: 25, text: '25¢', radius: 0.15, color: '#d9dde0'},
  {cents: 10, text: '10¢', radius: 0.11, color: '#d9dde0'},
  {cents: 5, text: '5¢', radius: 0.13, color: '#d9dde0'},
  {cents: 1, text: '1¢', radius: 0.118, color: '#e08a4e'}
] as const;
export type Money = (typeof MONEY)[number];

/** The fewest bills and coins that make exactly this much. */
export function changeFor(cents: number) {
  return MONEY.flatMap(money => {
    let count = Math.floor(cents / money.cents);
    cents -= count * money.cents;
    return Array.from({length: count}, () => money);
  });
}
