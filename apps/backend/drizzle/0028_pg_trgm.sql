-- SRS 8.2 (CR-20 #8): title search on tasks.title_search. Custom migration: keep it when
-- regenerating the generated ones (WORKFLOW 9).
CREATE EXTENSION IF NOT EXISTS pg_trgm;
