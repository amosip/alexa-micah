const Alexa = require('ask-sdk-core');
const https = require('https');
const http = require('http');
const { URL } = require('url');

const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL;
const API_KEY = process.env.OPENCLAW_API_KEY;

function postToGateway(query, sessionId, deviceId) {
  return new Promise((resolve, reject) => {
    const url = new URL(GATEWAY_URL);
    const body = JSON.stringify({ query, sessionId, deviceId });
    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        ...(API_KEY ? { 'x-api-key': API_KEY } : {}),
      },
    };

    const lib = url.protocol === 'https:' ? https : http;
    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(parsed.text || "I didn't get a response.");
        } catch {
          resolve("I couldn't parse the response.");
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(8000, () => {
      req.destroy();
      reject(new Error('Gateway timeout'));
    });
    req.write(body);
    req.end();
  });
}

const AskMicahIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      Alexa.getIntentName(handlerInput.requestEnvelope) === 'AskMicahIntent'
    );
  },
  async handle(handlerInput) {
    const query =
      Alexa.getSlotValue(handlerInput.requestEnvelope, 'query') || '';
    const sessionId = handlerInput.requestEnvelope.session?.sessionId || 'unknown';
    const deviceId = handlerInput.requestEnvelope.context.System.device?.deviceId || 'unknown';

    if (!query.trim()) {
      return handlerInput.responseBuilder
        .speak("I didn't catch that. What would you like to ask?")
        .reprompt("What would you like to ask?")
        .getResponse();
    }

    try {
      const responseText = await postToGateway(query, sessionId, deviceId);
      // Truncate to ~1000 chars to stay well within Alexa's limits
      const truncated =
        responseText.length > 1000
          ? responseText.slice(0, 997) + '...'
          : responseText;

      return handlerInput.responseBuilder
        .speak(truncated)
        .withShouldEndSession(true)
        .getResponse();
    } catch (err) {
      console.error('Gateway error:', err);
      return handlerInput.responseBuilder
        .speak("Sorry, I couldn't reach Micah right now. Try again in a moment.")
        .withShouldEndSession(true)
        .getResponse();
    }
  },
};

const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak("Micah is ready. What would you like to ask?")
      .reprompt("What would you like to ask?")
      .getResponse();
  },
};

const HelpIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.HelpIntent'
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak("You can ask me anything. For example, say: ask Micah what's on my calendar today.")
      .reprompt("What would you like to ask?")
      .getResponse();
  },
};

const CancelAndStopIntentHandler = {
  canHandle(handlerInput) {
    return (
      Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest' &&
      (Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.CancelIntent' ||
        Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.StopIntent')
    );
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.speak('Goodbye.').getResponse();
  },
};

const SessionEndedRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'SessionEndedRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  },
};

const ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.error('Unhandled error:', error);
    return handlerInput.responseBuilder
      .speak("Sorry, something went wrong. Please try again.")
      .getResponse();
  },
};

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchRequestHandler,
    AskMicahIntentHandler,
    HelpIntentHandler,
    CancelAndStopIntentHandler,
    SessionEndedRequestHandler
  )
  .addErrorHandlers(ErrorHandler)
  .lambda();
