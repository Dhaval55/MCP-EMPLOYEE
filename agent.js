import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// 1. Create MCP client
const client = new Client({
    name: "employee-agent",
    version: "1.0.0"
});

const transport = new StdioClientTransport({
    command: "node",
    args: ["server.js"]
});

await client.connect(transport);

try {

    // 2. Fetch tools from MCP server
    const { tools } = await client.listTools();

    // 3. Convert MCP tools into Gemini format
    const functionDeclarations = tools.map(tool => ({
        name: tool.name,
        description: tool.description,
        parametersJsonSchema: tool.inputSchema
    }));

    // 4. Create Gemini chat
    const chat = ai.chats.create({
        model: "gemini-3.1-flash-lite",
        config: {
            tools: [
                { functionDeclarations }
            ]
        }
    });

    // 5. User input
    const userInput =
        process.argv.slice(2).join(" ") ||
        "How many leaves does employee 101 have?";

    let response = await chat.sendMessage({
        message: userInput
    });
    console.log('response',response)
    // 6. Agentic AI loop
    for (let step = 0; step < 10; step++) {
        console.log('step',step)
        const functionCalls = response.functionCalls ?? [];
        console.log('response.functionCalls',response.functionCalls)
        console.log('length',response.functionCalls?.length)
        if (functionCalls.length === 0) {
            console.log("Final Answer:", response.text);
            break;
        }

        const toolResponses = [];

        for (const call of functionCalls) {
            console.log('step::',step)
            console.log("Selected Tool:", call.name);
            console.log("Arguments:", call.args);

            // 7. Execute tool using MCP
            const result = await client.callTool({
                name: call.name,
                arguments: call.args ?? {}
            });

            console.log("MCP Result:", result.content);

            toolResponses.push({
                functionResponse: {
                    name: call.name,
                    response: {
                        result: result.content,
                        isError: result.isError ?? false
                    }
                }
            });
        }

        // 8. Send MCP results back to Gemini
        response = await chat.sendMessage({
            message: toolResponses
        });

        if (step === 9) {
            console.log("Answer:", response.text ??
                "Maximum tool iterations reached");
        }
    }

} finally {
    await client.close();
}