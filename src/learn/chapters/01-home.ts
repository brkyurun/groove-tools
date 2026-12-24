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
            'One fret is a half step. Go up twelve of them and you reach the same note again, only higher. That distance is called an octave.',
            'Fret 12 on your lowest string is one octave up. So is fret 2, two strings over, which is much easier to reach.',
            'The note everything else is measured from is called the root. Music tends to feel finished when it lands there, so here we call it home.',
          ],
          deeper: {
            title: 'why an octave sounds the same, and the word root',
            text: [
              'A string makes a note by vibrating, and faster means higher. One octave up is exactly twice as fast. Fret 12 is halfway along the string, and half a string vibrates twice as fast.',
              'Every note also contains quieter, higher notes called overtones. All the overtones of the higher note are already inside the lower one, so the two blend until they almost sound like one.',
              'Strictly speaking, the home note of a key is called the tonic, and a root is the note a chord is built on. This app says root for both, to keep things simple.',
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
          text: 'Low or high, short or ringing. With a single note, rhythm is all you have. See how long you can keep it interesting.',
          bpm: 80,
        },
      ],
    },
    {
      id: '1.5',
      title: 'Count to four',
      minutes: 6,
      scale: 'minor-pentatonic',
      labels: 'names',
      steps: [
        {
          kind: 'why',
          title: 'Beats and bars',
          text: [
            'A metronome clicks at a steady pace. Each click is one beat, the pulse you would tap your foot to.',
            'Beats come in groups called bars. Here a bar is always four beats long, and you count it 1, 2, 3, 4, then start again.',
            'The louder click is beat 1. As long as you can hear that one, you know where you are.',
          ],
          deeper: {
            title: 'why four',
            text: [
              'Written music calls this 4/4, or common time. It is the most common choice in rock, blues, country, funk and pop.',
              'It is not the only one. Bars of two and three beats are common too. This app always counts four, so you only have to get used to one.',
            ],
          },
        },
        {
          kind: 'play',
          title: 'One note on every click',
          text: 'Four clicks to get ready, then {1} on every beat. Play it with the app and count out loud. Try to land so exactly that your note covers the click.',
          bpm: 70,
          perClick: 1,
          on: 'home',
        },
        {
          kind: 'jam',
          title: 'Choose your beats',
          text: 'Play {1} on beat 1 only, and let it ring for the whole bar. After a few bars, add beat 3. Then try 2 and 4 instead. Keep counting all four, even the ones you leave out.',
          bpm: 75,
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
          text: 'A scale is a chosen set of notes. This is the minor pentatonic scale: {1}, {b3}, {4}, {5} and {b7}, then round again higher up. Penta means five. Minor is about its mood, and comes up in the next chapter.',
        },
        {
          kind: 'why',
          title: 'Why these five?',
          text: [
            'Count the half steps between them, starting from home: 3, 2, 2, 3, 2. No two neighbours are only one half step apart, and a half step is one of the harshest clashes there is.',
            'So these notes get along, whatever order you play them in. It is a safe place to start from.',
            'Safe is not the goal, though. Later you will add the dangerous notes on purpose.',
          ],
          deeper: {
            title: 'where the five notes come from',
            text: [
              'Start on any note and go up seven half steps, four times. From C that gives you C, G, D, A and E. Move them all into one octave and you have a pentatonic scale. Count the same five notes from A and it is A minor pentatonic.',
              'Go up twice more and you reach B and F♯. Now you have seven notes, a full major scale. Those last two are the ones that sit a half step from a neighbour, which is why the five-note version has no harsh clashes.',
              'Scales of five notes turn up in music all over the world.',
            ],
          },
          show: ['1', 'b3', '4', '5', 'b7'],
        },
        {
          kind: 'find',
          title: 'Build the shape from memory',
          text: 'A shape is the part of a scale your hand can reach without moving. Tap all eight notes of this one on the four lowest strings, up to fret 3.',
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
      id: '1.6',
      title: 'The thin strings',
      minutes: 7,
      scale: 'minor-pentatonic',
      labels: 'names',
      steps: [
        {
          kind: 'why',
          title: 'The shape goes on',
          text: [
            'So far you have used the four lowest strings. The shape carries on to the thinnest one, with the same five notes higher up.',
            'The pattern of frets changes a little on the way. Neighbouring strings are five half steps apart, except for one pair: the third and second strings are only four apart.',
            'So from the second string on, everything sits one fret higher than you might expect.',
          ],
          deeper: {
            title: 'how strings are numbered',
            text: [
              'Guitarists count strings from the thinnest. The first string is the thinnest, and the thickest is the sixth, or the seventh if you have seven.',
              'The one odd pair is there on six and seven strings alike. It is why a chord or scale shape you know has to change when you move it across those two strings.',
            ],
          },
          show: ['1', 'b3', '4', '5', 'b7'],
        },
        {
          kind: 'find',
          title: 'Finish the shape',
          text: 'Tap every note of the shape on the two thinnest strings, up to fret 3. There are four.',
          degrees: ['1', 'b3', '4', '5', 'b7'],
          upTo: 3,
          strings: [-2, -1],
        },
        {
          kind: 'play',
          title: 'All the way up',
          text: 'The whole shape, one note to a click. Say the names as you go. When it feels easy, speed it up a little.',
          bpm: 75,
          perClick: 1,
        },
        {
          kind: 'jam',
          title: 'Stay up high',
          text: 'Improvise on the three thinnest strings only. When you want to finish an idea, look for the nearest {1}.',
          bpm: 80,
        },
      ],
    },
    {
      id: '1.3',
      title: 'Why power chords work',
      minutes: 6,
      scale: 'minor-pentatonic',
      labels: 'names',
      steps: [
        {
          kind: 'why',
          title: 'Two notes that fit',
          text: [
            'A power chord is a note plus the one seven half steps above it, called the fifth. Their sound waves line up almost perfectly, three for every two.',
            'That is why it stays clear even with heavy distortion. Distortion adds extra tones wherever two notes mix. With a fifth, most of them fit what you are playing. With closer notes, more of them clash.',
            'Compare a fifth with two closer pairs:',
          ],
          show: ['1', '5'],
          compare: [
            { name: 'Fifth', play: against(7) },
            { name: 'Three half steps', play: against(3) },
            { name: 'One half step', play: against(1) },
          ],
          deeper: {
            title: 'three for every two',
            text: [
              'If home vibrates 100 times a second, the fifth vibrates about 150 times. That is 3 to 2, the simplest match there is after the octave.',
              'Distortion adds new tones at the sums and differences of what you play. For 100 and 150 the difference is 50, which is home again, an octave lower. That is part of why two notes can sound so big.',
              'Your frets are not quite exact. The fifth is about a fiftieth of a half step flat, a small compromise that keeps every key equally in tune.',
            ],
          },
        },
        {
          kind: 'find',
          title: 'Find the fifth',
          text: 'The fifth above {1} is {5}. Tap every {5} on the four lowest strings, up to fret 12. There are four.',
          degrees: ['5'],
          upTo: 12,
        },
        {
          kind: 'jam',
          title: 'Three chords',
          text: 'Power chords on the open lowest string, fret 3 and fret 5. Move between them however you like, and listen for the one that feels like home.',
          bpm: 85,
        },
      ],
    },
    {
      id: '1.4',
      title: 'Leave and come back',
      minutes: 8,
      scale: 'minor-pentatonic',
      labels: 'names',
      steps: [
        {
          kind: 'hear',
          title: 'Hear it',
          text: 'The shape again, up and down. Notice how complete it sounds when the run gets back to {1}, and how unfinished just before.',
        },
        {
          kind: 'why',
          title: 'Home gives the other notes meaning',
          text: [
            'When one low note keeps coming back, your ear measures every other note against it. A note used this way is called a pedal.',
            'The longer you stay away, the more you want to come back. That pull keeps the music moving.',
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
          text: '{b7} sits two half steps below home, and leads gently back to it. Tap every {b7} on the four lowest strings, up to fret 12. There are five.',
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
    {
      id: '1.7',
      title: 'Check: Home',
      minutes: 6,
      scale: 'minor-pentatonic',
      labels: 'names',
      steps: [
        {
          kind: 'find',
          title: 'Home, everywhere',
          text: 'You found {1} on the four lowest strings. Now tap every {1} on all of them, up to fret 12.',
          degrees: ['1'],
          upTo: 12,
          strings: [0, -1],
        },
        {
          kind: 'check',
          title: 'What do you remember?',
          text: 'Five short questions about this chapter. You can carry on however they go.',
          questions: [
            {
              ask: 'How many half steps are there in an octave?',
              options: ['Five', 'Seven', 'Twelve'],
              right: 2,
              because: 'An octave is twelve half steps, so fret 12 gives the same note as the open string, only higher.',
              lesson: '1.1',
            },
            {
              ask: 'What does the louder click tell you?',
              options: ['A new bar starts here', 'The bar ends here', 'Change to another note'],
              right: 0,
              because: 'The louder click is beat 1, the first beat of each bar.',
              lesson: '1.5',
            },
            {
              ask: 'What makes the minor pentatonic a safe place to start?',
              options: ['It has only low notes', 'No two neighbours are one half step apart', 'All its notes are the same distance apart'],
              right: 1,
              because: 'Its gaps are 3, 2, 2, 3 and 2. With no half steps, the harshest clashes never come up.',
              lesson: '1.2',
            },
            {
              ask: 'Which two neighbouring strings are tuned closer together than the rest?',
              options: ['The third and second', 'The two thickest', 'The two thinnest'],
              right: 0,
              because: 'The third and second strings are four half steps apart. All the other neighbours are five.',
              lesson: '1.6',
            },
            {
              ask: 'A power chord is home plus which note?',
              options: ['The one three half steps up', 'The one five half steps up', 'The one seven half steps up'],
              right: 2,
              because: 'Seven half steps up is the fifth. Its waves line up with home, three for every two.',
              lesson: '1.3',
            },
          ],
        },
        {
          kind: 'jam',
          title: 'Put it together',
          text: 'Use the whole shape, thin strings too. Count the bars as you play, wander off, and be back on {1} for a loud click.',
          bpm: 80,
        },
      ],
    },
  ],
}
