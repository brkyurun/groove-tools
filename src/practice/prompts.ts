export interface Prompt {
  id: string
  title: string
  text: string
}

/** One limit at a time. Each works with any scale, so none of them name a note. */
export const PROMPTS: Prompt[] = [
  { id: 'three-notes', title: 'Three notes only', text: 'Pick three notes from the shape and use nothing else. Change the rhythm, not the notes.' },
  { id: 'change-ending', title: 'Change the ending', text: 'Play a short idea three times. On the fourth, change only the last beat or two.' },
  { id: 'leave-return', title: 'Leave and come back', text: 'Keep returning to a root. Each time, leave it a different way.' },
  { id: 'question-answer', title: 'Question and answer', text: 'Play a phrase that sounds unfinished. Answer it with one that lands on a root.' },
  { id: 'rest-four', title: 'Rest on beat four', text: 'Play for three beats and leave the fourth empty, every single time.' },
  { id: 'two-strings', title: 'Two strings', text: 'Stay on two neighbouring strings. Move along the neck instead of across it.' },
  { id: 'start-late', title: 'Start late', text: 'Never begin a phrase on the first beat. Wait half a beat, then come in.' },
  { id: 'same-rhythm', title: 'Same rhythm, new notes', text: 'Find a rhythm you like and keep it. Change the notes underneath.' },
  { id: 'same-notes', title: 'Same notes, new rhythm', text: 'Find four notes you like and keep them. Change when you play them.' },
  { id: 'small-steps', title: 'Small steps, then a jump', text: 'Move to the nearest note a few times, then skip over at least one string.' },
  { id: 'top-down', title: 'Begin at the top', text: 'Start every phrase on the highest strings and work your way down to a root.' },
  { id: 'busy-sparse', title: 'Busy, then sparse', text: 'Fill one bar with notes. Give the next one only two.' },
]
