# alexa-micah

Routes Alexa voice queries to your OpenClaw assistant (Micah). Alexa becomes dumb hardware; Micah does the thinking.

**Invocation:** `Alexa, ask Micah [anything]`

---

## Architecture

```
Echo device
    → Alexa Custom Skill (Lambda)
        → POST /alexa  (your OpenClaw gateway)
            → Micah (OpenClaw session)
        ← { text: "..." }
    ← SSML speech response
```

---

## Setup

### 1. AWS Lambda

```bash
cd skill/lambda
npm install --omit=dev
zip -r ../skill.zip .
```

Upload `skill/skill.zip` to a new Lambda function (Node.js 18+, ARM64 is fine).

Set environment variables in the Lambda console:

| Variable | Value |
|---|---|
| `OPENCLAW_GATEWAY_URL` | `https://your-gateway.example.com/alexa` |
| `OPENCLAW_API_KEY` | your shared secret |

### 2. Alexa Developer Console

1. Go to [developer.amazon.com/alexa/console/ask](https://developer.amazon.com/alexa/console/ask)
2. Create a new **Custom** skill, invocation name: `micah`
3. Import the interaction model from `skill/interactionModels/custom/en-US.json`
4. Under **Endpoint**, choose **AWS Lambda ARN** and paste your function ARN
5. Save and build the model
6. Test with: `ask micah what's on my calendar`

### 3. OpenClaw webhook

Mount `openclaw/webhook.js` in your gateway or run it standalone:

```bash
cd openclaw
OPENCLAW_API_KEY=your-key node webhook.js
```

Then wire up the `TODO` block to forward queries into your OpenClaw session.
See `openclaw/README.md` for details.

---

## File Structure

```
skill/
  lambda/
    index.js          # Lambda handler (ask-sdk-core)
    package.json
  interactionModels/
    custom/
      en-US.json      # Interaction model (catch-all AskMicahIntent)
  skill.json          # Alexa skill manifest
openclaw/
  webhook.js          # Express webhook receiver
  README.md
.env.example          # Required env vars
```

---

## Limitations

- Invocation phrase always requires `ask Micah` — Amazon doesn't allow replacing the base wake word.
- Round-trip latency: ~2–4 seconds (Lambda cold start + gateway + Micah).
- Alexa speech responses are capped; replies are truncated at ~1000 chars.
- Conversation context is scoped per device ID, not per Alexa account session.
