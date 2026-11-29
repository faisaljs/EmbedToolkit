# EmbedToolkit

A Vencord userplugin for working with message embeds.

## Features

- Copy an embed's JSON from a message context menu.
- Manually send an embed to a Discord webhook from a message context menu.
- Supports multiple embeds in one message, with a separate action for each embed.
- Converts common Discord embed properties into webhook-compatible embed data.
- For video embeds, uses the video thumbnail as the large image.

## Configuration

Set the **Webhook URL** in EmbedToolkit's plugin settings to use the webhook-send action.

Treat the webhook URL as a secret. Do not commit it, paste it into source files, or share it publicly. If a webhook URL has been exposed, regenerate it in Discord before using it again.

## Source layout

- `embedToolkit/index.tsx` — plugin settings, embed conversion, and message context-menu actions.
- `embedToolkit/native.ts` — validates the Discord webhook URL and sends the embed payload.

## Development status

This is the current userplugin source snapshot. It is not yet an officially accepted built-in Vencord plugin.

