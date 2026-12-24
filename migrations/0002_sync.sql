-- Something a player did. Rows are only ever added, and go when the account goes.
create table fact (
  user_id text not null references "user" ("id") on delete cascade,
  -- Counts up within one account, so a browser can ask for everything after the last one it has.
  number integer not null,
  type text not null,
  id text not null,
  at text not null,
  -- The rest of the fact, as JSON.
  details text not null,
  primary key (user_id, number)
) without rowid;
-- The same fact sent twice is stored once.
create unique index fact_once on fact (user_id, at, type, id);

-- Settings that follow the player. The newest change wins.
create table setting (
  user_id text not null references "user" ("id") on delete cascade,
  name text not null,
  value text not null,
  changed_at text not null,
  primary key (user_id, name)
) without rowid;
