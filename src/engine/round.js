import { drawNextCard } from "./deck.js";

export const OUTCOME_DELTAS = Object.freeze({
  correct: 1,
  pass: 0,
  taboo: -1
});

const OUTCOME_CYCLE = Object.freeze({
  correct: "pass",
  pass: "taboo",
  taboo: "correct"
});

export function formatTimer(remainingMs) {
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function summarizeRoundEvents(events = []) {
  let correct = 0;
  let pass = 0;
  let taboo = 0;

  for (const event of events) {
    if (event.outcome === "correct") {
      correct += 1;
    } else if (event.outcome === "pass") {
      pass += 1;
    } else if (event.outcome === "taboo") {
      taboo += 1;
    }
  }

  return {
    correct,
    pass,
    taboo,
    netPoints: correct - taboo
  };
}

export function setActiveDieRule(match, dieRuleId) {
  if (match.phase !== "handoff") {
    return match;
  }
  return {
    ...match,
    activeDieRule: dieRuleId
  };
}

export function getRoundDurationSeconds(match) {
  return match.activeDieRule === "double_time"
    ? match.config.roundDurationSeconds * 2
    : match.config.roundDurationSeconds;
}

export function startRound(match, cards, { rng = Math.random } = {}) {
  const draw = drawNextCard(cards, match.usedCardIds, { rng });

  return {
    ...match,
    phase: "round",
    usedCardIds: draw.usedIds,
    currentRound: {
      card: draw.card,
      events: [],
      lastCardId: draw.card.id
    }
  };
}

export function applyCardOutcome(
  match,
  outcome,
  cards,
  { scoringTeamId = null, rng = Math.random } = {}
) {
  if (match.phase !== "round" || !match.currentRound?.card) {
    return match;
  }

  const delta = OUTCOME_DELTAS[outcome];
  if (delta === undefined) {
    throw new Error(`Unknown card outcome: ${outcome}`);
  }

  const activeTeam = match.teams[match.activeTeamIndex];
  const targetTeamId =
    outcome === "correct" && scoringTeamId ? scoringTeamId : activeTeam.id;
  const currentCard = match.currentRound.card;
  const draw = drawNextCard(cards, match.usedCardIds, {
    lastCardId: currentCard.id,
    rng
  });

  const event = {
    id: `${match.roundNumber}-${match.activeTeamIndex}-${match.currentRound.events.length + 1}`,
    cardId: currentCard.id,
    word: currentCard.word,
    outcome,
    scoringTeamId: outcome === "correct" ? targetTeamId : null
  };

  return {
    ...match,
    teams: match.teams.map((team) =>
      team.id === targetTeamId ? { ...team, score: team.score + delta } : team
    ),
    usedCardIds: draw.usedIds,
    currentRound: {
      card: draw.card,
      events: [...match.currentRound.events, event],
      lastCardId: draw.card.id
    }
  };
}

export function finishRound(match) {
  if (match.phase !== "round") {
    return match;
  }

  return {
    ...match,
    phase: "summary",
    matchElapsedMs:
      (match.matchElapsedMs ?? 0) + getRoundDurationSeconds(match) * 1000,
    currentRound: match.currentRound
      ? { ...match.currentRound, card: null }
      : { card: null, events: [], lastCardId: null }
  };
}

export function cycleRoundEventOutcome(match, eventId) {
  if (match.phase !== "summary" || !match.currentRound?.events) {
    return match;
  }

  const targetEvent = match.currentRound.events.find((e) => e.id === eventId);
  if (!targetEvent) {
    return match;
  }

  const activeTeam = match.teams[match.activeTeamIndex];
  const oldOutcome = targetEvent.outcome;
  const nextOutcome = OUTCOME_CYCLE[oldOutcome] ?? "correct";

  const oldTeamId =
    oldOutcome === "correct"
      ? targetEvent.scoringTeamId ?? activeTeam.id
      : activeTeam.id;
  const nextTeamId =
    nextOutcome === "correct"
      ? targetEvent.scoringTeamId ?? activeTeam.id
      : activeTeam.id;

  const oldDelta = OUTCOME_DELTAS[oldOutcome] ?? 0;
  const nextDelta = OUTCOME_DELTAS[nextOutcome] ?? 0;

  const teams = match.teams.map((team) => {
    let score = team.score;
    if (team.id === oldTeamId) {
      score -= oldDelta;
    }
    if (team.id === nextTeamId) {
      score += nextDelta;
    }
    return score === team.score ? team : { ...team, score };
  });

  const events = match.currentRound.events.map((event) =>
    event.id === eventId ? { ...event, outcome: nextOutcome } : event
  );

  return {
    ...match,
    teams,
    currentRound: {
      ...match.currentRound,
      events
    }
  };
}

export function isMatchFinished(match) {
  if (!match || match.activeTeamIndex !== match.teams.length - 1) {
    return false;
  }

  const { type, value } = match.config.endCondition;
  if (type === "rounds") {
    return match.roundNumber >= value;
  }
  if (type === "score") {
    return match.teams.some((team) => team.score >= value);
  }
  if (type === "time") {
    return (match.matchElapsedMs ?? 0) >= value * 60_000;
  }
  return false;
}

export function completeRoundSummary(match) {
  if (isMatchFinished(match)) {
    return {
      ...match,
      phase: "gameover",
      currentRound: null
    };
  }
  return advanceToNextTeam(match);
}

export function getMatchWinners(teams = []) {
  const sorted = [...teams].sort((a, b) => b.score - a.score);
  if (sorted.length === 0) {
    return { sorted: [], winners: [], isTie: false };
  }
  const topScore = sorted[0].score;
  const winners = sorted.filter((team) => team.score === topScore);
  return {
    sorted,
    winners,
    isTie: winners.length > 1
  };
}

export function restartCurrentRound(match) {
  if (!match || match.phase !== "round") {
    return match;
  }

  const activeTeam = match.teams[match.activeTeamIndex];
  const events = match.currentRound?.events ?? [];
  const deltasByTeam = new Map();

  for (const event of events) {
    const delta = OUTCOME_DELTAS[event.outcome] ?? 0;
    if (delta === 0) {
      continue;
    }
    const targetId =
      event.outcome === "correct"
        ? event.scoringTeamId ?? activeTeam.id
        : activeTeam.id;
    deltasByTeam.set(targetId, (deltasByTeam.get(targetId) ?? 0) + delta);
  }

  return {
    ...match,
    phase: "handoff",
    teams: match.teams.map((team) => {
      const revert = deltasByTeam.get(team.id) ?? 0;
      return revert === 0 ? team : { ...team, score: team.score - revert };
    }),
    currentRound: null
  };
}

export function advanceToNextTeam(match) {
  const nextIndex = (match.activeTeamIndex + 1) % match.teams.length;
  const nextRoundNumber = nextIndex === 0 ? match.roundNumber + 1 : match.roundNumber;

  return {
    ...match,
    phase: "handoff",
    activeTeamIndex: nextIndex,
    roundNumber: nextRoundNumber,
    activeDieRule: "standard",
    currentRound: null
  };
}
