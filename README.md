# JSON Lens

Chrome extension that formats and highlights JSON responses.

## Features

- Formats on load, with a toggle back to the raw response
- Keeps large numbers exactly as the server sent them
- Line numbers and collapsible objects and arrays (Alt-click includes nested ones)
- Header stats: lines, size, keys, depth and response time
- Light, dark and system appearance, with several code themes
- Indent, font, font size and line wrap settings

Responses that format to more than 1,000,000 characters are shown as plain text, without highlighting or folding.

## Install

1. Download `json-lens-<version>.zip` from [Releases](https://github.com/ttsalpha/json-lens/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `json-lens` folder.

Chrome loads the extension from that folder, so keep it after installing.

Then open any URL that returns JSON. Refresh tabs that were already open.

### Update

Download the new zip, replace the contents of the `json-lens` folder, click the reload icon on the JSON Lens card in `chrome://extensions`, then refresh open JSON tabs.

## Build from source

```sh
pnpm install
pnpm build
```

Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select `dist`.

After rebuilding, reload the extension and refresh open JSON tabs.

To build the release zip:

```sh
pnpm package
```

## Test

```sh
pnpm test
```

## License

[MIT License](LICENSE) © 2026 Son Tran
