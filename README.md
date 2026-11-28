<<<<<<< HEAD
# Campus Lost and Found Portal

Full-stack web app for reporting lost/found items, searching, claiming and tracking recovery.
Web Technology and Internet Programming - Individual Project (Sai University).

**Stack:** HTML5, CSS3, JavaScript ES6+ (ES modules, Fetch, async/await) | Node.js + Express | MongoDB (Mongoose) | JWT auth | Postman | Git/GitHub

## Features
1. Responsive home page with recent items and search
2. Register / login / logout, JWT-protected routes, hashed passwords (bcrypt)
3. Report lost/found items with optional image (max 2MB, images only)
4. Search by keyword; filter by category, location, type
5. Claims: submit, approve, reject (item owner or admin); approving auto-rejects other pending claims
6. User dashboard: my listings (mark open/claimed, delete), claims received, claims made
7. Admin dashboard: statistics, all listings, change status, delete, all claims
8. **Custom feature: date sorting** (newest / oldest first) - confirm with your instructor
9. 10 seeded sample items

## Run locally
Requires Node.js 18+ and MongoDB running locally (or a MongoDB Atlas URI).

```
npm install
npm run seed
npm start
```
Open http://localhost:3000

Demo logins:
- Admin: admin@campus.com / admin123
- Student: student@campus.com / student123

Edit `.env` (copy of `.env.example`): `PORT`, `MONGO_URI`, `JWT_SECRET`.

## API summary
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/items?q=&category=&location=&type=&sort= | public |
| GET | /api/items/:id | public |
| GET | /api/items/mine | user |
| POST | /api/items | user (multipart, optional image) |
| PUT / DELETE | /api/items/:id | owner or admin |
| POST | /api/claims | user |
| GET | /api/claims/mine, /api/claims/received | user |
| PUT | /api/claims/:id | item owner or admin |
| GET | /api/admin/stats, /api/admin/claims | admin only |

## Postman
Import `postman/Campus_Lost_Found.postman_collection.json`, run `npm run seed` first, then run the collection in order with the Collection Runner (16 requests with tests). Screenshot the results for your report.

## Deploy (Render + MongoDB Atlas)
1. Create a free MongoDB Atlas cluster, allow access from anywhere (0.0.0.0/0), copy the connection string.
2. Push this folder to GitHub (`.env` is git-ignored).
3. On Render: New > Web Service > connect repo. Build command `npm install`, start command `npm start`.
4. Add environment variables `MONGO_URI` (Atlas string) and `JWT_SECRET` (long random text).
5. Run the seed once against Atlas (locally: set `MONGO_URI` to the Atlas string, then `npm run seed`).
6. Note: uploaded images on free hosting are not permanent (disk resets on redeploy).

## Folder structure
```
lostfound/
  server.js  models.js  seed.js  package.json  .env.example
  middleware/auth.js
  routes/auth.js items.js claims.js admin.js
  public/  index, login, register, report, dashboard, admin (.html), style.css, app.js
  uploads/  (item images)
  postman/  (Postman collection)
```
=======
# lost-and-found-web
>>>>>>> fa8fdf4d8b0280b80ed0c2251eedabbdb832784e
