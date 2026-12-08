import type { AssistantAction } from "./protocol";

// Free-text questions are only safe to send once a request's age band and
// jurisdiction are actually verified - picking the Strategist band is not
// that verification, and no such check exists anywhere in this codebase
// yet. Until one does, every "question" action is refused here, ahead of
// parseRequest and answerLesson, so the protocol and the generate+review
// pipeline that would serve it stay intact and tested for when a real
// eligibility check is built, without ever being reachable today.
export function freeTextQuestionsAllowed(_action: AssistantAction): boolean {
  return false;
}
