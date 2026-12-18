CREATE TABLE IF NOT EXISTS registro (
 id int primary key, revision int not null, contenido jsonb not null
);
INSERT INTO registro VALUES (1,0,'{}') ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS auditoria (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 fecha timestamptz NOT NULL DEFAULT now(),
 usuario text NOT NULL,
 operacion text NOT NULL,
 resultado text NOT NULL
);
