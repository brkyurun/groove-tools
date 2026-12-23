import { against, type Chapter } from '../types'

export const DISTANCE: Chapter = {
  number: 2,
  title: 'Distance',
  promise: 'Know how each note feels, and turn one small idea into four bars.',
  lessons: [
    {
      id: '2.1',
      title: 'Count the distance',
      minutes: 7,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Numbers travel, names do not',
          text: [
            'The distance between two notes is called an interval. The numbers on the neck are intervals counted from home.',
            'They come from the major scale, numbered 1 to 7. A flat sign means one half step lower, so ♭3 is the third note of that scale, lowered.',
            'Note names change with every key and tuning. The numbers, and how they feel, stay the same. Listen to each one against home:',
          ],
          show: ['1', 'b3', '4', '5', 'b7'],
          compare: [
            { name: '♭3', play: against(3) },
            { name: '4', play: against(5) },
            { name: '5', play: against(7) },
            { name: '♭7', play: against(10) },
            { name: 'Octave', play: against(12) },
          ],
          deeper: {
            title: 'why we count from the major scale',
            text: [
              'Measuring needs a ruler, and Western music settled on the major scale. Its seven notes got the plain numbers. Everything else is named as a little higher or lower than one of them.',
              'That is why the numbers do not match the frets. In half steps, ♭3 is 3, 4 is 5, 5 is 7, ♭7 is 10 and the octave is 12.',
              '3 and ♭3 are only one half step apart, but that one step is most of the difference between a major and a minor sound.',
            ],
          },
        },
        {
          kind: 'hear',
          title: 'Hear them in order',
          text: 'The whole shape, up and down. Follow the numbers as they light up.',
        },
        {
          kind: 'find',
          title: 'Find the ♭3',
          text: 'It is three half steps above home. Tap every ♭3 on the four lowest strings, up to fret 12. There are five.',
          degrees: ['b3'],
          upTo: 12,
        },
        {
          kind: 'jam',
          title: 'Home and one other',
          text: 'Choose one number, such as ♭3. Play only home and that note for a minute, then swap it for another. Notice how the mood changes.',
          bpm: 80,
        },
      ],
    },
    {
      id: '2.2',
      title: 'How each note feels',
      minutes: 7,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'hear',
          title: 'Hear it',
          text: 'Play it, then stop it at different points. On 1 or 5 it sounds finished. On 4 or ♭7 it hangs in the air.',
        },
        {
          kind: 'why',
          title: 'Settled and restless',
          text: [
            '1 and 5 sound settled. They share more of their overtones than any other pair in this scale, so your ear hears them as belonging together.',
            '♭3 brings the darkness. It is the note that tells you this is minor.',
            '4 and ♭7 sound restless, as if they want to move. End on one of them and your ear leans forward, waiting for more.',
          ],
          deeper: {
            title: 'the notes hidden inside home',
            text: [
              'Overtones come in a fixed order. Above home you get home again, then 5, then home, then 3, then 5 once more. So 5 is the first new note already sounding inside home.',
              'The next new one is 3, the major one. ♭3 is not among these early overtones. Some people think that is why minor sounds darker, but nobody has settled the question.',
              'After those comes something close to ♭7, about a third of a half step flatter than the one on your neck.',
            ],
          },
          show: ['1', 'b3', '4', '5', 'b7'],
        },
        {
          kind: 'find',
          title: 'Find the settled notes',
          text: 'Tap every 1 and 5 on the four lowest strings, up to fret 7. There are six.',
          degrees: ['1', '5'],
          upTo: 7,
        },
        {
          kind: 'jam',
          title: 'Unfinished, then finished',
          text: 'End one phrase on ♭7, so it hangs in the air. End the next one on 1. Keep trading.',
          bpm: 80,
        },
      ],
    },
    {
      id: '2.3',
      title: 'Say it again',
      minutes: 5,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'The answer to "what comes next?"',
          text: [
            'Play an idea once and it could be an accident. Play it again and it becomes a phrase.',
            'After a couple of repeats, the listener knows what is coming. Change only the ending and you surprise them without losing the thread.',
            'So you rarely need a second idea. What comes next is usually the same thing with a new ending.',
          ],
          deeper: {
            title: 'names for this',
            text: [
              'A short idea you can recognise is called a motif. Repeating one and changing the end is among the oldest ways to build music.',
              'Many blues verses do it with words: sing a line, sing it again, then answer it with a new one.',
              'The ending is only one thing you can change. Keep the rhythm and use other notes, or keep the notes and start them later. As long as something stays the same, people can follow.',
            ],
          },
        },
        {
          kind: 'jam',
          title: 'Three times, then change the end',
          text: 'Make up something one bar long and play it three times. On the fourth, change only the last beat or two. The louder click marks the start of each bar.',
          bpm: 80,
        },
      ],
    },
    {
      id: '2.4',
      title: 'Leave space',
      minutes: 5,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Silence is part of the idea',
          text: [
            'What you play is made of notes and gaps. The gaps are what let each note land.',
            'Play without stopping and every note matters a little less. Leave a hole, and whatever comes after it stands out.',
            'So when an idea feels weak, try taking notes away before you add any.',
          ],
          deeper: {
            title: 'playing off the beat',
            text: [
              'The beats in a bar are not equal. In a bar of four, the first is the strongest and the third comes next. Putting the weight somewhere weaker is called syncopation.',
              'Silence can do it too. Leave out a strong beat and people still feel it, even though nobody played it.',
              'A rest just before the first beat does the opposite: it clears the way, so that beat lands harder.',
            ],
          },
        },
        {
          kind: 'jam',
          title: 'Rest on beat four',
          text: 'Play whatever you like for three beats. Leave the fourth completely empty, every single time.',
          bpm: 80,
        },
      ],
    },
  ],
}
