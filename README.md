# Vanilla 3 Icons for VS Code

A file icon theme for Roblox projects using the Vanilla 3 icon pack by Elttob.

This repo contains no icons. You need your own copy of the [Vanilla 3 pack](https://dphfox.itch.io/vanilla-3-for-roblox-studio), whose licence permits personal use only.

## Build

```sh
npm run build -- "path/to/Vanilla 3"
npm run package
code --install-extension vanilla3-icons-0.1.0.vsix
```

Then choose **Preferences: File Icon Theme → Vanilla 3: …**. Each palette follows VS Code's light/dark theme automatically.

## Customising

Edit `mapping.json` and rebuild. Values are `instance/<ClassName>` or `general/<Name>`, matching the pack's `RobloxCustom/instance` and `RobloxCustom/general` folders. File and folder names are matched case-insensitively and must be written in lowercase.
