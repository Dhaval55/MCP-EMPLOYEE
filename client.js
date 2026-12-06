import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({
    name: "employee-client",
    version: "1.0.0"
});

const transport = new StdioClientTransport({
    command: "node",
    args: ["server.js"]
});

// Connect to MCP server
await client.connect(transport);

// Discover available tools
const { tools } = await client.listTools();

console.log("Available tools:", tools);

// Call a tool
const result = await client.callTool({
    name: "getEmployeeDetails",
    arguments: {
        employeeId: 101
    }
});

console.log("Result:", result.content);

await client.close();