---
title: Console shell
description: The EdgeOps Console frame, with the sidebar, workbench tabs, detail panel, header icons, and the bottom drawer for shells, logs, and YAML.
audience: operator
---

# Console shell

Every signed-in page sits in the same frame. A sidebar is on the left. Workbench tabs run across the top of the content. An optional drawer along the bottom holds shells, logs, YAML, and template deploy forms.

![Expanded sidebar](images/shell-sidebar-expanded.png)

![Collapsed sidebar](images/shell-sidebar-collapsed.png)

## Sidebar

The sidebar starts collapsed. Move the pointer over it and it expands. Move away and it collapses again. **Pin sidebar** keeps it open. **Unpin sidebar** restores hover behavior. The logo at the top returns to **Overview**.

| Group | Pages | When it appears |
| --- | --- | --- |
| Overview | Overview | Always, at the top |
| Nodes | Edgelet List, Edgelet Map, Mesh Graph | Always |
| Workloads | Microservices, System Microservices, Application, System Application | Always |
| Config | Registries through Runtime Classes | Always |
| Network | Services | Always |
| MessageBus | Operators, Accounts, Users | Only when the Controller reports NATS |
| Access Control | Roles, Role Bindings, Service Accounts, NATS Account Rules, NATS User Rules | Always |
| IAM | My Account, Users, Groups | Only when the Controller uses its built-in identity provider |
| My Account | My Account | Standalone item when identity is external |
| Events | Events | Always, near the bottom |
| Console Config | Polling settings | Always, near the bottom |
| Light theme / Dark theme | Switches the colour theme | Always |
| Sign out | Ends the session | Always |

Choosing a page opens it as a workbench tab. Choosing it again focuses the tab you already have.

With the sidebar expanded, the footer shows **Docs**, **GitHub**, **API**, and **License**. Docs, GitHub, and License open in a new browser window. **API** opens a pinned API reference tab inside the console. Under the links, the footer shows the Controller version and the EdgeOps Console version.

## Colour theme

The console opens in the dark theme. The **Light theme** / **Dark theme** item near the bottom of the sidebar switches between the dark and the light theme. Its label names the theme it switches to. The browser remembers your choice. The screenshots in this guide use the dark theme.

![Overview in the light theme](images/overview-light.png)

![Sidebar in the light theme](images/shell-sidebar-light.png)

![Workbench tabs](images/shell-workbench-tabs.png)

## Workbench tabs

The console keeps up to **12** tabs.

- A tab you open by browsing is a **preview**. Its title is italic. The next page you open replaces that preview, so casual browsing does not fill the bar.
- A tab stays put once something treats it as pinned. The API tab opens pinned. Opening a resource link focuses or creates a tab for that page.
- The active tab has a teal underline. Click a tab to focus it. The address hash follows the active tab.
- **Close** (![Close icon](images/icons/close.svg)) is always visible on the active tab and appears on hover for the others.
- At 12 tabs, opening another page closes the oldest unpinned tab. If every tab is pinned, a new page does not open.

## Banners

![Controller unreachable](images/shell-controller-unreachable.png)

When the Controller cannot be reached, a red banner says **The Controller is unreachable. Data refresh is paused until the connection is back.** Lists and open detail panels stop polling until the connection returns.

![External identity banner](images/shell-iam-external-banner.png)

When sign-in uses an external identity provider, Users, Groups, and My Account show an amber banner: **Identity is managed by an external provider. User and group administration is not available in the viewer.** The IAM group is hidden from the sidebar in that mode. My Account remains as its own item.

## Lists

Most resource pages are tables. They share one toolbar.

![List toolbar](images/shell-list-toolbar.png)

- **Search** filters the rows already loaded. It matches the text stored on each column, ignoring case. It does not match text that exists only inside a custom cell (a rendered link or a metric bar) unless that text is also the column value.
- **Drag YAML here or upload** accepts one `.yaml` or `.yml` file. See [YAML uploader](12-yaml-uploader.md).
- An empty table says **No records found**.
- These lists do not paginate. Events is the exception. It has its own pager.
- There is no row checkbox and no select all.
- A loading overlay covers the page while the first fetch is in progress. The message names the resource, for example **Fetching Registries**.

### Opening a detail panel

Click the blue name (or URL, on Registries). That opens a panel from the right. The rest of the row is not a click target, except on Events, where the whole row opens the panel.

Other pages can deep-link here. A blue name in a detail panel opens the target list in a workbench tab, and that list opens the matching panel. The address carries a query such as `agentId`, `microserviceId`, or `modelName`. You can paste the same query into the hash to reopen the panel later.

## Detail panel

The panel is a slide-over. A dim scrim covers the page. Click the scrim or ![Close icon](images/icons/close.svg) to close it.

Drag the left edge to resize it. The width stays between 320 pixels and the window width minus a margin. Some pages open wider. Edgelet node and microservice panels open around 750 pixels. Templates open around 900.

While the panel is open and the Controller is healthy, most panels refresh on the **Slideover Polling Interval** from Console Config. Message-bus rule panels and the topology-node panel do not poll.

Fields are label and value rows. A bold line is a section title. Some sections are nested tables. Blue underlined values are links. They open another workbench tab and, when the target page supports it, the detail panel for that resource.

### Header icons

Icons appear only when that page offers the action. Hover shows the name.

| Icon | Name | What it does |
| --- | --- | --- |
| ![Attach icon](images/icons/attach.svg) | Attach | Opens a dialog to link this resource to one or more Edgelet nodes. |
| ![Detach icon](images/icons/detach.svg) | Detach | Opens a dialog to unlink selected Edgelet nodes. |
| ![Terminal icon](images/icons/terminal.svg) | Terminal | Opens a shell. Edgelet nodes ask how to start the session first. Microservices open a shell directly when the container is running. |
| ![Logs icon](images/icons/logs.svg) | Logs | Opens **Configure Log Viewing**, then streams logs into the bottom drawer. |
| ![Provision Key icon](images/icons/provision-key.svg) | Provision Key | Shows the Edgelet node provisioning key and the commands to install it. |
| ![Clean icon](images/icons/clean.svg) | Clean | Asks you to confirm a prune of unused images and local AI artifacts on that Edgelet node. |
| ![Publish icon](images/icons/publish.svg) | Publish | Opens the template deploy form in the bottom drawer. |
| ![Edit icon](images/icons/edit.svg) | Edit | Opens the resource YAML in the bottom drawer. **Save** writes it back. |
| ![Version change icon](images/icons/version-change.svg) | Version change | Opens upgrade or rollback for an Edgelet node. |
| ![Start icon](images/icons/start.svg) | Start | Shown when the workload is stopped. Asks you to confirm, then starts it. |
| ![Stop icon](images/icons/stop.svg) | Stop | Shown when the workload is running or activated. Asks you to confirm, then stops it. |
| ![Restart icon](images/icons/restart.svg) | Restart | Asks you to confirm, then reboots an Edgelet node or rebuilds a microservice. On an application it stops the application, waits, and starts it again. |
| ![Delete icon](images/icons/delete.svg) | Delete | Asks you to confirm, then deletes the resource. |
| ![Close icon](images/icons/close.svg) | Close | Closes the panel. The close icon has no tooltip. |

Stop and Delete highlight red on hover. The others highlight with the console accent.

Each page chapter lists the icons that page actually shows and the exact confirm dialog.

## Bottom drawer

Shells, logs, YAML editors, and template deploy forms share one drawer at the bottom of the window. The page above shrinks so the drawer does not cover the list.

![Terminal drawer](images/shell-bottom-drawer-terminal.png)

![YAML drawer](images/shell-bottom-drawer-yaml.png)

- Each session is a tab inside the drawer. The visible shell tab owns the terminal size. Changing that tab's size updates the remote session.
- A YAML or deploy tab shows `*` after the title while it has unsaved edits.
- **Save** on a YAML tab submits the editor contents. **Save** on a deploy tab asks you to confirm, then deploys.
- Drag the top edge of the drawer to change its height.
- Closing the last session collapses the drawer.

Log viewing uses this same drawer. You choose tail length and follow mode in **Configure Log Viewing** before the stream starts. The drawer tab shows the connection status and the streamed lines.

![Log drawer](images/shell-bottom-drawer-logs.png)

The stream starts once the Edgelet connects, which can take a few seconds. Until then the tab says it is waiting for the connection. See [Nodes](03-nodes.md) and [Workloads](04-workloads.md) for the presets.

## Feedback

Actions report through toasts: success, warning, or error. A multi-resource YAML upload sends one toast per resource and a summary toast at the end.
