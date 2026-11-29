import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import { definePluginSettings } from "@api/Settings";
import { copyWithToast } from "@utils/discord";
import definePlugin, { OptionType, PluginNative } from "@utils/types";
import { Menu } from "@webpack/common";

const Native = VencordNative.pluginHelpers.EmbedToolkit as PluginNative<typeof import("./native")>;

const settings = definePluginSettings({
    webhookUrl: {
        type: OptionType.STRING,
        description: "Discord webhook URL used when sending embeds.",
        default: ""
    }
});

function getUrl(value: any): string | undefined {
    if (typeof value === "string") return value;

    if (value && typeof value === "object") {
        return value.url ?? value.proxyURL ?? value.proxy_url ?? value.proxyUrl;
    }

    return undefined;
}

function toWebhookEmbed(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("Invalid embed object.");
    }

    const source = value as Record<string, any>;
    const result: Record<string, unknown> = {};

    const title = source.title ?? source.rawTitle;
    const description = source.description ?? source.rawDescription;

    if (typeof title === "string") result.title = title;
    if (typeof description === "string") result.description = description;

    if (typeof source.url === "string") result.url = source.url;
    if (typeof source.timestamp === "string") result.timestamp = source.timestamp;
    if (typeof source.color === "number") result.color = source.color;

    if (source.footer && typeof source.footer === "object") {
        const footer: Record<string, unknown> = {};
        if (typeof source.footer.text === "string") footer.text = source.footer.text;

        const icon = getUrl(source.footer.icon_url ?? source.footer.iconURL ?? source.footer.iconUrl);
        if (icon) footer.icon_url = icon;

        if (Object.keys(footer).length) result.footer = footer;
    }

    if (source.author && typeof source.author === "object") {
        const author: Record<string, unknown> = {};

        if (typeof source.author.name === "string") author.name = source.author.name;
        if (typeof source.author.url === "string") author.url = source.author.url;

        const icon = getUrl(source.author.icon_url ?? source.author.iconURL ?? source.author.iconUrl);
        if (icon) author.icon_url = icon;

        if (Object.keys(author).length) result.author = author;
    }

    const imageUrl = getUrl(source.image);
    const thumbnailUrl = getUrl(source.thumbnail);

    if (imageUrl) {
        result.image = { url: imageUrl };
    }

    if (thumbnailUrl) {
        if (source.type === "video" && source.video) {
            result.image = { url: thumbnailUrl };
        } else {
            result.thumbnail = { url: thumbnailUrl };
        }
    }

    if (Array.isArray(source.fields)) {
        result.fields = source.fields
            .filter((field: any) =>
                typeof field?.name === "string" &&
                typeof field?.value === "string"
            )
            .map((field: any) => ({
                name: field.name,
                value: field.value,
                ...(typeof field.inline === "boolean" ? { inline: field.inline } : {})
            }));
    }

    return result;
}

async function sendEmbed(embed: unknown) {
    const webhookUrl = settings.store.webhookUrl.trim();

    if (!webhookUrl) {
        console.error("[EmbedToolkit] Configure the webhook URL in plugin settings.");
        return;
    }

    try {
        const payload = JSON.stringify([toWebhookEmbed(embed)]);
        const result = await Native.sendEmbeds(webhookUrl, payload);

        if (result.status < 200 || result.status >= 300) {
            throw new Error(`Discord HTTP ${result.status}: ${result.data}`);
        }

        console.info("[EmbedToolkit] Embed sent successfully.");
    } catch (error) {
        console.error("[EmbedToolkit] Send failed:", error);
    }
}

const patchMessageContextMenu: NavContextMenuPatchCallback = (children, { message }) => {
    const embeds = message.embeds ?? [];

    if (!embeds.length) return;

    embeds.forEach((embed, index) => {
        const suffix = embeds.length > 1 ? ` ${index + 1}` : "";

        children.push(
            <Menu.MenuItem
                id={`embed-toolkit-copy-${index}`}
                label={`Copy embed${suffix} JSON`}
                action={() => copyWithToast(JSON.stringify(embed, null, 2))}
            />,
            <Menu.MenuItem
                id={`embed-toolkit-send-${index}`}
                label={`Send embed${suffix} to webhook`}
                action={() => void sendEmbed(embed)}
            />
        );
    });
};

export default definePlugin({
    name: "EmbedToolkit",
    description: "Copy message embeds as JSON or manually send them to a Discord webhook.",
    tags: ["Utility"],
    authors: [{ name: "faisaljs", id: 0n }],
    settings,
    contextMenus: {
        message: patchMessageContextMenu
    }
});
