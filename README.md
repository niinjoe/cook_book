# Recipe Box backups

Weekly export of the Supabase `recipes` and `cook_log` tables, written by
`.github/workflows/backup-recipes.yml` on the main branch. Every week that something
changed is a commit here, so older versions are in this branch's history.
To restore, use "Import backup" in the app with `recipes.json`.
