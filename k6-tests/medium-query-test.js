import http from 'k6/http';
import { sleep, check } from 'k6';

const load = __ENV.LOAD || 'low';

const type = __ENV.type || 'rest'

const loads = {
  low:    { vus: 10,  duration: '30s' },
  medium: { vus: 50,  duration: '30s' },
  high:   { vus: 200, duration: '30s' },
};

export const options = {
  vus:      loads[load].vus,
  duration: loads[load].duration,
  thresholds: {
    http_req_duration: ['p(95)<2000'], //red if worse than 2000ms
    http_req_failed:   ['rate<0.05'],  //less than 5%
  },
};

export default function () {
  const id = Math.floor(Math.random() * 5000) + 1;
  if(type === 'rest') {
  const rest = http.get(`http://rest-api:4001/posts/${id}`, {
    tags: { name: 'REST' }
  });
  check(rest, { 'REST medium-test 200': (r) => r.status === 200 });
}

if(type === 'graphql') {
  const graphql = http.post('http://graphql-api:4002/graphql',
    JSON.stringify({
      query: `{ post(id: ${id}) { id title author { name email } } }`
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'GRAPHQL' }
    }
  );
  check(graphql, { 'GraphQL medium-test 200': (r) => r.status === 200 });
}

  sleep(0.2);
}