/* ============================================================
   EVENTS: edit this list to change the calendar on the site.

   Weekly event:   repeat: { weekday: 5 }            (0=Sun ... 5=Fri, 6=Sat)
   Every 2 weeks:  repeat: { weekday: 3, every: 2, from: '2026-12-02' }
   One-off event:  date: '2027-02-14'  (optional endDate for multi-day)
   time: '20:00' (24h) or '' if not set yet.
   kind: 'ssq' | 'help' | 'prayer' | 'charity' | 'special' (sets the colour)
   link: a join link (Google Meet, form...), or '' for none.
   ============================================================ */
export const EVENTS = [
  {
    id: 'ssq',
    title: 'Friday Sabbath School devotional + Kahoot',
    kind: 'ssq',
    repeat: { weekday: 5 },
    time: '20:00',
    where: 'Google Meet',
    link: 'https://meet.google.com/mye-wivb-kzo',
    linkLabel: 'Join on Google Meet',
    description: "We go through this week's Sabbath School Quarterly (SSQ) lesson together, then close with a Kahoot quiz."
  },
  {
    id: 'help-wed',
    title: 'Professional Help Wednesday',
    kind: 'help',
    repeat: { weekday: 3 },
    time: '',            // TODO: add the time
    where: 'Online',
    link: '',
    linkLabel: '',
    description: 'Guided conversations with professionals on real struggles young people face. You can send an anonymous question beforehand on the Initiatives page.'
  },
  {
    id: 'prayer',
    title: 'Quick prayer meeting',
    kind: 'prayer',
    repeat: null,        // TODO: set e.g. { weekday: 2, every: 2, from: '2026-12-08' } once the day is fixed
    time: '',
    where: 'Online',
    link: '',
    linkLabel: '',
    description: 'A short, bi-weekly prayer meeting. Dates are shared in the WhatsApp group.'
  },
  {
    id: 'aas-start',
    title: '#AdoptAStar campaign opens',
    kind: 'charity',
    date: '2026-12-07',
    time: '',
    where: 'Online',
    link: 'adopt-a-star.html',
    linkLabel: 'Adopt a Star',
    description: 'Pick a Star at Orange Farm Children\'s Home and give them a full school uniform for R500.'
  },
  {
    id: 'aas-end',
    title: '#AdoptAStar: last day to adopt',
    kind: 'charity',
    date: '2027-01-31',
    time: '',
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
    time: '',
    where: "Orange Farm Children's Home, Stand 2038/40 Lakeside Extension 1, Orange Farm",
    link: 'adopt-a-star.html',
    linkLabel: 'See the drive',
    description: 'We deliver the uniforms and donations to the home. Small acts, big impact.'
  }
];

export const KIND_STYLE = {
  ssq: { bg: '#1F3B2E', fg: '#FBF6EA', dot: '#1F3B2E', label: 'Sabbath School' },
  help: { bg: '#B4531F', fg: '#FFFFFF', dot: '#B4531F', label: 'Professional Help' },
  prayer: { bg: '#6B7F4E', fg: '#FFFFFF', dot: '#6B7F4E', label: 'Prayer' },
  charity: { bg: '#E2B04A', fg: '#1E1E1C', dot: '#E2B04A', label: 'Charity' },
  special: { bg: '#25432F', fg: '#FBF6EA', dot: '#25432F', label: 'Special' }
};

const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

/** All occurrences between two dates (inclusive), sorted. */
export function occurrences(from, to) {
  const out = [];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  for (const ev of EVENTS) {
    if (ev.date) {
      const d = parse(ev.date);
      if (d >= start && d <= end) out.push({ ...ev, on: d });
    } else if (ev.repeat && typeof ev.repeat.weekday === 'number') {
      const every = ev.repeat.every || 1;
      const anchor = ev.repeat.from ? parse(ev.repeat.from) : null;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        if (d.getDay() !== ev.repeat.weekday) continue;
        if (anchor) {
          if (d < anchor) continue;
          const weeks = Math.round((d - anchor) / (7 * 86400000));
          if (weeks % every !== 0) continue;
        }
        out.push({ ...ev, on: new Date(d) });
      }
    }
  }
  return out.sort((a, b) => a.on - b.on || (a.time || '99').localeCompare(b.time || '99'));
}

export function niceTime(t) {
  if (!t) return 'Time TBC';
  const [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}${m ? ':' + pad(m) : ''} ${ap}`;
}
