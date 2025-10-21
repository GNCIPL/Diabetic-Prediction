export class MarkovGenerator {
  private model: Map<string, Map<string, number>>;
  private order: number;

  constructor(order = 2) {
    this.model = new Map();
    this.order = order;
  }

  train(corpus: string[]): void {
    for (const text of corpus) {
      const tokens = this.tokenize(text);
      for (let i = 0; i < tokens.length - this.order; i += 1) {
        const state = tokens.slice(i, i + this.order).join(' ');
        const next = tokens[i + this.order];
        const nextMap = this.model.get(state) ?? new Map();
        nextMap.set(next, (nextMap.get(next) ?? 0) + 1);
        this.model.set(state, nextMap);
      }
    }
  }

  generate({ maxTokens = 80, seed }: { maxTokens?: number; seed?: string } = {}): string {
    const states = Array.from(this.model.keys());
    if (states.length === 0) return '';
    let current = seed && this.model.has(seed) ? seed : states[Math.floor(Math.random() * states.length)];
    const generated: string[] = current.split(' ');

    while (generated.length < maxTokens) {
      const state = generated.slice(-this.order).join(' ');
      const nextMap = this.model.get(state);
      if (!nextMap) break;
      const next = this.weightedPick(nextMap);
      generated.push(next);
    }

    return this.postProcess(generated.join(' '));
  }

  private weightedPick(map: Map<string, number>): string {
    const entries = Array.from(map.entries());
    const total = entries.reduce((sum, [_k, v]) => sum + v, 0);
    let r = Math.random() * total;
    for (const [token, weight] of entries) {
      r -= weight;
      if (r <= 0) return token;
    }
    return entries[entries.length - 1][0];
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  private postProcess(text: string): string {
    // Naive sentence casing
    const sentence = text.replace(/\s+/g, ' ').trim();
    return sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.';
  }
}
