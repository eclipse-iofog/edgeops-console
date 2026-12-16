import React from "react";

interface BadgeListProps {
  items: string[] | string | undefined | null;
  emptyLabel?: string;
  className?: string;
}

/** Controller may return JSON-stringified arrays (e.g. agent availableRuntimes). */
function normalizeBadgeItems(
  items: string[] | string | undefined | null,
): string[] {
  if (items == null || items === "") {
    return [];
  }
  if (Array.isArray(items)) {
    return items.map(String);
  }
  if (typeof items === "string") {
    const trimmed = items.trim();
    if (!trimmed) {
      return [];
    }
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.map(String) : [trimmed];
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  return [];
}

/**
 * Display an array of items as badges
 */
export const BadgeList: React.FC<BadgeListProps> = ({
  items,
  emptyLabel = "(all)",
  className = "",
}) => {
  const normalizedItems = normalizeBadgeItems(items);

  if (normalizedItems.length === 0) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-ds-surface-raised text-ds-text-muted ${className}`}
      >
        {emptyLabel}
      </span>
    );
  }

  // Handle empty string in array (means "core" API group)
  const displayItems = normalizedItems.map((item) =>
    item === "" ? "core" : item,
  );

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {displayItems.map((item, index) => (
        <span
          key={index}
          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-ds-info-bg text-ds-info border border-ds-info/40"
        >
          {item}
        </span>
      ))}
    </div>
  );
};

interface VerbBadgeProps {
  verb: string;
}

/**
 * Display a verb with color coding
 */
export const VerbBadge: React.FC<VerbBadgeProps> = ({ verb }) => {
  const getVerbColor = (v: string) => {
    const lowerVerb = v.toLowerCase();
    if (lowerVerb === "*") {
      return "bg-ds-edge-ai-bg text-ds-edge-ai border-ds-edge-ai/40";
    }
    if (["get", "list"].includes(lowerVerb)) {
      return "bg-ds-success-bg text-ds-success border-ds-success/40";
    }
    if (["create", "update", "patch"].includes(lowerVerb)) {
      return "bg-ds-warning-bg text-ds-warning border-ds-warning/40";
    }
    if (lowerVerb === "delete") {
      return "bg-ds-error-bg text-ds-error border-ds-error/40";
    }
    return "bg-ds-surface-raised text-ds-text-muted border-ds-border-strong";
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getVerbColor(verb)}`}
    >
      {verb}
    </span>
  );
};

interface VerbListProps {
  verbs: string[] | undefined;
  emptyLabel?: string;
  className?: string;
}

/**
 * Display an array of verbs as color-coded badges
 */
export const VerbList: React.FC<VerbListProps> = ({
  verbs,
  emptyLabel = "(all verbs)",
  className = "",
}) => {
  if (!verbs || verbs.length === 0) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-ds-surface-raised text-ds-text-muted ${className}`}
      >
        {emptyLabel}
      </span>
    );
  }

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {verbs.map((verb, index) => (
        <VerbBadge key={index} verb={verb} />
      ))}
    </div>
  );
};

interface ResourceListProps {
  resources: string[] | undefined;
  emptyLabel?: string;
  className?: string;
  maxItems?: number;
}

/**
 * Display an array of resources as badges with truncation support
 */
export const ResourceList: React.FC<ResourceListProps> = ({
  resources,
  emptyLabel = "(all resources)",
  className = "",
  maxItems,
}) => {
  if (!resources || resources.length === 0) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-ds-surface-raised text-ds-text-muted ${className}`}
      >
        {emptyLabel}
      </span>
    );
  }

  const displayResources = maxItems ? resources.slice(0, maxItems) : resources;
  const remainingCount = maxItems ? resources.length - maxItems : 0;

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {displayResources.map((resource, index) => (
        <span
          key={index}
          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-ds-info-bg text-ds-info border border-ds-info/40 max-w-xs truncate"
          title={resource}
        >
          {resource}
        </span>
      ))}
      {remainingCount > 0 && (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-ds-surface-raised text-ds-text-muted">
          +{remainingCount} more
        </span>
      )}
    </div>
  );
};

interface SubjectBadgeProps {
  subject: {
    kind: string;
    name: string;
    apiGroup?: string;
  };
}

/**
 * Display a subject (User, Group, or ServiceAccount) as a badge
 */
export const SubjectBadge: React.FC<SubjectBadgeProps> = ({ subject }) => {
  const getSubjectColor = (kind: string) => {
    const lowerKind = kind.toLowerCase();
    if (lowerKind === "user") {
      return "bg-ds-accent/15 text-ds-accent-strong border-ds-accent/40";
    }
    if (lowerKind === "group") {
      return "bg-ds-accent/15 text-ds-accent-strong border-ds-accent/40";
    }
    if (lowerKind === "serviceaccount") {
      return "bg-ds-warning-bg text-ds-warning border-ds-warning/40";
    }
    return "bg-ds-surface-raised text-ds-text-muted border-ds-border-strong";
  };

  return (
    <div className="bg-ds-surface rounded-lg p-3 border border-ds-border">
      <div className="flex items-center gap-2 mb-2">
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getSubjectColor(subject.kind)}`}
        >
          {subject.kind}
        </span>
        <span className="text-sm font-medium text-ds-text">{subject.name}</span>
      </div>
      {subject.apiGroup && (
        <div className="text-xs text-ds-text-muted">
          API Group: {subject.apiGroup}
        </div>
      )}
    </div>
  );
};
