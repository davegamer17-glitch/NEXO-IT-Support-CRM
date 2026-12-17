CREATE TABLE IF NOT EXISTS registro (
 id int primary key, revision int not null, contenido jsonb not null
);
INSERT INTO registro VALUES (1,0,'{}') ON CONFLICT DO NOTHING;
