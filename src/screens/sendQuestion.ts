import type { Dispatch } from 'react';
import { askCloud, type CloudTurn } from '../ai/cloud';
import type { Place } from '../astro/chart';
import { answerQuestion, answerToText, type Answer, type Lang } from '../oracle/engine';
import { detectSafety } from '../oracle/intent';
import type { ChatMessage, Profile } from '../state/model';
import { kundliOf, type Action } from '../state/store';

interface Request {
  question: string;
  profile: Profile;
  place: Place;
  lang: Lang;
  history: ChatMessage[];
  useCloud: boolean;
  dispatch: Dispatch<Action>;
  onWaiting: (waiting: boolean) => void;
}

/** Records the question, answers it on-device (or via cloud AI when enabled) and records the answer. */
export async function sendQuestion({ question, profile, place, lang, history, useCloud, dispatch, onWaiting }: Request): Promise<void> {
  const add = (message: ChatMessage) => dispatch({ type: 'addMessage', profileId: profile.id, message });
  const questionId = crypto.randomUUID();
  add({ id: questionId, role: 'user', text: question, at: Date.now() });

  const kundli = kundliOf(profile);
  const previous = [...history].reverse().find((m) => m.answer)?.answer;
  const local = answerQuestion(question, {
    kundli, name: profile.name.split(' ')[0], place, now: Date.now(), lang,
    previousTopic: previous?.topic, afterCrisis: previous?.crisis,
  });
  let message: ChatMessage = {
    id: crypto.randomUUID(), role: 'assistant', at: Date.now(), answer: local, source: 'builtin', replyTo: questionId,
  };

  // Safety and age-limit replies always come from the app itself, never from a remote model.
  if (useCloud && !local.guarded) {
    onWaiting(true);
    try {
      const reply = await askCloud(question, cloudHistory(history), kundli, local.lang);
      const answer: Answer = {
        topic: local.topic, lang: local.lang, title: '', paragraphs: reply.split(/\n+/).filter(Boolean),
        why: local.why, suggestions: local.suggestions,
      };
      message = { ...message, source: 'cloud', answer };
    } catch {
      message = { ...message, cloudFailed: true };
    } finally {
      onWaiting(false);
    }
  }
  add(message);
}

/** Recent turns for the model, leaving out sensitive messages and the app's safety replies. */
export function cloudHistory(history: ChatMessage[]): CloudTurn[] {
  return history
    .filter((m) => (m.role === 'user' ? !detectSafety(m.text!) : !m.answer!.guarded && !m.answer!.crisis))
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.text ?? answerToText(m.answer!) }));
}
