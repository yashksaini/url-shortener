# Backend Setup

## 1. Create Project

```bash
mkdir server
cd server
npm init -y
```

---

## 2. Install Runtime Dependencies

```bash
npm install express cors dotenv mongoose bcrypt jsonwebtoken nanoid cookie-parser
```

---

## 3. Install Development Dependencies

```bash
npm install -D typescript tsx @types/node @types/express @types/cors @types/bcrypt @types/jsonwebtoken @types/cookie-parser
```

---

## 4. Initialize TypeScript

```bash
npx tsc --init
```

Update `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

---

## 5. Update package.json

```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

---

## 6. Create Folder Structure

```text
server/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── schemas/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── types/
│   ├── app.ts
│   └── index.ts
│
├── .env
├── package.json
└── tsconfig.json
```

---

## 7. Create Environment Variables

`.env`

```env
PORT=5000

MONGODB_URI=

JWT_SECRET=

CLIENT_URL=http://localhost:5173
```

---

## 8. Express App

`src/app.ts`

```ts
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

export default app;
```

---

## 9. Server Entry

`src/index.ts`

```ts
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import app from "./app";

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI!)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(console.error);
```

---

## 10. Common Packages

| Package       | Purpose                       |
| ------------- | ----------------------------- |
| express       | HTTP server                   |
| mongoose      | MongoDB ODM                   |
| bcrypt        | Password hashing              |
| jsonwebtoken  | JWT authentication            |
| nanoid        | Generate unique IDs           |
| dotenv        | Environment variables         |
| cors          | Cross-origin requests         |
| cookie-parser | Read cookies                  |
| tsx           | Run TypeScript in development |

---

## Backend Checklist

- [ ] Express configured
- [ ] TypeScript configured
- [ ] MongoDB connected
- [ ] Environment variables added
- [ ] CORS configured
- [ ] Cookie Parser configured
- [ ] bcrypt installed
- [ ] JWT installed
- [ ] nanoid installed
- [ ] Scripts added
- [ ] Folder structure created
