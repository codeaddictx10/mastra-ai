import { createTool } from "@mastra/core/tools";
import { z } from "zod";

// Example 1: Using LibSQL (SQLite) - Already in your project
// For LibSQL, you can use the LibSQLStore that's already configured

// Example 2: Using a generic database connection
// You can use any database client (PostgreSQL, MySQL, MongoDB, etc.)

// ============================================
// Example: Query Users from Database
// ============================================

export const getUsersTool = createTool({
  id: "get-users",
  description: "Get users from the database. Can filter by name, email, or get all users.",
  inputSchema: z.object({
    name: z.string().optional().describe("Filter users by name (partial match)"),
    email: z.string().optional().describe("Filter users by email (exact match)"),
    limit: z.number().optional().default(10).describe("Maximum number of users to return"),
  }),
  outputSchema: z.object({
    users: z.array(
      z.object({
        id: z.number(),
        name: z.string(),
        email: z.string(),
        createdAt: z.string(),
      })
    ),
    count: z.number(),
  }),
  execute: async ({ context }) => {
    // Replace this with your actual database query
    // Example using a hypothetical database client:
    
    // Option 1: Using LibSQL (SQLite)
    // const db = new LibSQLStore({ url: "file:./your-database.db" });
    // const results = await db.query("SELECT * FROM users WHERE ...");
    
    // Option 2: Using PostgreSQL
    // import { Pool } from 'pg';
    // const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    // const results = await pool.query("SELECT * FROM users WHERE ...");
    
    // Option 3: Using MongoDB
    // import { MongoClient } from 'mongodb';
    // const client = new MongoClient(process.env.MONGODB_URI);
    // const db = client.db('your-db');
    // const results = await db.collection('users').find({...}).toArray();
    
    // For this example, returning mock data
    // Replace with your actual database query:
    const { name, email, limit } = context;
    
    // Mock implementation - replace with real DB query
    const mockUsers = [
      { id: 1, name: "John Doe", email: "john@example.com", createdAt: "2024-01-01" },
      { id: 2, name: "Jane Smith", email: "jane@example.com", createdAt: "2024-01-02" },
    ];
    
    let filtered = mockUsers;
    if (name) {
      filtered = filtered.filter(u => u.name.toLowerCase().includes(name.toLowerCase()));
    }
    if (email) {
      filtered = filtered.filter(u => u.email === email);
    }
    
    return {
      users: filtered.slice(0, limit),
      count: filtered.length,
    };
  },
});

// ============================================
// Example: Query with SQL (for SQL databases)
// ============================================

export const queryDatabaseTool = createTool({
  id: "query-database",
  description: "Execute a SQL query on the database. Use this for complex queries.",
  inputSchema: z.object({
    query: z.string().describe("SQL query to execute (SELECT only, no mutations)"),
    params: z.array(z.any()).optional().describe("Query parameters for prepared statements"),
  }),
  outputSchema: z.object({
    results: z.array(z.record(z.any(), z.any())),
    rowCount: z.number(),
  }),
  execute: async ({ context }) => {
    const { query, params } = context;
    
    // Security: Only allow SELECT queries
    if (!query.trim().toUpperCase().startsWith("SELECT")) {
      throw new Error("Only SELECT queries are allowed for security reasons");
    }
    
    // Replace with your actual database query
    // Example with PostgreSQL:
    // import { Pool } from 'pg';
    // const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    // const result = await pool.query(query, params);
    // return { results: result.rows, rowCount: result.rowCount };
    
    // Mock implementation
    return {
      results: [],
      rowCount: 0,
    };
  },
});

// ============================================
// Example: Using LibSQL (which you already have)
// ============================================

export const getDataFromLibSQLTool = createTool({
  id: "get-libsql-data",
  description: "Get data from LibSQL database",
  inputSchema: z.object({
    table: z.string().describe("Table name to query"),
    where: z.record(z.any(), z.any()).optional().describe("WHERE conditions as key-value pairs"),
    limit: z.number().optional().default(10),
  }),
  outputSchema: z.object({
    data: z.array(z.record(z.any(), z.any())),
  }),
  execute: async ({ context }) => {
    const { table, where, limit } = context;
    
    // Example using LibSQL
    // const db = new LibSQLStore({ url: "file:./your-database.db" });
    // 
    // let query = `SELECT * FROM ${table}`;
    // const params: any[] = [];
    // 
    // if (where && Object.keys(where).length > 0) {
    //   const conditions = Object.keys(where).map((key, idx) => {
    //     params.push(where[key]);
    //     return `${key} = ?`;
    //   });
    //   query += ` WHERE ${conditions.join(" AND ")}`;
    // }
    // 
    // query += ` LIMIT ?`;
    // params.push(limit);
    // 
    // const results = await db.query(query, params);
    // return { data: results };
    
    // Mock implementation
    return { data: [] };
  },
});
