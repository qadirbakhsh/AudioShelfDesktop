# AudioShelfDesktop

An unofficial Electron wrapper for the Audiobookshelf web interface. It connects to an existing Audiobookshelf server; it does not run or configure one. This project is not affiliated with Audiobookshelf.

## Install on 64-bit Ubuntu or Debian

Download the `amd64.deb` from [GitHub Releases](https://github.com/qadirbakhsh/AudioShelfDesktop/releases), then install the downloaded file:

```sh
sudo apt install ./audio-shelf-desktop_1.0.2_amd64.deb
```

Open **AudioShelfDesktop** from the application menu. On the first launch, enter your own Audiobookshelf HTTPS address and choose **Connect**. To edit it later, choose **Server → Change Server Address**, or run `audio-shelf-desktop --configure`. No server or account is bundled. This package targets Ubuntu 24.04 and compatible Debian-based x64 desktops; verify the package checksum before installation.

## Windows portable download

Extract the Windows ZIP for this version and double-click `AudioShelfDesktop.exe`. The first-run form is the same as on Linux. No unsigned Windows installer is published.

## Run from source on Windows

Install Node.js LTS (including npm). Open PowerShell in this folder and run:

```powershell
npm.cmd install
npm.cmd run check
npm.cmd start
```

Enter your own Audiobookshelf HTTPS address in the first-run form. No JSON editing is needed. Sign in inside the app. Do not put passwords or tokens in the configuration. Keep `server.json` private and use a trusted HTTPS certificate. The app restricts navigation to the configured origin; external single sign-on redirects are not supported by this version.

Only the source files and example config belong in Git. Do not commit `server.json`, dependencies, credentials, app profiles, or downloaded runtime binaries.

## Contributing

Contributions are welcome. Fork this repository, create a branch in your fork, commit your changes there, and open a pull request against this repository's `main` branch. Describe what changed and how you tested it. Keep server URLs, account credentials and real library data out of commits, screenshots and issue reports.

## Author and license

Original author: Qadir Bakhsh.

The desktop wrapper is licensed under [GNU GPL v3.0](LICENSE). Audiobookshelf runs separately on your own server and is not bundled with this project.
