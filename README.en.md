# Blueline

[简体中文](README.md) · [日本語](README.ja.md)

Blueline gives Hermes Desktop a comic-paper theme and an animated chat companion. Use Paper for a light cobalt grid or Ink for a dark workspace.

![Blueline character artwork](src/assets/hero/hero.webp)

## In a conversation

- Open the control beside the composer's plus button to choose a model and reasoning effort. Save a combination as a cartridge, or compact the current conversation when context runs low.
- Expand the companion to see file changes, context usage and active tasks when Hermes provides them. The avatar reacts as the agent thinks, replies or waits.
- The input waveform responds to typing. The output scope follows the reply. The status bar and companion panel show available account quotas, balances and reset times.
- Adjust reading width, companion placement, opening animation and motion in Blueline settings. The plugin respects reduced motion and includes English, Chinese and Japanese translations.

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
