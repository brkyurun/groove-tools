import type { Chapter } from '../types'

const ALL = ['1', 'b3', '4', '5', 'b7']

export const OUT_OF_THE_BOX: Chapter = {
  number: 4,
  title: 'Out of the box',
  promise: 'Carry one idea along the whole neck.',
  lessons: [
    {
      id: '4.1',
      title: 'One string',
      minutes: 8,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      where: 'one-string',
      steps: [
        {
          kind: 'why',
          title: 'The scale in a straight line',
          text: [
            'On a single string you can see what a scale really is: a pattern of gaps. Minor pentatonic sits at frets 0, 3, 5, 7, 10 and 12, so the gaps are 3, 2, 2, 3 and 2.',
            'At fret 12 you are home again, one octave up, and the same gaps start over.',
            'The shapes you know are this same line, folded across the strings so your hand can stay in one place.',
          ],
          deeper: {
            title: 'why the gaps always add up to 12',
            text: [
              'An octave is 12 half steps, so the gaps of any scale add up to 12. Here it is 3 + 2 + 2 + 3 + 2. For the major scale it is 2 + 2 + 1 + 2 + 2 + 2 + 1.',
              'The pattern goes round in a circle, and you can start anywhere on it. Start from ♭3 and the gaps read 2, 2, 3, 2, 3. That is the major pentatonic, made of the very same notes.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'find',
          title: 'Find the line',
          text: 'Tap every note of the scale on the lowest string, up to fret 12. There are six.',
          degrees: ALL,
          upTo: 12,
          strings: [0, 0],
        },
        {
          kind: 'play',
          title: 'Up and back',
          text: 'Play along on the lowest string. Try it with a single finger, sliding from note to note, and feel which gaps are wide and which are narrow.',
          bpm: 50,
        },
        {
          kind: 'jam',
          title: 'Nowhere else to go',
          text: 'Stay on the lowest string. Only two choices are left: how far to move, and when. See how much you can get out of them.',
          bpm: 75,
        },
      ],
    },
    {
      id: '4.2',
      title: 'Next door',
      minutes: 9,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      where: 2,
      steps: [
        {
          kind: 'hear',
          title: 'Hear shape 2',
          text: 'The same five notes as shape 1, a little further up the neck. Listen for home. It is no longer the lowest note.',
        },
        {
          kind: 'why',
          title: 'Where one ends, the next begins',
          text: [
            'On every string, the highest note of shape 1 also belongs to shape 2. So you already know about half of this shape.',
            'What has moved is home. The one to remember is at fret 2, two strings over from the lowest. It was in shape 1 as well, so you have played it many times.',
          ],
          deeper: {
            title: 'why there are five shapes, and why they bend',
            text: [
              'The scale has five notes, so there are five notes a shape can start from on the lowest string. After the fifth, shape 1 comes round again, twelve frets higher.',
              'Neighbouring strings are five half steps apart, except the third and second strings, which are only four apart. Every shape shifts by one fret there, so none of them look even.',
              'The smaller gap does have a use. It puts the first and sixth strings on the same note, two octaves apart. With five half steps everywhere, they would no longer match.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'find',
          title: 'Build shape 2',
          text: 'Tap all eight notes of the shape on the four lowest strings, from fret 2 to fret 5.',
          degrees: ALL,
          from: 2,
          upTo: 5,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'Up shape 2 and back down. Keep your hand where it is and let your fingers do the reaching.',
          bpm: 60,
        },
        {
          kind: 'jam',
          title: 'Come home somewhere new',
          text: 'Improvise in shape 2 only. Start wherever you like, but end every phrase on home at fret 2.',
          bpm: 80,
        },
      ],
    },
    {
      id: '4.3',
      title: 'Slide across',
      minutes: 9,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      crosses: 2,
      steps: [
        {
          kind: 'why',
          title: 'Meet at home',
          text: [
            'To get from one shape to the next, you need a note that belongs to both. The easiest one is home, at fret 2, two strings over from the lowest.',
            'Reach it from shape 1, then slide up the same string to fret 5. Your hand is now in shape 2.',
            'Done well, nobody hears the join. They only hear a line that keeps climbing.',
          ],
          deeper: {
            title: 'same note, different string',
            text: [
              'Most notes can be played in more than one place. Fret 5 on your lowest string gives the same note as the next string played open.',
              'The pitch is the same, but the sound is not. Played higher up the neck, on a thicker string, it usually sounds warmer. On a thinner string nearer the nut it is usually brighter.',
              'So choosing a shape is also choosing a tone. Try the same idea in two places and keep the one you like better.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'play',
          title: 'Cross with the app',
          text: 'The app climbs shape 1, slides from fret 2 to fret 5, and carries on in shape 2. Then it comes back the same way. Listen once, then join in.',
          bpm: 55,
        },
        {
          kind: 'jam',
          title: 'Start here, end there',
          text: 'Begin each phrase in one shape and finish it in the other. Take turns at which one you start in.',
          bpm: 75,
        },
      ],
    },
    {
      id: '4.5',
      title: 'Shape 3',
      minutes: 9,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      where: 3,
      steps: [
        {
          kind: 'hear',
          title: 'Hear shape 3',
          text: 'The same five notes, higher up again. This shape starts below home, on 4. Home is the fourth note you hear.',
        },
        {
          kind: 'why',
          title: 'Half of it you already know',
          text: [
            'On every string, the highest note of shape 2 is the lowest note of shape 3. So there is only one new note to learn on each string. The shapes after this one join in the same way.',
            'Home is now at fret 7, one string over from the lowest. It is the very same note as the home you used in shape 2, played on a thicker string.',
          ],
          deeper: {
            title: 'finding 4 and 5 from anywhere',
            text: [
              'Neighbouring strings are five half steps apart. So from home, the same fret one string over is always 4. Two frets further up that string is 5.',
              'In this shape, home is at fret 7. On the next string, 4 is at fret 7 and 5 is at fret 9, just outside the shape.',
              'From the third string to the second the gap is only four, so there you add one fret: 4 is one fret up, and 5 is three.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'find',
          title: 'Build shape 3',
          text: 'Tap all eight notes of the shape on the four lowest strings, from fret 4 to fret 7.',
          degrees: ALL,
          from: 4,
          upTo: 7,
        },
        {
          kind: 'play',
          title: 'Play it with the app',
          text: 'Up shape 3 and back down. On the three lowest strings the frets are the same, 5 and 7, so your fingers can repeat themselves.',
          bpm: 60,
        },
        {
          kind: 'jam',
          title: 'Come up from below',
          text: 'Three notes of this shape sit below home: 4, 5 and ♭7. Start each phrase down there, and climb until you reach home at fret 7.',
          bpm: 80,
        },
      ],
    },
    {
      id: '4.6',
      title: 'Shape 4',
      minutes: 9,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      where: 3,
      crosses: 1,
      steps: [
        {
          kind: 'why',
          title: 'A shape with two homes',
          text: [
            'You already know the way in. From shape 1 to shape 2 you slid from home up to ♭3. Do the same here: from home at fret 7, one string over from the lowest, slide up to fret 10. Your hand is now in shape 4.',
            'This shape has two homes within easy reach. One is at fret 7, where you started the slide. The other is an octave higher, two strings further over, at fret 9.',
          ],
          deeper: {
            title: 'what happens during a slide',
            text: [
              'Your finger passes over the frets in between, so a slide on a guitar is really a very fast run of half steps.',
              'A continuous glide, with no steps at all, is called portamento. Guitarists can get it by moving a glass or metal slide along the strings instead of a finger.',
              'You can pick both notes, or only the first and let the slide sound the second. Joining notes smoothly like that is called legato, Italian for "tied together".',
            ],
          },
          show: ALL,
        },
        {
          kind: 'find',
          title: 'Build shape 4',
          text: 'Tap all eight notes of the shape on the four lowest strings, from fret 7 to fret 10.',
          degrees: ALL,
          from: 7,
          upTo: 10,
        },
        {
          kind: 'play',
          title: 'Cross with the app',
          text: 'The app climbs shape 3, slides from fret 7 to fret 10, and carries on in shape 4. Listen once, then join in.',
          bpm: 55,
        },
        {
          kind: 'jam',
          title: 'Low home, high home',
          text: 'Use both shapes. End one phrase on home at fret 7, and the next on home at fret 9. Listen to how much that one choice changes the ending.',
          bpm: 75,
        },
      ],
    },
    {
      id: '4.7',
      title: 'Shape 5, and round again',
      minutes: 9,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      where: 4,
      crosses: 3,
      steps: [
        {
          kind: 'why',
          title: 'The last one leads to the first',
          text: [
            'Slide from home once more, this time from the high one in shape 4. Go from fret 9 to fret 12, and you are in shape 5.',
            'On the four lowest strings, the highest notes of shape 5 are all at fret 12. Those are your open strings, one octave up. Shape 1 starts from open strings, so it starts again here.',
            'After shape 5 comes shape 1, and all five come round in the same order. You now have the whole neck.',
          ],
          deeper: {
            title: 'the same map in any key',
            text: [
              'In these lessons home is an open string. Put home at another fret and every shape moves by the same number of frets. The order never changes.',
              'Say home is at fret 5 on the lowest string. Shape 1 starts there. Shape 2 starts three frets higher, at fret 8.',
              'Shape 5 is on the other side, between frets 2 and 5. So there is a shape on both sides of shape 1, not only above it.',
            ],
          },
          show: ALL,
        },
        {
          kind: 'find',
          title: 'Build shape 5',
          text: 'Tap all eight notes of the shape on the four lowest strings, from fret 9 to fret 12.',
          degrees: ALL,
          from: 9,
          upTo: 12,
        },
        {
          kind: 'play',
          title: 'Cross with the app',
          text: 'The app climbs shape 4, slides from fret 9 to fret 12, and carries on in shape 5. Then it comes back the same way.',
          bpm: 55,
        },
        {
          kind: 'jam',
          title: 'Keep going',
          text: 'Work your way from shape 4 into shape 5. If your guitar lets you reach, carry on into shape 1 above fret 12. Then find your way back down.',
          bpm: 75,
        },
      ],
    },
    {
      id: '4.4',
      title: 'Same idea, new place',
      minutes: 10,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      crosses: 2,
      steps: [
        {
          kind: 'why',
          title: 'Two strings over, two frets up',
          text: [
            'Play something on your two lowest strings. Now move every note two strings over and two frets up. It is the same idea, one octave higher.',
            'So one idea gives you two. The second can sound like an echo, or like an answer. Listen:',
          ],
          compare: [
            { name: 'Low', play: [[0], [3], [5], [7]] },
            { name: 'An octave up', play: [[12], [15], [17], [19]] },
          ],
          deeper: {
            title: 'when two frets become three',
            text: [
              'It works because of simple sums. Two strings over is 5 + 5 half steps, and two more frets makes 12, an octave.',
              'Nearer the thin strings you cross the smaller gap between the third and second strings. Now it is 5 + 4, so you need three frets to reach 12.',
              'Or skip the sums: move any idea twelve frets up on the same strings, and nothing about the fingering changes.',
            ],
          },
          show: ['1', 'b3', '4', '5'],
        },
        {
          kind: 'find',
          title: 'Find the echo',
          text: 'The two lowest strings start with 1, ♭3, 4 and 5. Tap the same notes an octave up, on the next two strings. There are four.',
          degrees: ['1', 'b3', '4', '5'],
          from: 2,
          upTo: 5,
          strings: [2, 3],
        },
        {
          kind: 'play',
          title: 'Cross again, a little faster',
          text: 'Back to shapes 1 and 2, on the path from "Slide across". Listen for 1, ♭3, 4 and 5 coming round a second time, an octave higher.',
          bpm: 65,
        },
        {
          kind: 'jam',
          title: 'Low, then high',
          text: 'Make up something short on the two lowest strings. Repeat it two strings over and two frets up. Then turn it round: high first, low second.',
          bpm: 80,
        },
      ],
    },
    {
      id: '4.8',
      title: 'Check: Out of the box',
      minutes: 7,
      scale: 'minor-pentatonic',
      labels: 'degrees',
      steps: [
        {
          kind: 'find',
          title: 'Shape 2, all of it',
          text: 'You built shape 2 on the four lowest strings. Now tap the whole shape, on every string, from fret 2 to fret 5.',
          degrees: ALL,
          from: 2,
          upTo: 5,
          strings: [0, -1],
        },
        {
          kind: 'check',
          title: 'What do you remember?',
          text: 'Five short questions. Two of them go back to earlier chapters.',
          questions: [
            {
              ask: 'How many notes do shapes 2 and 3 share on each string?',
              options: ['None', 'One', 'Two'],
              right: 1,
              because: 'The highest note of shape 2 is the lowest note of shape 3.',
              lesson: '4.5',
            },
            {
              ask: 'You are playing shape 1 at fret 12. Which shape is next to it, nearer the nut?',
              options: ['Shape 2', 'Shape 4', 'Shape 5'],
              right: 2,
              because: 'The shapes go round in order, so shape 5 always leads into shape 1.',
              lesson: '4.7',
            },
            {
              ask: 'You move an idea from the two lowest strings two strings over and two frets up. What changes?',
              options: ['Only the octave', 'The scale', 'Which note is home'],
              right: 0,
              because: 'Every note is the same as before, one octave higher.',
              lesson: '4.4',
            },
            {
              ask: 'Where is the bar line?',
              options: ['Between beats 2 and 3', 'After every click', 'Between beat 4 and the loud click'],
              right: 2,
              because: 'It comes right after beat 4, and the loud click starts the next bar.',
              lesson: '3.5',
            },
            {
              ask: 'Which of these notes sounds settled?',
              options: ['4', '♭3', '♭7'],
              right: 1,
              because: '1, ♭3 and 5 sound settled. 4 and ♭7 sound as if they want to move.',
              lesson: '2.2',
            },
          ],
        },
        {
          kind: 'jam',
          title: 'Put it together',
          text: 'Make up something short in shape 1. Then take the same idea up the neck, one shape at a time, until you reach fret 12.',
          bpm: 75,
        },
      ],
    },
  ],
}
