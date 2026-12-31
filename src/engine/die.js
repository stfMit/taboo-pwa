export const DIE_FACES = Object.freeze([
  Object.freeze({
    id: "standard",
    label: "T — Standard",
    description: "Reguli normale de Taboo."
  }),
  Object.freeze({
    id: "statue",
    label: "Statuie",
    description: "Cel care explică stă nemișcat; adversarul ține telefonul."
  }),
  Object.freeze({
    id: "both_teams",
    label: "Ambele echipe",
    description: "Orice echipă poate ghici (+1 punct, fără penalizare)."
  }),
  Object.freeze({
    id: "one_guesser",
    label: "Un singur ghicitor",
    description: "Doar un coechipier poate ghici; restul tac."
  }),
  Object.freeze({
    id: "double_time",
    label: "Timp dublu",
    description: "Timp dublu pentru această rundă (2×)."
  })
]);

export function getDieFace(id) {
  return DIE_FACES.find((face) => face.id === id) ?? DIE_FACES[0];
}

export function rollRuleDie(rng = Math.random) {
  const index = Math.floor(rng() * DIE_FACES.length);
  return DIE_FACES[Math.min(Math.max(index, 0), DIE_FACES.length - 1)];
}
