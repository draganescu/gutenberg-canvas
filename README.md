# Gutenberg Canvas

An infinite canvas app for building WordPress block themes with AI. Talk to an agent, watch it create templates, patterns, and template parts as live-rendered artboards — then export everything as a ready-to-install WordPress theme.

## What it does

- **Infinite canvas** with pan and zoom, holding artboards that render real WordPress block markup
- **AI agent** (Claude) that creates, edits, and manages artboards via chat — no manual block editing needed
- **Live template part resolution** — headers and footers created as template parts are automatically inlined into templates that reference them
- **theme.json design system** — the agent maintains a live theme.json; color palette, typography, and spacing changes instantly reflect across all artboards
- **Block validation** — AI-generated block markup is parsed and re-serialized through `@wordpress/blocks` to fix common issues before rendering
- **Export to .zip** — collect selected artboards into a valid WordPress block theme with `theme.json`, `style.css`, templates, parts, patterns, and `functions.php`

## Quick start

```bash
git clone git@github.com:draganescu/gutenberg-canvas.git
cd gutenberg-canvas
npm install
npm run dev
```

Open `http://localhost:5173`, click the gear icon in the chat panel, paste your Anthropic API key, and start building.

Try: *"Create a portfolio theme with a header, hero section, and blog post template"*

## Architecture

```
src/
├── components/
│   ├── Canvas.tsx              # Infinite canvas with pan/zoom
│   ├── Artboard.tsx            # Draggable artboard wrapper
│   ├── BlockRenderer.tsx       # WordPress block rendering via BlockEditorProvider
│   ├── ChatPanel.tsx           # Right-side AI chat panel
│   ├── ExportModal.tsx         # "Collect to Theme" export modal
│   └── TopBar.tsx              # App header with zoom controls
├── agent/
│   ├── system-prompt.ts        # Agent instructions and rules
│   ├── tools.ts                # Anthropic tool definitions
│   └── use-agent-chat.ts       # Chat hook with SSE streaming + tool execution
├── store/
│   └── canvas-store.ts         # Zustand store (artboards, viewport, theme.json)
├── export/
│   ├── theme-builder.ts        # Generates all theme files
│   ├── theme-json-generator.ts # Builds theme.json from store
│   └── zip-builder.ts          # JSZip packaging
├── utils/
│   ├── block-fixer.ts          # Validates and fixes block markup
│   ├── paragraph-fixer.ts      # Fixes nested <p> tags
│   ├── resolve-template-parts.ts  # Inlines template parts into templates
│   └── theme-styles.ts         # Generates CSS custom properties from theme.json
└── types/
    └── index.ts                # TypeScript types

server/
└── api-middleware.ts           # Vite middleware proxying to Anthropic API
```

## How the agent works

The chat panel sends messages to a Vite dev server middleware at `/api/chat`, which proxies to the Anthropic API with tool definitions. The agent has five tools:

| Tool | Description |
|------|-------------|
| `create_artboard` | Add a new artboard with WordPress block content |
| `update_artboard_content` | Replace block content in an existing artboard |
| `list_artboards` | See what's currently on the canvas |
| `delete_artboard` | Remove an artboard |
| `update_theme_json` | Update the design system (colors, fonts, spacing) |

The agent follows rules to automatically create shared headers/footers when building templates, and to maintain `theme.json` as it makes design decisions.

## Template part resolution

When a template artboard contains `<!-- wp:template-part {"slug":"header"} /-->`, the renderer looks up an artboard on the canvas with `type: "template-part"` and matching slug, then inlines its content. Editing the header artboard instantly updates all templates that use it.

## Theme export

Click **"+ Collect to Theme"** to open the export modal. Select which artboards to include, preview the generated `theme.json`, and download a `.zip` ready to install in WordPress.

The exported theme includes:
- `style.css` — WordPress theme header
- `theme.json` — full design system
- `templates/*.html` — page templates
- `parts/*.html` — template parts (header, footer, etc.)
- `patterns/*.php` — reusable patterns with PHP headers
- `functions.php` — basic theme setup
- `templates/index.html` — auto-generated fallback if needed

## Tech stack

- **React 18** + **TypeScript** + **Vite**
- **Zustand** for state management
- **@wordpress/block-editor** + **@wordpress/blocks** + **@wordpress/block-library** for block rendering
- **@anthropic-ai/sdk** for the AI agent
- **JSZip** + **file-saver** for client-side theme export

## License

MIT
