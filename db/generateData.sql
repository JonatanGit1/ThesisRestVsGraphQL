-- TABLES
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name TEXT,
    email TEXT
);

CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    title TEXT,
    content TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    post_id INT REFERENCES posts(id),
    user_id INT REFERENCES users(id),
    body TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE likes (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    post_id INT REFERENCES posts(id),
    UNIQUE(user_id, post_id)
);

-- TESTDATA
INSERT INTO users (name, email)
SELECT 'User ' || i, 'user' || i || '@test.com'
FROM generate_series(1, 1000) AS i;

INSERT INTO posts (user_id, title, content)
SELECT
    floor(random()*1000+1)::INT,
    'Post tile is: ' || i,
    'Post number: ' || i || '. Contains a bit of text. '
FROM generate_series(1, 5000) AS i;

INSERT INTO comments (post_id, user_id, body)
SELECT
    floor(random()*5000+1)::INT,
    floor(random()*1000+1)::INT,
    'Comment number: ' || i || ' on this post.'
FROM generate_series(1, 20000) AS i;

INSERT INTO likes (user_id, post_id)
SELECT DISTINCT
    floor(random()*1000+1)::INT,
    floor(random()*5000+1)::INT
FROM generate_series(1, 15000) AS i
ON CONFLICT DO NOTHING;