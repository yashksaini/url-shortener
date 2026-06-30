# Project Setup

## 1. Create the Project

### Client (React + Vite + TypeScript)

Use React+TS compiler

```bash
npm create vite@latest client -- --template react-ts
cd client
npm install
```

---

# 2. Install Tailwind CSS

From the `client` folder:

```bash
npm install tailwindcss @tailwindcss/vite
```

Update `vite.config.ts`
Add tailwindcss() in plugins

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

Update `src/index.css`

```css
@import "tailwindcss";
```

---

# 3. Install React Router

```bash
npm install react-router-dom
```

---

# 4. Install Axios

```bash
npm install axios
```

---

# 5. Install Sonner

For toasts

```bash
npm install sonner
```

Add the toaster once in `main.tsx` or your root layout.

```tsx
import { Toaster } from "sonner";

<Toaster richColors position="top-right" />;
```

Example usage

```tsx
import { toast } from "sonner";

toast.success("Logged in successfully");
toast.error("Something went wrong");
```

---

# 6. Install Icons

```bash
npm install react-icons
```

---

# 7. Install Class Utilities

```bash
npm install clsx tailwind-merge
```

Create `utils/cn.ts`

```ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}
```

---

# 8. Folder Structure

```
src/
├── api/
├── assets/
├── components/
│   ├── common/
│   └── ui/
├── hooks/
├── layouts/
├── lib/
├── pages/
├── routes/
├── services/
├── store/
├── styles/
├── types/
├── utils/
└── main.tsx
```

---

# 9. Common VS Code Extensions

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- Error Lens

---

# 10. Initial Git

```bash
git init
git add .
git commit -m "Initial setup"
```

---

# Checklist

- [ ] React + Vite + TypeScript
- [ ] Tailwind CSS configured
- [ ] React Router installed
- [ ] Axios installed
- [ ] Sonner configured
- [ ] Lucide React installed
- [ ] clsx + tailwind-merge installed
- [ ] Environment variables created
- [ ] Folder structure ready
- [ ] Initial Git commit
