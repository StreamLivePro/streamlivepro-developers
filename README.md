# StreamLive Pro for developers and AI agents

StreamLive Pro ([streamlivepro.io](https://streamlivepro.io)) is one account for 80+ platforms. It turns long videos and ended live streams into vertical Shorts with captions, posts or schedules one video to many social networks in one step, and runs one live stream on many networks at once.

**Free forever plan, no credit card, no trial clock: 3 Shorts as a gift plus a free plan that renews monthly.**

This repository holds the public, machine-readable descriptions of StreamLive Pro and small examples for calling it:

| What | Where |
|---|---|
| REST API description (OpenAPI 3.1) | [`openapi.json`](openapi.json), live at https://streamlivepro.io/openapi.json |
| MCP server card and tool list | [`mcp/`](mcp/) |
| Examples in curl, JavaScript and Python | [`examples/`](examples/) |
| A small JavaScript client and command line tool | [`sdk/js/`](sdk/js/) |
| Guide for AI coding agents | [`AGENTS.md`](AGENTS.md) |
| Agent skill | [`skills/streamlivepro/SKILL.md`](skills/streamlivepro/SKILL.md) |
| Site index for language models | [`llms.txt`](llms.txt), live at https://streamlivepro.io/llms.txt |

## What you can do

- **Shorts**: upload a video (or use the recording of a live that ended) and get ready vertical Shorts with captions in the spoken language, plus caption translations.
- **Posting**: publish or schedule a video or a Short to the connected channels in one call, with a different title and text per network. Edit or cancel scheduled posts, retry a network that failed, and read results per post.
- **Live**: create or schedule one live that goes to several networks at once, read the chat from every network in one place, and end it.
- **Analytics, comments, webhooks**: performance summaries, comment auto-replies, and signed webhooks for post and live events.

Connecting a social network, paying and changing a password happen only inside the StreamLive Pro app; the API and the tools return the link.

## Two ways in

### 1. MCP server, for AI assistants

```
https://streamlivepro.io/mcp
```

Streamable HTTP, OAuth 2.1 with PKCE and a consent screen. Included in every plan, the free plan too. Add it as a custom connector in your assistant and sign in. See [`mcp/README.md`](mcp/README.md) for the setup per assistant and the full tool list.

### 2. REST API, for code

```
https://streamlivepro.io/api/v1
```

Create an API key in the app: Settings > Connected apps and API. Keys come with every plan, each with the limits of its plan. Send it as `Authorization: Bearer <key>`.

```bash
export SLP_API_KEY=...   # your key
curl -s https://streamlivepro.io/api/v1/me -H "Authorization: Bearer $SLP_API_KEY"
```

Errors are JSON: `{ "error": { "type", "code", "message", "request_id", "doc_url" } }`. Writes that spend from the plan take an `Idempotency-Key` header, so a retry never does the work twice.

Full documentation: https://streamlivepro.io/developers/api?lang=en

## Command line

```bash
npx streamlivepro me
npx streamlivepro connections
npx streamlivepro post --clip clip_... --to dest_...,dest_... --title "Studio tour" --at 2026-12-24T18:00:00+02:00
```

See [`sdk/js/README.md`](sdk/js/README.md).

## Links

- Website: https://streamlivepro.io
- Developer documentation: https://streamlivepro.io/developers
- MCP setup: https://streamlivepro.io/developers/mcp?lang=en
- Guide for AI agents: https://streamlivepro.io/agents.md
- Help center: https://streamlivepro.io/help/en
- Pricing: https://streamlivepro.io/pricing?lang=en

## License

The documentation and the examples in this repository are under the [MIT License](LICENSE). StreamLive Pro itself is a hosted service and is not part of this repository.
