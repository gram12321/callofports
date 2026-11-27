# Callofports

Callofports is a mobile-first, local-first, single-player Android ship transport economy game.

## Run the app

Install dependencies and start Expo:

```sh
npm ci
npm start
```

Open the QR code with Expo Go on an Android phone. See [PROJECT_INFO.md](docs/WorkingDocs/PROJECT_INFO.md) for the current SDK requirement and verified device status.

## Android preview APK

The manually dispatched [Build Callofports Android APK workflow](.github/workflows/android-apk.yml) creates a sideloadable internal preview. See [PROJECT_INFO.md](docs/WorkingDocs/PROJECT_INFO.md) for prerequisites and workflow status. After a successful run, follow GitHub's [artifact download instructions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts).

## Documentation

| Document | Owns |
|---|---|
| [CONTEXT.md](docs/WorkingDocs/CONTEXT.md) | Agreed terms and naming. |
| [design.md](docs/WorkingDocs/design.md) | Approved product decisions and open questions. |
| [gameflow.md](docs/WorkingDocs/gameflow.md) | Current gameplay rules, state flow, and implementation limits. |
| [PROJECT_INFO.md](docs/WorkingDocs/PROJECT_INFO.md) | Verified repository contents, commands, and implementation status. |
| [documentation-workflow.md](docs/WorkingDocs/documentation-workflow.md) | Document ownership and update process. |
| [versionlog.md](docs/WorkingDocs/versionlog.md) | Historical record of meaningful reviewed, committed changes. |
| [cleanup-review-prompt.md](docs/WorkingDocs/cleanup-review-prompt.md) | Short prompt for scoped documentation and code cleanup. |

For documentation maintenance and behavior-preserving code cleanup, see the skills linked from [AGENTS.md](AGENTS.md).
