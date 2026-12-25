# Creeper Launcher

Desktop launcher starter for Minecraft Java Edition (Windows). Electron UI + `minecraft-java-core`.

## What works in this project
- Live version catalog from Mojang's version manifest (Release, Snapshot, old Beta/Alpha).
- Search/filter/select versions.
- Microsoft sign-in flow through `minecraft-java-core`.
- Launch request for vanilla Minecraft with configurable RAM and window resolution.
- Persistent settings, game log console, local game folder shortcut.
- Windows NSIS installer build configuration.

## Requirements
- Windows 10/11 64-bit
- Node.js 20 LTS or newer and npm
- A Microsoft OAuth application Client ID configured for the package's Electron login flow.
- A Microsoft account that owns Minecraft: Java Edition. This launcher does not grant game ownership.

## Microsoft OAuth setup
Create an application in the Microsoft/Azure app registration portal and configure it according to the current `minecraft-java-core` Microsoft auth documentation. Use a supported personal Microsoft account audience and the redirect/client configuration required by that library. Copy the Application (client) ID into Settings → Microsoft OAuth Client ID. Do not put a client secret in this desktop app. OAuth permissions and Minecraft service access requirements can change; verify current Microsoft and Minecraft requirements before distributing the app.

## Run from source
```powershell
npm install
npm start
```

## Build the Windows installer
Run on Windows:
```powershell
npm install
npm run dist
```
Installer output: `release/Creeper-Launcher-Setup-1.0.0.exe`

## Important status / limitations
This is a working starter project, not a fully production-certified launcher. Microsoft sign-in and launch APIs depend on the current `minecraft-java-core` package and a correctly configured OAuth app. Test on a clean Windows machine before distributing.

The UI includes Mods/Modpacks and Servers sections as planned interface areas. Full Modrinth browsing/install, Forge/NeoForge/Fabric provisioning UI, server ping/favorites persistence, skin management, Java runtime management, auto-updater, crash recovery and code signing are not implemented yet. The current launch handler sends vanilla launch options. Do not assume those sections are functional until implemented and tested.

Minecraft is not bundled or redistributed. Game files are downloaded by the launcher from their official metadata sources. This project is independent and is not affiliated with Mojang or Microsoft.


## Build automatically with GitHub Actions
1. Create a new GitHub repository and upload/push the contents of this folder to its `main` branch.
2. Open the repository's **Actions** tab and run **Build Windows EXE** using **Run workflow** (or push a commit).
3. When the workflow completes, open its run and download the `Creeper-Launcher-Windows` artifact. It contains the `.exe` installer.
4. To publish a GitHub Release automatically, push a version tag such as `v1.0.1`.

The workflow builds on a Windows runner, so you do not need to install build tools locally.
