<a href="#1-download-the-file-for-your-system">
<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/hero-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/hero-mid.svg">
  <img src=".github/assets/hero-wide.svg" width="100%" alt="Taktut for desktop. Your computer is a stop too. A map in which the ChatGPT, Claude, Cursor and VS Code lines meet at Taktut, and one more line runs from there to your computer in three stops: download, open, sign in.">
</picture>
</a>

Taktut keeps one knowledge base for your team and puts it under Claude, ChatGPT, Cursor and VS Code. The desktop app adds your computer to that map. It is free on macOS, Windows and Linux, and it takes three steps to set up.

<!-- name:start -->
Taktut was called OmegaVault until December 2026. The download files still carry the old name until the next release, and so do this repository and the website's address for now.
<!-- name:end -->

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/stop-download-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/stop-download-mid.svg">
  <img src=".github/assets/stop-download-wide.svg" width="100%" alt="Stop 1 of 3: Download">
</picture>

## 1. Download the file for your system

<!-- downloads:start -->
The newest version is 0.3.0, released on 26 November 2026.

| System | Download | Size |
| --- | --- | --- |
| macOS | [.dmg, Apple silicon and Intel](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-mac-universal.dmg) | 236&nbsp;MB |
| Windows | [Installer, x64 and Arm](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-win.exe) | 250&nbsp;MB |
| Windows | [Installer, x64 only](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-win-x64.exe) | 129&nbsp;MB |
| Windows | [Installer, Arm only](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-win-arm64.exe) | 123&nbsp;MB |
| Linux | [AppImage, x64](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-linux-x86_64.AppImage) | 137&nbsp;MB |
| Linux | [AppImage, arm64](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-linux-arm64.AppImage) | 139&nbsp;MB |
| Linux | [.deb, x64](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-linux-amd64.deb) | 110&nbsp;MB |
| Linux | [.deb, arm64](https://github.com/iayvoub/omegavault-releases/releases/download/v0.3.0/OmegaVault-0.3.0-linux-arm64.deb) | 105&nbsp;MB |
<!-- downloads:end -->

On Windows, the first installer works on both kinds of PC. On Linux, most PCs are x64.

The app needs macOS 12 or later, Windows 10 or 11 (64-bit), or a current Linux distribution on x64 or arm64. Earlier versions are on the [releases page](https://github.com/iayvoub/omegavault-releases/releases).

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/stop-open-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/stop-open-mid.svg">
  <img src=".github/assets/stop-open-wide.svg" width="100%" alt="Stop 2 of 3: Open">
</picture>

## 2. Open it the first time

The installers are not signed with an Apple or Microsoft certificate yet, so macOS and Windows ask you to confirm the first time. You do this once.

### macOS

1. Open the `.dmg` and drag the app into Applications.
2. Open the app from Applications. macOS says it cannot check it.
3. Open System Settings, click Privacy & Security, scroll down and click Open Anyway. Then click Open.

Run the app from Applications and not from the disk image, so it can update itself. Apple describes these steps in [Safely open apps on your Mac](https://support.apple.com/en-us/102445).

### Windows

Run the installer. If you see "Windows protected your PC", choose More info, then Run anyway.

### Linux

<!-- linux:start -->
The AppImage runs on most distributions. Make it executable, then run it:

```bash
chmod +x OmegaVault-0.3.0-linux-*.AppImage
./OmegaVault-0.3.0-linux-*.AppImage
```

On Debian or Ubuntu you can install the `.deb` instead:

```bash
sudo apt install ./OmegaVault-0.3.0-linux-*.deb
```
<!-- linux:end -->

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/stop-sign-in-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/stop-sign-in-mid.svg">
  <img src=".github/assets/stop-sign-in-wide.svg" width="100%" alt="Stop 3 of 3: Sign in">
</picture>

## 3. Sign in

Choose Sign in when the app opens. Your browser opens and confirms it is you, so there is nothing to copy or paste. The app keeps the sign-in in your system keychain.

An account is free. If you do not have one, [create it on the web](https://app.omegavault.app). Until you sign in, the app shows a demo vault.

## What the desktop app does

- One hotkey saves a thought from any app on your computer into your knowledge base.
- Every memory is a plain Markdown file in a folder you pick, so you can read and edit it in any editor.
- Remove means archive. Nothing is deleted from under you.
- What you save is the same knowledge base your AIs read. Claude, ChatGPT, Cursor and VS Code connect to it over MCP. The [integrations page](https://omegavault.app/integrations) has a setup guide for each.

## Updates

The app checks for new versions on its own and offers Restart to update. You do not need to come back here.

## Plans

The desktop app is free. Taktut has a free Hobby plan and a Pro plan for teams. [See the plans](https://omegavault.app/#pricing).

## About this repository

This repository holds the installers, the update files the app reads and the script that draws this page. The app is built from a private repository, so its source code is not here.

Install steps in more detail are in the [desktop docs](https://docs.omegavault.app/desktop). The website is [omegavault.app](https://omegavault.app).

## Licence

The app is free to download, install and use. It is closed source and all rights are reserved, so please link to this page instead of hosting copies of the installers. The terms are in [LICENSE](LICENSE).

The script that draws this page is under the [MIT License](.github/readme/LICENSE). The two fonts it embeds are under the SIL Open Font License, and their licence files sit [beside them](.github/readme/fonts). The Taktut name, mark and images are reserved.
