import { against, type Chapter } from '../types'

export const HOME: Chapter = {
  number: 1,
  title: 'Home',
  promise: 'Play around one low note, and always know the way back to it.',
  lessons: [
    {
      id: '1.1',
      title: 'One note is enough',
      minutes: 5,
      scale: 'minor-pentatonic',
      labels: 'names',
      steps: [
        {
          kind: 'why',
          title: 'The same note, higher up',
          text: [
            'One fret is a half step, the smallest distance on a guitar. Go up twelve of them and you reach the same note again, only higher. That distance is called an octave.',
            'Fret 12 on your lowest string is one octave up. So is fret 2, two strings over, which is much easier to reach.',
            'The note everything else is measured from is the root. Riffs feel finished when they land on it, so here we call it home.',
          ],
          deeper: {
            title: 'why an octave sounds like the same note',
            text: [
              'A string makes a note by vibrating, and faster means higher. One octave up is exactly twice as fast. Fret 12 is halfway along the string, and half a string vibrates twice as fast.',
              'Every note also contains quieter, higher notes called overtones. All the overtones of the higher note are already inside the lower one, so the two blend until they almost sound like one.',
            ],
          },
          show: ['1'],
        },
        {
          kind: 'find',
          title: 'Find home',
          text: 'Tap every {1} on the four lowest strings, up to fret 12. There are five.',
          degrees: ['1'],
          upTo: 12,
        },
        {
          kind: 'jam',
          title: 'Play only {1}',
          text: 'Low or high, muted or ringing. With a single note, rhythm is all you have. See how long you can keep it interesting.',
          bpm: 80,
        },
      ],
    },
    {
      id: '1.2',
      title: 'Five safe notes',
      minutes: 7,
      scale: 'minor-pentatonic',
      labels: 'names',
      steps: [
        {
          kind: 'hear',
          title: 'Hear it',
          text: 'This is the minor pentatonic scale: {1}, {b3}, {4}, {5} and {b7}, then round again higher up. Play it a few times until you can hum it.',
        },
        {
          kind: 'why',
          title: 'Why these five?',
          text: [
            'Count the half steps between them, starting from home: 3, 2, 2, 3, 2. No two neighbours are only one half step apart, and that is where the harshest clashes come from.',
            'So nothing here sounds badly wrong, whatever order you play it in. It is a safe place to start from.',
            'Safe is not the goal, though. Later you will add the dangerous notes on purpose.',
          ],
          deeper: {
            title: 'where the five notes come from',
            text: [
              'Start on any note and go up seven half steps, four times. From C that gives you C, G, D, A and E. Move them all into one octave and you have a pentatonic scale. Count the same five notes from A and it is A minor pentatonic.',
              'Go up twice more and you reach B and F♯. Now you have seven notes, a full major scale. Those last two are the ones that sit a half step from a neighbour, which is why the five-note version has no harsh clashes.',
              'Scales with these gaps turn up in music all over the world.',
            ],
          },
          show: ['1', 'b3', '4', '5', 'b7'],
        },
        {
          kind: 'find',
          title: 'Build the shape from memory',
          text: 'Tap all eight notes of the shape on the four lowest strings, up to fret 3.',
          degrees: ['1', 'b3', '4', '5', 'b7'],
          upTo: 3,
        },
        {
          kind: 'jam',
          title: 'Three notes only',
          text: 'Use {1}, {b3} and {4}, and nothing else. Fewer choices make ideas come more easily, not less.',
          bpm: 80,
        },
      ],
    },
    {
      id: '1.3',
      title: 'Why power chords work',
      minutes: 6,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Two notes that fit',
          text: [
            'A power chord is a note plus the one seven half steps above it, called the fifth. Their sound waves line up almost perfectly, three for every two.',
            'That is why it stays clear even with heavy distortion. Distortion adds extra tones wherever two notes mix. With a fifth they match what you are playing, and with closer notes they clash.',
            'Compare a fifth with two closer pairs:',
          ],
          show: ['1', '5'],
          compare: [
            { name: 'Fifth', play: against(7) },
            { name: 'Minor third', play: against(3) },
            { name: 'Half step', play: against(1) },
          ],
          deeper: {
            title: 'three for every two',
            text: [
              'If home vibrates 100 times a second, the fifth vibrates about 150 times. That is 3 to 2, the simplest match there is after the octave.',
              'Distortion adds new tones at the sums and differences of what you play. For 100 and 150 the difference is 50, which is home again, an octave lower. That is part of why two notes can sound so big.',
              'Your frets are not quite exact. The fifth is about a fiftieth of a half step flat, a small compromise that lets every key sound equally good.',
            ],
          },
        },
        {
          kind: 'find',
          title: 'Find the fifth',
          text: 'Tap every {5} on the four lowest strings, up to fret 12. There are four.',
          degrees: ['5'],
          upTo: 12,
        },
        {
          kind: 'jam',
          title: 'Three chords',
          text: 'Power chords on the open string, fret 3 and fret 5. Fill the space between them with the muted low string.',
          bpm: 85,
        },
      ],
    },
    {
      id: '1.4',
      title: 'Leave and come back',
      minutes: 8,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'hear',
          title: 'Hear it',
          text: 'The shape again, up and down. Notice how complete it sounds each time the run gets back to {1}, and how unfinished it sounds just before.',
        },
        {
          kind: 'why',
          title: 'Home gives the other notes meaning',
          text: [
            'When the low string keeps coming back, your ear holds on to it and measures every other note against it. A note used this way is called a pedal.',
            'The further you go, and the longer you stay away, the stronger the pull back. That pull is what keeps a riff moving.',
            'So when you are stuck on what comes next, go home, then leave a different way.',
          ],
          deeper: {
            title: 'where the word pedal comes from',
            text: [
              'It comes from the organ, where a foot can hold one low note on the pedals while both hands move above it.',
              'The notes on top do not all have to fit the low one. Clashes sound intended, because the low note keeps telling the ear where home is.',
              'A drone is the same idea without a break. Bagpipes have one.',
            ],
          },
          show: ['1', 'b7'],
        },
        {
          kind: 'find',
          title: 'Find the last stop before home',
          text: '{b7} sits two half steps below home, so it leads straight back. Tap every {b7} on the four lowest strings, up to fret 12. There are five.',
          degrees: ['b7'],
          upTo: 12,
        },
        {
          kind: 'jam',
          title: 'Leave for one beat',
          text: 'Three beats on the low string, then one beat anywhere in the shape. Never leave the same way twice in a row.',
          bpm: 80,
        },
      ],
    },
  ],
}
