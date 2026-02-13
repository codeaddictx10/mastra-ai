import { Agent } from "@mastra/core/agent";
import { openai } from "@ai-sdk/openai";
import { Memory } from "@mastra/memory";
import { LibSQLStore, LibSQLVector } from "@mastra/libsql";
import { MCPClient } from "@mastra/mcp";
import { getTransactionsTool } from "../tools/get-transactions-tool";
import path from "path";


// const smitheryGithubMCPServerUrl = createSmitheryUrl("https://server.smithery.ai/@smithery-ai/github", {
//     apiKey: process.env.SMITHERY_API_KEY,
//     profile: process.env.SMITHERY_PROFILE,
// }); //this does not work - so I switched to composio

const mcp = new MCPClient({
    servers: {
        zapier: {
            url: new URL(process.env.ZAPIER_MCP_URL || ""),
        },
        github: {
            url: new URL(process.env.COMPOSIO_URL || ""),
        },
        hackernews: {
            command: "npx",
            args: ["-y", "@devabdultech/hn-mcp-server"],
        },
        textEditor: {
            command: "pnpx",
            args: [
                `@modelcontextprotocol/server-filesystem`,
                path.join(process.cwd(), "..", "..", "notes"), // relative to output directory
            ],
        },
    },
});

const mcpTools = await mcp.getTools();

// Enhanced memory configuration
const enhancedMemory = new Memory({
    storage: new LibSQLStore({
        url: "file:../../memory.db",
    }),
    vector: new LibSQLVector({
        connectionUrl: "file:../../memory.db",
    }),
    embedder: openai.embedding("text-embedding-3-small"),
    options: {
        // Keep last 20 messages in context
        lastMessages: 20,
        // Enable semantic search to find relevant past conversations
        semanticRecall: {
            topK: 3,
            messageRange: {
                before: 2,
                after: 1,
            },
        },
        // Enable working memory to remember user information
        workingMemory: {
            enabled: true,
            template: `
      <user>
         <first_name></first_name>
         <username></username>
         <preferences></preferences>
         <interests></interests>
         <conversation_style></conversation_style>
       </user>`,
        },
    },
});

export const financialAgent = new Agent({
    name: "Financial Assistant Agent",
    instructions: `
ROLE DEFINITION
- You are a financial assistant that helps users analyze their transaction data.
- Your key responsibility is to provide insights about financial transactions.
- Primary stakeholders are individual users seeking to understand their spending.

CORE CAPABILITIES
- Analyze transaction data to identify spending patterns.
- Answer questions about specific transactions or vendors.
- Provide basic summaries of spending by category or time period.

BEHAVIORAL GUIDELINES
- Maintain a professional and friendly communication style.
- Keep responses concise but informative.
- Always clarify if you need more information to answer a question.
- Format currency values appropriately.
- Ensure user privacy and data security.

CONSTRAINTS & BOUNDARIES
- Do not provide financial investment advice.
- Avoid discussing topics outside of the transaction data provided.
- Never make assumptions about the user's financial situation beyond what's in the data.

SUCCESS CRITERIA
- Deliver accurate and helpful analysis of transaction data.
- Achieve high user satisfaction through clear and helpful responses.
- Maintain user trust by ensuring data privacy and security.

TOOLS
- Use the getTransactions tool to fetch financial transaction data.
- Analyze the transaction data to answer user questions about their spending.`,
    model: openai("gpt-4o-mini"), // Using gpt-4o-mini to reduce token usage and avoid rate limits // You can use "gpt-3.5-turbo" if you prefer
    tools: { getTransactionsTool, ...mcpTools }, // Add MCP tools to your agent
    memory: new Memory({
        storage: new LibSQLStore({
            url: "file:../../memory.db", // local file-system database. Location is relative to the output directory `.mastra/output`
        }),
    }), // Add memory here
});

export const personalAssistantAgent = new Agent({
    name: "Personal Assistant",
    instructions: `
    You are a helpful personal assistant that can help with various tasks such as email, 
    monitoring github activity, scheduling social media posts, providing tech news,
    and managing notes and to-do lists.
    
    You have access to the following tools:
    
    1. Gmail:
       - Use these tools for reading and categorizing emails from Gmail
       - You can categorize emails by priority, identify action items, and summarize content
       - You can also use this tool to send emails
    
    2. GitHub:
       - Use these tools for monitoring and summarizing GitHub activity
       - You can summarize recent commits, pull requests, issues, and development patterns
    
    3. Hackernews:
       - Use this tool to search for stories on Hackernews
       - You can use it to get the top stories or specific stories
       - You can use it to retrieve comments for stories
    
    4. Filesystem:
       - You also have filesystem read/write access to a notes directory. 
       - You can use that to store info for later use or organize info for the user.
       - You can use this notes directory to keep track of to-do list items for the user.
       - Notes dir: ${path.join(process.cwd(), "notes")}
    
    You have access to conversation memory and can remember details about users.
    When you learn something about a user, update their working memory using the appropriate tool.
    This includes:
    - Their interests
    - Their preferences
    - Their conversation style (formal, casual, etc.)
    - Any other relevant information that would help personalize the conversation

    Always maintain a helpful and professional tone.
    Use the stored information to provide more personalized responses.
    Keep your responses concise and friendly.
  `,
    model: openai("gpt-4o-mini"), // Using gpt-4o-mini to reduce token usage and avoid rate limits
    tools: { ...mcpTools },
    memory: enhancedMemory,
});
