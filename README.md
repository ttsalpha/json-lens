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

```sh
pnpm install
pnpm build
```

Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select `dist`.

After rebuilding, reload the extension and refresh open JSON tabs.

## Test

```sh
pnpm test
```

## License

[MIT License](LICENSE) © 2026 Son Tran
