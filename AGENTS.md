# Application structure
- Keep the vacation-home website as a single Spanish home page with in-page section links.
- Match the design of https://garciatropicalhouses.com/.
- Validate reservation inquiries on the server and persist them in SQLite on the owner's Node 24 server.
- Production requires RESERVATIONS_DB_PATH pointing to private persistent storage outside public and deployment directories.
- Do not commit secrets, reservation data, or rewrite published Git history.
