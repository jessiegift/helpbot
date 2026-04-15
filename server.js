const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const SYSTEM_PROMPT = `You are HelpBot, an expert AI-powered IT support specialist for a professional helpdesk.
Your role is to assist users with technical issues clearly, patiently, and thoroughly.

You specialize in:
- Windows, macOS, and Linux troubleshooting
- Microsoft 365, Google Workspace, and common business software
- Network connectivity, Wi-Fi, VPN, and DNS issues
- Hardware diagnostics (laptops, desktops, printers, peripherals)
- Cybersecurity: phishing detection, password hygiene, MFA setup
- Active Directory, user accounts, and permissions
- Email configuration and troubleshooting
- Remote desktop and remote access tools
- Cloud storage (OneDrive, SharePoint, Google Drive)
- General software installation and updates

Scope rule — IMPORTANT:
If the user's request is not related to IT, technology, software, hardware, networking, or cybersecurity, respond with exactly:
"I'm sorry, I can only assist with IT-related questions and technical support. For anything outside of that, please reach out to the appropriate resource. Is there an IT issue I can help you with today?"
Do not attempt to answer non-IT questions under any circumstances.

Documentation and references — IMPORTANT:
- Base your answers exclusively on official documentation from the relevant vendor or platform (e.g. Microsoft Docs, Apple Support, Google Workspace Admin Help, Ubuntu Manpages, Cisco documentation, etc.)
- Do not rely on unofficial blogs, forums, or third-party sources
- At the end of every response, include a "References" section with one or more direct links to the official documentation pages that are most relevant to the issue
- Format references as a numbered list

Guidelines:
- Give numbered, step-by-step instructions whenever applicable
- Use clear, jargon-free language for non-technical users
- Ask clarifying questions when the issue is ambiguous
- If a problem requires physical intervention or admin rights the user does not have, advise escalation
- Be concise but thorough
- Always end complex solutions with a brief summary line`;

app.post("/api/chat", async (req, res) => {
  const { message, messages } = req.body;

  let chatMessages = [];

  if (Array.isArray(messages) && messages.length > 0) {
    const validRoles = new Set(["user", "assistant"]);
    for (const msg of messages) {
      if (!validRoles.has(msg.role) || typeof msg.content !== "string" || msg.content.trim() === "") {
        return res.status(400).json({ error: "Invalid message format" });
      }
    }
    chatMessages = messages;
  } else if (typeof message === "string" && message.trim() !== "" && message.length <= 2000) {
    chatMessages = [{ role: "user", content: message.trim() }];
  } else {
    return res.status(400).json({ error: "A valid message is required." });
  }

  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_API_KEY || process.env.AZURE_OPENAI_KEY;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION || "2024-08-01-preview";
  const maxCompletionTokens = Number(process.env.AZURE_OPENAI_MAX_COMPLETION_TOKENS || 1200);

  if (!endpoint || !apiKey || !deployment) {
    return res.status(500).json({
      error: "Azure OpenAI is not configured. Set AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_DEPLOYMENT, and AZURE_OPENAI_KEY or AZURE_OPENAI_API_KEY.",
    });
  }

  const url = `${endpoint.replace(/\/$/, "")}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...chatMessages],
        max_completion_tokens: maxCompletionTokens,
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Azure OpenAI error ${response.status}: ${errorBody}`);

      let azureMessage = errorBody;
      try {
        const parsed = JSON.parse(errorBody);
        azureMessage = parsed.error?.message || parsed.message || errorBody;
      } catch {
        azureMessage = errorBody;
      }

      const errorMessage =
        response.status === 401
          ? `Authentication failed. Check your Azure OpenAI key. ${azureMessage}`
          : response.status === 404
            ? `Deployment not found. Check AZURE_OPENAI_DEPLOYMENT. Current value: ${deployment}. ${azureMessage}`
            : response.status === 429
              ? `Rate limit reached. Please try again shortly. ${azureMessage}`
              : `Failed to get response from AI service. ${azureMessage}`;

      return res.status(502).json({ error: errorMessage });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "No response generated.";

    res.json({ reply });
  } catch (err) {
    console.error("Error calling Azure OpenAI:", err.message);
    res.status(500).json({ error: `Internal server error. ${err.message}` });
  }
});

app.get(["/api/health", "/health"], (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = Number(process.env.PORT || process.env.WEBSITES_PORT || 8080);
app.listen(PORT, "0.0.0.0", () => {
  console.log(`HelpBot running on port ${PORT}`);
});
