# URL Short Process

Actual flow of the project, Original URL -> Short URL and count
clicks on the short URL.

## URL Model

```ts id="url-model"
{
  _id: ObjectId,
  user: ObjectId,
  originalUrl: string,
  shortCode: string,
  clicks: number,
}

```

---

### Add new url to DB

```ts id="add-new-url-to-db"
POST /api/url
   ↓
{
  originalUrl: "https://google.com",
}
   ↓
Validate URL
   ↓
Check if URL already exists for this user
   ↓
Short Code (nanoid)
   ↓
Save to DB
   ↓
Short URL

```

### Get all urls of user

```ts id="add-new-url-to-db"
GET /api/url
   ↓
(Original URl, Short URL, Clicks, CreatedAt)

```

### Actual Flow of redirect

```ts id="actual-redirect"
GET /:shortCode
   ↓
Find URL
   ↓
Increase Clicks
   ↓
Redirect

// eg.
// http://localhost:5000/:statusCode
//   ↓
// https://google.com
```
