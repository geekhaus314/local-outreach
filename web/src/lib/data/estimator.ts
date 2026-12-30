/** Ported from the Astro studio estimator. Questions, weights, and prices are unchanged. */

export const estimatorQuestions = [
  {
    id: 'have',
    ask: 'Do you have a website?',
    options: [
      { label: 'Yes, and it is mine', weight: {} },
      { label: 'Yes, but it is not really mine', weight: { rehab: 3 } },
      { label: 'There is one somewhere, I think', weight: { rehab: 2 } },
      { label: 'No', weight: { launch: 3 } }
    ]
  },
  {
    id: 'working',
    ask: 'When someone looks you up, can they do anything from the site?',
    help: 'Call, book, or send you a message. Any of those count.',
    options: [
      { label: 'It takes people somewhere else entirely', weight: { rehab: 3 } },
      { label: 'They cannot call or book from it', weight: { rehab: 2 } },
      { label: 'It works, it just looks old', weight: { rehab: 1 } },
      { label: 'It does its job', weight: {} }
    ]
  },
  {
    id: 'found',
    ask: 'When people search for your trade near you, do you come up?',
    options: [
      { label: 'No, or I have honestly no idea', weight: { visibility: 3 } },
      { label: 'Only from people who already know me', weight: { visibility: 2 } },
      { label: 'I come up, but a long way down', weight: { visibility: 1 } },
      { label: 'Yes, I get found', weight: {} }
    ]
  },
  {
    id: 'taking-work',
    ask: 'Do you want the site to be taking work for you?',
    help: 'Bookings, quotes, or card payments — while you are busy, not after.',
    options: [
      { label: 'Yes — bookings and quotes', weight: { systems: 3 } },
      { label: 'Yes — taking card payments', weight: { systems: 3 } },
      { label: 'No, it just needs to look right', weight: {} }
    ]
  }
] as const;

export type EstimatorLine = 'rehab' | 'launch' | 'visibility' | 'systems' | 'none';
export type EstimatorAnswers = Record<string, string>;
export type EstimatorTotals = Record<Exclude<EstimatorLine, 'none'>, number>;

export const estimatorResultCopy: Record<EstimatorLine, { eyebrow: string; label: string; result: string }> = {
  rehab: {
    eyebrow: 'Fix',
    label: 'A site that works',
    result: 'A site you are not embarrassed to text a customer.'
  },
  launch: {
    eyebrow: 'New',
    label: 'A new site',
    result: 'A first impression that gets you the call.'
  },
  visibility: {
    eyebrow: 'Found',
    label: 'Showing up when people search',
    result: 'People searching your trade find you.'
  },
  systems: {
    eyebrow: 'Work',
    label: 'Bookings, quotes and payments',
    result: 'Work comes in without you chasing it.'
  },
  none: {
    eyebrow: 'No job',
    label: 'Nothing to fix',
    result: 'Your website is doing its job.'
  }
};

export function scoreEstimate(answers: EstimatorAnswers): EstimatorTotals {
  const totals: EstimatorTotals = { rehab: 0, launch: 0, visibility: 0, systems: 0 };
  for (const question of estimatorQuestions) {
    const selected = question.options.find((option) => option.label === answers[question.id]);
    if (!selected) continue;
    for (const [line, weight] of Object.entries(selected.weight)) {
      totals[line as keyof EstimatorTotals] += weight;
    }
  }
  return totals;
}

export function primaryEstimateLine(totals: EstimatorTotals): EstimatorLine {
  if (Object.values(totals).every((value) => value === 0)) return 'none';
  const order: Exclude<EstimatorLine, 'none'>[] =
    totals.rehab > 0 ? ['rehab', 'systems', 'visibility'] : ['launch', 'systems', 'visibility'];
  return order.reduce((best, line) => (totals[line] > totals[best] ? line : best), order[0]);
}

export function estimatePrice(line: EstimatorLine): string {
  if (line === 'launch') return '$1,200 fixed';
  if (line === 'rehab') return '$900–$1,600';
  if (line === 'none') return 'Nothing to do';
  return 'Depends — ask me';
}

export function estimateDuration(line: EstimatorLine): string {
  if (line === 'launch') return '1–2 days';
  if (line === 'rehab') return '3–6 days';
  return '—';
}

export const SERVICE_AREAS = [
  {
    name: 'St. Louis County',
    places: [
      'Florissant',
      'St. Louis',
      'Chesterfield',
      'Kirkwood',
      'Ballwin',
      'Bridgeton',
      'Hazelwood',
      'Maryland Heights',
      'Overland'
    ]
  },
  {
    name: 'St. Charles County',
    places: ['St. Charles', "O'Fallon, MO", 'St. Peters', 'Wentzville']
  },
  {
    name: 'West of St. Louis',
    places: ['Troy, MO', 'Winfield', 'Warrenton']
  },
  {
    name: 'Illinois side of the river',
    places: ["O'Fallon, IL", 'Belleville', 'Edwardsville', 'East St. Louis', 'Alton', 'Grafton', 'Troy, IL']
  }
] as const;
