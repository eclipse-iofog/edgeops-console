# Changelog

<!-- docs-lint-disable-file N1: the compare links point at this repository on GitHub -->

All notable changes to the EdgeOps Console. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [semantic versioning](https://semver.org/). The Controller embeds a pinned console version; see the Controller's release notes for which console a Controller release ships.

Releases before 1.1.0 are in the git tags and their commit history.

## [Unreleased]

## [1.2.2] - 2026-12-29

### Fixed

- Buttons that were hard or impossible to read are readable in both colour themes: Save in the AI Model Catalog and AI Knowledge Catalog sections of a microservice, Save registry on a catalog microservice, Fetch Creds on a NATS user, and Export on the Events page. On the Events page, button text also stays readable while the pointer is over a button.
- The two-factor authentication badge on My Account is readable in the light theme, and the hover colour of Generate random in the user form is readable in the dark theme.

## [1.2.1] - 2026-12-28

### Security

- `parse5` updated to 8.1.1 to fix advisory GHSA-wp8c-jm64-5g84 (denial of service through crafted input). The API reference page uses it.

### Fixed

- The confirmation for Prune says Edgelet, not agent.
- `sbom.spdx.json` uses the names that SPDX 2.3 defines for checksum algorithms and license texts. Strict SPDX tools rejected the old file.

### Changed

- User guide: every screenshot is retaken on 1.2.0. The text matches it: Edgelet wording, Sign out, the colour theme switch, MFA setup and the password step at first sign-in, and the Controller unreachable banner. New images show the log drawer, the Edgelet shell, the delete dialogs and the detail panels that had none.

## [1.2.0] - 2026-12-16

### Added

- An SBOM: `make sbom` writes `SBOM.md`, `LICENSE-3RD-PARTY.md`, `sbom.cdx.json` (CycloneDX 1.6) and `sbom.spdx.json` (SPDX 2.3) from `sbom.json` with license-gen v1.0.0. They cover the npm packages in `package-lock.json` and the vendored Geist fonts. CI runs `make sbom-check`, which fails when the files are stale. It needs Go and `node_modules`.

### Security

- Vite updated to 7.3.8 in the development tooling to fix advisory GHSA-p4f5-76q4-ffq7 (development server exposed on the network). The built console is not affected.
- `semver` updated to 6.3.2 in the development tooling to fix advisory GHSA-rfgr-cjwv-66j6. The built console is not affected.
- React Router updated to 7.18.7 to fix advisories GHSA-x8j4-g9rr-8j87, GHSA-7m2v-44vx-v55w, GHSA-qhgm-jj2j-75wj, GHSA-mjj8-rxh9-q8f5, GHSA-8wpx-2pj4-ggvx and GHSA-2rq8-3rm6-2w8f.
- The console no longer loads Leaflet from unpkg.com or fonts from Google Fonts. Everything it needs to start is now in the build, so it works on air-gapped sites and does not send the user's IP address to third parties. Map tiles still come from OpenStreetMap.
- Links that open in a new tab (docs, GitHub, licence) no longer give the new page access to the console window.
- Linting moves to ESLint 9 with a flat config (`eslint.config.mjs`) on maintained plugins, replacing the abandoned `eslint-config-react-app` and `standard`. `npm audit` now reports no vulnerabilities in any dependency, dev tools included, and CI audits all of them.

### Fixed

- The ioFog flavour shows the ioFog wordmark on the sign-in pages, not the logomark.
- The sidebar shows the console's own version. It used to show a version reported by the Controller, with a doubled "v" (for example "vv1.0.10").
- Confirm buttons in dialogs are visible again in both themes. Restart, Rebuild, Start, Stop, Upgrade and Rollback (Edgelets, microservices, applications), Create and Save (users, groups), Close (password reset) and Attach and Detach (volume mounts, runtime classes, models, knowledge) had no background, so their text matched the dialog. Start now uses the primary colour instead of red. The All Apps, User Apps and System Apps filters on NATS users are readable when not selected, and the disabled Continue button in the version dialog uses the dds disabled style.

### Changed

- The console starts its move to dds, the Datasance Design System: Geist and Geist Mono are bundled and used throughout, the dds colour tokens are available to every screen, and the console opens in the dds dark theme (navy surfaces, teal accents). The sign-in pages use the same theme.
- Datasance flavour: the Cairn symbol in the sidebar, the Datasance lockup on the sign-in pages, and new favicons and app icons from dds. The ioFog flavour keeps the ioFog marks.
- The app shell moves to dds: sign-in, consent and password-change pages share one card layout; the sidebar uses dds colours, the Cairn symbol with the product name, 20 px icons and a clear selected state; the tab bar marks the active tab in teal; the Controller-unreachable and external-IAM banners use the dds error and warning colours. "Logout" is now "Sign out".
- Shared components move to dds colours: dialogs, the details panel, tables, inputs, the YAML upload area, the terminal drawer and progress bars. The loading dialog is no longer a white box on the dark theme.
- The sign-in, consent, two-factor and password-change pages use dds form controls (fields, password show/hide, buttons, alerts) instead of Material UI. Behaviour is unchanged.
- Notifications (toasts) are dds cards with a coloured edge and icon per type, instead of solid-colour Material UI alerts. Errors and warnings are announced to screen readers.
- Charts use the dds series colours and Geist; the YAML editor and the terminal use the dds code colours.
- Maps load OpenStreetMap tiles from tile.openstreetmap.org. When tiles can't load, for example on an air-gapped network, the map says so and still shows node positions.
- On phone-width screens (below 768 px) a top bar with a menu button replaces the fixed icon strip. The menu opens the sidebar over the page and closes on Escape, a tap outside it, or when you pick a page.
- The API reference loads only when you open it, so the first load of the console is about half the size (main script 6.9 MB to 3.3 MB before compression).
- Datasance flavour: the licence link now points to https://datasance.com/eula.
- The user guide in `docs/user-guide/` now follows the docs contract: front matter, CommonMark, a `docs/docs.yaml` manifest, action icons as SVG files, and screenshots under 300 KB each. The docs site imports it from this repo.

### Added

- This changelog.
- `npm run check:colours` (also in CI) stops raw Tailwind colour classes from coming back.

### Removed

- Seven unused Material UI wrappers in `src/components/ui/` and the `react-json-view` dependency.
- Material UI and Emotion. The console no longer depends on them.

## [1.1.4] - 2026-11-08

### Changed

- Mesh Graph, Message Fabric layer: the hub and servers are drawn as one cluster box, labelled with the JetStream domain when one is set. Each leaf has one line onto the cluster, and leaf-to-leaf hops hang underneath as a tree. The legend now reads **Cluster** and **Leaf**. The cluster and the full chain stay visible when you hover, select or search for a node.
- The topology node panel shows the **JetStream domain** of a NATS node.
- Embedded OpenAPI spec: describes the JetStream domain, leaf upstreams and router bridges.

## [1.1.3] - 2026-10-29

### Added

- Microservices and System Microservices: when the latest image pull failed, a **RUNNING** status pill turns yellow and the detail panel shows **Image Pull Status** `failed`.

## [1.1.2] - 2026-10-26

### Added

- Microservice YAML and the microservice detail panel carry `supplementalGroups`, a list of host group ids.

### Changed

- Exec sessions in the bottom drawer use xterm 6.

## [1.1.1] - 2026-10-13

### Changed

- The API tab is a self-hosted Scalar API reference instead of Swagger UI. It signs requests with your current token.
- Dependency updates: Tailwind, sass and swagger-ui.

### Fixed

- Detail panels keep their layout after the API tab closes, and Scalar styles no longer leak into them.

### Added

- The operator user guide with screenshots, in `docs/user-guide/`.

## [1.1.0] - 2026-09-30

### Added

- Config pages for AI Model Catalog, AI Knowledge Catalog, Runtime Classes and Microservice Templates, with attach dialogs and template deploy forms.
- Deploy an application from an application template's variables, and a microservice from a microservice template.
- Edgelet node panel: host inventory and usage, applied runtimes, model status, CDI devices and knowledge pull status.
- Microservice panel: AI catalog editors, container spec fields, pod id, current error versus last crash, NATS config with a link to its rule, and CPU and memory usage.
- Knowledge binding on user microservices, with a check for colliding bind paths.
- Volume mapping `scope` on microservice YAML and in the detail panels.
- Registries show type, the insecure flag and the CA.
- YAML uploader: `Model`, `RuntimeClass`, `MicroserviceTemplate` and Knowledge documents.

### Fixed

- Overview resource charts plot CPU in cores and millicores, scale to CPU limits, and name the application and Edgelet node in microservice tooltips.
- The Edgelet node panel shows **Created** from the Controller's `createdAt`.
- The bottom drawer labels a microservice template deploy correctly.

[Unreleased]: https://github.com/Datasance/edgeops-console/compare/v1.2.2...develop
[1.2.2]: https://github.com/Datasance/edgeops-console/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/Datasance/edgeops-console/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/Datasance/edgeops-console/compare/v1.1.4...v1.2.0
[1.1.4]: https://github.com/Datasance/edgeops-console/compare/v1.1.3...v1.1.4
[1.1.3]: https://github.com/Datasance/edgeops-console/compare/v1.1.2...v1.1.3
[1.1.2]: https://github.com/Datasance/edgeops-console/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/Datasance/edgeops-console/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/Datasance/edgeops-console/compare/v1.0.13...v1.1.0
