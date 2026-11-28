# Callofports

Callofports is a mobile-first, local-first, single-player Android ship transport economy game.

## Run the app

Install dependencies and start Expo:

```sh
npm ci
npm start
```

Open the QR code with an Expo Go version compatible with this project's Expo SDK. See [PROJECT_INFO.md](docs/WorkingDocs/PROJECT_INFO.md) for additional development commands.

## Android preview APK

The manually dispatched [Build Callofports Android APK workflow](.github/workflows/android-apk.yml) creates a sideloadable internal preview. See [Android preview details](docs/WorkingDocs/PROJECT_INFO.md#android-preview) for its requirements. After a successful run, follow GitHub's [artifact download instructions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts).

## Documentation

The [documentation workflow](docs/WorkingDocs/documentation-workflow.md) is the index for document ownership and update rules. It links to the product decisions, current gameplay facts, repository inventory, and historical records.

For documentation maintenance and behavior-preserving code cleanup, see the skills linked from [AGENTS.md](AGENTS.md).
