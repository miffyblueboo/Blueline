# Blueline

[简体中文](README.md) · [Download the release](https://github.com/miffyblueboo/Blueline/releases/tag/v1.0.0-beta.1)

![Blueline in Paper, with the model deck and illustrated companion](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/blueline-cover.jpg)

Blueline turns Hermes Desktop into a sheet of comic manuscript paper. **Paper** uses a pale grid and cobalt ink. **Ink** is its dark counterpart. Pick a model beside the composer and watch the companion react as a reply arrives.

## Startup animation

When Hermes Desktop starts from a cold boot, the manga companion wakes up in the center of the window. Once connected, she smiles, a welcome message appears, and the animation fades into your chat. Choose the full or short opening in Blueline settings, or turn it off.

Turn off Intro splash in Hermes Settings → Appearance to show the Blueline waveform in the center of new chats.

![Full Hermes window showing the companion waking up and the chat coming into view](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/startup.gif)

## A conversation in Paper

![A live chat about camera composition with the companion beside it](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/paper-chat.jpg)

In this photography conversation, the question sits in an outlined speech bubble and the reply follows the grid. Adjust the reading width, companion placement and motion in settings.

| Model & Thinking Deck | Chat companion |
| --- | --- |
| ![Opening and closing the model deck beside the composer](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/model-deck.gif) | ![The companion blinking and changing expression during a reply](https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/companion.gif) |
| Open the button beside the plus sign to pick a model and reasoning effort. Save the pair as a cartridge to recall it in one click. | Expand the avatar to see its state. The sidebar also shows file changes, context usage and active tasks when Hermes provides them. |

### Tool activity icons

A scanning lens marks searches, a line marker follows reads, a photo glints for image inspection, a pencil moves for edits, and a terminal cursor blinks for commands. The icon stays still when its tool finishes. This feature requires Hermes Desktop with the [tool-row icon extension](integrations/hermes-desktop/tool-row-icons.patch). Stock v0.23.5 uses its native icons.

### Where did the context go?

<img src="https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/context.png" width="304" alt="Live context breakdown by tool definitions, system prompt, subagents, messages and memory">

Expand the context card to see what consumes the window and how much space remains. Use `/compact` when you want to compress the current conversation. The input and output waveforms follow typing and replies.

### How much subscription quota is left?

Expand the companion panel on the right and select an account at the bottom of the quota card. The card shows remaining quota, the next reset time or an API balance, depending on what the service reports. Use the refresh button in the top-right corner to check again.

<img src="https://raw.githubusercontent.com/miffyblueboo/Blueline/3d0d669406fe099a5c3a684f36dca70b49b094a3/docs/media/subscription-quota.png" width="304" alt="Live quota card showing 72% of the weekly Grok allowance remaining, with tabs for Codex and other accounts. Monetary balances are masked.">

## Install

Requires Hermes Agent **v0.23.5 or later**. The development baseline is v0.23.5. The desktop bundle is prebuilt.

```sh
hermes plugins install miffyblueboo/Blueline --no-enable
```

In Hermes Desktop, rescan under **Capabilities → Plugins**, enable the Blueline desktop component and select Blueline in Appearance. To use the optional quota backend, run `hermes plugins enable blueline` and restart the corresponding Hermes backend.

The Python backend reads account usage through Hermes. If Magpie is installed, it also reads local quota data from its cache and loopback service. For DeepSeek, Moonshot and SiliconFlow, balance requests send the corresponding API key already configured in Hermes to the vendor's official HTTPS endpoint. Preferences are stored through Hermes plugin storage.

### Optional CLI skins

From the extracted release or source checkout:

```sh
skin_dir="${HERMES_HOME:-$HOME/.hermes}/skins"
mkdir -p "$skin_dir"
cp -n skins/blueline-paper.yaml skins/blueline-ink.yaml "$skin_dir/"
```

Use `/skin blueline-paper` or `/skin blueline-ink`. To uninstall, switch to another desktop theme and `/skin default`, run `hermes plugins remove blueline`, then remove the two skins you copied manually.

## Development

Run `npm ci`, `npm run build` and `npm test`. The full check, `npm run gate`, also compares the build with the Git index and runs the local Hermes validator.

Blueline is an independent community project. The character artwork is AI-generated. Instrument Serif is distributed under the SIL Open Font License. [Artwork notes](src/assets/ASSETS.md) · [Font license](src/assets/fonts/OFL.txt)
