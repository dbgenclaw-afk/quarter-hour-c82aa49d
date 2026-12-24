// How the passage files are written down, and what each part means.
//
// A passage: {id, title, kind, paragraphs, questions}
//   kind  'story', 'information', 'letter', 'instructions', 'poem' or 'persuasive'
//
// ask(type, prompt, answer, explain, hint, others, extra)
//   type    'stated'   the passage says it
//           'inferred' the reader joins up clues
//           'word'     a word's meaning from the words around it
//           'craft'    how the writer did something, or the main idea
//   others  three of [option, tag, explanation]
//   extra   code   curriculum code, needed for 'craft'
//           plain  everyday wording of the same question. When this is given,
//                  the main prompt is in the style of a national test.
//
// Words inside "double quotes" in an explanation or hint are always copied
// from the passage or the question, and the tests check that they are.

export const ask = (type, prompt, answer, explain, hint, others, extra = {}) => ({
  type, prompt, answer, explain, hint, others, ...extra,
});

export const TYPES = ['stated', 'inferred', 'word', 'craft'];

// What a mistake tag tells a grown-up about how the passage was read.
export const TAGS = {
  'other-detail': 'Chose something true in the passage that answers a different question.',
  'mixed-up': 'Swapped two people, times, places or steps.',
  'beyond-text': 'Chose a sensible guess that the passage does not back up.',
  'missed-clue': 'Used one clue and went past another that changes the answer.',
  'other-meaning': 'Knew a different meaning of the word, or a word that looks like it.',
  'nearby-idea': 'Took the meaning from another idea close to the word.',
  'one-part': 'Chose one part of the passage in place of the whole.',
  'writer-choice': 'Noticed what the writer did, but not what it does for the reader.',
};
