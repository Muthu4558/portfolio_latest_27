# Muthu Venkataraman: portfolio

A 3D portfolio: one night voyage across the sea that the camera follows as you scroll. It has a contact form, MongoDB storage, emails and an admin panel.

- `frontend`: React, Tailwind CSS, Three.js (React Three Fiber), Vite
- `backend`: Node.js, Express, MongoDB (Mongoose), Nodemailer

## Run it on your computer

You need Node.js 20.19 or newer, and MongoDB (Atlas or installed locally).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in:

| Setting | What to put |
| --- | --- |
| `MONGO_URI` | Your MongoDB connection string |
| `JWT_SECRET` | Long random text. The command to make one is in the file |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Your login for the admin panel |
| `SMTP_USER` | Your Gmail address |
| `SMTP_PASS` | A Gmail **App password**, not your normal password |
| `OWNER_EMAIL` | Where new-message alerts should go |

To get an App password: Google Account > Security > turn on 2-Step Verification, then search for "App passwords".

```bash
npm run dev
```

You should see `MongoDB connected`, `API running` and `Email is ready`.

### 2. Frontend (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

- Website: http://localhost:5173
- Admin panel: http://localhost:5173/admin

## If the 3D scene does not appear

The page shows a box with the reason. Most often one of these fixes it:

1. Stop the frontend, then run `rm -rf node_modules && npm install && npx vite --force`.
2. In Chrome, open Settings > System, turn on "Use graphics acceleration when available", and restart Chrome.
3. Check that `frontend/public/fonts/poppins-bold.json` exists.

## Change the content

Almost everything is in `frontend/src/data/portfolio.js`: your intro, skills, projects, apps, experience and links. The 3D world follows this file: every skill becomes a key on the keyboard, and every project becomes a screen in the sea.

- **Your photo:** replace `frontend/public/muthu.jpg` with a square photo, 1000 x 1000 or larger, with your face near the middle.
- **A new project:** put a screenshot (about 1372 x 672) in `frontend/public/projects` and add an entry to `projects`.
- **A new app:** put a phone screenshot in `frontend/public/apps` and add an entry to `apps`. Three apps fit best.

The 3D code is in `frontend/src/three`. `route.js` holds the camera route, and each object has its own file.

The page title and Google description are in `frontend/index.html`.

## What happens when someone sends a message

1. The server checks the details and saves the message in the `contacts` collection.
2. The visitor gets a confirmation email.
3. You get an alert. Press Reply in your mail app to answer the visitor.
4. The message appears in the admin panel, where you can search, mark as replied, or delete.

If an email fails, the message is still saved, and the admin panel shows that the confirmation was not sent.

## API

| Method | Address | Login needed |
| --- | --- | --- |
| POST | `/api/contact` | No |
| POST | `/api/admin/login` | No |
| GET | `/api/admin/messages?status=&search=&page=` | Yes |
| PATCH | `/api/admin/messages/:id` | Yes |
| DELETE | `/api/admin/messages/:id` | Yes |

## Put it online

**Backend** (Render, Railway or a VPS): start command `npm start`. Add every setting from `.env`, set `CLIENT_URL` to your website address, and set `TRUST_PROXY=1`.

**Frontend** (Vercel, Netlify or Hostinger): build command `npm run build`, folder `dist`. Set `VITE_API_URL` to your backend address before building. Send all paths to `index.html` so `/admin` opens directly. The files for Vercel (`vercel.json`), Netlify (`public/_redirects`) and Apache or Hostinger (`public/.htaccess`) are already included.
