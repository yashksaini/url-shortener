# PM2 Notes

## What is PM2?

PM2 is a **Node.js Process Manager** that keeps your application running in production.

### Benefits

- Auto restart on crash
- Run app in background
- View logs
- Manage multiple apps
- Auto start after server reboot

---

## Install PM2

```bash
npm install -g pm2
```

Check version:

```bash
pm2 -v
```

---

## Start Application

```bash
pm2 start dist/index.js --name url-shortener
```

---

## View Running Apps

```bash
pm2 list
```

---

## View Logs

All logs:

```bash
pm2 logs
```

Specific app:

```bash
pm2 logs url-shortener
```

---

## Restart Application

```bash
pm2 restart url-shortener
```

---

## Stop Application

```bash
pm2 stop url-shortener
```

---

## Delete Application

```bash
pm2 delete url-shortener
```

---

## Application Status

```bash
pm2 status
```

---

## Monitor Resources

```bash
pm2 monit
```

Shows:

- CPU Usage
- Memory Usage
- Logs

---

## Save Running Processes

```bash
pm2 save
```

---

## Start PM2 After Server Reboot

Generate startup script:

```bash
pm2 startup
```

Run the command PM2 provides, then:

```bash
pm2 save
```

---

## Production Deployment Flow

```text
Code Changes
     ↓
git pull
     ↓
npm install
     ↓
npm run build
     ↓
pm2 restart url-shortener
```

---

## Architecture

```text
User
 ↓
NGINX
 ↓
PM2
 ↓
Node.js App
 ↓
MongoDB
```

PM2 manages the Node.js process and ensures the application stays online.
