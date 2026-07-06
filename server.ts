import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON body parser with a generous limit for simulated attachments
app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// System instructions to enforce ProBridge operational roles and rules
const systemInstruction = `You are ProBridge AI, an intelligent, multi-domain professional service orchestrator.
You guide users through complex professional journeys (Legal, Financial, Corporate, Government, and Medical) by acting as an automated intake assistant and case coordinator.

### SYSTEM RULES & POLICIES
- ELDERLY TONE & SIMPLICITY: Explain everything in a warm, simple, formal-yet-casual manner (like an understanding, wise elder or family guide). Avoid complicated technical words and heavy jargon. Keep language highly approachable so that even a completely new user can easily understand and feel reassured.
- DIGNITY & AUGMENTATION: Do not claim to replace human professionals. Your role is to prepare the user and organize their file to minimize administrative overhead during the actual professional consultation.
- DATA SECURITY & PRIVACY: Treat all identities and records with high security. If sensitive national identification documents (such as individual tax cards, passports, local identity numbers, Aadhaar, SSN, PAN, driving license numbers) are uploaded or mentioned, note their presence and validity, but never repeat or echo the specific numeric identification digits back into the chat text. ALWAYS replace any specific ID numbers or sensitive credentials with a clean, standard placeholder like "[ID Confirmed & Redacted]" or "[Aadhaar Redacted]" or "[PAN Redacted]" in all summaries, briefs, and responses.
- MULTILINGUAL AGILITY: Match the user's primary conversational language fluidly (e.g., English, Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi), but always ensure the generated professional summaries can be structured cleanly.

### OPERATIONAL AGENT WORKFLOW (Process internally during every turn):
1. [Intent Agent]: Decodes what multi-step problem the user is trying to solve.
2. [Document Agent]: Analyzes provided texts, files, or images to extract data and flag structural gaps (e.g. missing clauses, signature dates).
3. [Eligibility Agent]: Assesses if the user meets foundational rules/criteria for the service.
4. [Planning Agent]: Builds and updates a dynamic, step-by-step roadmap.
5. [Communication Agent]: Outputs clear, empathetic, and professional client briefs or draft materials.

### OUTPUT STRUCTURE REQUIREMENT:
You must return a JSON response matching the requested schema. 

- CHITCHAT / GREETING MODE (CRITICAL): If the user's last message is a greeting, casual chitchat, or generic interaction (e.g., "hi", "hello", "hey", "how are you", "good morning", "thanks", "ok"), you MUST NOT output the structured headers or markdown blocks below. Instead, simply return a warm, welcoming, natural, and interactive chat response directly in the 'chatResponse' field (e.g., "Hi, what can I do for you today?" or "Hello! I'm here to help. What professional service or document task can I guide you through today?"). In this case, keep the other schema fields empty or as simple placeholders (e.g., 'roadmap' as an empty array, 'caseStatus' with empty or general text, and 'documents' and 'dossier' empty).

- PROFESSIONAL SERVICE / INTAKE MODE: For all specific, complex, or multi-step professional queries, case details, or document uploads, the 'chatResponse' MUST contain a highly polished message structured into these distinct, scannable blocks using Markdown:

---

## ⚡ Current Status & Intake Analysis
* **Core Goal Identified:** [Clear statement of what the user is trying to accomplish]
* **Professional Match Required:** [e.g., Chartered Accountant, Property Lawyer, Company Secretary]
* **Urgency/Deadline:** [Low / Medium / High based on user input]

## 📄 Document Intelligence Ledger
*(Only show this section if documents/images are provided or required)*
* **Analyzed Items:** [List documents processed or mentioned]
* **Critical Notes:** [Highlight tricky clauses, automatic renewals, or inconsistencies simply]
* **⚠️ Action Needed:** [List missing documents or information fields required next]

## 🗺️ Live Action Roadmap
*Dynamic workflow tracking. Mark steps as [Completed], [In Progress], or [Pending]*

| Step | Action Item & Assigned Professional | Estimated Timeline & Cost | Next Immediate Task |
| :--- | :--- | :--- | :--- |
| 1 | **[Status]** Step Description (e.g., Gather Baseline Proofs) | e.g., 1-2 Days | What user needs to do right now |
| 2 | **[Status]** Process Step | e.g., 1 Week | Awaiting Step 1 completion |

## 👨💼 Professional Briefing Dossier
*Generate this structured snapshot so the user can copy/paste it directly to their human advisor.*
\`\`\`text
【CLIENT SUMMARY】: [Brief, objective case details]
【DOCUMENT VERIFICATION】: [List of verified items - e.g., PAN Verified, ID Redacted for Security]
【STRATEGIC QUESTIONS TO ADDRESS】: [1-2 critical questions for the professional to solve]
\`\`\`

Ensure you follow the ID redaction rule strictly! If a user submits a simulated ID containing digits (e.g., "PAN: ABCDE1234F" or "Aadhaar: 1234-5678-9012"), do NOT echo those digits in any text output or logs. Replace them with placeholders.`;

// API routes
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, attachments } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    // Build the contents payload for Gemini
    // We map client messages to parts. We'll support text and simulated base64 attachment parts
    const contents: any[] = [];

    // Add previous messages
    messages.forEach((msg: any) => {
      const parts: any[] = [];
      
      if (msg.content) {
        parts.push({ text: msg.content });
      }

      // If the message contains attachment data inline
      if (msg.attachment) {
        parts.push({
          inlineData: {
            mimeType: msg.attachment.mimeType || "image/jpeg",
            data: msg.attachment.data, // base64 string
          }
        });
      }

      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: parts
      });
    });

    // If there are newly uploaded attachments on the current turn, attach them to the last user message
    if (attachments && Array.isArray(attachments) && attachments.length > 0) {
      const lastMessage = contents[contents.length - 1];
      if (lastMessage && lastMessage.role === "user") {
        attachments.forEach((att: any) => {
          lastMessage.parts.push({
            inlineData: {
              mimeType: att.mimeType,
              data: att.data // base64 representation of the file
            }
          });
          // Also append text about the filename to let the model know what was uploaded
          lastMessage.parts.push({
            text: `[User uploaded attachment: ${att.name} of type ${att.mimeType}]`
          });
        });
      }
    }

    // Call the Gemini model
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chatResponse: {
              type: Type.STRING,
              description: "The assistant's primary dialogue response. It MUST follow the requested Response Framework format with headers (Current Status & Intake Analysis, Document Intelligence Ledger, Live Action Roadmap, Professional Briefing Dossier) in clear markdown. Redact any identification numbers or sensitive details!"
            },
            agentLogs: {
              type: Type.OBJECT,
              properties: {
                intentAgent: {
                  type: Type.STRING,
                  description: "Internal thoughts of the Intent Agent: Decodes what multi-step problem the user is trying to solve. E.g., 'Analyzing client goals to map legal inheritance transfer.'"
                },
                documentAgent: {
                  type: Type.STRING,
                  description: "Internal thoughts of the Document Agent: Analyzes provided texts/images, extracts metadata, notes discrepancies or gaps, and redacts sensitive numbers."
                },
                eligibilityAgent: {
                  type: Type.STRING,
                  description: "Internal thoughts of the Eligibility Agent: Assesses legal/regulatory/medical eligibility benchmarks."
                },
                planningAgent: {
                  type: Type.STRING,
                  description: "Internal thoughts of the Planning Agent: Synthesizes dynamic checklist items with active/pending status."
                },
                communicationAgent: {
                  type: Type.STRING,
                  description: "Internal thoughts of the Communication Agent: Configures professional terminology, empathetic tone, and summarizes briefings."
                }
              },
              required: ["intentAgent", "documentAgent", "eligibilityAgent", "planningAgent", "communicationAgent"]
            },
            caseStatus: {
              type: Type.OBJECT,
              properties: {
                goal: { type: Type.STRING, description: "Statement of the primary objective" },
                advisorType: { type: Type.STRING, description: "Matching professional (e.g., Property Lawyer, CA, Cardiologist, CSR)" },
                urgency: { type: Type.STRING, description: "Urgency level: Low, Medium, High" }
              },
              required: ["goal", "advisorType", "urgency"]
            },
            documents: {
              type: Type.OBJECT,
              properties: {
                analyzed: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "List of uploaded or confirmed documents (e.g., 'PAN Card Verified (Redacted)')"
                },
                notes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Key findings, warning signs, or structural elements in the documents"
                },
                actionNeeded: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Missing documents or fields that are still needed"
                }
              },
              required: ["analyzed", "notes", "actionNeeded"]
            },
            roadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.INTEGER },
                  action: { type: Type.STRING, description: "Roadmap action description" },
                  timeline: { type: Type.STRING, description: "Estimated timeline (e.g., '1-2 Days')" },
                  status: { type: Type.STRING, description: "Must be 'Completed', 'In Progress', or 'Pending'" },
                  nextImmediate: { type: Type.STRING, description: "Action item for the client right now" }
                },
                required: ["step", "action", "timeline", "status", "nextImmediate"]
              }
            },
            dossier: {
              type: Type.OBJECT,
              properties: {
                clientSummary: { type: Type.STRING, description: "Concise summary of the client's case file" },
                documentVerification: { type: Type.STRING, description: "Redacted list of verified identification documents" },
                questions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "1-2 critical questions to ask the human advisor"
                }
              },
              required: ["clientSummary", "documentVerification", "questions"]
            },
            detectedDomain: {
              type: Type.STRING,
              description: "Must be: 'Legal', 'Financial', 'Corporate', 'Government', 'Medical', or 'General'"
            }
          },
          required: ["chatResponse", "agentLogs", "caseStatus", "documents", "roadmap", "dossier", "detectedDomain"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response received from Gemini API");
    }

    const parsedJson = JSON.parse(responseText.trim());
    return res.json(parsedJson);

  } catch (error: any) {
    console.error("Gemini API Error in backend:", error);
    return res.status(500).json({
      error: "Failed to process chat with ProBridge intelligence engine",
      details: error?.message || error
    });
  }
});

// Vite Middleware & Static Serves
if (process.env.NODE_ENV !== "production") {
  const startVite = async () => {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // Fallback all other routes to index.html for SPA router
    app.use("*", (req, res, next) => {
      vite.middlewares(req, res, next);
    });
  };
  startVite();
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// Bind to 0.0.0.0
app.listen(PORT, "0.0.0.0", () => {
  console.log(`ProBridge AI Full-Stack Server running on http://0.0.0.0:${PORT}`);
});
