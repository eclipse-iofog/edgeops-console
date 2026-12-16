---
title: EdgeOps Console user guide
description: Chapter list for the EdgeOps Console user guide, the operator's tour of every page, list, detail panel and the YAML uploader.
audience: operator
---

# EdgeOps Console user guide

This guide describes what you see and what you can do in the EdgeOps Console. It is written for operators. It covers every page, every list, every detail panel and the YAML uploader.

The EdgeOps Console is the web console for an Eclipse ioFog cluster. The Controller serves it to your browser. You use it to watch Edgelet nodes, deploy applications and microservices, manage catalogs and configuration, and open shells and logs.

The same code builds two flavours. They differ in logo, favicon and the `apiVersion` group written into exported YAML. Upload accepts both groups.

## How to read this guide

Start with [Console shell](01-console-shell.md). It explains the sidebar, workbench tabs, the shared list and the detail panel that most pages use. Later chapters assume that vocabulary.

| Chapter | What it covers |
| --- | --- |
| [01 Console shell](01-console-shell.md) | Sidebar, tabs, banners, lists, detail panels, header icons, bottom drawer |
| [02 Overview](02-overview.md) | Home dashboard |
| [03 Nodes](03-nodes.md) | Edgelet List, Edgelet Map, Mesh Graph and the Edgelet node detail panel |
| [04 Workloads](04-workloads.md) | Applications and microservices, including system workloads |
| [05 Catalog and templates](05-catalog-and-templates.md) | Registries, catalog items, AI models, AI knowledge, application and microservice templates |
| [06 Configuration](06-configuration.md) | Config maps, secrets, certificates, volume mounts, runtime classes |
| [07 Network](07-network.md) | Services |
| [08 Message bus](08-message-bus.md) | NATS operators, accounts and users |
| [09 Access control](09-access-control.md) | Roles, role bindings, service accounts, NATS rules |
| [10 Identity and sign-in](10-identity.md) | Sign-in, password, two-factor, users, groups, My Account |
| [11 Events, console settings and API](11-events.md) | Audit log, polling settings, API reference |
| [12 YAML uploader](12-yaml-uploader.md) | Dropzone, multi-document deploy, editor, template deploy |

## Screenshots

Screenshots live in [images](images/). Each one is a PNG under 300 KB. The capture list is in [images/README.md](images/README.md). Action icons are SVG files in `images/icons/`.
