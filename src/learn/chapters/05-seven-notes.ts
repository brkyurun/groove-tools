import type { Chapter } from '../types'

const ALL = ['1', '2', 'b3', '4', '5', 'b6', 'b7']

export const SEVEN_NOTES: Chapter = {
  number: 5,
  title: 'Seven notes',
  promise: 'Answer your own ideas with a fuller, darker scale.',
  lessons: [
    {
      id: '5.1',
      title: 'Two more notes',
      minutes: 9,
      scale: 'minor',
      labels: 'degrees',
      steps: [
        {
          kind: 'hear',
          title: 'Hear seven notes',
          text: 'This is the natural minor scale. All five notes of the minor pentatonic are in it, plus two new ones: 2 and ♭6. Listen for how much smoother it climbs.',
        },
        {
          kind: 'why',
          title: 'Filling the wide gaps',
          text: [
            'The gaps in the minor pentatonic are 3, 2, 2, 3 and 2. The two wide ones run from 1 to ♭3, and from 5 to ♭7.',
            'Each new note drops into one of them. 2 sits between 1 and ♭3, and ♭6 sits between 5 and ♭7. Now no gap is wider than two frets.',
            'The scale is fuller, but less safe. Both new notes have a neighbour only one half step away, so they need a little more care.',
          ],
          deeper: {
            title: 'why seven notes',
            text: [
              'Notes are named with seven letters, A to G. This scale uses each of them exactly once. Start on A, use only plain letters, and you get A B C D E F G: A natural minor.',
              'Start anywhere else and some letters need a sharp or a flat to keep the gaps the same. When home is E♭, ♭6 has to be some kind of C, so it is written C♭, even though it is the same fret as B.',
              'Seven is a habit more than a law. The pentatonic has five notes and the blues scale has six, and both work perfectly well.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'find',
          title: 'Find the new notes',
          text: 'Tap every 2 and ♭6 on the four lowest strings, up to fret 4. There are three.',
          degrees: ['2', 'b6'],
          upTo: 4,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'Most strings now have three notes instead of two. Give each fret its own finger, and slow it down until your hand stops hurrying.',
          bpm: 55,
        },
        {
          kind: 'jam',
          title: 'One new note at a time',
          text: 'Play the five notes you already know. In each phrase, add 2 or ♭6 once, and only once. Notice what it does to the mood.',
          bpm: 75,
        },
      ],
    },
    {
      id: '5.2',
      title: 'The small steps pull',
      minutes: 9,
      scale: 'minor',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Each new note leans',
          text: [
            'The closer a restless note is to a calmer one, the more it seems to lean towards it. Both new notes are one half step from a neighbour.',
            '♭6 leans down to 5. It is a heavy, sinking sound, and much of the sadness in this scale comes from it.',
            '2 leans up to ♭3, the note that makes the scale minor. Hear both:',
          ],
          compare: [
            { name: '♭6 down to 5', play: [[0], [0, 8], [0, 7]] },
            { name: '2 up to ♭3', play: [[0], [0, 2], [0, 3]] },
          ],
          deeper: {
            title: 'the pull that is missing',
            text: [
              'In a major scale the note just below home is 7, only one half step away. It leans into home so strongly that it is called the leading note.',
              'Natural minor has ♭7 instead, two half steps below. The way home is gentler, and that is part of its sound. Composers who wanted the stronger pull raised ♭7 by a half step. The result is called harmonic minor.',
              'Going down, natural minor has all the pull it needs. The walk from home through ♭7 and ♭6 to 5 was a favourite for sad songs in the 1600s.',
            ],
          },
          show: ['2', 'b3', '5', 'b6'],
        },
        {
          kind: 'find',
          title: 'Find the sinking pair',
          text: 'Tap every 5, and the ♭6 right beside it, on the four lowest strings up to fret 5. There are four.',
          degrees: ['5', 'b6'],
          upTo: 5,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'Going up, listen to 2 rising into ♭3. Coming down, listen to ♭6 sinking into 5.',
          bpm: 60,
        },
        {
          kind: 'jam',
          title: 'Let it sink',
          text: 'Play whatever you like, but end every phrase by falling from ♭6 to 5. Hold ♭6 for a moment before you let it go.',
          bpm: 75,
        },
      ],
    },
    {
      id: '5.3',
      title: 'Two homes',
      minutes: 10,
      scale: 'minor',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Move home, keep the notes',
          text: [
            'Home is not fixed by the notes. It is wherever the music comes to rest.',
            'Rest on 1 and these seven notes sound minor. Rest on ♭3 and the very same notes sound major. In your tuning, that is {1} minor and {b3} major.',
            'Here are two short walks down the scale, using the notes on this neck. Each one comes to rest on a different home:',
          ],
          compare: [
            { name: 'Rest on 1', play: [[5], [3], [2], [0]] },
            { name: 'Rest on ♭3', play: [[8], [7], [5], [3]] },
          ],
          deeper: {
            title: 'relatives',
            text: [
              'A minor key and a major key that share all their notes are called relatives. The major home is always three half steps above the minor one, so A minor goes with C major.',
              'Written music lists its sharps or flats once, at the start of each line. That list is the key signature. Relatives have the same one, so it cannot tell you which of the two you are in. You have to look at where the music rests.',
              'Many songs use this. They sit in minor for the verse and move to the relative major for the chorus, and it feels as if the light came on.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'find',
          title: 'Find the other home',
          text: '♭3 is the major home, and ♭7 is its fifth, the note that supports it best. Tap every ♭3 and ♭7 on the four lowest strings, up to fret 5. There are five.',
          degrees: ['b3', 'b7'],
          upTo: 5,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'Nothing about the shape changes. As you play, try to hear ♭3 as home instead of 1. It gets easier if you hum it first.',
          bpm: 65,
        },
        {
          kind: 'jam',
          title: 'A minute in each',
          text: 'For a minute, start and end every phrase on 1. For the next, start and end on ♭3, lean on ♭7, and leave the open lowest string alone.',
          bpm: 80,
        },
      ],
    },
    {
      id: '5.4',
      title: 'Question and answer',
      minutes: 8,
      scale: 'minor',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Same start, two endings',
          text: [
            'A phrase that stops on a restless note sounds like a question. In this scale that means 2, 4, ♭6 or ♭7. A phrase that stops on home sounds like an answer.',
            'To make the two belong together, start them the same way. Only the ending has to change.',
            'These two differ by a single note:',
          ],
          compare: [
            { name: 'Question', play: [[7], [5], [3], [2]] },
            { name: 'Answer', play: [[7], [5], [3], [0]] },
          ],
          deeper: {
            title: 'an old way to build a tune',
            text: [
              'Music books call the question an antecedent, the answer a consequent, and the pair a period. Each half is often four bars long. Music from the time of Mozart is full of them.',
              'The question may stop anywhere that feels open. The answer has to sound more final, and that difference is what holds the pair together.',
              'Call and response is a close relative, with roots in African music. There the answer usually comes from someone else: a choir answers a singer, or a guitar answers a voice.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'The shape once more, a little faster. When you stop, notice which note you stopped on. Did you ask, or answer?',
          bpm: 70,
        },
        {
          kind: 'jam',
          title: 'Two bars ask, two bars answer',
          text: 'Play a two-bar question and stop on a restless note. Start the answer the same way, but land on home. The loud click marks each bar.',
          bpm: 80,
        },
      ],
    },
  ],
}
