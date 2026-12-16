-- "new" was the old name for "reported".
UPDATE "Incident" SET "status" = 'reported' WHERE "status" = 'new';
