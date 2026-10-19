# খাবার আসে না (Khabar Asbe Na) — বাংলা ফুড ডেলিভারি সিমুলেটর

> **সতর্কবার্তা ও ঘোষণা:** এটি বাংলাদেশি দর্শকদের জন্য একটি বিনোদনমূলক, সম্পূর্ণ কাল্পনিক ফুড-ডেলিভারি সিমুলেটর। এখানে কোনো খাবার বাস্তবে ডেলিভারি দেওয়া হয় না এবং কোনো প্রকার আর্থিক লেনদেন বা টাকা কাটা হয় না।

---

## ১. প্রযুক্তি ও আর্কিটেকচার (Tech Stack)

- **ফ্রন্টএন্ড (Frontend):**
  - React 19
  - Vite
  - TypeScript (`strict: true`)
  - Tailwind CSS (কাস্টম বাংলা ডিজাইন টোকেন ও ফন্ট)
  - Lucide React (আইকন)

- **ব্যাকএন্ড (Backend):**
  - Python 3.11+
  - Django 5.1+
  - Django REST Framework (DRF)
  - PostgreSQL (সোর্স অব ট্রুথ)
  - django-cors-headers

---

## ২. প্রজেক্ট স্ট্রাকচার (Repository Structure)

```text
khabar-asbe-na/
├── frontend/                     # React + Vite + TS + Tailwind
│   ├── src/
│   │   ├── App.tsx               # স্টেপ ১ স্ক্যাফোল্ড ও হেলথ স্ট্যাটাস
│   │   ├── index.css             # Tailwind ডিরেক্টিভ ও বাংলা ফন্ট
│   │   └── main.tsx
│   ├── tailwind.config.js        # কাস্টম কালার প্যালেট ও টোকেন
│   ├── .env.example
│   └── package.json
├── backend/                      # Django + DRF
│   ├── config/
│   │   ├── settings.py           # PostgreSQL, CORS, DRF সেটিংস
│   │   ├── urls.py               # /admin/ ও /api/v1/health/
│   │   ├── views.py              # HealthCheckView
│   │   └── tests.py              # ব্যাকএন্ড টেস্ট
│   ├── apps/                     # মডুলার অ্যাপস (পরবর্তী ধাপে ক্যাটালগ, অর্ডার ইত্যাদি)
│   ├── .env.example
│   ├── requirements.txt
│   └── manage.py
├── .gitignore
├── .env.example
├── PROJECT_PLAN_BANGLA_FOOD_SIMULATOR.md  # মাস্টার প্রজেক্ট প্ল্যান
└── README.md
```

---

## ৩. লোকাল ডেভেলপমেন্ট সেটআপ (Local Setup Instructions)

### ৩.১ ব্যাকএন্ড সেটআপ (Backend Setup)

Windows PowerShell-এ ব্যাকএন্ড ফোল্ডারে যান:

```powershell
cd backend

# ভার্চুয়াল এনভায়রনমেন্ট তৈরি (যদি পূর্বে তৈরি না থাকে)
py -3.11 -m venv .venv

# ভার্চুয়াল এনভায়রনমেন্ট সক্রিয় করুন
.\.venv\Scripts\Activate.ps1

# ডিপেন্ডেন্সি ইনস্টল করুন
pip install -r requirements.txt

# পরিবেশ চলক ফাইল তৈরি
Copy-Item .env.example .env

# .env ফাইলে লোকাল PostgreSQL পাসওয়ার্ড এবং সেটিংস আপডেট করুন
# DB_NAME=khabar_asbe_na
# DB_USER=postgres
# DB_PASSWORD=your_password
# DB_HOST=localhost
# DB_PORT=5432

# সিস্টেম চেক চালান
python manage.py check

# ব্যাকএন্ড টেস্ট চালান
python manage.py test config

# ডেভেলপমেন্ট সার্ভার চালু করুন
python manage.py runserver 127.0.0.1:8000
```

ব্যাকএন্ড চালু হলে:
- হেলথ চেক অ্যান্ডপয়েন্ট: `http://127.0.0.1:8000/api/v1/health/`
- অ্যাডমিন প্যানেল: `http://127.0.0.1:8000/admin/`

---

### ৩.২ ফ্রন্টএন্ড সেটআপ (Frontend Setup)

একটি পৃথক টার্মিনালে ফ্রন্টএন্ড ফোল্ডারে যান:

```powershell
cd frontend

# ডিপেন্ডেন্সি ইনস্টল
npm install

# প্রোডাকশন বিল্ড যাচাই
npm run build

# ডেভেলপমেন্ট সার্ভার চালু করুন
npm run dev
```

ব্রাউজারে খুলুন: `http://localhost:5173/`

---

## ৪. স্টেপ ১ এর স্থিতি (Step 1 Baseline Status)

- **ফ্রন্টএন্ড:** সম্পূর্ণ বাংলা ইন্টারফেসে প্রাথমিক স্ক্যাফোল্ড স্ক্রিন তৈরি, টাইপস্ক্রিপ্ট স্ট্রিক্ট মোড কার্যকর, টেইলউইন্ড ডিজাইন টোকেন সক্রিয়।
- **ব্যাকএন্ড:** জ্যাঙ্গো কনফিগারেশন, PostgreSQL ইঞ্জিন কনফিগারেশন, লোকাল CORS রেস্ট্রিকশন এবং `/api/v1/health/` অ্যান্ডপয়েন্ট তৈরি।
- **নিরাপত্তা:** কোনো সংবেদনশীল ক্রেডেনশিয়াল বা ডেটাবেজ পাসওয়ার্ড পাবলিক অ্যান্ডপয়েন্ট বা রেসপন্সে প্রকাশ করা হয় না।
