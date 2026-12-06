import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
    name: "employee-server",
    version: "1.0.0"
});

const employees = [
    {
        id: 101,
        name: "Rahul",
        department: "Engineering",
        leaves: 12
    },
    {
        id: 102,
        name: "Amit",
        department: "Finance",
        leaves: 8
    }
];

// Tool 1
server.registerTool(
    "getEmployeeDetails",
    {
        description: "Get employee details by ID",
        inputSchema: {
            employeeId: z.number()
        }
    },
    async ({ employeeId }) => {

        const employee = employees.find(
            e => e.id === employeeId
        );

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(
                        employee ?? "Employee not found"
                    )
                }
            ]
        };
    }
);

// Tool 2
server.registerTool(
    "getEmployeeLeaveBalance",
    {
        description: "Get remaining leaves of employee",
        inputSchema: {
            employeeId: z.number()
        }
    },
    async ({ employeeId }) => {

        const employee = employees.find(
            e => e.id === employeeId
        );

        return {
            content: [
                {
                    type: "text",
                    text: employee
                        ? `Remaining leaves: ${employee.leaves}`
                        : "Employee not found"
                }
            ]
        };
    }
);

server.registerTool(
    "getCompanyHolidays",
    {
        description: "Get upcoming company holidays",
        inputSchema: {}
    },
    async () => {
        return {
            content: [
                {
                    type: "text",
                    text: "25 December - Christmas"
                }
            ]
        };
    }
);
const transport = new StdioServerTransport();

await server.connect(transport);