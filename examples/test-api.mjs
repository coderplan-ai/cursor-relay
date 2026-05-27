#!/usr/bin/env node

/**
 * API 连通性测试脚本
 * 验证 Cursor 使用的 OpenAI Compatible API 是否配置正确
 *
 * 用法: OPENAI_API_KEY=sk-xxx node test-api.mjs
 */

const API_BASE = process.env.OPENAI_BASE_URL || "https://api.coderplan.ai/v1";
const API_KEY = process.env.OPENAI_API_KEY;

if (!API_KEY) {
  console.error("请设置 OPENAI_API_KEY 环境变量:");
  console.error("  export OPENAI_API_KEY=sk-xxx");
  console.error("  node test-api.mjs");
  process.exit(1);
}

async function testApi() {
  console.log("=== Cursor API 连通性测试 ===");
  console.log(`API 地址: ${API_BASE}`);
  console.log(`Key: ${API_KEY.substring(0, 8)}...`);
  console.log("");

  try {
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        messages: [{ role: "user", content: "Say 'API connection successful' in 5 words or less." }],
        max_tokens: 20,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`请求失败: HTTP ${response.status}`);
      console.error(errorText);

      if (response.status === 401) {
        console.error("\n提示: 请检查 API Key 是否正确");
      } else if (response.status === 402) {
        console.error("\n提示: 账户余额不足，请前往 coderplan.ai 充值");
      }
      process.exit(1);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "无响应内容";

    console.log("=== 测试结果 ===");
    console.log(`状态: 连接成功`);
    console.log(`模型: ${data.model}`);
    console.log(`响应: ${content}`);
    console.log("");
    console.log("API 配置正确，可以在 Cursor 中使用。");
  } catch (err) {
    console.error("连接失败:", err.message);
    console.error("\n请检查:");
    console.error("  1. 网络连接是否正常");
    console.error("  2. API 地址是否正确");
    console.error("  3. API Key 是否有效");
    process.exit(1);
  }
}

testApi();
