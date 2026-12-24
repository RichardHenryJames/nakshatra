/** A question asked before the person had a profile, answered by the Ask screen once they do. */
let pending: string | null = null;

export function holdQuestion(question: string): void {
  pending = question;
}

export function takeQuestion(): string | null {
  const question = pending;
  pending = null;
  return question;
}
