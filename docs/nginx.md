# NGINX Setup Guide

## What is NGINX?

NGINX is a web server, reverse proxy, load balancer, and API gateway. In most Node.js applications, it is primarily used as a reverse proxy.

---

# Architecture

## Before NGINX

```text
Browser
   ↓
EC2_PUBLIC_IP:8000
   ↓
Node.js (PM2)
   ↓
MongoDB Atlas
```

Users must access the application using the server IP and application port.

Example:

```text
http://EC2_PUBLIC_IP:8000
```

---

## After NGINX

```text
Browser
   ↓
NGINX :80
   ↓
Node.js :8000
   ↓
MongoDB Atlas
```

Users access the application through NGINX without exposing the Node.js port.

Example:

```text
http://EC2_PUBLIC_IP
```

---

# Prerequisites

Before starting:

- AWS EC2 Ubuntu Instance
- Node.js Installed
- PM2 Installed
- Backend Running Successfully
- Security Group Configured

Verify backend:

```bash
curl http://localhost:8000
```

---

# Step 1: Install NGINX

```bash
sudo apt update

sudo apt install nginx -y
```

### Why?

Installs the NGINX web server on the Ubuntu machine.

---

# Step 2: Verify Installation

```bash
sudo systemctl status nginx
```

Expected:

```text
active (running)
```

### Why?

Confirms that NGINX is installed and running.

---

# Step 3: Open HTTP Port

AWS Console → EC2 → Security Groups → Inbound Rules

Add:

| Type | Protocol | Port |
| ---- | -------- | ---- |
| HTTP | TCP      | 80   |

Source:

```text
0.0.0.0/0
```

### Why?

Allows incoming web traffic to reach NGINX.

---

# Step 4: Verify NGINX

Open:

```text
http://EC2_PUBLIC_IP
```

Expected:

```text
Welcome to nginx!
```

### Why?

Confirms that NGINX is reachable from the internet.

---

# Step 5: Open Configuration File

```bash
sudo nano /etc/nginx/sites-available/default
```

### Why?

This file controls how NGINX handles incoming requests.

---

# Step 6: Configure Reverse Proxy

Replace the existing server block with:

```nginx
server {
    listen 80;

    server_name _;

    location / {
        proxy_pass http://localhost:8000;

        proxy_http_version 1.1;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_set_header Host $host;

        proxy_cache_bypass $http_upgrade;
    }
}
```

### Why?

Receives requests on port 80 and forwards them to the Node.js application running on port 8000.

---

# Step 7: Validate Configuration

```bash
sudo nginx -t
```

Expected:

```text
syntax is ok
test is successful
```

### Why?

Checks for syntax errors before applying changes.

---

# Step 8: Reload NGINX

```bash
sudo systemctl reload nginx
```

### Why?

Applies configuration changes without restarting the service.

---

# Step 9: Verify Reverse Proxy

Open:

```text
http://EC2_PUBLIC_IP
```

Your Node.js application should now respond.

### Why?

Confirms that NGINX is successfully forwarding requests to Node.js.

---

# Important Concept

NGINX does not replace Node.js.

Node.js continues running on port 8000 while NGINX sits in front of it and forwards requests.

```text
Browser
   ↓
NGINX :80
   ↓
Node.js :8000
```

This setup is called a **Reverse Proxy**.

---

# Useful Commands

### Check Status

```bash
sudo systemctl status nginx
```

### Start NGINX

```bash
sudo systemctl start nginx
```

### Stop NGINX

```bash
sudo systemctl stop nginx
```

### Restart NGINX

```bash
sudo systemctl restart nginx
```

### Reload Configuration

```bash
sudo systemctl reload nginx
```

### Test Configuration

```bash
sudo nginx -t
```

### Enable Auto Start on Boot

```bash
sudo systemctl enable nginx
```

### View Error Logs

```bash
sudo tail -f /var/log/nginx/error.log
```

### View Access Logs

```bash
sudo tail -f /var/log/nginx/access.log
```

---

# Important Terms

| Term           | Definition                                                   |
| -------------- | ------------------------------------------------------------ |
| NGINX          | Web server and reverse proxy                                 |
| Reverse Proxy  | Forwards requests to another server                          |
| Server Block   | Defines how NGINX handles requests for a domain, IP, or port |
| Location Block | Defines behavior for a URL path                              |
| Listen         | Port NGINX listens on                                        |
| Proxy Pass     | Destination server that receives forwarded requests          |
| HTTP           | Port 80                                                      |
| HTTPS          | Port 443                                                     |
| Reload         | Apply configuration changes without restart                  |
| Restart        | Restart the NGINX service                                    |
| Access Log     | Stores successful requests                                   |
| Error Log      | Stores failed requests and errors                            |

# Common NGINX Use Cases

## 1. Reverse Proxy

```text
Browser
   ↓
NGINX
   ↓
Node.js
```

Most common use case for backend applications.

---

## 2. HTTPS / SSL

```text
Browser
   ↓ HTTPS
NGINX
   ↓ HTTP
Node.js
```

NGINX handles SSL certificates and encryption.

---

## 3. Multiple Applications on One Server

```text
domain.com
      ↓
   Frontend

api.domain.com
      ↓
   Backend

admin.domain.com
      ↓
   Admin Panel
```

NGINX routes traffic to the correct application.
