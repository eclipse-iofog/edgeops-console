---
title: YAML uploader
description: How the EdgeOps Console YAML dropzone creates and updates resources, and how the pencil editor differs from upload.
audience: operator
---

# YAML uploader

The dropzone is how you create and update most resources. It deploys the file. It does not open a preview.

**Drag YAML here or upload** sits on the resource lists. These are Edgelet nodes, all four workload lists, every Config page except Console Config, Services, Access Control, NATS accounts, and NATS users. Operators has the dropzone without a table. Overview, the map, Mesh Graph, Events, Users, Groups, and My Account do not.

![Dropzone](images/yaml-dropzone.png)

## Adding a file

- Drop one file on the dashed box, or click the box and pick a file.
- The name must end in `.yaml` or `.yml`. Anything else raises *Only YAML files are allowed*.
- If you drop several files, the console takes the first one.
- A multi-document file is one file with several YAML documents separated by `---`. That is the way to deploy a set of resources together.

<!-- docs-lint-disable-next-line N1 -->
Upload accepts both API groups, `datasance.com/v3` and `iofog.org/v3`. When the console generates YAML, it writes the group of its build flavour.

Field lists for each kind stay in Get started and Learn. This page only says which kinds the dropzone accepts.

## What the file may contain

Each document needs `kind`. These kinds are accepted:

| Kind | What it becomes |
| --- | --- |
| Agent | An Edgelet node |
| Secret | A secret |
| CertificateAuthority | A certificate authority |
| Certificate | A certificate |
| ConfigMap | A config map |
| VolumeMount | A volume mount |
| Role | A role |
| RoleBinding | A role binding |
| ServiceAccount | A service account |
| NatsAccountRule | A NATS account rule |
| NatsUserRule | A NATS user rule |
| Registry | A registry |
| Model | An AI model catalog entry |
| Knowledge | An AI knowledge catalog entry |
| RuntimeClass | A runtime class |
| CatalogItem | A catalog microservice |
| ApplicationTemplate | An application template |
| MicroserviceTemplate | A microservice template |
| Application | An application, including its microservices when they are inline |
| Microservice | One microservice |
| Service | A network service |

A document with a missing or unknown kind is skipped and reported. The rest of the file still deploys.

Where those objects are declared:

- [Edgelet nodes](https://docs.datasance.com/get-started/edgelet-nodes/introduction) (`kind: Agent`)
- [Applications and microservices](https://docs.datasance.com/get-started/workloads/applications)
- [Templates](https://docs.datasance.com/get-started/workloads/templates)
- [Registries and catalog](https://docs.datasance.com/get-started/workloads/registries)
- [Models and knowledge](https://docs.datasance.com/get-started/workloads/models-and-knowledge)
- [Config, secrets, and volumes](https://docs.datasance.com/get-started/workloads/config)
- [Certificates](https://docs.datasance.com/learn/config/certificates)
- [Runtime classes](https://docs.datasance.com/learn/config/runtime-classes)
- [Services](https://docs.datasance.com/learn/network/services)
- [Roles](https://docs.datasance.com/learn/access-control/roles), [role bindings](https://docs.datasance.com/learn/access-control/role-bindings), and [service accounts](https://docs.datasance.com/learn/access-control/service-accounts)
- [NATS account rules](https://docs.datasance.com/learn/message-bus/account-rules) and [NATS user rules](https://docs.datasance.com/learn/message-bus/user-rules)

### Order inside one file

Before anything is sent, documents are ordered so dependencies exist first:

1. Agent
2. Secret
3. CertificateAuthority
4. Certificate
5. ConfigMap
6. VolumeMount
7. Role
8. RoleBinding
9. ServiceAccount
10. NatsAccountRule
11. NatsUserRule
12. Registry
13. Model
14. Knowledge
15. RuntimeClass
16. CatalogItem
17. ApplicationTemplate
18. MicroserviceTemplate
19. Application
20. Microservice
21. Service

You can write the file in any order. The uploader sorts it.

## What happens after you drop the file

There is no review step. The console parses the file, then creates or updates each resource.

1. Parse errors appear as error toasts, one per problem.
2. If nothing in the file is valid, the toast is **No valid resources found in YAML file**.
3. Each valid resource is checked. If it already exists, the console updates it. If it does not, the console creates it.
4. Each resource gets its own toast. A failure names the kind and the identifier.
5. A summary toast closes the upload: **Successfully deployed** a count of resources, or **Deployed** a count **failed** for the rest.
6. The list you uploaded from refreshes when that kind is one it shows. Other kinds in the same file still deploy. Their pages pick them up when you open them or when their poll runs.

A few kinds have extra rules:

| Kind | Rule |
| --- | --- |
| Certificate, CertificateAuthority | An existing certificate is not patched. The toast tells you to delete it and upload again. |
| Registry | A document with an id updates that registry. A document without an id creates one. |
| Agent | An existing Edgelet node is matched by name and updated. |
| Application | A new document creates the application. An existing name is updated. On System Application List, a new application is created as a system application. Saving from the pencil is narrower than upload. The editor applies application-level fields and does not push microservice changes that you typed into that same YAML. |
| Microservice | Creates or updates that microservice. On a system microservice, the pencil updates the system microservice. |
| Service | Create and update both leave hub provisioning running. The service panel **Sync now** repeats that setup later. |
| Model | When the registry is Hugging Face, the file list is part of the spec. |
| Knowledge | Format text outside the known set is stored as unknown. An empty format is omitted. |

Identity users and groups are not YAML kinds. Create them from the dialogs on [Identity and sign-in](10-identity.md).

## Editing YAML from a detail panel

The dropzone is for files. The pencil on a detail panel is for one resource you are already looking at.

**Edit** opens a tab in the [bottom drawer](01-console-shell.md#bottom-drawer):

| Where you clicked Edit | Tab title |
| --- | --- |
| Edgelet node | `Edgelet config YAML:` plus the name |
| Application | `Application YAML:` plus the name |
| System application | `System Application YAML:` plus the name |
| Microservice | `Microservice YAML:` plus the application and name |
| System microservice | `System Microservice YAML:` plus the application and name |
| Any config or access-control resource | That resource YAML |

The editor is a YAML text area. The tab title grows a `*` when the text differs from what was loaded. **Save** submits it. Parse and API errors come back as toasts. A successful save clears the dirty mark.

Application save asks you to confirm first, because that save does not apply microservice edits embedded in the application document. Upload the application file when those microservice changes should go out.

Certificates have no pencil. Replace them by deleting the certificate and uploading a new file.

## Deploying a template

Templates use **Publish**, not the dropzone. Publish opens a form, not the raw YAML. See [Catalog and templates](05-catalog-and-templates.md).

| Template | Drawer tab | You fill in |
| --- | --- | --- |
| Application template | `Application Template Form:` plus the name | Application name and the template variables |
| Microservice template | `Microservice Template Form:` plus the name | Instance name, application, Edgelet node, and the template variables |

The drawer title is **Editing Deploy an application from** the template name **Template**, or **Editing Deploy a microservice from** the template name **Template**.

Variable rows:

- An Edgelet node variable is **Select an Edgelet**.
- An application variable on a microservice template is **Select an application**.
- A boolean is **Select**, **true**, or **false**.
- A locked variable reads **Variable** plus the key **is not configurable**.

The form must be valid before deploy. An application template needs an application name. A microservice template needs an instance name, an application, and an Edgelet node.

**Save** opens **Deploy** plus the name. The message asks you to deploy the application or the microservice from that template. **Cancel** returns to the form. **Deploy** runs it.

Success toasts: **Application deployed!** or **Microservice deployed!**.

Uploading an `ApplicationTemplate` or `MicroserviceTemplate` document updates the template itself. It does not deploy an instance. Use **Publish** on the template detail panel to deploy.
