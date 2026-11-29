CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT,
  first_name TEXT,
  balance INTEGER NOT NULL DEFAULT 0,
  received INTEGER NOT NULL DEFAULT 0,
  invites INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS task_claims (
  user_id INTEGER NOT NULL,
  task TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, task)
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS withdrawals (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  item TEXT NOT NULL,
  price INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at INTEGER NOT NULL
);


CREATE TABLE IF NOT EXISTS referrals (
  referred_id INTEGER PRIMARY KEY,
  inviter_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);


CREATE TABLE IF NOT EXISTS promo_codes (
  code TEXT PRIMARY KEY,
  max_uses INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  case_slug TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS promo_uses (
  code TEXT NOT NULL,
  user_id INTEGER NOT NULL,
  used_at INTEGER NOT NULL,
  PRIMARY KEY (code, user_id)
);
