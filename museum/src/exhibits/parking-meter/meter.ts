/** What one nickel buys, and the most the meter holds, in minutes. */
export const NICKEL = 15;
export const LIMIT = 60;

export const formatMinutes = (minutes: number) => `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
