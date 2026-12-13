# Jobify — Job aur Internship Portal (MERN Stack)

**Jobify** ek complete Full-Stack web application hai jo **MERN Stack** (MongoDB, Express.js, React + Vite, Node.js) par bana hai. Iska main kaam **Students / Job Seekers** ko **Companies aur Recruiters** se connect karna hai.

---

## 1. Iska Kya Kaam Hai? (What It Does)

Jobify ek real-world job portal (jaise LinkedIn ya Naukri/Indeed) ki tarah kaam karta hai. Ismein 3 tarah ke users hote hain aur sabke liye alag dashboard aur features hain:

1. **Student / Job Seeker:**
   - Apni complete profile bana sakte hain (photo, education, skills, experience, GitHub/LinkedIn/Portfolio links).
   - Apna **PDF Resume** upload, preview, replace aur delete kar sakte hain.
   - Jobs aur Internships ko title, location, category, salary, work mode (Remote/Hybrid/On-site) aur skills ke hisaab se search aur filter kar sakte hain.
   - Pasand aane wali jobs ko **Save (Bookmark)** kar sakte hain aur 1-click mein apply kar sakte hain.
   - Apni application ka live status (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`) aur interview ki date/time/link dekh sakte hain.

2. **Recruiter / Company:**
   - Apni company ki profile bana sakte hain aur company ka logo upload kar sakte hain.
   - Nayi **Jobs** aur **Internships** post kar sakte hain, unhe edit kar sakte hain, delete kar sakte hain, ya Active/Inactive kar sakte hain.
   - Aaye hue saare applicants ki list dekh sakte hain, candidate ki full profile aur PDF resume download/view kar sakte hain.
   - Candidate ko Shortlist ya Reject kar sakte hain aur dashboard se hi **Interview Schedule** kar sakte hain (interview schedule hote hi student ko automatic notification chala jata hai).
   - **Analytics** page par charts (Recharts) ki help se dekh sakte hain ki kis job par kitne views aur applications aa rahe hain.

3. **Admin:**
   - Poore platform ka control Admin ke paas hota hai.
   - Admin dashboard par total students, recruiters, companies, jobs aur applications ke live stats aur charts dikhte hain.
   - Kisi bhi student ya recruiter account ko Activate/Deactivate ya delete kar sakte hain.
   - Companies ko Verify/Unverify kar sakte hain.
   - Job posts ko Approve/Reject kar sakte hain, reported jobs ko check karke delete kar sakte hain, aur Contact Us se aaye messages dekh sakte hain.

---

## 2. Ye Kaise Kaam Karta Hai? (How It Works — Complete Flow)

Is project mein **Frontend** aur **Backend** alag-alag kaam karte hain aur aapas mein REST API (Axios) ke through communicate karte hain:

1. **Frontend (React + Vite — Port `5173`):**
   - User jo bhi screen dekhta hai (Home Page, Job Search, Login/Register, aur teeno dashboards), woh React se bani hai.
   - Jab user login karta hai, to Backend se ek secure **JWT Token** milta hai jo browser ke `localStorage` mein save hota hai.
   - Uske baad har API request mein Axios automatically wo Token header mein bhejta hai, jisse server pehchan leta hai ki user Student hai, Recruiter hai ya Admin.
   - **Protected Routes** ensure karte hain ki koi student bina permission ke Recruiter ya Admin dashboard na khol sake.

2. **Backend (Node.js + Express — Port `5000`):**
   - `server/server.js` saari API requests ko handle karta hai.
   - Password ko plain text mein save karne ke bajaye `bcryptjs` se hash karke store kiya jata hai.
   - Jab koi student job ke liye apply karta hai, to server check karta hai ki usne pehle isi job mein apply to nahi kiya hai (duplicate application block karta hai), application ko MongoDB mein save karta hai, aur recruiter aur student dono ke liye **In-App Notification** create kar deta hai.
   - File upload (PDF Resume, Profile Photo, Company Logo) ke liye `Multer` use hota hai. Agar `.env` mein Cloudinary ki real keys daali gayi hain to file **Cloudinary** par upload hoti hai, warna local development mein automatically `server/uploads/` folder mein save ho jati hai taaki project bina error ke chalta rahe.

3. **Database (MongoDB + Mongoose):**
   - Saara data (Users, Profiles, Companies, Jobs, Applications, SavedJobs, Notifications, ContactMessages) MongoDB mein store hota hai.
   - Dashboards ke saare numbers aur charts real database queries se aate hain, kuch bhi hardcoded nahi hai.

---

## 3. Tech Stack

- **Frontend:** React 18 (Vite), React Router DOM, Bootstrap 5, CSS3, Axios, React Icons, React Toastify, Recharts
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Cloudinary, CORS, `dotenv`
- **Database:** MongoDB (Local MongoDB ya MongoDB Atlas)

---

## 4. Folder Structure

```text
jobportal/
├── client/                  # React + Vite Frontend
│   ├── src/
│   │   ├── assets/          # Custom CSS theme (styles.css)
│   │   ├── components/      # Navbar, Footer, JobCard, Modals, Filters etc.
│   │   ├── context/         # AuthContext aur NotificationContext
│   │   ├── dashboards/
│   │   │   ├── student/     # Student dashboard ke saare pages
│   │   │   ├── recruiter/   # Recruiter dashboard ke saare pages
│   │   │   └── admin/       # Admin dashboard ke saare pages
│   │   ├── layouts/         # PublicLayout aur DashboardLayout
│   │   ├── pages/           # Public website pages (Home, Jobs, Login, About etc.)
│   │   ├── routes/          # ProtectedRoute aur GuestRoute
│   │   ├── services/        # Axios API setup
│   │   ├── utils/           # Formatters aur category helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── vercel.json          # Vercel deployment SPA rewrite config
├── server/                  # Node.js + Express Backend
│   ├── config/              # MongoDB aur Cloudinary connection
│   ├── controllers/         # Saara API logic (Auth, Jobs, Applications, Dashboards)
│   ├── middleware/          # Auth check, Role guard, Multer upload, Error handler
│   ├── models/              # MongoDB Schemas (User, Job, Application etc.)
│   ├── routes/              # Express API routes
│   ├── services/            # File Upload aur Notification service
│   ├── uploads/             # Local upload folder (jab Cloudinary keys na hon)
│   ├── utils/               # Error aur Token utilities
│   ├── seed.js              # Sample data database mein daalne ki script
│   └── server.js            # Backend server entry point
├── .env.example
├── .gitignore
└── package.json
```

---

## 5. Apne System Par Kaise Chalayein? (Local Setup Guide)

### Step 1: Zaroori Software
- **Node.js** (v18 ya usse naya)
- **MongoDB** (system par local chal raha ho ya MongoDB Atlas ka URL ho)

### Step 2: Saare Packages Install Karein
Root folder (`jobportal/`) mein terminal kholkar run karein:
```bash
npm run install:all
```

### Step 3: Environment Variables (`.env`) Set Karein
- `server/.env.example` ko copy karke `server/.env` banayein.
- `client/.env.example` ko copy karke `client/.env` banayein.

**`server/.env` example:**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/jobify
JWT_SECRET=apna_strong_secret_key_yahan_daalein
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

# Cloudinary (Local testing ke liye optional — agar placeholder hi chhodenge to server/uploads/ mein save hoga)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

**`client/.env` example:**
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 4: Database Mein Sample Data Daalein (Seed Data)
```bash
npm run seed
```

#### Demo Login Accounts (Sabka Password: `Password@123`)
- **Admin:** `admin@jobify.com`
- **Recruiter:** `sarah@technova.io` (TechNova Cloud)
- **Recruiter:** `david@finpulse.com` (FinPulse Analytics)
- **Student:** `aarav@student.edu` (Aarav Mehta)
- **Student:** `maya@student.edu` (Maya Patel)

*(Login page `/login` par "Quick Demo Access" buttons bhi diye gaye hain jinse aap 1 click mein test kar sakte hain.)*

### Step 5: Project Start Karein
Root folder se yeh command run karein — isse Backend (`http://localhost:5000`) aur Frontend (`http://localhost:5173`) dono ek saath start ho jayenge:
```bash
npm run dev
```

---

## 6. Main REST APIs Ki List

| Module | API Endpoint | Access | Kaam |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Public | Student ya Recruiter registration |
| | `POST /api/auth/login` | Public | Login karke JWT Token lena |
| | `POST /api/auth/logout` | Public | Logout |
| | `POST /api/auth/forgot-password` | Public | Password reset token generate karna |
| | `POST /api/auth/reset-password` | Public | Naya password set karna |
| **Jobs** | `GET /api/jobs` | Public | Search, filter, sort aur pagination ke saath jobs |
| | `GET /api/jobs/:id` | Public | Kisi ek job ki full details |
| | `POST /api/jobs` | Recruiter | Nayi job ya internship post karna |
| | `PUT /api/jobs/:id` | Recruiter/Admin | Job edit karna |
| | `DELETE /api/jobs/:id` | Recruiter/Admin | Job delete karna |
| | `PATCH /api/jobs/:id/toggle-active` | Recruiter | Job ko Active/Inactive karna |
| **Applications** | `POST /api/applications` | Student | Resume ke saath job mein apply karna |
| | `GET /api/applications/student` | Student | Student ki saari applications dekhna |
| | `GET /api/applications/recruiter` | Recruiter | Recruiter ko mili saari applications dekhna |
| | `PATCH /api/applications/:id/status` | Recruiter | Status update karna aur interview schedule karna |
| | `DELETE /api/applications/:id` | Student | Application withdraw karna |
| **Students** | `GET / PUT /api/students/profile` | Student | Student profile dekhna aur update karna |
| | `POST / DELETE /api/students/resume` | Student | PDF resume upload ya delete karna |
| | `GET /api/students/dashboard` | Student | Dashboard stats, chart aur job recommendations |
| **Recruiters** | `GET / PUT /api/recruiters/profile` | Recruiter | Company profile aur logo update karna |
| | `GET /api/recruiters/dashboard` | Recruiter | Recruiter dashboard aur analytics |
| | `GET /api/recruiters/candidates` | Recruiter | Candidates directory search karna |
| **Saved Jobs** | `POST / GET / DELETE /api/saved-jobs` | Private | Job bookmark (Save) karna aur hatana |
| **Admin** | `GET /api/admin/dashboard` | Admin | Poore platform ke stats aur charts |
| | `GET /api/admin/users` | Admin | Students aur recruiters manage karna |
| | `GET /api/admin/jobs` | Admin | Saari jobs aur reported jobs dekhna |
| | `PATCH /api/admin/jobs/:id/status` | Admin | Job ko Approve ya Reject karna |
| **Notifications** | `GET /api/notifications` | Private | Notifications aur unread count dekhna |
| | `PATCH /api/notifications/:id/read` | Private | Notification ko read mark karna |

---

## 7. Live Deployment Guide

1. **MongoDB Atlas:** [MongoDB Atlas](https://www.mongodb.com/atlas) par free cluster banakar uska Connection String (`MONGO_URI`) copy karein.
2. **Cloudinary:** [Cloudinary](https://cloudinary.com/) par free account banakar `Cloud Name`, `API Key` aur `API Secret` lein.
3. **Backend (Render):** Render par nayi Web Service banayein, Root Directory `server` set karein, Build Command `npm install` aur Start Command `npm start` rakhein, aur saare `.env` variables add karein.
4. **Frontend (Vercel):** Vercel par project import karein, Root Directory `client` set karein, aur `VITE_API_URL` mein apne Render backend ka `/api` URL daalein. `client/vercel.json` pehle se configured hai.
