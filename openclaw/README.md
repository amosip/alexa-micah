# OpenClaw Webhook

`webhook.js` is the server-side receiver for queries from the Alexa skill.

## Integration

Mount the router in your OpenClaw gateway:

```js
const alexaWebhook = require('./openclaw/webhook');
app.use(alexaWebhook);
```

Or run standalone for testing:

```bash
PORT=3001 OPENCLAW_API_KEY=your-key node webhook.js
```

## Wiring Micah

The `TODO` block in `webhook.js` is where you connect incoming queries to an
OpenClaw session. Two options:

1. **Direct session inject** — use OpenClaw's internal `sessions.send()` API
   to push the query into the main session and await a reply.
2. **Webhook plugin** — configure OpenClaw to expose an inbound webhook channel
   and POST the query there; poll for response.

## Environment Variables

| Var | Description |
|---|---|
| `OPENCLAW_API_KEY` | Shared secret between Lambda and this server |
| `PORT` | Port to listen on (standalone mode, default 3001) |
