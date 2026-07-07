# EC2 Backend Deployment Setup (Before NGINX)

## Goal

Deploy a Node.js backend on an AWS EC2 Ubuntu server and keep it running with PM2.

---

# Ways to Connect to EC2

## Option 1: SSH from Your PC (Recommended)

Connect from your local terminal:

```bash
ssh -i aws.pem ubuntu@EC2_PUBLIC_IP
```

Why?

- Most common production workflow
- Faster development
- Works with VS Code Remote SSH

---

## Option 2: EC2 Connect (Browser)

AWS Console → EC2 → Connect

Why?

- No terminal setup required
- Useful when SSH is unavailable

EC2_PUBLIC_IP = Copy it from the AWS

---

# Step 1: Launch EC2 Instance

Create:

- Ubuntu Server
- t2.micro
- Security Group with SSH access

Why?

Creates a Linux server in the cloud where your backend will run.

---

# Step 2: Connect to EC2

```bash
ssh -i aws.pem ubuntu@EC2_PUBLIC_IP
```

Why?

Allows you to control the remote server from your computer.

---

# Step 3: Update Ubuntu

```bash
sudo apt update
sudo apt upgrade -y
```

Why?

Installs the latest security patches and package updates.

---

# Step 4: Install Node.js

Install NVM:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
```

Reload terminal:

```bash
source ~/.bashrc
```

Install latest LTS:

```bash
nvm install --lts
```

Verify:

```bash
node -v
npm -v
```

Why?

Node.js is required to run the backend application.

---

# Step 5: Install PM2

```bash
npm install -g pm2
```

Verify:

```bash
pm2 -v
```

Why?

Keeps the backend running even if the terminal closes.

---

# Step 6: Upload Backend

Create ZIP locally:

This is required on the pc level.
We first create a zip then upload the zip to the EC2.

We can avoid this by connecting github repo and clone it inside the instance.

We can only zip the server folder of the project.

```bash
zip -r backend.zip . -x "node_modules/*"
```

Upload:

```bash
scp -i aws.pem backend.zip ubuntu@EC2_PUBLIC_IP:/home/ubuntu
```

Why?

Copies project files from your computer to EC2.

---

# Step 7: Extract Backend

Install unzip:

```bash
sudo apt install unzip -y
```

Extract:

```bash
unzip backend.zip
```

Why?

Restores the project files on the server.

---

# Step 8: Install Dependencies

Move to backend folder:

- If our backend is inside a folder otherwise we can skip this step

```bash
cd server
```

Install packages:

```bash
npm install
```

Why?

Downloads all dependencies listed in package.json.

---

# Step 9: Create Environment Variables

```bash
nano .env
```

Example:

```env
PORT=5000
MONGO_URI=xxxxx
JWT_SECRET=xxxxx
```

Why?

Stores secrets and environment-specific configuration.

---

# Step 10: Build Application

```bash
npm run build
```

Why?

Compiles TypeScript into JavaScript.

---

# Step 11: Start Application

```bash
node dist/server.js
```

Why?

Verifies the application works before using PM2.

---

# Step 12: Run with PM2

```bash
pm2 start dist/server.js --name url-shortener
```

Check:

```bash
pm2 list
```

Why?

Runs the backend as a background service.

---

# Step 13: Enable PM2 Startup

Save process list:

```bash
pm2 save
```

Generate startup script:

```bash
pm2 startup
```

Run the generated command.

Why?

Automatically starts the application after server reboot.

---

# Step 14: Open Port 8000

AWS Console → Security Group → Inbound Rules

Add:

| Type       | Port |
| ---------- | ---- |
| Custom TCP | 8000 |

Source:

```text
0.0.0.0/0
```

Why?

Allows external devices to access the backend.

---

# Step 15: Verify Deployment

Inside EC2:

```bash
curl http://localhost:8000
```

From Browser:

```text
http://EC2_PUBLIC_IP:8000
```

Why?

Confirms the backend is accessible from the internet.

---

# Current Architecture

```text
Browser
   │
   ▼
EC2_PUBLIC_IP:8000
   │
   ▼
Node.js
   │
   ▼
MongoDB
```

---

# EC2 Instance Connect Failed – Port 22 Not Open

## Cause

EC2 Instance Connect uses SSH to connect to the instance. If port **22** is not allowed in the instance's Security Group, AWS cannot establish the connection and displays a connection failure error.

## Fix

1. Open the EC2 instance's **Security Group**.
2. Add an **Inbound Rule**:
   - Type: **SSH**
   - Protocol: **TCP**
   - Port: **22**
   - Source: Your IP address (recommended) or the required network range.

3. Save the rule and retry EC2 Instance Connect.

## Verification

Confirm that the Security Group contains an inbound rule allowing TCP port 22 and that the instance is running.
