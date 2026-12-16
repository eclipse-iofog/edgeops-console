import type { PlatformIconName } from "@/components/ui/PlatformIcon";

/** dds platform icon for each page that shows a PoT part or resource. */
export const ROUTE_ICONS: Partial<Record<string, PlatformIconName>> = {
  "/nodes/list": "edgelet-node",
  "/nodes/Map": "edgelet-node",
  "/nodes/mesh-graph": "router",
  "/Workloads/MicroservicesList": "microservice",
  "/Workloads/SystemMicroservicesList": "system-microservice",
  "/Workloads/ApplicationList": "application",
  "/Workloads/SystemApplicationList": "application",
  "/config/Registries": "registry",
  "/config/CatalogMicroservices": "microservice",
  "/config/Models": "model-catalog",
  "/config/Knowledge": "knowledge-catalog",
  "/config/AppTemplates": "application",
  "/config/MicroserviceTemplates": "microservice",
  "/config/ConfigMaps": "config-map",
  "/config/secret": "secret",
  "/config/certificates": "certificate",
  "/config/VolumeMounts": "volume",
  "/config/RuntimeClasses": "edgelet",
  "/config/services": "service",
  "/access-control/roles": "role",
  "/access-control/rolebindings": "role",
  "/access-control/serviceaccounts": "user",
  "/access-control/nats-account-rules": "nats",
  "/access-control/nats-user-rules": "nats",
  "/access-control/users": "user",
  "/access-control/groups": "user",
  "/messagebus/operators": "nats",
  "/messagebus/accounts": "nats",
  "/messagebus/users": "user",
};

/** Sidebar groups. */
export const GROUP_ICONS: Record<string, PlatformIconName> = {
  nodes: "edgelet-node",
  workloads: "application",
  config: "config-map",
  network: "service",
  messagebus: "nats",
  "access-control": "role",
  iam: "user",
};

/** Icon for a workbench path, ignoring any query string. */
export function routeIcon(path: string | null | undefined): PlatformIconName | undefined {
  if (!path) return undefined;
  return ROUTE_ICONS[path.split("?")[0]];
}
