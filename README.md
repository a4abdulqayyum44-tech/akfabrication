# AK Fabrication website with admin panel

AK Fabrication: React website, Node.js API and MySQL database (`react_admin_pannel`). The home page is at `/`, the inner pages at `/about` and `/services`, and the admin panel at `/admin`. After updating the code, run `npm run setup` again: it adds missing tables and sections and never changes existing content.

## Start it

1. Start **MySQL** in the XAMPP Control Panel.
2. `npm install`
3. `npm run setup` creates the database, website content and admin account. It is safe to run again.
4. `npm run dev`, then open http://localhost:5173 and http://localhost:5173/admin

The first admin email and password are `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`.

## Live server

1. Copy the project without `server/.env`, then create that file there from `server/.env.example`. Use a separate MySQL user with a password, not `root`.
2. Run `npm install`, `npm run setup` and `npm run build`.
3. Set `NODE_ENV=production` and run `npm start`. The API also serves the website. HTTPS is required for admin sign-in.

Back up both the MySQL database and `server/uploads`, which holds the images.
