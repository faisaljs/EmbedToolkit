# EmbedToolkit

A Vencord userplugin for working with Discord message embeds.

## Features

- Copy an embed's JSON from a message context menu.
- Manually send an embed to a Discord webhook from a message context menu.
- Supports multiple embeds in one message, with a separate action for each embed.
- Converts common Discord embed properties into webhook-compatible embed data.
- For video embeds, uses the video thumbnail as the large image.

## Screenshots

### Message context-menu actions

| Copy embed JSON | Send embed to webhook |
|---|---|
| ![Copy embed JSON](assets/context-menu-copy.png) | ![Send embed to webhook](assets/context-menu-webhook.png) |

### Embed preview and copied JSON

![Example embed preview](assets/embed-preview.png)

![Example copied embed JSON](assets/copied-embed-json.png)

*Screenshots are sanitized to obscure unrelated Discord account details.*

## Configuration

Set the **Webhook URL** in EmbedToolkit's plugin settings to use the webhook-send action.

Treat the webhook URL as a secret. Do not commit it, paste it into source files, or share it publicly. If a webhook URL has been exposed, regenerate it in Discord before using it again.

## Source layout

- `embedToolkit/index.tsx` — plugin settings, embed conversion, and message context-menu actions.
- `embedToolkit/native.ts` — validates the Discord webhook URL and sends the embed payload.

## Author

Maintained by [@faisaljs](https://github.com/faisaljs).

## Development status

This is an independently maintained Vencord userplugin source snapshot, not an officially accepted built-in Vencord plugin.
