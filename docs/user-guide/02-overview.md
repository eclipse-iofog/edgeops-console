---
title: Overview
description: The EdgeOps Console home page, with cluster health cards and charts for controllers, Edgelets, and microservices.
audience: operator
---

# Overview

**Sidebar:** Overview

**Address:** `/#/dashboard`

Overview is the home page. It summarizes the cluster. The cards and charts do not open other pages. Use the sidebar when you want a list or a detail panel.

![Overview header](images/overview-header.png)

The header stays pinned while you scroll. It shows **Overview**, the line **Live view of Edgelets, microservices and platform health**, and **Last updated** with the clock from the moment the page rendered.

## Metric cards

![Metric cards](images/overview-metric-cards.png)

| Card | What the large number is | Secondary line |
| --- | --- | --- |
| Cluster controllers | How many controllers are reported | `{n} running` (controllers marked active). Hidden when the Controller does not send this data. |
| Edgelets | Edgelet nodes known to the console | `{n} running` (daemon status Running) |
| Microservices | Microservices on user applications | `{n} running` |
| System microservices | Microservices on system applications | `{n} running` |
| Overall health | Percent of those three groups that are running | No secondary count |

Overall health is running Edgelet nodes, plus running user microservices, plus running system microservices, divided by the totals of those three groups.

## Cluster controllers

![Cluster controllers](images/overview-cluster-controllers.png)

Shown only when controller status is present. Each controller is marked **Active**, **Standby**, or **Stale**, with heartbeat information. This section is a status view. It does not open a detail panel.

## Edgelets

![Edgelet charts](images/overview-compute-nodes.png)

Section title **Edgelets**, subtitle **Edgelet status and resource use**. A **Total Edgelets** count sits with the section.

- Status chips count Edgelet nodes in each daemon status.
- **Edgelets by status** is a donut. The center repeats **Total Edgelets**. The legend is the status names.
- **Resource Utilization** is a bubble chart of CPU against memory use. Hover a bubble for the Edgelet name, status, CPU, memory, and disk.

If the cluster has no Edgelets, the section says **No Edgelets found**.

## Microservices

![Microservice charts](images/overview-microservices.png)

The user-microservice section uses the same two charts. The donut center says **Total Services**. The subtitle is **Application microservices monitoring**. A bubble tooltip includes **Application** and **Edge node** plus status, CPU, and memory.

<!-- docs-lint-disable-next-line R2 -->
Empty copy: **No microservices found**.

## System microservices

![System microservice charts](images/overview-system-microservices.png)

Same layout as the user microservice charts, for system workloads. Empty copy: **No system microservices found**.

Lists for these resources live under [Workloads](04-workloads.md) and [Nodes](03-nodes.md). Overview does not deep-link into them.
