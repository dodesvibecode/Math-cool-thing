import type { Solution } from './types';

/** What a phrase handler returns: not mine (null), a readable error, or a solution. */
export type PhraseResult = Solution | { error: string } | null;
export type PhraseHandler = (text: string) => PhraseResult;
