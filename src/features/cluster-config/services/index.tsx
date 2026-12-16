import React, { useCallback, useEffect, useMemo, useState } from "react";
import CustomDataTable from "@/components/ui/CustomDataTable";
import {
  ControllerContext,
  useResourceList,
  useResourceStore,
} from "@/app/providers";
import { FeedbackContext } from "@/app/providers";
import ResourceLink from "@/components/ui/ResourceLink";
import { useLocation } from "react-router-dom";
import SlideOver from "@/components/ui/SlideOver";
import { Copy as FileCopyIcon, Check as CheckIcon } from "lucide-react";
import CustomLoadingModal from "@/components/ui/CustomLoadingModal";
import UnsavedChangesModal from "@/components/ui/UnsavedChangesModal";
import { parseService } from "@/lib/yaml/parseServiceYaml";
import yaml from "js-yaml";
import { useTerminal } from "@/app/providers";
import { useUnifiedYamlUpload } from "../../../hooks/useUnifiedYamlUpload";
import { CANONICAL_DISPLAY_CONTROLLER_API_VERSION } from "@/lib/constants/constants";
import {
  isProvisioningPending,
  ProvisioningStatusBadge,
  ReconcileActionControl,
} from "@/lib/platformReconcile";

/** Tag chips for the services table. */
function renderTags(tags: any) {
  if (!tags) return "N/A";
  const tagArray = Array.isArray(tags) ? tags : [tags];
  if (tagArray.length === 0) return "N/A";

  return (
    <div className="flex flex-wrap gap-1">
      {tagArray.map((tag: string, index: number) => (
        <span
          key={index}
          className="inline-block bg-ds-brand text-ds-text-on-brand text-xs px-2 py-1 rounded"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function Services() {
  const { items: services, loading: listLoading } = useResourceList("services");
  const servicesStore = useResourceStore("services");
  const [detailFetching, setDetailFetching] = useState(false);
  const { request } = React.useContext(ControllerContext);
  const { pushFeedback } = React.useContext(FeedbackContext);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [reconciling, setReconciling] = useState(false);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const serviceName = params.get("name");
  const { addYamlSession } = useTerminal();

  const handleRowClick = (row: any) => {
    if (row.name) {
      fetchServicesItem(row.name);
    }
  };

  const handleCopyEndpoint = useCallback(async (endpoint: string) => {
    try {
      await navigator.clipboard.writeText(endpoint);
      setCopiedEndpoint(endpoint);
      setTimeout(() => setCopiedEndpoint(null), 1500);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }, []);

  const renderServiceEndpoint = useCallback(
    (endpoint: string) => {
      if (!endpoint || endpoint === "-") return <span>-</span>;

      return (
        <div className="flex items-center space-x-2">
          <span className="text-ds-link">{endpoint}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopyEndpoint(endpoint);
            }}
            className="text-ds-text-muted hover:text-ds-text"
            title={
              copiedEndpoint === endpoint ? "Copied!" : "Copy to clipboard"
            }
          >
            {copiedEndpoint === endpoint ? <CheckIcon /> : <FileCopyIcon />}
          </button>
        </div>
      );
    },
    [copiedEndpoint, handleCopyEndpoint],
  );

  useEffect(() => {
    if (serviceName && services) {
      const found = services.find(
        (service: any) => service.name === serviceName,
      );
      if (found) {
        handleRowClick(found);
        setIsOpen(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceName, services]);

  async function fetchServicesItem(serviceName: string) {
    try {
      setDetailFetching(true);
      const itemResponse = await request(`/api/v3/services/${serviceName}`);
      if (!itemResponse.ok) {
        pushFeedback({ message: itemResponse.message, type: "error" });
        setDetailFetching(false);
        return;
      }
      const responseItem = await itemResponse.json();
      setSelectedService(responseItem);
      setIsOpen(true);
      setDetailFetching(false);
    } catch (e: any) {
      pushFeedback({ message: e.message, type: "error" });
      setDetailFetching(false);
    }
  }

  const handleRefreshService = async () => {
    if (!selectedService?.name) return;
    try {
      const itemResponse = await request(
        `/api/v3/services/${selectedService.name}`,
      );
      if (itemResponse.ok) {
        const responseItem = await itemResponse.json();
        setSelectedService(responseItem);
      }
    } catch (e) {
      console.error("Error refreshing service data:", e);
    }
  };

  const handleReconcileService = useCallback(async () => {
    if (!selectedService?.name) return;
    setReconciling(true);
    try {
      const res = await request(
        `/api/v3/services/${selectedService.name}/reconcile`,
        { method: "POST" },
      );
      if (!res.ok) {
        pushFeedback({ message: res.message, type: "error" });
        return;
      }
      const service = await res.json();
      setSelectedService(service);
      pushFeedback({
        message: "Service reconcile triggered",
        type: "success",
      });
      await servicesStore.fetch({ silent: true });
    } catch (e: any) {
      pushFeedback({ message: e.message, type: "error", uuid: "error" });
    } finally {
      setReconciling(false);
    }
  }, [selectedService?.name, request, pushFeedback, servicesStore]);

  const provisioningStatus = selectedService?.provisioningStatus;

  const refreshFunctions = React.useMemo(() => {
    const map = new Map();
    map.set("Service", async () => {
      await servicesStore.fetch({ silent: true });
    });
    return map;
  }, [servicesStore]);

  const { processYamlFile: processUnifiedYaml } = useUnifiedYamlUpload({
    request,
    pushFeedback,
    refreshFunctions,
  });

  const handleEditYaml = () => {
    if (!selectedService) return;

    const spec: any = {
      type: selectedService.type,
      resource: selectedService.resource,
      defaultBridge: selectedService.defaultBridge,
      targetPort: selectedService.targetPort,
    };

    // Only include k8sType and servicePort if they are not null
    if (
      selectedService.k8sType !== null &&
      selectedService.k8sType !== undefined
    ) {
      spec.k8sType = selectedService.k8sType;
    }
    if (
      selectedService.servicePort !== null &&
      selectedService.servicePort !== undefined
    ) {
      spec.servicePort = selectedService.servicePort;
    }

    const yamlObj = {
      apiVersion: CANONICAL_DISPLAY_CONTROLLER_API_VERSION,
      kind: "Service",
      metadata: {
        name: selectedService.name,
        tags: Array.isArray(selectedService.tags)
          ? selectedService.tags
          : [selectedService.tags],
      },
      spec,
    };

    const yamlString = yaml.dump(yamlObj, {
      noRefs: true,
      indent: 2,
      lineWidth: -1,
    });

    addYamlSession({
      title: `Service YAML: ${selectedService.name}`,
      content: yamlString,
      isDirty: false,
      onSave: async (content: string) => {
        try {
          const parsedDoc = yaml.load(content);
          const [service, err] = await parseService(parsedDoc);

          if (err) {
            pushFeedback({ message: err, type: "error" });
            return;
          }

          await handleYamlUpdate(service, "PATCH");
        } catch (e: any) {
          pushFeedback({ message: e.message, type: "error", uuid: "error" });
        }
      },
    });
  };

  async function handleYamlUpdate(service: any, method?: string) {
    try {
      const name = service.name;

      const res = await request(
        `/api/v3/services${method === "PATCH" ? "/" + name : ""}`,
        {
          method: method,
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify(service),
        },
      );

      if (!res.ok) {
        pushFeedback({ message: res.message, type: "error" });
      } else {
        pushFeedback({
          message:
            method === "POST"
              ? `Service ${name} added — hub provisioning in progress`
              : `Service ${name} updated — hub provisioning in progress`,
          type: "success",
        });
        if (method === "PATCH" && name) {
          await fetchServicesItem(name);
        } else {
          await servicesStore.fetch({ silent: true });
        }
      }
    } catch (e: any) {
      pushFeedback({ message: e.message, type: "error", uuid: "error" });
    }
  }

  const handleDeleteService = async () => {
    try {
      if (!selectedService?.name) {
        pushFeedback({ message: "No service selected", type: "error" });
        return;
      }

      const res = await request(`/api/v3/services/${selectedService.name}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        pushFeedback({
          message: res.message,
          type: "error",
        });
      } else {
        pushFeedback({
          message: `Service ${selectedService.name} deleted`,
          type: "success",
        });
        setShowDeleteConfirmModal(false);
        setIsOpen(false);
        setSelectedService(null);
        await servicesStore.fetch({ silent: true });
      }
    } catch (e: any) {
      pushFeedback({ message: e.message, type: "error", uuid: "error" });
    }
  };

  const showLoadingModal = listLoading || detailFetching;

  const columns = [
    {
      key: "name",
      header: "Name",
      render: (row: any) => (
        <div
          className="cursor-pointer text-ds-link hover:underline"
          onClick={() => handleRowClick(row)}
        >
          {row.name}
        </div>
      ),
    },
    {
      key: "type",
      header: "type",
      render: (row: any) => <span>{row.type || "-"}</span>,
    },
    {
      key: "resource",
      header: "resource",
      render: (row: any) => <span>{row.resource || "-"}</span>,
    },
    {
      key: "targetPort",
      header: "Target Port",
      render: (row: any) => <span>{row.targetPort || "-"}</span>,
    },
    {
      key: "bridgePort",
      header: "Bridge Port",
      render: (row: any) => <span>{row.bridgePort || "-"}</span>,
    },
    {
      key: "defaultBridge",
      header: "Default Bridge",
      render: (row: any) => <span>{row.defaultBridge || "-"}</span>,
    },
    {
      key: "provisioningStatus",
      header: "status",
      render: (row: any) =>
        row.provisioningStatus ? (
          <ProvisioningStatusBadge status={row.provisioningStatus} />
        ) : (
          <span>-</span>
        ),
    },
  ];

  const slideOverFields = useMemo(
    () => [
      {
        label: "Service Details",
        render: () => "",
        isSectionHeader: true,
      },
      {
        label: "Name",
        render: (row: any) => row.name || "N/A",
      },
      {
        label: "Tags",
        render: (row: any) => renderTags(row.tags),
      },
      {
        label: "Type",
        render: (row: any) => row.type || "N/A",
      },
      {
        label: "Resource",
        render: (row: any) => {
          if (!row.resource)
            return <span className="text-ds-text-muted">N/A</span>;

          if (row.type === "agent") {
            return (
              <ResourceLink
                path="/nodes/list"
                query={{ agentId: row.resource }}
              >
                {row.resource}
              </ResourceLink>
            );
          } else if (row.type === "microservice") {
            return (
              <ResourceLink
                path="/Workloads/MicroservicesList"
                query={{ microserviceId: row.resource }}
              >
                {row.resource}
              </ResourceLink>
            );
          } else {
            return <span>{row.resource}</span>;
          }
        },
      },
      {
        label: "Target Port",
        render: (row: any) => row.targetPort || "N/A",
      },
      {
        label: "Bridge Port",
        render: (row: any) => row.bridgePort || "N/A",
      },
      {
        label: "Default Bridge",
        render: (row: any) => row.defaultBridge || "N/A",
      },
      {
        label: "K8s Type",
        render: (row: any) => row.k8sType || "N/A",
      },
      {
        label: "Service Endpoint",
        render: (row: any) => renderServiceEndpoint(row.serviceEndpoint),
      },
      {
        label: "Service Port",
        render: (row: any) => row.servicePort || "N/A",
      },
      {
        label: "Hub provisioning",
        render: () => "",
        isSectionHeader: true,
      },
      {
        label: "Manual sync",
        render: () => (
          <ReconcileActionControl
            onReconcile={handleReconcileService}
            spinning={isProvisioningPending(provisioningStatus)}
            reconciling={reconciling}
            title="Re-runs hub connector, listener, and Kubernetes service setup."
            label="Sync now"
          />
        ),
      },
      {
        label: "Hub status",
        render: (row: any) =>
          row.provisioningStatus ? (
            <ProvisioningStatusBadge status={row.provisioningStatus} />
          ) : (
            "N/A"
          ),
      },
      {
        label: "Provisioning Error",
        render: (row: any) => {
          if (!row.provisioningError) return "N/A";
          return (
            <span className="text-ds-error whitespace-pre-wrap break-words">
              {row.provisioningError}
            </span>
          );
        },
      },
    ],
    [
      provisioningStatus,
      reconciling,
      handleReconcileService,
      renderServiceEndpoint,
    ],
  );

  return (
    <>
      {showLoadingModal ? (
        <>
          <CustomLoadingModal
            open={true}
            message="Fetching Service Details"
            spinnerSize="lg"
            spinnerColor="text-ds-success"
            overlayOpacity={60}
          />
        </>
      ) : (
        <>
          <div className="bg-ds-bg text-ds-text p-4">
            <h1 className="text-2xl font-bold mb-4 text-ds-text border-b border-ds-border pb-2">
              Services
            </h1>

            <CustomDataTable
              columns={columns}
              data={services}
              getRowKey={(row: any) => row.id}
              uploadDropzone
              uploadFunction={processUnifiedYaml}
            />

            <SlideOver
              open={isOpen}
              onClose={() => setIsOpen(false)}
              onDelete={() => setShowDeleteConfirmModal(true)}
              onEditYaml={handleEditYaml}
              title={selectedService?.name || "Service Details"}
              data={selectedService}
              fields={slideOverFields}
              customWidth={600}
              enablePolling={true}
              onRefresh={handleRefreshService}
            />

            <UnsavedChangesModal
              open={showDeleteConfirmModal}
              onCancel={() => setShowDeleteConfirmModal(false)}
              onConfirm={handleDeleteService}
              title={`Deleting Service ${selectedService?.name}`}
              message={
                "This action will remove the network service from the system. This is not reversible."
              }
              cancelLabel={"Cancel"}
              confirmLabel={"Delete"}
            />
          </div>
        </>
      )}
    </>
  );
}

export default Services;
