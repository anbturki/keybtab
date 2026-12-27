const COMBINING_MARK = /[ً-ْ]/;
const CARD_LIMIT = 10;

export interface Cluster {
  text: string;
  start: number;
  end: number;
}

export function toClusters(text: string): Cluster[] {
  const clusters: Cluster[] = [];
  let position = 0;
  for (const char of Array.from(text)) {
    const last = clusters[clusters.length - 1];
    if (COMBINING_MARK.test(char) && last !== undefined) {
      last.text += char;
      last.end = position + char.length;
    } else {
      clusters.push({
        text: char,
        start: position,
        end: position + char.length,
      });
    }
    position += char.length;
  }
  return clusters;
}

export function isCardText(text: string): boolean {
  return !text.includes(" ") && toClusters(text).length <= CARD_LIMIT;
}
