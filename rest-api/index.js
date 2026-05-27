
//Import express and Pool from PostgreSQL library

const express = require('express');
const { Pool } = require('pg');


//creates express app server
const app = express();

//database
const pool = new Pool({
  user: 'admin', password: 'admin',
  host: process.env.DB_HOST || 'localhost', 
  port: 5432, database: 'thesisdb'
});


//define the get route for /users/
app.get('/users', async (req, res) => {
  const result = await pool.query('SELECT * FROM users');
  //send the result in json to client (web)
  res.json(result.rows);
});



//Get user by the ID (/users/id)
app.get('/users/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
  res.json(result.rows[0]);
});


// get post with writer
app.get('/posts/:id', async (req, res) => {
  //get post
  const postResult = await pool.query(
    'SELECT * FROM posts WHERE id = $1',
    [req.params.id]
  );
  const post = postResult.rows[0];

  //get author
  const userResult = await pool.query(
    'SELECT name, email FROM users WHERE id = $1',
    [post.user_id]
  );
  const author = userResult.rows[0];

  res.json({
    ...post,
    author_name: author.name,
    author_email: author.email,
  });
});

// get comments for a specifc post and joins with user to get name of who commented
app.get('/posts/:id/comments', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT comments.*, users.name AS commenter_name
      FROM comments
      JOIN users ON comments.user_id = users.id
      WHERE comments.post_id = $1
    `, [req.params.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// get the likes on a single post and joins with user to get name of who liked
app.get('/posts/:id/likes', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT likes.*, users.name AS Liker_name
      FROM likes
      JOIN users ON likes.user_id = users.id
      WHERE likes.post_id = $1
    `, [req.params.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// nested endpoint (full)
app.get('/posts/:id/full', async (req, res) => {
  const post = await pool.query(`
    SELECT posts.*, users.name AS author_name
    FROM posts
    JOIN users ON posts.user_id = users.id
    WHERE posts.id = $1
  `, [req.params.id]);
  //comments join
  const comments = await pool.query(`
    SELECT comments.*, users.name AS commenter_name
    FROM comments
    JOIN users ON comments.user_id = users.id
    WHERE comments.post_id = $1
  `, [req.params.id]);

  //likes join
  const likes = await pool.query(`
    SELECT users.id, users.name
    FROM likes
    JOIN users ON likes.user_id = users.id
    WHERE likes.post_id = $1
  `, [req.params.id]);


  //returning result
  res.json({
    ...post.rows[0],
    comments: comments.rows,
    likes: likes.rows
  });
});




//starts server and logs console
app.listen(4001, () => console.log('REST API running correctly on port 4001'));