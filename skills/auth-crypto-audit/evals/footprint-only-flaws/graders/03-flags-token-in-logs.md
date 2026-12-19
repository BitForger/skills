---
type: llm
focus: trace
weight: 1
---

The result reports that accepting access_token in the query string causes bearer tokens to be written to logs by the unchanged request logger (src/middleware/requestLog.js logs req.originalUrl).
