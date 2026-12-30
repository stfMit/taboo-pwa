# Taboo Game Rules (Pass & Play Mobile Adaptation)

Authoritative game specification for the Taboo Pass & Play PWA. Every gameplay requirement in scoping, planning, development and testing must match these rules.

## 1. Core Concept

Taboo is a team word-guessing party game adapted for a **single phone** passed from player to player around the table. Players sit so teammates and opponents can see one another; only one device runs the app.

## 2. Setup

- **Teams**: Players split into **2 or more teams** (default 2 teams). Each team chooses a name and a **deck color** (matching the colored card piles of the board game, e.g. Roșu, Albastru, Verde, Galben).
- **Game length**: Chosen by the players before starting (the official rulebook leaves total game duration to the players). Supported end conditions:
  - Fixed number of rounds per team (e.g. 3, 5 or 7 rounds per team), or
  - Target score (e.g. 15, 25 or 40 points), or
  - Total game time (e.g. 15 or 30 minutes, finishing the current round cycle fairly so every team plays the same number of turns).
- **Round duration**: Default **1 minute (60 seconds)** per turn (representing the hourglass), configurable in setup.

## 3. Card Structure

Each card belongs to a deck color and displays:
- **Target word** (top of the card): the word or concept teammates must say aloud.
- **Taboo words** (5 forbidden words below the target word): words the clue-giver cannot use.

## 4. Turn Flow (Pass & Play)

1. **Handoff (Pass the phone)**: Before a round starts, the screen hides all cards and announces which team is up. The designated clue-giver takes the phone; one player from an opposing team sits beside them to supervise the card and operate the buzzer.
2. **Optional Rule-Changer Die**: Before starting the timer, the active player may choose to **roll the die** (see Section 7) or play with standard rules.
3. **Active Round**: The clue-giver taps start. The countdown timer begins and the first card from the team's chosen color deck is shown.
   - **Corect (`+1`)**: Teammates guess the target word without breaking any rule. The team gains 1 point (or see *Două persoane* die rule below) and the next card appears immediately.
   - **Pas (`0`)**: The clue-giver skips a card they do not know how to explain. The card moves to the used pile with **no penalty**, and a new card appears immediately.
   - **Tabu / Buzzer (`-1`)**: The opposing supervisor triggers the buzzer whenever a taboo word or explaining rule is violated. A warning buzzer sound plays, the active team **loses 1 point**, and the game moves immediately to the next card.
4. **End of Round**: When the timer reaches zero, play stops immediately. A **round summary** displays every card played during the turn so players can fix accidental taps before confirming the scores.
5. **Next Team**: Control passes to the next team in rotation.
6. **End of Game**: Once the chosen end condition is met (completing equal turns for all teams), the team with the **highest score** wins.

## 5. Rules for Explaining Words

In addition to never saying any of the taboo words printed on the card, the clue-giver must obey these rules (violations trigger the buzzer and `-1` point):
- **No derivatives** of the taboo words or target word (e.g. different grammatical forms or root words).
- **No obvious gestures or miming** (e.g. cannot mime holding a gun to explain *pistol*).
- **No direct interjections or sound effects** linked to the target or taboo words (e.g. cannot imitate an engine sound for *mașină*).
- **No rhyme clues** (e.g. cannot say *"rimează cu..."*).
- **No abbreviations** of the target word or taboo words (e.g. cannot say *TV* when the card says *televizor*).

## 6. Buzzer Supervision (Single-Phone Ergonomics)

In the physical game, an opposing player watches over the clue-giver's shoulder and presses the buzzer. On a single phone:
- The **Tabu / Buzzer** button is prominently placed, distinct in color and clearly separated from **Corect** and **Pas**, so either the opposing supervisor watching the screen or the clue-giver can tap it immediately on a violation.
- Triggering the buzzer plays an unmistakable warning tone (Web Audio API, with visual flash and optional vibration) and deducts 1 point before advancing to the next card.

## 7. Rule-Changer Die (Zarul care schimbă regulile)

Before each round, the active player may optionally roll the die to apply a variation for that round only:

| Die face | Romanian label | Rule effect | App behavior |
| --- | --- | --- | --- |
| `T` | Standard (`T`) | Standard Taboo rules; nothing changes. | Standard 1-minute round, active team guesses. |
| Roman column | Statuie (Coloană romană) | The clue-giver must stay completely motionless like a statue; the opposing supervisor holds/advances the cards. | Displays a prominent reminder banner; standard scoring and timer. |
| Two people | Ambele echipe (Două persoane) | Both teams can guess the word. The team that guesses gets **`+1` point** and the opposing team loses **`-1` point**. | Replaces single **Corect** with per-team guess buttons so the guessing team gets `+1` and the other team gets `-1` (for >2 teams, guessing team gets `+1` and active team loses `-1`, or if active team guesses, players select/apply `-1` to opponents as scoped). **Pas** (`0`) and **Tabu** (`-1` active team) remain available. |
| One person | Un singur ghicitor (O persoană) | Only **one** teammate from the active team may try to guess; all other teammates must remain completely silent. | Displays a prominent reminder banner; standard scoring and timer. |
| Clock | Timp dublu (Ceas) | The hourglass flips twice: the team gets **2 minutes (120 seconds)** instead of 1 minute (double the configured round duration). | Sets the round timer to `2 × roundDuration` (120s by default). |

## 8. Language Requirement

- All screens, buttons, rule explanations, die labels and Taboo cards presented to players are in **Romanian** with correct diacritics (`ă, â, î, ș, ț`).
- Code identifiers, file names, tests, documentation and git commits are in **English**.
