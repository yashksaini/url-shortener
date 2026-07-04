# HTTP Status Codes

| Status Code | Name                  | When to Use                                                      |
| ----------- | --------------------- | ---------------------------------------------------------------- |
| 200         | OK                    | Request completed successfully.                                  |
| 201         | Created               | A new resource was successfully created.                         |
| 204         | No Content            | Request succeeded and there is no response body.                 |
| 400         | Bad Request           | Invalid request data, missing fields, or validation failed.      |
| 401         | Unauthorized          | Authentication is required or token is invalid.                  |
| 403         | Forbidden             | User is authenticated but does not have permission.              |
| 404         | Not Found             | Requested resource does not exist.                               |
| 409         | Conflict              | Resource already exists or request conflicts with current state. |
| 422         | Unprocessable Entity  | Request format is valid but contains semantic validation errors. |
| 429         | Too Many Requests     | Rate limit exceeded.                                             |
| 500         | Internal Server Error | Unexpected server-side error.                                    |
| 502         | Bad Gateway           | Upstream service returned an invalid response.                   |
| 503         | Service Unavailable   | Server is temporarily unavailable or under maintenance.          |

## Common Usage in This API

| Scenario                     | Status Code               |
| ---------------------------- | ------------------------- |
| User registration successful | 201 Created               |
| User login successful        | 200 OK                    |
| Missing required fields      | 400 Bad Request           |
| Invalid email or password    | 401 Unauthorized          |
| User already exists          | 409 Conflict              |
| Resource not found           | 404 Not Found             |
| Invalid or expired JWT token | 401 Unauthorized          |
| Insufficient permissions     | 403 Forbidden             |
| Unexpected server error      | 500 Internal Server Error |
