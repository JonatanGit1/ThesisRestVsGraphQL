import http from 'k6/http';
import { sleep, check, group } from 'k6';

const load = __ENV.LOAD || 'low';

const type = __ENV.type || 'rest'

const loads = {
  low:    { vus: 10,  duration: '30s' },
  medium: { vus: 50,  duration: '30s' },
  high:   { vus: 200, duration: '30s' },
  stress: { vus: 1000, duration: '30s'},
};

export const options = {
  vus:      loads[load].vus,
  duration: loads[load].duration,
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed:   ['rate<0.05'],
  },
};

export default function () {
  const id = Math.floor(Math.random() * 5000) + 1;

  //rest gets 3 get
  if(type === 'rest') {
    group('rest_total_strict', function() {
    const resPost = http.get(`http://rest-api:4001/posts/${id}`, { tags: { name: 'REST_strict_post' } });
    check(resPost, { 'REST Post 200': (r) => r.status === 200 });

    const resComments = http.get(`http://rest-api:4001/posts/${id}/comments`, { tags: { name: 'REST_strict_comment' } });
    check(resComments, { 'REST Comments 200': (r) => r.status === 200 });

    const resLikes = http.get(`http://rest-api:4001/posts/${id}/likes`, { tags: { name: 'REST_strict_likes' } });
    check(resLikes, { 'REST Likes 200': (r) => r.status === 200 });
});
}

if(type === 'rest_full') {
  const res = http.get(`http://rest-api:4001/posts/${id}/full`, { tags: { name: 'REST_full' } });
  check(res, { 'REST full 200': (r) => r.status === 200 });
}

  

  if(type === 'graphql') {
  const graphql = http.post(`http://graphql-api:4002/graphql`,
    JSON.stringify({
      query: `{
        post(id: ${id}) {
          id
          title
          content
          author { name email }
          comments { body author { name } }
          likes { name }
        }
      }`
    }),
    {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'GRAPHQL' }
    }
  );
  check(graphql, { 'Graphql test nested-200': (r) => r.status === 200 });
  }


}