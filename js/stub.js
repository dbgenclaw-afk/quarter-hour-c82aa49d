// A tiny activity for when the reading and words folders cannot be loaded.

const PASSAGE = {
  id: 'stub-1',
  title: 'The lost mitten',
  kind: 'story',
  paragraphs: [
    'A red mitten sat on the fence by the bus stop. It had been there for three days. Rain had made it heavy and grey.',
    'On Thursday, an old man stopped. He squeezed out the water and tucked the mitten inside his coat. The next morning it was back on the fence, clean and dry, with a small note pinned to it.',
    'The note said: "Still waiting for its friend."',
  ],
};

const q = (n, prompt, answer, slips, why) => ({
  id: `stub-1-${n}`, skill: 'reading', level: 1, seed: n, kind: 'choice', prompt,
  options: [slips[0][0], answer, ...slips.slice(1).map((s) => s[0])],
  answer, visual: null,
  hint: { text: 'Look back at the story. Read the part about this again.' },
  mistakes: Object.fromEntries(slips.map(([v, text]) => [v, { tag: 'read-again', text }])),
  explain: { text: why },
});

export default {
  id: 'reading',
  name: 'Reading',
  levels: [3, 4, 5, 6].map((year, i) => ({ level: i + 1, year, code: '', title: 'A short story' })),
  activity({ level }) {
    return {
      type: 'reading', skill: 'reading', level, title: 'Reading', detail: PASSAGE.title, passage: PASSAGE,
      questions: [
        q(1, 'Where was the mitten?', 'On a fence', [
          ['On the bus', 'The bus stop is nearby, but the mitten sat on the fence.'],
          ['In a shop', 'There is no shop in this story. The first line says it sat on the fence.'],
        ], 'The first line says it sat on the fence by the bus stop.'),
        q(2, 'What did the old man do with the mitten?', 'He cleaned and dried it', [
          ['He kept it', 'He took it home for one night. Then it was back on the fence.'],
          ['He threw it away', 'He tucked it inside his coat. The next morning it was clean and dry.'],
        ], 'He took it away wet. The next morning it was back, clean and dry.'),
        q(3, 'Who is the mitten waiting for?', 'The other mitten', [
          ['The old man', 'He had already come and gone. A mitten has a friend that looks the same.'],
          ['The bus', 'The note says friend. Mittens come in pairs.'],
        ], 'Mittens come in pairs, so its friend is the other mitten.'),
      ],
    };
  },
};
