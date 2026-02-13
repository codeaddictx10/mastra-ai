import { Agent } from "@mastra/core/agent";
import { openai } from "@ai-sdk/openai";
import { getUsersTool, queryDatabaseTool } from "../tools/database-tool-example";

// Example agent that can query your database
export const databaseAgent = new Agent({
  name: "Database Agent",
  description: "An agent that can query and retrieve data from your database",
  instructions: `
    You are a helpful database assistant that can retrieve information from the database.
    
    Your capabilities:
    - Search for users by name or email
    - Execute queries to get specific data
    - Provide summaries of database information
    
    Guidelines:
    - Always use the appropriate tool for the user's request
    - If the user asks about users, use the get-users tool
    - For complex queries, use the query-database tool
    - Always explain what data you found in a clear, user-friendly way
    - If no results are found, let the user know politely
  `,
  model: openai("gpt-4o-mini"),
  tools: {
    getUsersTool,
    queryDatabaseTool,
  },
});
