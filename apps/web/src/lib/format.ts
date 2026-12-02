export function formatMoneyUSD(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export const formatMoneyARS = formatMoneyUSD;

export function formatAction(action: string): string {
  return action.replace(/(B\d)|(\d[\d,]*)$/g, (match, bucket) => {
    if (bucket) return bucket;
    const cents = Number(match.replace(/,/g, ""));
    if (!Number.isFinite(cents)) return match;
    return formatMoneyUSD(cents);
  });
}
