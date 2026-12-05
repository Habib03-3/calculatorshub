ALTER TABLE media ADD COLUMN checksum TEXT;
CREATE INDEX IF NOT EXISTS media_checksum_idx ON media(checksum);
