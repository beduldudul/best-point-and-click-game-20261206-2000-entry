// dialogue.js: every line anyone says, and what Elias remembers.
// The keeper's lines change with the puzzle flags, so talking to him twice
// is never the same conversation — he remembers what Mara already did.

var DIALOGUE = {
  // Elias Crowe, the keeper. One line per stage of the puzzle chain.
  keeper: [
    {
      when: function (s) { return !s.metKeeper; },
      speaker: 'Elias Crowe',
      line: "You're the inspector? Thank the sea you came. The great lamp died at midnight — the wick burned clean through — and the ships are out there in this storm.",
    },
    {
      when: function (s) { return s.metKeeper && !s.wickFitted; },
      speaker: 'Elias Crowe',
      line: "A spare wick sleeps in my old sea-chest, but the chest is locked and I lost its key years ago. That brass key of yours — try it. And the lamp is bone dry; your oil can is the only oil left on this rock.",
    },
    {
      when: function (s) { return s.wickFitted && !s.oilPoured; },
      speaker: 'Elias Crowe',
      line: 'The wick! You found it — I knew that key was a lucky one. Now the oil, inspector. A dry lamp is just a brass ornament.',
    },
    {
      when: function (s) { return s.oilPoured && !s.lampLit; },
      speaker: 'Elias Crowe',
      line: "Oil's in, wick's in. Strike the lamp, inspector — light her, and let the coast see us again.",
    },
    {
      when: function (s) { return s.lampLit; },
      speaker: 'Elias Crowe',
      line: 'There she burns! Fifty years I kept that light, and tonight you saved it. The ships will find the harbour now. You have my thanks, inspector — and my spare chair by the fire.',
    },
  ],

  // Examining the room: hints first, memories after the puzzle moves on.
  window: [
    {
      when: function (s) { return !s.lampLit; },
      speaker: 'Mara Voss',
      line: 'Rain hammers the glass, and past the rocks the sea is black as ink. No light on the water anywhere — no wonder the harbour master sent for me.',
    },
    {
      when: function (s) { return s.lampLit; },
      speaker: 'Mara Voss',
      line: 'Through the rain I can see her beam now, sweeping the black water. Somewhere out there a captain just breathed again.',
    },
  ],
  logbook: [
    {
      when: function (s) { return !s.wickFitted; },
      speaker: 'Mara Voss',
      line: "Last entry, in a shaking hand: 'Midnight. The light failed. Wick burned through. Spare wick in the sea-chest. God keep the ships.' So the chest is where the answer lives.",
    },
    {
      when: function (s) { return s.wickFitted; },
      speaker: 'Mara Voss',
      line: "The logbook's last line still reads 'God keep the ships.' Tonight, inspector, that job is ours.",
    },
  ],
  map: [
    {
      when: function () { return true; },
      speaker: 'Mara Voss',
      line: 'A chart of the coast, pinned with brass tacks: the harbour, the reef they call the Widow, and this lighthouse — circled twice in red ink.',
    },
  ],

  // Using things on things: the chain's answers and its refusals.
  chestLocked: {
    speaker: 'Mara Voss',
    line: "Locked tight, and the keyhole is small — a brass key's width. My own key might fit, if I had the sense to try it.",
  },
  chestWrongItem: {
    speaker: 'Mara Voss',
    line: 'Oil on a locked chest? The lock wants a key, not a drink.',
  },
  chestOpened: {
    speaker: 'Mara Voss',
    line: 'The key turns — and there it is, wrapped in oilcloth: a spare wick, still good. I fit it into the lamp’s burner. Now the lamp needs oil.',
  },
  chestAlreadyOpen: {
    speaker: 'Mara Voss',
    line: 'The chest stands open and empty now, its oilcloth folded neatly. The wick is already where it belongs — in the lamp.',
  },
  lampNoWick: {
    speaker: 'Mara Voss',
    line: 'The burner is empty — the wick burned clean away. No wick, no light, no matter how much oil I pour.',
  },
  lampWrongItem: {
    speaker: 'Mara Voss',
    line: 'A key will not light a lamp. The burner wants a wick first, then oil.',
  },
  lampOilPoured: {
    speaker: 'Mara Voss',
    line: 'Oil glugs into the reservoir, dark and slow. The wick drinks it in. One spark now, and the coast will see us.',
  },
  lampDry: {
    speaker: 'Mara Voss',
    line: "The wick is in, but the reservoir is bone dry. My oil can is right here in my satchel — the lamp will drink it gladly.",
  },
  lampLit: {
    speaker: 'Mara Voss',
    line: 'The match catches — the wick takes — and the great lamp wakes. Light pours out over the black water. THE LIGHT IS BACK.',
  },
  wrongUse: {
    speaker: 'Mara Voss',
    line: 'That will not work here. Every tool has its one honest job.',
  },
  pickedUp: {
    key: { speaker: 'Mara Voss', line: 'Brass Key — my own skeleton key. It has opened stranger locks than a sea-chest.' },
    oil: { speaker: 'Mara Voss', line: 'Oil Can — lamp oil from the supply shed, still half full. A lighthouse without oil is just a tall house.' },
  },
};

// Pick the first line in a list whose `when` holds for this state.
function pickLine(list, state) {
  var i;
  for (i = 0; i < list.length; i += 1) {
    if (list[i].when(state)) return list[i];
  }
  return list[list.length - 1];
}

// Say a line: the only way the dialogue box changes.
function say(state, entry) {
  state.speaker = entry.speaker;
  state.dialogue = entry.line;
}
