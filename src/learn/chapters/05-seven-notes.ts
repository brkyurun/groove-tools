import { against, type Chapter } from '../types'

const ALL = ['1', '2', 'b3', '4', '5', 'b6', 'b7']

export const SEVEN_NOTES: Chapter = {
  number: 5,
  title: 'Seven notes',
  promise: 'Answer your own ideas with a fuller, darker scale.',
  lessons: [
    {
      id: '5.1',
      title: 'Two more notes',
      minutes: 7,
      scale: 'minor',
      labels: 'degrees',
      steps: [
        {
          kind: 'hear',
          title: 'Hear seven notes',
          text: 'This is the natural minor scale. All five notes of the minor pentatonic are in it, plus two new ones: 2 and ♭6.',
        },
        {
          kind: 'why',
          title: 'Filling the wide gaps',
          text: [
            'The gaps in the minor pentatonic are 3, 2, 2, 3 and 2. The two wide ones run from 1 to ♭3, and from 5 to ♭7.',
            'Each new note drops into one of them. 2 sits between 1 and ♭3, and ♭6 sits between 5 and ♭7. Now no gap is wider than two frets.',
            'The scale is fuller, but less safe: both new notes have a neighbour only one half step away.',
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
          kind: 'play',
          title: 'Play it with the app',
          text: 'Most strings now have three notes instead of two. Give each fret its own finger, and slow down until it feels easy.',
          bpm: 55,
        },
        {
          kind: 'jam',
          title: 'Old notes, new notes',
          text: 'Start with the five notes you already know. Once they feel safe, use all seven, and listen for the two that sound new.',
          bpm: 75,
        },
      ],
    },
    {
      id: '5.5',
      title: 'One at a time',
      minutes: 9,
      scale: 'minor',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Meet them one by one',
          text: [
            'Seven notes give you more to choose from, and make it easier to run up and down without choosing anything. So add the new ones one at a time.',
            '2 is two half steps above home, the first note you meet on the way up. ♭6 is eight half steps above home, just past 5.',
            'Listen to each one against home, and decide for yourself which sounds darker:',
          ],
          compare: [
            { name: '2', play: against(2) },
            { name: '♭6', play: against(8) },
          ],
          deeper: {
            title: 'why 2 is the easier one to add',
            text: [
              'Add only 2 to the minor pentatonic and you have six notes. This is called the minor hexatonic scale: the natural minor with its sixth note left out.',
              'That sixth note is where minor scales often differ. Natural minor has ♭6. The Dorian scale has 6, one half step higher, and is otherwise the same.',
              'So 2 fits both of them, while ♭6 makes a choice. ♭6 is not one of the notes in Dorian.',
            ],
          },
          show: ['2', 'b6'],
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
          title: 'Point them out',
          text: 'One note to a click, so there is time to think. Each time you reach 2 or ♭6, play it a little louder than the rest.',
          bpm: 75,
          perClick: 1,
        },
        {
          kind: 'jam',
          title: 'First 2, then ♭6',
          text: 'For a minute, play the five notes you already know and use 2 once in each phrase. For the next minute, leave 2 out and use ♭6 instead.',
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
            'Restless notes often lean towards a calmer note one half step away. Both new notes have one.',
            '♭6 leans down to 5. Many people hear it as a heavy, sinking sound.',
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
              'Going down is another story. The walk from home through ♭7 and ♭6 to 5 has carried so much sorrow over the years that it has a name of its own: the lament bass.',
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
              'Music books call the question an antecedent, the answer a consequent, and the pair a period. Each half is often four bars long. Balanced pairs like this are a hallmark of music from the time of Haydn and Mozart.',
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
    {
      id: '5.6',
      title: 'Check: Seven notes',
      minutes: 7,
      scale: 'minor',
      labels: 'degrees',
      steps: [
        {
          kind: 'find',
          title: 'Every ♭6',
          text: 'You found ♭6 near the nut, on the lowest strings. Now tap every ♭6 on all of them, up to fret 12.',
          degrees: ['b6'],
          upTo: 12,
          strings: [0, -1],
        },
        {
          kind: 'check',
          title: 'What do you remember?',
          text: 'Five short questions. Two of them go back to earlier chapters.',
          questions: [
            {
              ask: 'Which two notes turn the minor pentatonic into the natural minor scale?',
              options: ['2 and ♭6', '♭5 and 6', '3 and 7'],
              right: 0,
              because: '2 fills the gap between 1 and ♭3, and ♭6 fills the one between 5 and ♭7.',
              lesson: '5.1',
            },
            {
              ask: '♭6 leans towards a calmer note, one half step away. Which one?',
              options: ['♭7', '1', '5'],
              right: 2,
              because: '5 is right below ♭6. ♭7 is two half steps above it, and restless itself.',
              lesson: '5.2',
            },
            {
              ask: 'These seven notes sound minor when the music rests on 1. Where does it rest to sound major?',
              options: ['On 5', 'On ♭3', 'On ♭7'],
              right: 1,
              because: 'The notes stay the same. Only home moves, from 1 to ♭3.',
              lesson: '5.3',
            },
            {
              ask: 'Which note is the easiest place to slide from one shape into the next?',
              options: ['Home', '4', '♭7'],
              right: 0,
              because: 'It belongs to both shapes, and you always know where it is.',
              lesson: '4.3',
            },
            {
              ask: 'What is it called when a tense note moves to a calmer one?',
              options: ['Looping', 'Counting in', 'Resolving'],
              right: 2,
              because: '♭5 resolves to 4 or 5 like this, by one half step.',
              lesson: '3.2',
            },
          ],
        },
        {
          kind: 'jam',
          title: 'Put it together',
          text: 'Ask a two-bar question using only the five notes you knew before. Put 2 or ♭6 into the answer, and end it on home.',
          bpm: 80,
        },
      ],
    },
  ],
}
