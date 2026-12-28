// World is a fixed 400×760 unit space, letterboxed to fit the screen.
export const WORLD_W = 400;
export const WORLD_H = 760;

// Inner edges of the jar (items collide with these).
export const JAR = { left: 24, right: 376, top: 195, bottom: 690 };
export const DANGER_Y = 222;     // an item resting above this line too long ends the run
export const DROP_Y = 140;       // where the held item hangs

export const STEP = 1 / 60;      // fixed simulation step
export const SUBSTEPS = 8;
export const GRAVITY = 1900;     // units/s²

export const DROP_COOLDOWN = 0.45;
export const SPAWN_WEIGHTS = [30, 26, 20, 14, 10];  // odds for tiers 0–4
export const OVERFLOW_GRACE = 1.0;   // seconds a fresh item is ignored by the danger check
export const OVERFLOW_LIMIT = 2.5;   // seconds over the line before game over
export const MELON_BONUS = 110;      // two melons merging: the whole score doubles, then this on top (times combo/fever)

// Trickshot: merge → hop → merge → merge. A piece knocked loose by a merge
// flies clear of every fruit and the floor (walls are fine: bank shots count),
// lands on its twin, and what that makes merges again. One per settle: after a
// trickshot, the next can't happen until the whole jar has been still.
export const TRICK_POP = 0.3;    // s after the push for the piece to leave contact
export const TRICK_AIR = 0.25;   // s in the air before landing on its twin
export const TRICK_DX = 40;      // units of sideways travel during the flight
export const TRICK_VX = 0;       // units/s average sideways speed over the flight (0 = off)
export const TRICK_LINK = 1.2;   // s each new piece in the cascade has to merge again
export const TRICK_STILL = 40;   // units/s: every piece slower than this counts as still
export const TRICK_SETTLE = 0.3; // s the jar must stay still before another trickshot can happen
export const TRICK_BONUS = 25;   // flat points plus 2× the new piece's, times combo/fever; mirrored in api/app.py
// The longer the hop, the more the whole merge is worth: ×1 for the shortest
// hop that qualifies (TRICK_AIR s, TRICK_DX units sideways ≈ 50 units of arc),
// up to ×TRICK_MULT_MAX for the longest arc the jar allows (a seed lobbed at
// the hop speed cap from one top corner at the danger line to the far floor
// corner ≈ 690 units). Linear in between; mirrored in api/app.py.
export const TRICK_ARC_MIN = 50;
export const TRICK_ARC_MAX = 690;
export const TRICK_MULT_MAX = 10;

// Pour: double-tap and hold to drop piece after piece, as fast as tapping would.
// Kept tight so tapping and then quickly pressing to aim the next piece doesn't pour.
export const POUR_TAP = 0.25;    // s: longest press that counts as the first tap, and longest gap before the second
export const POUR_HOLD = 0.18;   // s the second press is held before it starts pouring
export const POUR_NEAR = 40;     // units: the second press must land this close to the first tap
export const POUR_STILL = 14;    // units: a tap, or a second press before it pours, that moves further is an aim

export const NEXT = { x: 250, y: 70, r: 26 };
export const BUTTONS = {
  mute: { x: 318, y: 40, r: 17 },
  restart: { x: 362, y: 40, r: 17 },
  theme: { x: 362, y: 90, r: 10 },  // bare icon under restart
  lang: { x: 330, y: 90, r: 10 },   // bare language code: opens the language card
  live: { x: 298, y: 90, r: 10 },   // bare "vs": live versus room
};
export const CHAIN_Y = 730;
