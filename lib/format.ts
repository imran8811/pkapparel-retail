/** Display helpers shared by server and client components. */

const rupees = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** "Rs 2,450". Amounts are in paisa (rupees × 100). */
export function formatPrice(paisa: number): string {
  return `${paisa < 0 ? "-" : ""}Rs ${rupees.format(Math.abs(paisa) / 100)}`;
}

/** A name inside a sentence: "jeans pants", but "T-shirts" keeps its capital. */
export function inSentence(name: string): string {
  return /^\p{Lu}\p{Ll}/u.test(name) ? name.charAt(0).toLowerCase() + name.slice(1) : name;
}
