// How the word sets are written down.
//
// A set: {id, kind, code, title, questions}
//   kind  'spelling' (spelling and word building), 'vocabulary' or 'grammar'
//         (grammar and punctuation)
//
// ask(prompt, answer, hint, explain, slips)
//   slips  [option, tag, explanation] for every option that is not the answer
// test(...) takes the same things and marks wording in the style of a
// national test.

export const ask = (prompt, answer, hint, explain, slips) => ({ prompt, answer, hint, explain, slips });

export const test = (...parts) => ({ ...ask(...parts), testWording: true });

export const set = (id, kind, code, title, questions) => ({ id, kind, code, title, questions });

// What a mistake tag tells a grown-up.
export const TAGS = {
  'double-missed': 'Left out one of a pair of letters.',
  'double-extra': 'Doubled a letter that stays single.',
  'join-rule': 'Changed or kept a letter the wrong way where two word parts meet.',
  'silent-letter': 'Missed or swapped a letter that is written but not said.',
  'by-sound': 'Spelt the word the way it sounds.',
  'letter-order': 'Had the letters, but in another order.',
  'letter-choice': 'Picked another spelling for one of the sounds.',
  'ending': 'Picked another ending from the one the word takes.',
  'prefix': 'Picked another beginning from the one the word takes.',
  'sound-alike': 'Mixed up words that sound or look alike.',
  'plural': 'Used the usual rule for more than one on a word that needs something else.',
  'word-family': 'Missed the clue from a related word.',
  'word-part': 'Mixed up what a word part or word history means.',
  'word-meaning': 'Picked a word or meaning that does not suit this sentence.',
  'word-strength': 'Picked a word that is weaker or stronger than needed.',
  'word-job': 'Mixed up the job a word does in the sentence.',
  'word-picture': 'Mixed up the kinds of picture language.',
  'fact-or-view': 'Mixed up facts and points of view.',
  'apostrophe': 'Left out, added or moved an apostrophe.',
  'agreement': 'The verb did not match who or what the sentence is about.',
  'tense': 'Changed the time the sentence is set in.',
  'joining-word': 'Picked a linking word that changes the meaning.',
  'clause': 'Mixed up the parts of a sentence.',
  'comma': 'Put a comma where it does not help, or left one out.',
  'speech-marks': 'Missed a rule for writing what someone said.',
};
