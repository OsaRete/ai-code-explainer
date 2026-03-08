import OpenAI from "openai";

const ALLOWED_MODES = ["beginner", "senior", "debug", "refactor"];

function normalizeMode(mode) {
  return ALLOWED_MODES.includes(mode) ? mode : "beginner";
}

function buildModeInstruction(mode) {
  switch (mode) {
    case "senior":
      return "Explain the code for a senior developer. Discuss architecture, trade-offs, maintainability, and best practices.";
    case "debug":
      return "Analyze the code, detect bugs, edge cases, or risky parts, and explain how to fix them clearly.";
    case "refactor":
      return "Suggest a cleaner, more maintainable refactor of the code and explain why it is better.";
    case "beginner":
    default:
      return "Explain the code step by step in simple terms for a beginner developer.";
  }
}

function mockExplain(code, mode) {
  const samples = {
    beginner: `This function is called "suma".

It receives two parameters: a and b.

Then it uses the + operator to add both values.

Finally, it returns the result.

Example:
suma(2, 3) returns 5.`,

    senior: `This is a small pure function that performs an addition.

Key observations:
- The function is simple and easy to read.
- It has a single responsibility.
- It returns the result directly, which is good for clarity.
- There is no input validation, so unexpected types may cause issues.

Architecturally, this is fine for a simple utility, but in production code you may want stricter input handling.`,

    debug: `Potential issue detected:

The function works correctly for numbers, but JavaScript may concatenate strings instead of adding numerically.

Example:
suma("2", "3") returns "23"

Suggested fix:
- Validate that both inputs are numbers before returning the result.`,

    refactor: `Refactor suggestion:

const suma = (a, b) => a + b;

Why this is better:
- More concise
- Still readable
- Uses modern arrow function syntax

Optional improvement:
Add type validation if this function may receive unsafe input.`,
  };

  return samples[mode] || samples.beginner;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setStreamingHeaders(res) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
}

async function streamText(res, text, options = {}) {
  const { delay = 0, signal } = options;
  const chunks = text.split(" ");

  for (const chunk of chunks) {
    if (signal?.aborted) return;
    res.write(chunk + " ");

    if (delay > 0) {
      await sleep(delay);
    }
  }
}

function createOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY");
  }

  return new OpenAI({ apiKey });
}

async function getMockExplanation(code, mode) {
  return mockExplain(code, mode);
}

async function streamRealExplanation(res, { code, mode, signal }) {
  const client = createOpenAIClient();
  const instruction = buildModeInstruction(mode);

  // Chat Completions still works, but for new projects OpenAI recommends Responses API.
  const stream = await client.chat.completions.create({
    model: "gpt-4o-mini",
    stream: true,
    messages: [
      {
        role: "system",
        content: "You are a helpful AI code explainer.",
      },
      {
        role: "user",
        content: `${instruction}\n\nCode:\n${code}`,
      },
    ],
  });

  for await (const chunk of stream) {
    if (signal?.aborted) break;

    const text = chunk.choices?.[0]?.delta?.content;
    if (text) {
      res.write(text);
    }
  }
}

export default async function handler(req, res) {
  const controller = new AbortController();

  req.on("close", () => {
    controller.abort();
  });

  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const body = req.body || {};
    const code = typeof body.code === "string" ? body.code : "";
    const mode = normalizeMode(body.mode);

    if (!code.trim()) {
      return res.status(400).json({ error: "Code is required" });
    }

    setStreamingHeaders(res);

    const useMock = process.env.USE_MOCK_AI === "true";

    if (useMock) {
      const mockText = await getMockExplanation(code, mode);
      await streamText(res, mockText, {
        delay: 45,
        signal: controller.signal,
      });
      return res.end();
    }

    await streamRealExplanation(res, {
      code,
      mode,
      signal: controller.signal,
    });

    return res.end();
  } catch (error) {
    console.error("API /api/explain error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        error: "Internal server error",
      });
    }

    try {
      res.end();
    } catch {
      // no-op
    }
  }
}