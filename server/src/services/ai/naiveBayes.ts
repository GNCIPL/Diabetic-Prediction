export type LabeledText = { label: 'phish' | 'legit'; text: string };

export class NaiveBayesClassifier {
  private vocabulary: Map<string, { phish: number; legit: number }>; 
  private totals: { phish: number; legit: number };
  private trained: boolean;

  constructor() {
    this.vocabulary = new Map();
    this.totals = { phish: 0, legit: 0 };
    this.trained = false;
  }

  train(data: LabeledText[]): void {
    for (const { label, text } of data) {
      const tokens = this.tokenize(text);
      for (const token of tokens) {
        const stats = this.vocabulary.get(token) ?? { phish: 0, legit: 0 };
        stats[label] += 1;
        this.vocabulary.set(token, stats);
      }
      this.totals[label] += tokens.length;
    }
    this.trained = true;
  }

  score(text: string): { phishingProbability: number; features: Array<{ token: string; weight: number }> } {
    if (!this.trained) {
      return { phishingProbability: 0.5, features: [] };
    }
    const tokens = this.tokenize(text);
    let logPhish = 0;
    let logLegit = 0;
    const features: Array<{ token: string; weight: number }> = [];

    for (const token of tokens) {
      const stats = this.vocabulary.get(token) ?? { phish: 1, legit: 1 }; // Laplace smoothing
      const pPhish = stats.phish / (this.totals.phish + 2);
      const pLegit = stats.legit / (this.totals.legit + 2);
      const weight = Math.log((pPhish + 1e-9) / (pLegit + 1e-9));
      logPhish += Math.log(pPhish + 1e-9);
      logLegit += Math.log(pLegit + 1e-9);
      features.push({ token, weight });
    }

    const phishingProbability = 1 / (1 + Math.exp(logLegit - logPhish));
    return { phishingProbability, features: features.slice(0, 20) };
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 500);
  }
}
