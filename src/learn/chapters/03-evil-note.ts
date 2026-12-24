import { against, type Chapter } from '../types'

export const EVIL_NOTE: Chapter = {
  number: 3,
  title: 'The evil note',
  promise: 'Build tension on purpose, then let it go.',
  lessons: [
    {
      id: '3.1',
      title: 'Halfway',
      minutes: 9,
      scale: 'blues',
      labels: 'degrees',
      steps: [
        {
          kind: 'hear',
          title: 'Hear the new note',
          text: 'This is the usual blues scale: the minor pentatonic you know, with ♭5 squeezed in between 4 and 5. Listen for the moment it turns sour.',
        },
        {
          kind: 'why',
          title: 'Exactly in the middle',
          text: [
            '♭5 sits six half steps above home. An octave is twelve, so this note is exactly halfway. The distance is called a tritone.',
            'The notes on either side of it, 4 and 5, both blend well with home. ♭5 grates against it.',
            'Blending is not the same as sounding finished: 4 blends, but still wants to move. Listen to all three:',
          ],
          compare: [
            { name: '4', play: against(5) },
            { name: '♭5', play: against(6) },
            { name: '5', play: against(7) },
          ],
          deeper: {
            title: 'why halfway sounds so unsettled',
            text: [
              'Every note contains quieter, higher notes called overtones. When two notes share some of them, they blend. A fifth shares many. A tritone shares almost none, and several land so close together that they clash.',
              'Some of this may be learned. Researchers still disagree about how much of our taste for smooth sounds we are born with, and how much comes from the music we grow up with.',
              'You may have heard that the church banned this sound as the devil in music. There is no good evidence of a ban. The nickname does appear in music books from the early 1700s, but not only for this sound. It was used for other clashes too.',
            ],
          },
          show: ['1', 'b5'],
        },
        {
          kind: 'find',
          title: 'Find the middle',
          text: 'Tap every ♭5 on the four lowest strings, up to fret 12. There are four.',
          degrees: ['b5'],
          upTo: 12,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'Four clicks, then up the shape and back down, over and over. Follow the clicks, even when the shape starts again in the middle of a bar. Slow it down until it feels easy.',
          bpm: 60,
        },
        {
          kind: 'jam',
          title: 'Home and ♭5',
          text: 'Use only home and ♭5. Stay on home until it feels safe, then switch. Notice how soon you want to get back.',
          bpm: 80,
        },
      ],
    },
    {
      id: '3.2',
      title: 'Let it go',
      minutes: 9,
      scale: 'blues',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'It wants to move',
          text: [
            'A tense note makes you wait for something. ♭5 has a way out on both sides: 4 is one half step below it, and 5 is one half step above.',
            'Moving from a tense note to a calmer one is called resolving it. Tense notes often resolve by a single half step, as this one does.',
            '5 is a settled note, so rising to it sounds finished. 4 is a little restless itself, so falling to it keeps things moving. Hear both:',
          ],
          compare: [
            { name: 'Up to 5', play: [[0], [0, 6], [0, 7]] },
            { name: 'Down to 4', play: [[0], [0, 6], [0, 5]] },
          ],
          deeper: {
            title: 'notes that lean',
            text: [
              'A note that leans towards its neighbour is called a tendency tone. The neighbour is usually one half step away, so the move can sound like one voice shifting its weight, rather than two separate notes.',
              'Much of classical harmony runs on this. The tension in a dominant seventh chord comes from a tritone between two of its notes, and each of them moves by a small step into the next chord.',
              'Bends use the same pull. Push 4 up by two half steps and you slide right through ♭5 on the way to 5. Blues players often stop at a pitch in between. Those are called blue notes, and no fret has them.',
            ],
          },
          show: ['4', 'b5', '5'],
        },
        {
          kind: 'find',
          title: 'Find both ways out',
          text: 'Tap every 4, ♭5 and 5 on the four lowest strings, up to fret 4. There are six.',
          degrees: ['4', 'b5', '5'],
          upTo: 4,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'Going up, ♭5 rises to 5. Coming down, it falls to 4. Listen for the difference as you play along.',
          bpm: 60,
        },
        {
          kind: 'jam',
          title: 'Hold it, then let go',
          text: 'Hold ♭5 a little longer than feels comfortable, then move to 4 or 5. Try both, and let the one you choose decide what you play next.',
          bpm: 80,
        },
      ],
    },
    {
      id: '3.3',
      title: 'On the beat or between',
      minutes: 10,
      scale: 'blues',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Timing decides how harsh it is',
          text: [
            'Notes that land on a click stand out more than notes in between. The loud first click counts most of all.',
            'Put ♭5 on the loud click and nobody can miss it. Put it between two clicks, on the way from 4 to 5, and it only adds a little colour as it passes.',
            'So you can use the same few notes to sound smooth or rough. All you change is when you play them.',
          ],
          deeper: {
            title: 'passing notes',
            text: [
              'A note that fills the gap between two others is called a passing note. Between beats it is unaccented, and you hear movement more than a clash.',
              'On the beat it is an accented passing note. The clash is easier to hear there, which can be the whole point.',
              'Filling gaps with half steps is called chromatic playing, from the Greek word for colour. Many notes can pass like this, as long as they move by a small step to a note that belongs.',
            ],
          },
          show: ['4', 'b5', '5'],
        },
        {
          kind: 'find',
          title: 'Build the shape from memory',
          text: 'Tap all ten notes of the shape on the four lowest strings, up to fret 3.',
          degrees: ['1', 'b3', '4', 'b5', '5', 'b7'],
          upTo: 3,
        },
        {
          kind: 'play',
          title: 'Hear it slip past',
          text: 'With two notes to a click, ♭5 always falls between clicks here. Play along and notice how little it disturbs anything.',
          bpm: 65,
        },
        {
          kind: 'jam',
          title: 'On it, then between',
          text: 'Spend a minute putting ♭5 right on the loud click. Then spend a minute hiding it between clicks, on the way from 4 to 5 or back.',
          bpm: 75,
        },
      ],
    },
    {
      id: '3.5',
      title: 'Over the bar line',
      minutes: 8,
      scale: 'blues',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Tension first, then the loud click',
          text: [
            'Written music draws a line between one bar and the next, called the bar line. Beat 4 comes just before it, and the loud click just after.',
            'That makes beat 4 a good place for ♭5. It leaves the listener hanging for one beat, right before the strongest one.',
            'Then let it go on the loud click. Move up to 5, and the tension and the bar end together.',
          ],
          deeper: {
            title: 'notes that lead into beat 1',
            text: [
              'A phrase does not have to start on beat 1. Notes that lead into it are called a pickup, or an anacrusis.',
              'You already know one. In "Happy Birthday", the word "happy" is the pickup, and the weight falls on "birth".',
              'So a bar line shows you how to count, not where ideas begin and end. Many of them start before it and finish after it.',
            ],
          },
          show: ['b5', '5'],
        },
        {
          kind: 'find',
          title: 'Find the pairs',
          text: 'Tap every ♭5, and the 5 one fret above it, on the four lowest strings up to fret 7. There are six.',
          degrees: ['b5', '5'],
          upTo: 7,
        },
        {
          kind: 'play',
          title: 'Hear it cross the line',
          text: 'One note to a click this time. Count along: the first ♭5 falls on beat 4, and 5 arrives on the loud click. Later on it falls on beat 2 as well. Listen for which one sounds more like an arrival.',
          bpm: 70,
          perClick: 1,
        },
        {
          kind: 'jam',
          title: 'Hang on beat 4',
          text: 'Play what you like for three beats, put ♭5 on beat 4, and land on 5 with the loud click. Once you have it, try landing on home instead.',
          bpm: 75,
        },
      ],
    },
    {
      id: '3.4',
      title: 'Choose your trouble',
      minutes: 8,
      scale: 'blues',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Calm makes tension count',
          text: [
            'A harsh note stands out among calm ones. Among other harsh notes, it disappears.',
            'So the calm part does half the work. Give the listener a few bars that feel safe, then break them.',
            'How you end it is up to you. Land on home and it feels complete. Stop on ♭5 and it stays open.',
          ],
          deeper: {
            title: 'one sound, two names',
            text: [
              'The note halfway up has two names. Seen as a lowered 5 it is ♭5. Seen as a raised 4 it is ♯4. On a guitar both are the same fret.',
              'Seven-note scales use each letter once, and that decides the names. The blues scale has a 4, a 5 and the note between them, so one letter has to appear twice, and people write it either way. This app uses ♭5.',
              'That can look odd. When home is B♭, 5 is F, so ♭5 is written F♭, even though it is the same fret as E.',
            ],
          },
          show: ['1', 'b3', '4', 'b5', '5', 'b7'],
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'The shape once more, a little faster. If you stumble, slow it down. Clean and slow teaches your hands more than fast and messy.',
          bpm: 75,
        },
        {
          kind: 'jam',
          title: 'Three calm bars, one tense',
          text: 'Play three bars without ♭5. In the fourth, use it as much as you like. Then land on home at the next loud click.',
          bpm: 80,
        },
      ],
    },
    {
      id: '3.6',
      title: 'Check: The evil note',
      minutes: 6,
      scale: 'blues',
      labels: 'degrees',
      steps: [
        {
          kind: 'find',
          title: 'Every ♭5',
          text: 'You found ♭5 on the four lowest strings. Now tap every ♭5 on all of them, up to fret 12.',
          degrees: ['b5'],
          upTo: 12,
          strings: [0, -1],
        },
        {
          kind: 'check',
          title: 'What do you remember?',
          text: 'Five short questions. Two of them go back to earlier chapters.',
          questions: [
            {
              ask: 'How far above home is ♭5?',
              options: ['Five half steps', 'Six half steps', 'Seven half steps'],
              right: 1,
              because: 'Six is exactly half of an octave. The distance is called a tritone.',
              lesson: '3.1',
            },
            {
              ask: 'Where can ♭5 go if it moves by one half step?',
              options: ['Only down to 4', 'Only up to 5', 'Down to 4 or up to 5'],
              right: 2,
              because: 'It sits right between them. Rising to 5 sounds finished, and falling to 4 keeps things moving.',
              lesson: '3.2',
            },
            {
              ask: 'Where does ♭5 stand out the most?',
              options: ['On the loud click', 'On beat 2', 'Between two clicks'],
              right: 0,
              because: 'The loud click counts most of all. Between clicks, the same note only passes by.',
              lesson: '3.3',
            },
            {
              ask: 'How many notes to a beat are triplets?',
              options: ['Two', 'Three', 'Four'],
              right: 1,
              because: 'Triplets are three equal notes to a beat. Four are called sixteenth notes.',
              lesson: '2.6',
            },
            {
              ask: 'From which string on does a shape sit one fret higher than you might expect?',
              options: ['The second', 'The fourth', 'The sixth'],
              right: 0,
              because: 'The third and second strings are only four half steps apart, so everything from the second string on moves up a fret.',
              lesson: '1.6',
            },
          ],
        },
        {
          kind: 'jam',
          title: 'Put it together',
          text: 'Stay calm for a few bars. Put ♭5 on beat 4, then let go on the loud click. Next time, make the listener wait a little longer.',
          bpm: 80,
        },
      ],
    },
  ],
}
