import { shuffleDeck } from "./deck.js";

export const TEAM_COLORS = Object.freeze(["rosu", "albastru", "verde", "galben"]);

export const TEAM_COLOR_LABELS = Object.freeze({
  rosu: "Roșu",
  albastru: "Albastru",
  verde: "Verde",
  galben: "Galben"
});

export const MIN_TEAMS = 2;
export const MAX_TEAMS = 4;

export const ROUND_DURATION_PRESETS = Object.freeze([30, 60, 90, 120]);

export const END_CONDITION_PRESETS = Object.freeze({
  rounds: Object.freeze([3, 5, 7]),
  score: Object.freeze([15, 25, 40]),
  time: Object.freeze([15, 30, 45])
});

export const END_CONDITION_DEFAULTS = Object.freeze({
  rounds: 5,
  score: 25,
  time: 30
});

export function validateSetupConfig(config) {
  const errors = [];

  if (!config || typeof config !== "object") {
    return { valid: false, errors: ["Configurația jocului lipsește."] };
  }

  const { teams, roundDurationSeconds, endCondition } = config;

  if (!Array.isArray(teams) || teams.length < MIN_TEAMS || teams.length > MAX_TEAMS) {
    errors.push(`Alege între ${MIN_TEAMS} și ${MAX_TEAMS} echipe.`);
  } else {
    const seenNames = new Set();
    const seenColors = new Set();

    for (const team of teams) {
      const trimmedName = typeof team?.name === "string" ? team.name.trim() : "";
      if (trimmedName.length === 0) {
        errors.push("Toate echipele trebuie să aibă un nume.");
        break;
      }
      const normalized = trimmedName.toLocaleLowerCase("ro-RO");
      if (seenNames.has(normalized)) {
        errors.push("Numele echipelor trebuie să fie unice.");
        break;
      }
      seenNames.add(normalized);

      if (!TEAM_COLORS.includes(team?.color)) {
        errors.push("Culoarea echipei nu este validă.");
        break;
      }
      if (seenColors.has(team.color)) {
        errors.push("Fiecare echipă trebuie să aibă o culoare unică.");
        break;
      }
      seenColors.add(team.color);
    }
  }

  if (!ROUND_DURATION_PRESETS.includes(roundDurationSeconds)) {
    errors.push("Durata rundei nu este validă.");
  }

  const allowedValues = endCondition ? END_CONDITION_PRESETS[endCondition.type] : undefined;
  if (!allowedValues || !allowedValues.includes(endCondition.value)) {
    errors.push("Condiția de final nu este validă.");
  }

  return { valid: errors.length === 0, errors };
}

export function createMatch(config, cards, { rng = Math.random } = {}) {
  const { valid, errors } = validateSetupConfig(config);
  if (!valid) {
    throw new Error(errors[0] ?? "Configurația jocului este invalidă.");
  }
  if (!Array.isArray(cards) || cards.length === 0) {
    throw new Error("Pachetul de cărți nu poate fi gol.");
  }

  const deckOrder = shuffleDeck(cards, rng).map((card) => card.id);

  return {
    phase: "handoff",
    teams: config.teams.map((team, index) => ({
      id: team.id ?? `team-${index + 1}`,
      name: team.name.trim(),
      color: team.color,
      score: 0
    })),
    activeTeamIndex: 0,
    roundNumber: 1,
    config: {
      roundDurationSeconds: config.roundDurationSeconds,
      useRuleDie: config.useRuleDie ?? true,
      selectedDeckIds:
        Array.isArray(config.selectedDeckIds) && config.selectedDeckIds.length > 0
          ? [...config.selectedDeckIds]
          : ["base"],
      endCondition: {
        type: config.endCondition.type,
        value: config.endCondition.value
      }
    },
    activeDieRule: "standard",
    deckOrder,
    usedCardIds: [],
    currentRound: null,
    matchElapsedMs: 0
  };
}
