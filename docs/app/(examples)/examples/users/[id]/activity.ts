import { DAY } from '@/lib/data/dates';
import type { Person } from '@/lib/data/people';
import { currentUser, personDate } from '../../../_shared/demo-data';

// The activity log on the user detail page. These entries are invented, in the
// same world as the rest of the examples: the events come from
// `lib/data/events.ts`, the venues from `lib/data/venues.ts`.

export interface ActivityEntry {
  id: string;
  date: Date;
  text: string;
}

// What each team does in the app. Viewers can only look and export, so they
// get their own list whatever their team.
const teamActions: Record<Person['team'], string[]> = {
  programming: [
    'Published "Jazz Night"',
    'Moved "Improv Jam" to Shakytown Comedy Club',
    'Uploaded the artist contract for "An Evening of Schubert"',
    'Created the draft "Craft Beer Festival"',
    'Changed the start of "Poetry Slam" to 20:00',
    'Added 2 performers to "Nosferatu with Live Score"',
  ],
  venues: [
    'Changed the capacity of Cellar Lounge to 250',
    'Booked Maple Court Theatre for "An Evening of Schubert"',
    'Uploaded the safety plan for Harborfront Promenade',
    'Added Bloomfield Garden Lawn to venues',
    'Blocked Grand Avenue Ballroom for maintenance',
    'Edited the stage plan of Main Street Park Amphitheater',
  ],
  ticketing: [
    'Refunded order #48213',
    'Opened sales for "Jazz Night"',
    'Added the price category "Reduced" to "Improv Jam"',
    'Published the seating plan for Grand Avenue Ballroom',
    'Issued 12 guest tickets for "Poetry Slam"',
    'Closed sales for "Film Club: Cinema Paradiso"',
  ],
  marketing: [
    'Scheduled the newsletter for "Jazz Night"',
    'Created the discount code WINTER15',
    'Uploaded the poster for "An Evening of Schubert"',
    'Added a sponsor to "Craft Beer Festival"',
    'Sent press passes for "Nosferatu with Live Score"',
    'Published the event page for "Improv Jam"',
  ],
};

const viewerActions = [
  'Exported the monthly sales report',
  'Downloaded the guest list for "Jazz Night"',
  'Viewed the seating plan for Grand Avenue Ballroom',
  'Exported the attendee list for "Improv Jam"',
];

// How many days before the user's last sign-in each entry happened, and what
// kind it is. Sign-ins between actions make the log read like a real one.
const rhythm = [
  { daysBefore: 0, kind: 'sign-in' },
  { daysBefore: 0, kind: 'action' },
  { daysBefore: 3, kind: 'action' },
  { daysBefore: 6, kind: 'action' },
  { daysBefore: 10, kind: 'sign-in' },
  { daysBefore: 15, kind: 'action' },
] as const;

const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * DAY);

// "Sandy 'Soundcheck' Vega" -> "Sandy Vega"
const plainName = (person: Person) => person.name.replace(/ '.*?'/, '');

/** The user's recent activity, newest first. */
export const getActivity = (person: Person): ActivityEntry[] => {
  const joined = personDate(person.joined);
  const lastActive = personDate(person.lastActive);
  const city = person.location.split(',')[0];
  const admin = plainName(currentUser);

  if (person.status === 'invited') {
    const reminder = addDays(joined, 7);
    return [
      ...(reminder <= new Date()
        ? [{ id: 'reminder', date: reminder, text: 'Reminder sent' }]
        : []),
      { id: 'invited', date: joined, text: `Invitation sent by ${admin}` },
    ];
  }

  // Rotate the list per person, so two people in one team do not share a log.
  const pool =
    person.role === 'Viewer' ? viewerActions : teamActions[person.team];
  // Hash the whole id: its length alone gives most people the same offset.
  const hash = [...person.id].reduce(
    (sum, char) => (sum * 31 + char.charCodeAt(0)) % 1_000_003,
    0
  );
  const offset = hash % pool.length;
  let next = 0;

  const entries: ActivityEntry[] = rhythm.map((step, i) => ({
    id: `${step.kind}-${i}`,
    date: addDays(lastActive, -step.daysBefore),
    text:
      step.kind === 'sign-in'
        ? `Signed in from ${city}`
        : pool[(offset + next++) % pool.length],
  }));

  if (person.status === 'suspended') {
    entries.unshift({
      id: 'suspended',
      date: lastActive,
      text: `Account suspended by ${admin}`,
    });
  }

  // Someone who joined recently has no activity from before that day.
  const recent = entries.filter(entry => entry.date >= joined);
  if (recent.length < entries.length) {
    recent.push({ id: 'accepted', date: joined, text: 'Invitation accepted' });
  }
  return recent;
};
