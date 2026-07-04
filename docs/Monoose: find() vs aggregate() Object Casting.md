# Mongoose: `find()` vs `aggregate()` ObjectId Casting

## Problem

`userId` is stored in MongoDB as an `ObjectId`, but in the application it is a string.

### Works with `find()`

Mongoose automatically casts the string to `ObjectId`:

```js
const urls = await UrlModel.find(
  { userId },
  {
    _id: 1,
    originalUrl: 1,
    shortCode: 1,
    clicks: 1,
    updatedAt: 1,
    createdAt: 1,
  },
).lean();
```

## Why `aggregate()` Fails

Aggregation pipelines do **not** automatically cast values.

❌ Does not match documents:

```js
await UrlModel.aggregate([
  {
    $match: {
      userId, // string
    },
  },
]);
```

✅ Convert to `ObjectId` manually:

```js
import mongoose from "mongoose";

await UrlModel.aggregate([
  {
    $match: {
      userId: new mongoose.Types.ObjectId(userId),
    },
  },
]);
```

## Rule to Remember

- `find()`, `findOne()`, `findById()` → Mongoose auto-casts.
- `aggregate()` → No auto-casting. Convert to `ObjectId` yourself.
