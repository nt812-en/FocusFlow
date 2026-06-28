/**
 * quotes.ts — a small, curated bank of daily reflections.
 *
 * NEURODIVERGENT RATIONALE:
 * A single, quiet line of perspective on the home screen sets a calm tone for the
 * day without demanding anything. The bank is deliberately restrained — Stoic,
 * mindful, and self-compassionate voices, nothing saccharine or hustle-coded —
 * because for an ADHD/RSD nervous system, "rise and grind" affirmations land as
 * pressure, not support. One quote per day, chosen deterministically from the
 * date so it stays stable through reloads (predictability is calming) and only
 * turns over with the calendar.
 */
export interface Quote {
  text: string;
  author: string;
}

export const QUOTES: Quote[] = [
  { text: "The impediment to action advances action. What stands in the way becomes the way.", author: "Marcus Aurelius" },
  { text: "You don't have to see the whole staircase, just take the first step.", author: "Martin Luther King Jr." },
  { text: "Almost everything will work again if you unplug it for a few minutes — including you.", author: "Anne Lamott" },
  { text: "Rest is not idleness; it is the ground that the next effort grows from.", author: "—" },
  { text: "Confine yourself to the present.", author: "Marcus Aurelius" },
  { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { text: "The first step is enough for now. The path appears as you walk it.", author: "—" },
  { text: "Be gentle with yourself. You're doing the best you can with the brain you have today.", author: "—" },
  { text: "Nature does not hurry, yet everything is accomplished.", author: "Lao Tzu" },
  { text: "Small steps, taken kindly, still arrive.", author: "—" },
  { text: "You are allowed to be both a work in progress and a masterpiece.", author: "—" },
  { text: "We suffer more often in imagination than in reality.", author: "Seneca" },
  { text: "Begin where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "The quieter you become, the more you are able to hear.", author: "Rumi" },
  { text: "Done is a gift you give your future self. Perfect is a tax.", author: "—" },
  { text: "How we spend our days is, of course, how we spend our lives.", author: "Annie Dillard" },
  { text: "You can't stop the waves, but you can learn to surf.", author: "Jon Kabat-Zinn" },
  { text: "A little progress each day adds up to something you'll be glad you started.", author: "—" },
  { text: "What you do every day matters more than what you do once in a while.", author: "Gretchen Rubin" },
  { text: "Tend to this hour. The rest can wait its turn.", author: "—" },
  { text: "No effort is wasted. The brain you're building is the one that gets you there.", author: "—" },
  { text: "Very little is needed to make a happy life; it is all within yourself.", author: "Marcus Aurelius" },
  { text: "Start before you feel ready — readiness tends to arrive once you've begun.", author: "—" },
  { text: "Between stimulus and response there is a space. In that space is our power.", author: "Viktor Frankl" },
  { text: "Lower the bar until starting feels easy. Momentum is built, not summoned.", author: "—" },
  { text: "The present moment is the only place where life is real.", author: "Thich Nhat Hanh" },
  { text: "You showing up — imperfectly, again — is the whole practice.", author: "—" },
  { text: "Confidence comes from action, not the other way around.", author: "—" },
  { text: "Take care of the minutes and the hours will take care of themselves.", author: "Lord Chesterfield" },
  { text: "Kindness toward yourself is not a reward for finishing. It's how you keep going.", author: "—" },
];

/** A deterministic day-index so the quote is stable across reloads, per date. */
function dayIndex(date = new Date()): number {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const now = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((now - start) / 86_400_000);
}

/** The reflection for a given day (today by default). */
export function dailyQuote(date = new Date()): Quote {
  return QUOTES[dayIndex(date) % QUOTES.length];
}
