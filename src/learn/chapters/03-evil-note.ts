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
          text: 'This is the blues scale: the minor pentatonic you know, with ♭5 squeezed in between 4 and 5. Listen for the moment it turns sour.',
        },
        {
          kind: 'why',
          title: 'Exactly in the middle',
          text: [
            '♭5 sits six half steps above home. An octave is twelve, so this note is exactly halfway. The distance is called a tritone.',
            'The notes on either side of it, 4 and 5, both blend well with home. ♭5 grates against it. Listen to all three:',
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
              'You may have heard that the church banned this sound as the devil in music. There is no evidence of a ban. The nickname shows up in music books from the early 1700s, as a warning to students that the interval was harsh and hard to handle.',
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
            'Moving from a tense note to a calmer one is called resolving it. The smaller the step, the smoother it sounds.',
            '5 is a settled note, so rising to it sounds finished. 4 is a little restless itself, so falling to it keeps things moving. Hear both:',
          ],
          compare: [
            { name: 'Up to 5', play: [[0], [0, 6], [0, 7]] },
            { name: 'Down to 4', play: [[0], [0, 6], [0, 5]] },
          ],
          deeper: {
            title: 'why half steps pull so hard',
            text: [
              'A half step is the smallest move from one fret to another. Because the note barely moves, the ear hears one voice shifting its weight, rather than two separate notes.',
              'Much of classical harmony runs on this. The tension in a dominant seventh chord comes from a tritone between two of its notes, and each of them moves by a small step into the next chord.',
              'Bends use the same pull. Push 4 up by two half steps and you slide right through ♭5 on the way to 5.',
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
              'On the beat it is an accented passing note. The clash is easier to hear there, which is exactly why composers use it.',
              'Filling gaps with half steps is called chromatic playing, from the Greek word for colour. Almost any note can pass, as long as it moves by a small step to a note that belongs.',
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
              'Most scales use each letter once, and that decides the name. The blues scale has a 4, a 5 and the note between them, so one letter has to appear twice, and people write it either way. This app uses ♭5.',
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
  ],
}
