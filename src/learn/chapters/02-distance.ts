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
            'They compare each note with the major scale, numbered 1 to 7. A flat sign means one half step lower, so ♭3 is the third note of that scale, lowered.',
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
              'Measuring needs a ruler, and this app uses the major scale. Its seven notes get the plain numbers, and everything else is a little higher or lower than one of them. Books on blues and jazz often do the same. Others count along whichever scale you are in, so the third note of a minor scale is simply 3.',
              'That is why the numbers do not match the frets. In half steps, ♭3 is 3, 4 is 5, 5 is 7, ♭7 is 10 and the octave is 12.',
              '3 and ♭3 are only one half step apart, but that one step decides whether something is called major or minor.',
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
          text: 'Play it, then stop it at different points. On 1 it sounds finished. On 4 or ♭7 it hangs in the air.',
        },
        {
          kind: 'why',
          title: 'Settled and restless',
          text: [
            '1, ♭3 and 5 sound settled. When listeners rate how well each note fits a minor key, these three come out on top, and home comes first.',
            '♭3 is also the note that makes this minor. Many people hear minor as darker or sadder.',
            '4 and ♭7 sound restless, as if they want to move. End on one of them and your ear leans forward, waiting for more.',
          ],
          deeper: {
            title: 'the notes hidden inside home',
            text: [
              'Overtones come in a fixed order. Above home you get home again, then 5, then home, then 3, then 5 once more. So 5 is the first new note already sounding inside home, and it shares more overtones with home than any other note in this scale.',
              'The next new one is 3, the major one. ♭3 is not among these early overtones, so they cannot explain why it sounds settled. Hearing minor as sad may be partly learned: in a study in Papua New Guinea, people who had heard little Western music showed no clear sign of it.',
              'After those comes something close to ♭7, about a third of a half step flatter than the one on your neck.',
            ],
          },
          show: ['1', 'b3', '4', '5', 'b7'],
        },
        {
          kind: 'find',
          title: 'Find the settled notes',
          text: 'Tap every 1, ♭3 and 5 on the four lowest strings, up to fret 5. There are seven.',
          degrees: ['1', 'b3', '5'],
          upTo: 5,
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
      id: '2.5',
      title: 'Two to a click',
      minutes: 7,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'The space between clicks',
          text: [
            'You can count to four and land on the clicks. There is room for notes between them too.',
            'Split every beat into two equal halves and count "1 and 2 and 3 and 4 and". The numbers fall on the clicks. Each "and" falls exactly halfway to the next one.',
            'Try it with your foot: down on the number, up on the "and".',
          ],
          deeper: {
            title: 'names for note lengths',
            text: [
              'Written music names lengths as fractions. In a bar of four beats, a whole note fills the bar, a half note lasts two beats and a quarter note lasts one. Half a beat is an eighth note, because eight of them fill the bar.',
              'British books use other names: a quarter note is a crotchet, and an eighth note is a quaver.',
              'The two halves are not always even. In swing and shuffle the first is longer, often about twice as long as the second.',
            ],
          },
        },
        {
          kind: 'play',
          title: 'On the click, and between',
          text: 'Four clicks to get ready, then two notes to every click, all on home. Count the "ands" out loud. If they start to rush, slow the app down.',
          bpm: 60,
          perClick: 2,
          on: 'home',
        },
        {
          kind: 'play',
          title: 'Now with the shape',
          text: 'The same counting, up and down the shape. It will not always start again on the loud click, so follow the clicks and not the shape.',
          bpm: 60,
          perClick: 2,
        },
        {
          kind: 'jam',
          title: 'Only the "ands"',
          text: 'Play home on the clicks for a few bars. Then play it only on the "ands", with nothing on the clicks. When that feels steady, mix the two and use the whole shape.',
          bpm: 65,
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
              'A short idea you can recognise is called a motif. Repeating one and changing the end is a very common way to build music.',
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
      id: '2.6',
      title: 'Three and four to a click',
      minutes: 8,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'why',
          title: 'Smaller slices',
          text: [
            'A beat can be cut into more than two. The clicks stay where they are. Only the number of notes between them changes.',
            'Three equal notes to a beat are called triplets. One way to count them is "1 trip let, 2 trip let".',
            'Four equal notes are called sixteenth notes. Count them "1 e and a, 2 e and a". Every number still lands on a click.',
          ],
          deeper: {
            title: 'why three feels so different',
            text: [
              'Two and four fit together. Cut each half of a beat in two and you have four, and the "and" stays exactly where it was. Three has nothing in the middle: its second and third notes fall on either side of the "and".',
              'That is why changing from two to three can feel like tripping, while changing from two to four just feels faster.',
              'Musicians do not agree on how to count triplets. Some say "1 la li", and some just say a word with three syllables, such as "pineapple". Use whatever keeps you even.',
            ],
          },
        },
        {
          kind: 'play',
          title: 'Three to a click',
          text: 'Triplets, all on home. Count them out loud, and make all three the same length. The third one is the easiest to rush.',
          bpm: 55,
          perClick: 3,
          on: 'home',
        },
        {
          kind: 'play',
          title: 'Four to a click',
          text: 'Now sixteenth notes, still on home. If your hand gets tense, slow down. Even matters more than fast.',
          bpm: 50,
          perClick: 4,
          on: 'home',
        },
        {
          kind: 'jam',
          title: 'Change gear',
          text: 'Play two notes to a click for two bars, then three, then four, then work your way back down. Start on home, and use the rest of the shape once the changes feel safe.',
          bpm: 55,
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
              'A rest just before the first beat does the opposite: it clears the way, so that beat often lands harder.',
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
    {
      id: '2.7',
      title: 'Check: Distance',
      minutes: 6,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'find',
          title: 'Every ♭3',
          text: 'You found ♭3 on the four lowest strings. Now tap every ♭3 on all of them, up to fret 12.',
          degrees: ['b3'],
          upTo: 12,
          strings: [0, -1],
        },
        {
          kind: 'check',
          title: 'What do you remember?',
          text: 'Five short questions. Two of them go back to the first chapter.',
          questions: [
            {
              ask: 'What does the flat sign in ♭3 tell you?',
              options: ['Play it more softly', 'It is one half step lower than 3', 'It is the third note you play'],
              right: 1,
              because: 'A flat sign means one half step lower. So ♭3 is the third note of the major scale, lowered by one fret.',
              lesson: '2.1',
            },
            {
              ask: 'Home is your open lowest string. Where is the same note, one octave up?',
              options: ['Fret 2, two strings over', 'Fret 5, one string over', 'Fret 7, on the same string'],
              right: 0,
              because: 'Two strings over is ten half steps, and two frets more makes twelve, an octave.',
              lesson: '1.1',
            },
            {
              ask: 'You end a phrase on 4. How is it likely to sound?',
              options: ['Finished', 'Darker', 'Unfinished'],
              right: 2,
              because: '4 is restless, so the phrase hangs in the air. End on 1 and it sounds finished.',
              lesson: '2.2',
            },
            {
              ask: 'You play two even notes to a click. Where does the second one fall?',
              options: ['Halfway to the next click', 'On the next click', 'Anywhere before the next click'],
              right: 0,
              because: 'The second one is the "and", exactly halfway between two clicks.',
              lesson: '2.5',
            },
            {
              ask: 'Which note sits two half steps below home, and leads gently back to it?',
              options: ['5', '♭7', '4'],
              right: 1,
              because: '♭7 is ten half steps up, so it is two short of the next home.',
              lesson: '1.4',
            },
          ],
        },
        {
          kind: 'jam',
          title: 'Put it together',
          text: 'Make up an idea one bar long. Repeat it, then change its ending. Put at least one note between the clicks, and leave at least one beat empty.',
          bpm: 75,
        },
      ],
    },
  ],
}
