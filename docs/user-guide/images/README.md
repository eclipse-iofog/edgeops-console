# Screenshot checklist

The guide's screenshots. Each image in a chapter names its file here. Keep every PNG under 300 KB: save at the capture size, then quantise to 256 colours or fewer. The action icons in `icons/` are 18 px SVG files. The Lucide icons keep their ISC licence (`icons/LICENSE-lucide.txt`); the attach, detach, terminal, logs and clean icons come from this repo's `src/components/ui/SlideOver.tsx`.

When the UI changes, retake the matching capture and keep the file name. All images were retaken on EdgeOps Console 1.2.0, dark theme, Datasance flavour, at 1440 x 900 and 2x scale. Passwords, MFA secrets and QR codes, recovery codes and provisioning keys are masked.

## Shell

- `shell-sidebar-expanded.png`: expanded sidebar with groups open
- `shell-sidebar-collapsed.png`: icon-only sidebar
- `shell-workbench-tabs.png`: several tabs, one preview (italic) and one active
- `shell-controller-unreachable.png`: red connectivity banner
- `shell-iam-external-banner.png`: amber external-identity banner
- `shell-bottom-drawer-terminal.png`: terminal session in the bottom drawer
- `shell-bottom-drawer-logs.png`: log stream in the bottom drawer, connected
- `shell-bottom-drawer-yaml.png`: YAML editor with a dirty tab (`*`)
- `shell-list-toolbar.png`: Search box and YAML dropzone together
- `overview-light.png`, `shell-sidebar-light.png`: Overview and sidebar in the light theme

## Overview

- `overview-header.png`: title, subtitle, last-updated clock
- `overview-metric-cards.png`: metric cards, including Cluster Controllers when present
- `overview-compute-nodes.png`: status chips, donut, resource bubble chart
- `overview-microservices.png`: microservice status and resource charts
- `overview-system-microservices.png`: system microservice charts
- `overview-cluster-controllers.png`: cluster controller section

## Nodes

- `nodes-list.png`: Edgelet List table
- `nodes-list-name-link.png`: name cell that opens the detail panel
- `nodes-agent-slideover.png`: agent detail panel, header icons visible
- `nodes-agent-slideover-links.png`: a linked table inside the agent panel (applications or volume mounts)
- `nodes-provision-key.png`: Provision Key dialog
- `nodes-version-change.png`: Version Change dialog
- `nodes-exec-config.png`: exec session dialog
- `nodes-exec-terminal.png`: Edgelet shell in the bottom drawer
- `nodes-log-config.png`: log viewing dialog
- `nodes-map.png`: map with markers and the agent selector
- `nodes-map-marker-card.png`: marker popup with the Detail button
- `nodes-mesh-router.png`: Mesh Graph, Router layer
- `nodes-mesh-nats.png`: Mesh Graph, Message Fabric layer
- `nodes-mesh-filters.png`: role chips, fog-name filter, legend
- `nodes-mesh-topology-slideover.png`: topology node detail (no agent)
- `nodes-mesh-focus.png`: neighborhood focus after selecting a node

## Workloads

- `workloads-applications.png`: Application List
- `workloads-application-slideover.png`: application detail, including microservices table
- `workloads-system-applications.png`: System Application List
- `workloads-system-application-slideover.png`: system application detail
- `workloads-microservices.png`: Microservices List with CPU, memory, and status
- `workloads-microservice-slideover.png`: microservice detail header and first sections
- `workloads-microservice-models.png`: AI Model Catalog editor inside the panel
- `workloads-microservice-knowledge.png`: AI Knowledge Catalog editor
- `workloads-microservice-ports-volumes.png`: ports and volumes tables with row actions
- `workloads-microservice-env-volume.png`: extra fields
- `workloads-microservice-config.png`: config YAML editor
- `workloads-system-microservices.png`: list with a Controller badge
- `workloads-system-microservice-slideover.png`: system microservice detail
- `workloads-confirm-dialog.png`: a typical confirm dialog (delete, rebuild, or start/stop)

## Catalog and templates

- `config-registries.png`: Registries list
- `config-registry-slideover.png`: registry detail, including CA reveal
- `config-catalog.png`: Catalog Microservices list with per-architecture images
- `config-catalog-slideover.png`: catalog detail and registry picker
- `config-models.png`: AI Model Catalog list
- `config-model-slideover.png`: model detail and linked fog nodes
- `config-model-attach.png`: Attach dialog
- `config-knowledge.png`: AI Knowledge Catalog
- `config-knowledge-slideover.png`: knowledge detail
- `config-app-templates.png`: Application Templates list
- `config-app-template-slideover.png`: template detail with variables
- `config-app-template-deploy.png`: deploy form in the bottom drawer
- `config-ms-templates.png`: Microservice Templates list
- `config-ms-template-slideover.png`: microservice template detail
- `config-ms-template-deploy.png`: microservice template deploy form

## Configuration

- `config-configmaps.png`: Config Maps list
- `config-configmap-slideover.png`: data keys and inline editors
- `config-secrets.png`: Secrets list
- `config-secret-slideover.png`: secret values with show/copy
- `config-certificates.png`: Certificates list
- `config-certificate-slideover.png`: certificate detail and linked CA
- `config-volume-mounts.png`: Volume Mounts list
- `config-volume-mount-slideover.png`: volume mount detail and linked nodes
- `config-runtime-classes.png`: Runtime Classes list
- `config-runtime-class-slideover.png`: runtime class detail
- `config-runtime-class-attach.png`: attach dialog showing an Edgelet-only hint

## Network, message bus, access control

- `network-services.png`: Services list
- `network-service-slideover.png`: service detail and Sync now
- `messagebus-operators.png`: NATS Operators page
- `messagebus-accounts.png`: NATS Accounts list and Ensure button
- `messagebus-account-slideover.png`: account detail with JWT
- `messagebus-users.png`: NATS Users filters and table
- `messagebus-user-slideover.png`: user detail, creds, and actions
- `access-roles.png`: Roles list
- `access-role-slideover.png`: role rules
- `access-rolebindings.png`: Role Bindings list
- `access-rolebinding-slideover.png`: role binding detail
- `access-serviceaccounts.png`: Service Accounts list
- `access-serviceaccount-slideover.png`: service account detail
- `access-nats-account-rules.png`: NATS Account Rules
- `access-nats-account-rule-slideover.png`: NATS account rule detail
- `access-nats-user-rules.png`: NATS User Rules
- `access-nats-user-rule-slideover.png`: NATS user rule detail

## Identity, events, settings, YAML

- `auth-sign-in.png`: Sign in page
- `auth-credentials.png`: username and password step, when shown
- `auth-mfa-setup.png`: two-factor setup at first sign-in (QR code and secret masked)
- `auth-force-password.png`: password change at first sign-in (recovery codes masked)
- `identity-account-full.png`: My Account, whole page
- `identity-users.png`: Identity Users list
- `identity-user-slideover.png`: user detail and actions
- `identity-user-create.png`: Create user dialog
- `identity-user-delete-confirm.png`: Delete user dialog
- `identity-groups.png`: Identity Groups list
- `identity-group-create.png`: Identity Groups create
- `identity-group-slideover.png`: group detail and MFA policy
- `identity-group-delete-confirm.png`: Delete group dialog
- `events-filters.png`: Events filters and toolbar
- `events-table.png`: events table and pagination
- `events-slideover.png`: event detail panel
- `events-delete.png`: Delete Events dialog
- `console-polling.png`: Polling Settings
- `api-swagger-scalar.png`: API tab with the API reference
- `yaml-dropzone.png`: dropzone idle and while dragging a file
