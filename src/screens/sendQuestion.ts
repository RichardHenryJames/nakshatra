import type { Dispatch } from 'react';
import { CloudLimitError, askCloud, cloudAvailable, cloudReady, type CloudTurn } from '../ai/cloud';
import { chartContext } from '../ai/context';
import type { Place } from '../astro/chart';
import { TOPIC_CONFIG, answerQuestion, answerToText, offTopicAnswer, type Answer, type Lang } from '../oracle/engine';
import { detectSafety, isOffTopic } from '../oracle/intent';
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

/** Records the question, answers it on-device (or with AI when enabled) and records the answer. */export async function sendQuestion({ question, profile, place, lang, history, useCloud, dispatch, onWaiting }: Request): Promise<void> {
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

  // Safety, age-limit and off-topic replies always come from the app itself, never from a remote model.
  if (useCloud && cloudAvailable && !local.guarded) {
    const topic = cloudTopic(local, previous);
    onWaiting(true);
    try {
      // Without keys or a connection, the on-device answer stands without a notice.
      const reply = await cloudReady()
        ? await askCloud(question, local.lang, cloudHistory(history), chartContext(profile, kundli, place, topic, Date.now()))
        : null;
      if (reply && 'offTopic' in reply) message = { ...message, answer: offTopicAnswer(local.lang) };
      else if (reply && 'answer' in reply) {
        // The AI's answer carries its own dates, so the built-in windows are left out to avoid two timelines.
        const answer: Answer = {
          topic, lang: local.lang, title: '', paragraphs: reply.answer.split(/\n+/).filter(Boolean),
          why: local.why, suggestions: reply.followups?.length ? reply.followups : local.suggestions,
        };
        message = { ...message, source: 'cloud', answer };
      }
    } catch (error) {
      message = { ...message, cloudFailed: true, cloudLimit: error instanceof CloudLimitError || undefined };
    } finally {
      onWaiting(false);
    }
  }
  add(message);
}

/** A short reply ("studying") to the AI's question keeps the last topic, so the AI still gets that part of the chart. */
export function cloudTopic(answer: Answer, previous?: Answer): Answer['topic'] {
  return answer.topic === 'unclear' && previous && !previous.guarded && previous.topic in TOPIC_CONFIG ? previous.topic : answer.topic;
}

/** Recent turns for the model, without sensitive or off-topic messages, safety replies or anything naming the person. */
export function cloudHistory(history: ChatMessage[]): CloudTurn[] {
  // A message the app answered with care (a crisis check-in, say) stays on the device with its reply.
  const careful = new Set(history.filter((m) => m.answer?.guarded || m.answer?.crisis).map((m) => m.replyTo));
  return history
    // Greetings are only hellos, and they use the person's name; so does the title of the "your nature" answer.
    .filter((m) => (m.role === 'user'
      ? !careful.has(m.id) && !detectSafety(m.text!) && !isOffTopic(m.text!)
      : !m.answer!.guarded && !m.answer!.crisis && m.answer!.topic !== 'greeting'))
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.text ?? answerToText(m.answer!.topic === 'self' ? { ...m.answer!, title: '' } : m.answer!) }));
}
