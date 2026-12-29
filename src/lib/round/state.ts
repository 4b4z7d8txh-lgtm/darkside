import type { Round, StoreState } from "@/lib/store/schema";
import type { Averages } from "./rules";

/** Changes to the rounds saved in the browser. Each returns a new state. */

type Change = (state: StoreState) => StoreState;

const edit =
  (id: string, change: (round: Round) => Round): Change =>
  (state) => ({
    ...state,
    rounds: state.rounds.map((round) => (round.id === id ? change(round) : round)),
  });

export const addRound =
  (round: Round): Change =>
  (state) => ({ ...state, rounds: [...state.rounds, round] });

/** Replies can arrive late. Once a round is closed, its count stays as it is. */
export const setAnswered = (id: string, answered: number): Change =>
  edit(id, (round) => (round.closed ? round : { ...round, answered }));

export const saveAverages = (
  id: string,
  result: { answered: number; averages: Averages },
  now: Date,
): Change =>
  edit(id, (round) => ({
    ...round,
    answered: result.answered,
    closed: { at: now.toISOString(), averages: result.averages },
  }));

/** Nothing is left on the server, so its key is of no use any more. */
export const forgetServer = (id: string): Change =>
  edit(id, (round) => ({ ...round, ownerKey: null }));

export const dropRound =
  (id: string): Change =>
  (state) => ({ ...state, rounds: state.rounds.filter((round) => round.id !== id) });

/** The server doesn't know the round any more. Averages that made it here in time stay. */
export const dropEnded =
  (id: string): Change =>
  (state) => ({
    ...state,
    rounds: state.rounds.filter((round) => round.id !== id || round.closed),
  });

/** Rounds that still have something on the server, with the only key to it. */
export const onServer = (state: StoreState): (Round & { ownerKey: string })[] =>
  state.rounds.filter((round): round is Round & { ownerKey: string } => round.ownerKey !== null);

export const openRound = (state: StoreState): Round | null =>
  state.rounds.findLast((round) => !round.closed) ?? null;

export type ClosedRound = Round & { closed: NonNullable<Round["closed"]> };

/** Newest first. */
export const closedRounds = (state: StoreState): ClosedRound[] =>
  state.rounds
    .filter((round): round is ClosedRound => round.closed !== null)
    .sort((a, b) => b.closed.at.localeCompare(a.closed.at));
