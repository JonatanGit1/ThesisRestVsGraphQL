import http from 'k6/http';
import { sleep, check} from 'k6'

export const options = {
    vus: 10, //10 virtual users simultaneously
    duration: '10s', 
    testname: 'thesistest',
};

//the "users" actions
export default function () {

    const rest = http.get('http://rest-api:4001/users', {tags: { name: 'REST' }})
    check(rest, { 'Test rest status 200': (r) => r.status === 200});

    const graphql = http.post('http://graphql-api:4002/graphql',
        JSON.stringify({query: '{ users { id name email } }'}),
        { headers: {'Content-Type': 'application/json'}, tags: { name: 'GRAPHQL' }}
    );
    
    check(graphql, {'test graphql status 200': (r) => r.status === 200});

}


