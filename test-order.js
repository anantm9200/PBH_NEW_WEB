import { orderCaseStudies } from './src/lib/caseStudyOrdering.js';

// Mock Sanity case studies
const caseStudies = [
  { client: ' Piston des Sports', id: null, orderRank: '1' },
  { client: 'Snow Leopard Trust', id: null, orderRank: '2' },
  { client: 'Chien de Luxe', id: null, orderRank: '3' },
  { client: 'Earthy Souls', id: null, orderRank: '4' },
  { client: 'Hero Lectro', id: null, orderRank: '5' },
  { client: 'Arise Ventures', id: 'Arise Ventures', orderRank: '6' },
  { client: 'Kafe 57', id: null, orderRank: '7' }
];

const ordered = orderCaseStudies(caseStudies, []);
console.log(ordered.map((o, i) => `${i}: ${o.client}`));
