-- who là mã băm của một số ngẫu nhiên trong trình duyệt người chơi. Không có tên thật, email, địa chỉ mạng.
CREATE TABLE players (who TEXT PRIMARY KEY, a INTEGER NOT NULL, b INTEGER NOT NULL, c INTEGER NOT NULL, grp TEXT NOT NULL DEFAULT '', seen INTEGER NOT NULL) WITHOUT ROWID;
CREATE INDEX players_grp ON players (grp) WHERE grp <> '';
-- day là số ngày kể từ 1970 theo giờ Việt Nam. l là tên màn của chế độ dài. m là huy chương 0 tới 3.
CREATE TABLE plays (who TEXT NOT NULL, at INTEGER NOT NULL, g TEXT NOT NULL, day INTEGER NOT NULL, s INTEGER NOT NULL, p INTEGER NOT NULL, e INTEGER NOT NULL, m INTEGER NOT NULL, l TEXT, st INTEGER NOT NULL DEFAULT 0, src TEXT, PRIMARY KEY (who, at)) WITHOUT ROWID;
CREATE TABLE votes (who TEXT NOT NULL, g TEXT NOT NULL, v INTEGER NOT NULL, PRIMARY KEY (who, g)) WITHOUT ROWID;
CREATE TABLE scores (day TEXT NOT NULL, g TEXT NOT NULL, who TEXT NOT NULL, p INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (day, g, who)) WITHOUT ROWID;
CREATE INDEX scores_top ON scores (day, g, p DESC);
CREATE INDEX scores_who ON scores (who);
