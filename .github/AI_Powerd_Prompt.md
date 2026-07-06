Chapter 6
AI-Powered Migration
Leverage Playwright MCP, AI codegen tools, and anti-hallucination rules to accelerate your migration from a Selenium base framework into a Playwright architecture that still feels disciplined, reviewable, and production-ready.

Base Framework + MCP Setup
Before you ask AI to generate anything, freeze the target framework shape. The model should migrate into your architecture, not invent a new one on every file. Then use MCP and codegen to accelerate only the repetitive conversion work.

Framework first
Define folders, exports, naming conventions, locator strategy, environment handling, and reporting before the first AI prompt.

AI second
Use AI to generate draft code for API clients, pages, modules, tests, and fixes only after the rules file is in place.

Human review always
Keep a manual pass for flaky waits, test intent, selector quality, reporting, and business-flow correctness.

Base Framework + AI Migration Flow
└─ source-java-framework/          ATB13x Selenium framework
└─ target-playwright-framework/    Advance Playwright framework
    ├─ src/api/                      Typed API clients first
    ├─ src/pages/                    Atomic page objects
    ├─ src/modules/                  Reusable business flows
    ├─ src/tests/                    Spec files only
    ├─ CLAUDE.md / .cursorrules      AI guardrails
    └─ MCP + Codegen                 Acceleration, not architecture
Rule of thumb: never let the model decide your framework design. Freeze the framework with base rules, then let AI migrate files into that framework.
Playwright MCP Setup
The Playwright MCP server provides browser automation tools that let AI agents interact with web pages using structured accessibility snapshots.

Claude Code IntegrationCopy
# Add Playwright MCP to Claude Code
claude mcp add playwright npx @playwright/mcp@latest

# This registers the MCP server and persists in ~/.claude.json
# Now Claude Code can navigate, click, type, take screenshots,
# and read page accessibility trees.
VS Code / Cursor MCP Config (mcp.json)Copy
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
What Playwright MCP Provides
browser_navigate
Navigate to URLs

browser_click
Click elements by accessibility ref

browser_type
Type text into inputs

browser_snapshot
Get accessibility tree (NOT screenshots)

browser_screenshot
Visual verification

browser_tabs
Manage browser tabs

Playwright Codegen
Quick test scaffoldingCopy
# Record user interactions and generate test code
npx playwright codegen https://your-app.com

# Record with specific viewport
npx playwright codegen --viewport-size=1280,720 https://your-app.com

# Record with device emulation
npx playwright codegen --device="iPhone 13" https://your-app.com
Best practice: Use codegen for quick drafts, then refine with proper POM patterns. Use MCP for AI-assisted generation with live DOM context.
AI Prompt Templates
Copy-paste these prompts to your AI tool for each migration phase. They are designed to prevent hallucination by providing explicit rules and constraints.

Planner Prompt
Phase 0: Analysis
Copy
I want to migrate a Java/Selenium test case to TypeScript/Playwright.

The test case is:
- File: [path to Java test file]
- Method: [test method name]
- Test ID: [test ID]

Please analyze this test case and provide:
1. A summary of what the test does
2. All Java classes used (page objects, modules, API clients)
3. The test flow (step-by-step)
4. Any API calls made
5. Any preconditions or setup required

RULES:
- Do NOT generate any Playwright code yet
- Only analyze and plan
- List every Java file that needs a TypeScript equivalent
- Identify the migration order (API -> Pages -> Modules -> Tests)
Generator Prompt
Phase 1-4: Implementation
Copy
Convert this Java/Selenium [page object|module|test] to TypeScript/Playwright.

Source file: [paste Java code]

STRICT RULES:
1. Pages: Accept `Page` in constructor, use arrow function locators
2. Modules: Accept `Page` as METHOD parameter (NOT constructor)
3. API clients: Accept `APIRequestContext` (NOT Page)
4. Locators: Use getByTestId or getByRole (NOT XPath, NOT CSS class)
5. Max 50 locators per page object
6. All methods must be async and return Promise
7. Use TypeScript interfaces for data structures
8. Add barrel exports (index.ts) for each directory
9. NO Thread.sleep equivalents - rely on auto-wait
10. Use expect() for assertions (NOT manual checks)

TARGET FRAMEWORK:
- @playwright/test v1.57+
- TypeScript strict mode
- Path aliases: @pages/*, @modules/*, @utils/*

Do NOT:
- Create base classes or helper wrappers for click/fill/getText
- Use `any` type - use proper TypeScript types
- Hardcode URLs or credentials - use environment variables
- Add unnecessary waits - Playwright auto-waits
Healer Prompt
Phase 5: Debugging
Copy
The migrated Playwright test is failing with this error:
[paste error]

Test output shows:
[paste console logs]

Please fix this issue while maintaining ALL framework rules:
- Pages accept Page in constructor
- Modules accept Page as method parameter
- API clients accept APIRequestContext
- Use getByTestId/getByRole locators
- No base class wrappers
- All methods async with Promise return type

Common fixes to check:
1. Missing await keywords
2. Wrong locator strategy (CSS vs data-testid)
3. Missing headers on API calls
4. Timing issues (add explicit wait only if needed)
5. Zod schema mismatch with actual API response
Reviewer Prompt
Quality Check
Copy
Review this migrated Playwright code for anti-patterns:

[paste TypeScript code]

Check for:
1. Page stored in Module constructor (should be method param)
2. Page passed to API client (should be APIRequestContext)
3. XPath or class-based selectors (should use data-testid/role)
4. Hardcoded URLs or credentials
5. `any` type usage
6. Missing async/await
7. Unnecessary waits (waitForTimeout, etc.)
8. More than 50 locators in one page
9. Missing barrel exports
10. Base class wrappers that replicate Locator API
Anti-Hallucination Rules Files
Place these files in your project root to guide AI tools. They prevent common migration mistakes by encoding framework rules directly into the AI's context.

CLAUDE.md
.cursorrules
copilot-instructions.md
.windsurfrules
CLAUDE.md (project root)Copy
# Playwright Migration Framework Rules

## Architecture
- 3-layer: Pages (locators + actions) -> Modules (business flows) -> Tests (specs)
- Pages accept `Page` in constructor
- Modules accept `Page` as METHOD parameter (NOT constructor)
- API clients accept `APIRequestContext` (NOT Page)

## Locators
- ALWAYS prefer: getByTestId, getByRole, getByLabel, getByText
- NEVER use: XPath, CSS class selectors
- Max 50 locators per page object
- Use arrow functions: `readonly btn = (): Locator => this.page.getByTestId('x')`

## TypeScript
- Strict mode enabled
- NO `any` type - use proper types or `unknown`
- All browser methods must be async with Promise return
- Use interfaces for data structures
- Single quotes, trailing commas

## Waits
- NEVER use Thread.sleep / waitForTimeout (except debugging)
- Rely on auto-wait for click/fill/check actions
- Use expect() assertions for waiting on conditions
- Only use explicit waits for network/URL changes

## Testing
- Use `test()` from @playwright/test (not custom wrappers)
- Tests must be independent (no dependsOn)
- Use @P0/@Smoke tags in test name for filtering
- Environment variables for credentials (never hardcode)

## DO NOT
- Create base classes that wrap Locator API methods
- Store Page in Module constructors
- Pass Page to API client classes
- Use @FindBy or PageFactory patterns
- Add unnecessary helper utilities that Playwright already provides
AI Migration Workflow
1. Planner Agent
Analyzes Java test, lists all dependencies, creates migration plan with component mapping table.

Input: Java test file

Output: Migration plan doc

2. Generator Agent
Converts Java code to TypeScript following strict framework rules. Bottom-up: API → Pages → Modules → Tests.

Input: Java code + rules

Output: TypeScript files

3. Healer Agent
Fixes errors from typecheck/lint/runtime. Patches code while maintaining all framework rules.

Input: Errors + code

Output: Fixed code

Real-world result: Using this AI workflow, a complex test case (DRP_GPX_1318) was migrated in ~8 hours: 42 files created, 8,153 lines of code, 0 TypeScript errors. AI achieved ~65-70% migration; remaining fixes needed human-in-the-loop debugging.