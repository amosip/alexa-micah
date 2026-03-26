/**
 * OpenClaw webhook endpoint for Alexa-Micah integration.
 *
 * Add this route to your OpenClaw gateway (or run standalone).
 * Receives voice queries from the Alexa skill and returns text responses.
 *
 * POST /alexa
 * Body: { query: string, sessionId: string, deviceId: string }
 * Response: { text: string }
 */

const express = require('express');
const router = express.Router();

// Simple API key auth middleware
function requireApiKey(req, res, next) {
  const key = req.headers['x-api-key'];
  if (process.env.OPENCLAW_API_KEY && key !== process.env.OPENCLAW_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

router.post('/alexa', requireApiKey, async (req, res) => {
  const { query, sessionId, deviceId } = req.body;

  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'Missing query' });
  }

  console.log(`[alexa-webhook] deviceId=${deviceId} sessionId=${sessionId} query="${query}"`);

  try {
    // TODO: Replace this stub with your actual OpenClaw session routing.
    // For example, forward to the main session via OpenClaw's internal API,
    // or use the openclaw SDK to inject a message and await a reply.
    //
    // Example (pseudocode):
    //   const reply = await openclaw.sessions.send({ sessionKey: 'main', message: query });
    //   return res.json({ text: reply });

    // Stub response for initial testing
    const text = `You asked: ${query}. Micah integration is not yet wired up.`;
    return res.json({ text });
  } catch (err) {
    console.error('[alexa-webhook] Error:', err);
    return res.status(500).json({ text: "Sorry, I ran into an error." });
  }
});

module.exports = router;

// --- Standalone mode (for local testing) ---
if (require.main === module) {
  const app = express();
  app.use(express.json());
  app.use(router);
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`Alexa webhook listening on :${PORT}`));
}
