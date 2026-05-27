import http from 'k6/http';
import { sleep, check } from 'k6';

const load = __ENV.LOAD || 'break';

const loads = {
  break:   { vus: 1000, duration: '30s' },
};

export const options = {
  vus:      loads[load].vus,
  duration: loads[load].duration,
  thresholds: {
    http_req_duration: ['p(95)<2000'], //the 95 % has to be under 2 seconds
    http_req_failed:   ['rate<0.05'],   //less than 5 % fail
  },
};

export default function () {
  const id = Math.floor(Math.random() * 1000) + 1; //randoms an id

 /* const rest = http.get(`http://rest-api:4001/users/${id}`, {
    tags: { name: 'REST' }
  });
  check(rest, { 'REST flat-test 200': (r) => r.status === 200 }); */

  const graphql = http.post('http://graphql-api:4002/graphql',
    JSON.stringify({ query: `{ user(id: ${id}) { id name email } }` }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'GRAPHQL' }
    }
  );
  check(graphql, { 'GraphQL flat-test 200': (r) => r.status === 200 });

  sleep(0.2);

}