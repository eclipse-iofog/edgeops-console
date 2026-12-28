---
title: Configuration
description: EdgeOps Console pages for config maps, secrets, certificates, volume mounts, and runtime classes.
audience: operator
---

# Configuration

These pages are the rest of the Config group: data the cluster stores, and the runtime classes Edgelet nodes can run. Every list has Search and the YAML dropzone. Click the name to open the detail panel. There is no Create button. Upload YAML to add a record.

| Page | Sidebar title | Address | Page heading | Deep link |
| --- | --- | --- | --- | --- |
| Config Maps | Config Maps | `/#/config/ConfigMaps` | Config Maps List | `configMapName` |
| Secrets | Secrets | `/#/config/secret` | Secrets | `secretName` |
| Certificates | Certificates | `/#/config/certificates` | Certificates | `name` |
| Volume Mounts | Volume Mounts | `/#/config/VolumeMounts` | Volume Mount List | `volumeMountName` |
| Runtime Classes | Runtime Classes | `/#/config/RuntimeClasses` | Runtime Classes | `runtimeClassName` |

Volume mounts, models, knowledge, and runtime classes share the attach pattern. The detail panel lists **Linked Edgelets**, and ![Attach icon](images/icons/attach.svg) **Attach** / ![Detach icon](images/icons/detach.svg) **Detach** change that list.

## Config Maps

![Config maps](images/config-configmaps.png)

Named configuration documents. Volume mounts can project a config map onto an Edgelet node, and microservices can consume that mount. How a config map is declared: [Config, secrets, and volumes](https://docs.datasance.com/get-started/workloads/config).

| Column | What it shows |
| --- | --- |
| Name | Config map name. Click to open the detail panel. |
| immutable | `true` or `false` |

### Config map detail panel

![Config map detail](images/config-configmap-slideover.png)

| Icon | Name | What happens |
| --- | --- | --- |
| ![Edit icon](images/icons/edit.svg) | Edit | Full config map YAML in the bottom drawer. Save updates the config map. |
| ![Delete icon](images/icons/delete.svg) | Delete | Deletes the config map. The confirm text warns about volume mounts and microservices that still reference it. |
| ![Close icon](images/icons/close.svg) | Close | Closes the panel. |

**Config Map Details:** **Name**, **Immutable**, **Use Vault**.

**Data:** one YAML editor per key. The key is the heading. After you edit a key, a pencil saves that key. ![Delete icon](images/icons/delete.svg) deletes that key. This is separate from the header pencil, which edits the whole config map.

There are no outbound links in this panel. Volume mounts link here.

## Secrets

![Secrets](images/config-secrets.png)

Cluster secrets, including TLS material. Volume mounts and certificates can reference them. See [Config, secrets, and volumes](https://docs.datasance.com/get-started/workloads/config).

| Column | What it shows |
| --- | --- |
| Name | Secret name. Click to open the detail panel. |
| type | Secret type |

### Secret detail panel

![Secret detail](images/config-secret-slideover.png)

| Icon | Name | What happens |
| --- | --- | --- |
| ![Edit icon](images/icons/edit.svg) | Edit | Secret YAML in the bottom drawer. |
| ![Delete icon](images/icons/delete.svg) | Delete | Warns about volume mounts, certificates, and microservices that reference the secret. |
| ![Close icon](images/icons/close.svg) | Close | Closes the panel. |

**Secret Details:** **Secret Name**, **Type**.

**Data:** each key is a value box. TLS secrets stay masked (reveal and copy). Other types are shown as plain text with the same controls.

## Certificates

![Certificates](images/config-certificates.png)

Certificates and certificate authorities. How a certificate is declared: [Certificates](https://docs.datasance.com/learn/config/certificates).

| Column | What it shows |
| --- | --- |
| Name | Certificate name. Click to open the detail panel. |
| isCA | Whether this record is a CA |
| ca name | Issuing CA |
| Is Expired | Expiry flag |

### Certificate detail panel

![Certificate detail](images/config-certificate-slideover.png)

| Icon | Name | What happens |
| --- | --- | --- |
| ![Delete icon](images/icons/delete.svg) | Delete | Deletes a certificate or a CA through the matching action. The message mentions volume mounts and the TLS secret. |
| ![Close icon](images/icons/close.svg) | Close | Closes the panel. |

There is no Edit icon. Existing certificates are not updated in place. To replace one, delete it and upload the new document. The uploader says this explicitly if you try to patch one. See [YAML uploader](12-yaml-uploader.md).

**Certificate Details:** **Certificate Name**, **Ca Name** (link to Certificates for that CA), **Is CA**, **Is Expired**, **Serial Number**, **Subject**, **Hosts**, **Valid From**, **Valid To**, **Days Remaining**.

**Data:** each material key, with reveal and copy.

## Volume Mounts

![Volume mounts](images/config-volume-mounts.png)

A volume mount binds a secret or a config map to Edgelet nodes so microservices on those nodes can mount it. See [Config, secrets, and volumes](https://docs.datasance.com/get-started/workloads/config).

| Column | What it shows |
| --- | --- |
| Name | Volume mount name. Click to open the detail panel. |
| Secret Name | Secret, when this mount carries a secret |
| ConfigMap Name | Config map, when this mount carries a config map |
| version | Version |

### Volume mount detail panel

![Volume mount detail](images/config-volume-mount-slideover.png)

| Icon | Name | What happens |
| --- | --- | --- |
| ![Attach icon](images/icons/attach.svg) | Attach | **Attach** plus the name. Pick Edgelet nodes. Toast **Volume Mount Attached**. |
| ![Detach icon](images/icons/detach.svg) | Detach | **Detach from** the name. Toast **Volume Mount Detached**. |
| ![Edit icon](images/icons/edit.svg) | Edit | Volume mount YAML. |
| ![Delete icon](images/icons/delete.svg) | Delete | Deletes the volume mount. |
| ![Close icon](images/icons/close.svg) | Close | Closes the panel. |

**Volume Mount Details:** **Name**, **Secret Name** (link to Secrets), **Config Map Name** (link to Config Maps), **uuid**, **Version**.

**Linked Edgelets** lists each attached Edgelet node as a link to Edgelet List, or **No Edgelets linked**.

The Edgelet node detail panel links back to this volume mount by name.

## Runtime Classes

![Runtime classes](images/config-runtime-classes.png)

A runtime class names a handler an Edgelet node can use. Microservices pin a runtime by this name. Attach is limited to Edgelet nodes whose container engine is Edgelet. How a runtime class is declared: [Runtime classes](https://docs.datasance.com/learn/config/runtime-classes).

| Column | What it shows |
| --- | --- |
| Name | Runtime class name. Click to open the detail panel. |
| Handler | Handler |

### Runtime class detail panel

![Runtime class detail](images/config-runtime-class-slideover.png)

| Icon | Name | What happens |
| --- | --- | --- |
| ![Attach icon](images/icons/attach.svg) | Attach | **Attach** plus the name. Toast **Runtime Class Attached**. |
| ![Detach icon](images/icons/detach.svg) | Detach | **Detach from** the name. Toast **Runtime Class Detached**. |
| ![Edit icon](images/icons/edit.svg) | Edit | Runtime class YAML. |
| ![Delete icon](images/icons/delete.svg) | Delete | Warns when microservices still pin this runtime. |
| ![Close icon](images/icons/close.svg) | Close | Closes the panel. |

**Runtime Class Details:** **Name**, **Handler**.

**Linked Edgelets** links each node to Edgelet List.

![Runtime class attach](images/config-runtime-class-attach.png)

In the attach list, an Edgelet node whose engine is not Edgelet is disabled and labeled with the node name, the engine, and **Runtime Classes attach to Edgelet only**.

The microservice **Runtime** field and the Edgelet node **Applied Runtime Classes** table both link back here.
