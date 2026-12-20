-- Run by the migration owner, after migrate deploy. The web cannot modify
-- migration history or create/alter/drop database objects.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."Booking" TO balam_app;
