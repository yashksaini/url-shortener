# URL Shortener

I built this full-stack TypeScript app to learn how a short link works from the moment someone creates it to the moment another person opens it. Sign in to manage your links and see how often they’ve been opened. Anyone who can reach the server can follow a short link without an account.

## Video demo


https://github.com/user-attachments/assets/2b4f46f9-3e09-4354-ac80-e7ab3b349514

The recording shows the React dashboard creating, copying, and deleting a link using simulated API responses. Follow the steps below to try a real redirect with MongoDB.

## System design

<a href="docs/media/001-project-overview.svg"><img src="docs/media/001-project-overview.svg" alt="Dashboard API and public redirect paths through Express and MongoDB" width="100%"></a>

<table>
  <tr>
    <td width="50%"><a href="docs/media/002-nginx.svg"><img src="docs/media/002-nginx.svg" alt="Nginx forwards HTTP traffic to Express on EC2" width="100%"></a></td>
    <td width="50%"><a href="docs/media/003-rate-limiting.svg"><img src="docs/media/003-rate-limiting.svg" alt="General and route-specific API limits and 429 responses" width="100%"></a></td>
  </tr>
  <tr>
    <td width="50%"><a href="docs/media/004-zod-validation.svg"><img src="docs/media/004-zod-validation.svg" alt="Zod checks the URL before authentication" width="100%"></a></td>
    <td width="50%"><a href="docs/media/005-url-shortening.svg"><img src="docs/media/005-url-shortening.svg" alt="Link creation, duplicate detection and redirect tracking" width="100%"></a></td>
  </tr>
</table>

[Nginx](docs/nginx.md) forwards public requests to Express on EC2. The [API limits](server/src/middlewares/ratelimit.middleware.ts) apply to management and authentication requests. Public redirects bypass the API limiter so visitors can open links independently of dashboard traffic.

For link creation, [Zod](server/src/validations/url.validation.ts) checks the URL format before authentication. The [shortening service](server/src/services/url.service.ts) then checks for duplicates within the signed-in account, so different owners can save the same destination and track visits separately.

## Run locally

Use Node.js 24, npm, and a MongoDB Atlas cluster. In Atlas, create a database user with read and write access to `url_shortener` and allow your current IP address under Network Access.

### 1. Clone and install

```bash
git clone https://github.com/yashksaini/url-shortener.git
cd url-shortener
npm ci --prefix server
npm ci --prefix client
```

### 2. Configure the server

Create `server/.env` with the following values. Replace the sample credentials, cluster hostname, and both secrets. Keep this file out of Git.

```dotenv
NODE_ENV=development
PORT=8000
CLIENT_URL=http://localhost:5173
DB_USERNAME=your_database_user
DB_PASSWORD=your_encoded_password
DB_CLUSTER=cluster0.example.mongodb.net
DB_NAME=url_shortener
JWT_ACCESS_SECRET=replace_with_first_random_value
JWT_REFRESH_SECRET=replace_with_second_random_value
```

Use only the hostname from your Atlas connection string for `DB_CLUSTER`. Percent-encode special characters in the database credentials. For example, write `@` as `%40`.

Run this command twice and use one output for each JWT secret.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

### 3. Start both services

From the repository root, start the API in one terminal.

```bash
npm run dev --prefix server
```

Once MongoDB connects, open [localhost:8000](http://localhost:8000). You should see **Backend with TypeScript is running**.

In a second terminal at the repository root, start the client.

```bash
npm run dev --prefix client
```

Open [localhost:5173](http://localhost:5173). If Vite chooses a different port, update `CLIENT_URL` and restart the server. If you change the API port, update both URLs in [client/src/constants.ts](client/src/constants.ts).

## Try your first link

1. Open [Sign Up](http://localhost:5173/register) and create an account, or [sign in](http://localhost:5173/login).
2. Paste `https://github.com/yashksaini/url-shortener` into the dashboard and select **Shorten URL**.
3. Select **Copy** beside the new link. Open it in a private browser window on the same computer. You should land on this repository without signing in to the shortener.
4. Refresh the dashboard. The click count should increase by one.
5. Select the trash icon and confirm **Delete Url**. Open the copied link again to verify that the server returns `404 URL not found`.

**Sharing locally** — A link that starts with `localhost` points to the device opening it. To share links with others, deploy the server at a public address and update the client’s API and redirect URLs.

## What I implemented

| Feature | How it works |
| --- | --- |
| Account sessions | Express hashes passwords with bcrypt. Redux Toolkit holds the access token in memory, and an HTTP-only refresh cookie restores the session after reloads. |
| Link creation | Zod validates the input. The server normalizes the URL, removes fragments such as `#section`, checks for duplicates within the account, and generates an eight-character Nano ID. |
| Personal dashboard | React and Tailwind CSS display each destination, short link, creation date, and click count. The API checks ownership when listing and deleting links. |
| Public redirects | Express looks up the short code in MongoDB, updates the click count, and redirects the visitor. Unknown codes return 404. |
| API reliability | Rate limits control request volume. Centralized error handling and Morgan and Winston logs help diagnose failures. |

Click counts measure redirect requests, including repeat visits. The separate **View Analytics** page is still a placeholder.

## What I learned

- **How to handle simultaneous token expiry.** Several API calls can return 401 together. I used [one shared refresh promise](client/src/api/axiosClient.ts) so each request can retry once with the new access token.
- **Why MongoDB queries can behave differently.** Mongoose can cast an ID string in a normal query. In the [dashboard aggregation](server/src/controllers/url.ts), I had to convert it to an `ObjectId` before matching the user’s links.
- **How URL normalization affects users.** Removing a fragment lets two links to different sections of the same page count as duplicates. It also means the redirect loses the original section.
- **How deployment fits together.** I documented how to host the API on [EC2](docs/EC2_SETUP.md), keep the Node process running with [PM2](docs/pm2.md), and forward requests through [Nginx](docs/nginx.md).
