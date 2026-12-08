/* ============================================================
   FIXED EVENTS. Most events are added by admins on admin.html
   (they're stored in Firebase and appear here automatically).
   This file only holds the ones that never change.

   All meetings are at 8 PM (CAT) unless a time is given.
   Weekly event:   repeat: { weekday: 5 }   (0=Sun ... 5=Fri, 6=Sat)
   One-off event:  date: '2027-02-14'
   kind: 'ssq' | 'help' | 'prayer' | 'charity' | 'special'
   ============================================================ */
export const EVENTS = [
  {
    id: 'ssq',
    title: 'Friday Sabbath School + Kahoot',
    kind: 'ssq',
    repeat: { weekday: 5 },
    time: '20:00',
    where: 'Google Meet',
    link: 'https://meet.google.com/mye-wivb-kzo',
    linkLabel: 'Join on Google Meet',
    description: "We go through this week's Sabbath School Quarterly (SSQ) lesson together, then close with a Kahoot quiz."
  },
  {
    id: 'aas-start',
    title: '#AdoptAStar opens',
    kind: 'charity',
    date: '2026-12-07',
    allDay: true,
    where: 'Online',
    link: 'adopt-a-star.html',
    linkLabel: 'Adopt a Star',
    description: "Pick a Star at Orange Farm Children's Home and give them a full school uniform for R500."
  },
  {
    id: 'aas-end',
    title: '#AdoptAStar: last day to adopt',
    kind: 'charity',
    date: '2027-01-31',
    allDay: true,
    where: 'Online',
    link: 'adopt-a-star.html',
    linkLabel: 'Adopt a Star',
    description: 'The last day to adopt a Star so every child is fully clothed before the drive.'
  },
  {
    id: 'drive',
    title: "Charity drive: Orange Farm Children's Home",
    kind: 'charity',
    date: '2027-02-14',
    allDay: true,
    where: "Orange Farm Children's Home, Stand 2038/40 Lakeside Extension 1, Orange Farm",
    link: 'adopt-a-star.html',
    linkLabel: 'See the drive',
    description: 'We deliver the uniforms and donations to the home. Small acts, big impact.'
  }
];

export const DEFAULT_TIME = '20:00';

export const KIND_STYLE = {
  ssq:     { dot: '#4E6B4A', soft: '#EEF2EC', label: 'Sabbath School' },
  help:    { dot: '#4F6E9B', soft: '#EDF1F7', label: 'Professional Help' },
  prayer:  { dot: '#7C6AA6', soft: '#F1EEF7', label: 'Prayer' },
  charity: { dot: '#C9A24D', soft: '#F6EEDC', label: 'Charity' },
  special: { dot: '#8E8E93', soft: '#F2F2F4', label: 'Special' }
};

const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

/** All occurrences between two dates (inclusive), sorted. */
export function occurrences(from, to, extra = []) {
  const out = [];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  for (const ev of [...EVENTS, ...extra]) {
    if (ev.date && !ev.repeat) {
      const d = parse(ev.date);
      if (d >= start && d <= end) out.push({ ...ev, time: ev.allDay ? '' : (ev.time || DEFAULT_TIME), on: d });
    } else if (ev.repeat && typeof ev.repeat.weekday === 'number') {
      const every = ev.repeat.every || 1;
      const anchor = ev.repeat.from ? parse(ev.repeat.from) : null;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        if (d.getDay() !== ev.repeat.weekday) continue;
        if (anchor) {
          if (d < anchor) continue;
          if (ev.repeat.until && d > parse(ev.repeat.until)) continue;
          const weeks = Math.round((d - anchor) / (7 * 86400000));
          if (weeks % every !== 0) continue;
        }
        out.push({ ...ev, time: ev.time || DEFAULT_TIME, on: new Date(d) });
      }
    }
  }
  return out.sort((a, b) => a.on - b.on || (a.time || '99').localeCompare(b.time || '99'));
}

export function niceTime(t) {
  if (!t) return 'All day';
  const [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}${m ? ':' + pad(m) : ''} ${ap} CAT`;
}
