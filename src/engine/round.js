import { drawNextCard } from "./deck.js";

export const OUTCOME_DELTAS = Object.freeze({
  correct: 1,
  pass: 0,
  taboo: -1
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
    currentRound: match.currentRound
      ? { ...match.currentRound, card: null }
      : { card: null, events: [], lastCardId: null }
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
