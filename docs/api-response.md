# API Response Format

## Success Response

```json
{
  "success": true,
  "message": "Success Message",
  "data": {}
}
```

### Example

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {},
    "token": "jwt-token"
  }
}
```

---

## Error Response

```json
{
  "success": false,
  "message": "Error Message"
}
```

### Example

```json
{
  "success": false,
  "message": "User already exists"
}
```

---

## Rules

- `success` is always present.
- Success responses include `data`.
- Error responses do not include `data`.
- `message` should be clear and user-friendly.
- All errors should be handled by the global error middleware.
