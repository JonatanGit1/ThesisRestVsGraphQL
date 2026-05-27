
//import express lib
const express = require('express');
//connect express with graphql
const { graphqlHTTP } = require('express-graphql');

//buildschema required to read the "blueprint" or schema
const { buildSchema } = require('graphql');
const { Pool } = require('pg');

const pool = new Pool({
  user: 'admin', 
  password: 'admin',
  //Fallback to localhost if DB_HOST env doesnt exist
  host: process.env.DB_HOST || 'localhost',
  port: 5432, 
  database: 'thesisdb'
});


//definition of what data exists and how it exists
//query=how we can ask
const schema = buildSchema(`
  type User {
    id: Int
    name: String
    email: String
  }

  type Comment {
    id: Int
    body: String
    created_at: String
    author: User
  }

  type Post {
    id: Int
    title: String
    content: String
    created_at: String
    author: User
    comments: [Comment]
    likes: [User]
  }

  type Query {
    users: [User]
    user(id: Int!): User
    post(id: Int!): Post
  }
`);



//route of the database, when users= all, when user = only one.
const root = {
  users: async () => (await pool.query('SELECT * FROM users')).rows,
  user: async ({ id }) => (await pool.query('SELECT * FROM users WHERE id = $1', [id])).rows[0],

post: async ({ id }) => {
  const result = await pool.query(`
    SELECT posts.*, users.name, users.email
    FROM posts
    JOIN users ON posts.user_id = users.id
    WHERE posts.id = $1
  `, [id]);

  const post = result.rows[0];
  if (!post) return null;

  return {
    id: post.id,
    title: post.title,
    content: post.content,
    created_at: post.created_at,
    author: {
      id: post.user_id,
      name: post.name,
      email: post.email
    },
    comments: async () => {
      const r = await pool.query(`
        SELECT comments.*, users.name AS commenter_name, users.email AS commenter_email
        FROM comments
        JOIN users ON comments.user_id = users.id
        WHERE comments.post_id = $1
      `, [id]);
      return r.rows.map(c => ({
        id: c.id,
        body: c.body,
        created_at: c.created_at,
        author: { id: c.user_id, name: c.commenter_name, email: c.commenter_email }
      }));
    },
    likes: async () => {
      const r = await pool.query(`
        SELECT users.id, users.name, users.email
        FROM likes
        JOIN users ON likes.user_id = users.id
        WHERE likes.post_id = $1
      `, [id]);
      return r.rows;
    }
  };
}
};

//start webserver, graphiql:true (graphic interface)
const app = express();
app.use('/graphql', graphqlHTTP({ schema, rootValue: root, graphiql: true }));
app.listen(4002, () => console.log('GraphQL started on port 4002'));