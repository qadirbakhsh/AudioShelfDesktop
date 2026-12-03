# AudioShelfDesktop

An unofficial Electron wrapper for the Audiobookshelf web interface. It connects to an existing Audiobookshelf server; it does not run or configure one. This project is not affiliated with Audiobookshelf.

## Run from source on Windows

Install Node.js LTS (including npm). Open PowerShell in this folder and run:

```powershell
Copy-Item server.example.json server.json
notepad server.json
npm.cmd install
npm.cmd run check
npm.cmd start
```

Replace the example URL with the HTTPS address of your own Audiobookshelf server. Sign in inside the app. Do not put passwords or tokens in the configuration. Keep `server.json` private and use a trusted HTTPS certificate. The app restricts navigation to the configured origin; external single sign-on redirects are not supported by this version.

Only the source files and example config belong in Git. Do not commit `server.json`, dependencies, credentials, app profiles, or downloaded runtime binaries.

## Contributing

Contributions are welcome. Fork this repository, create a branch in your fork, commit your changes there, and open a pull request against this repository's `main` branch. Describe what changed and how you tested it. Keep server URLs, account credentials and real library data out of commits, screenshots and issue reports.

## Author and license

Original author: Qadir Bakhsh.

The desktop wrapper is licensed under [GNU GPL v3.0](LICENSE). Audiobookshelf runs separately on your own server and is not bundled with this project.
