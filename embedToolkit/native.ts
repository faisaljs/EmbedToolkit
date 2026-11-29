import { IpcMainInvokeEvent } from "electron";

const ALLOWED_HOSTS = new Set([
    "discord.com",
    "discordapp.com"
]);

export async function sendEmbeds(
    _: IpcMainInvokeEvent,
    webhookUrl: string,
    embedsJson: string
) {
    let url: URL;

    try {
        url = new URL(webhookUrl);
    } catch {
        throw new Error("Invalid webhook URL.");
    }

    if (
        url.protocol !== "https:" ||
        !ALLOWED_HOSTS.has(url.hostname) ||
        !url.pathname.startsWith("/api/webhooks/") ||
        url.username ||
        url.password
    ) {
        throw new Error("Only valid Discord webhook URLs are allowed.");
    }

    let embeds: unknown;

    try {
        embeds = JSON.parse(embedsJson);
    } catch {
        throw new Error("Invalid embed JSON.");
    }

    if (!Array.isArray(embeds) || embeds.length < 1 || embeds.length > 10) {
        throw new Error("A request must contain between 1 and 10 embeds.");
    }

    const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ embeds })
    });

    const data = await response.text();

    return {
        status: response.status,
        data
    };
}
