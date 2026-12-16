export enum StatusType {
  // Agent status
  UNKNOWN = "UNKNOWN",
  RUNNING = "RUNNING",
  STOPPED = "STOPPED",
  WAITING = "WAITING",
  WARNING = "WARNING",
  DEPROVISIONED = "DEPROVISIONED",
  ERROR = "ERROR",
  NOT_PROVISIONED = "NOT_PROVISIONED",
  OFFLINE = "OFFLINE",

  // Microservice status
  STARTED = "STARTED",
  PULLING = "PULLING",
  QUEUED = "QUEUED",
  STARTING = "STARTING",
  STOPPING = "STOPPING",

  // Exec status
  NORMAL = "NORMAL",
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  PENDING = "PENDING",

  // Security Status
  OK = "OK",
  NOT_OK = "NOT_OK",
}

/**
 * Status colours from the dds palette (tokens.css). Mid tones read on both the
 * dark and the light theme. Violet is reserved for Edge AI in dds, so no status
 * uses it. Green: running; blue: provisioning or in progress; amber: waiting or
 * warning; red: stopped or failed; neutral: unknown or offline.
 */
const DDS = {
  green: "#32A155", // green-500
  blue: "#188CEB", // blue-500
  amber: "#D79626", // amber-400
  amberDeep: "#B77B00", // amber-500
  red: "#E94740", // red-500
  redDeep: "#C92928", // red-600
  neutral: "#A0A5AC", // neutral-400
  neutralMid: "#848A92", // neutral-500
  neutralDeep: "#6B7078", // neutral-600
} as const;

export const StatusColor: Record<StatusType, string> = {
  // Edgelet statuses
  [StatusType.UNKNOWN]: DDS.neutral,
  [StatusType.RUNNING]: DDS.green,
  [StatusType.STOPPED]: DDS.red,
  [StatusType.WAITING]: DDS.amber,
  [StatusType.WARNING]: DDS.amberDeep,
  [StatusType.DEPROVISIONED]: DDS.neutralDeep,
  [StatusType.ERROR]: DDS.redDeep,
  [StatusType.NOT_PROVISIONED]: DDS.blue,
  [StatusType.OFFLINE]: DDS.neutralMid,

  // Microservice statuses
  [StatusType.STARTED]: DDS.green,
  [StatusType.PULLING]: DDS.blue,
  [StatusType.QUEUED]: DDS.blue,
  [StatusType.STARTING]: DDS.blue,
  [StatusType.STOPPING]: DDS.amber,

  // Exec statuses
  [StatusType.NORMAL]: DDS.green,
  [StatusType.ACTIVE]: DDS.green,
  [StatusType.INACTIVE]: DDS.red,
  [StatusType.PENDING]: DDS.amber,

  // Security statuses
  [StatusType.OK]: DDS.green,
  [StatusType.NOT_OK]: DDS.red,
};
