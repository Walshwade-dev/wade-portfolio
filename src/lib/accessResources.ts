export type ResourceId =
  | "cv-swe"
  | "cv-ict"
  | "demo-reporting"
  | "demo-fintech"
  | "demo-ai-gateway"
  | "demo-netops"
  | "demo-cms";

export interface ResourceSpec {
  id: ResourceId;
  label: string;
  kind: "cv" | "demo";
  pdfFilename?: string;
  downloadName?: string;
  envUrlKey?: "PRIVATE_CV_SWE_URL" | "PRIVATE_CV_ICT_URL";
}

export const ACCESS_RESOURCES: Record<ResourceId, ResourceSpec> = {
  "cv-swe": {
    id: "cv-swe",
    label: "Software & Systems Engineer CV",
    kind: "cv",
    pdfFilename: "software-engineer.pdf",
    downloadName: "Walshwade_K_Software_Engineer_CV.pdf",
    envUrlKey: "PRIVATE_CV_SWE_URL",
  },
  "cv-ict": {
    id: "cv-ict",
    label: "ICT Infrastructure & NetOps CV",
    kind: "cv",
    pdfFilename: "ict-netops.pdf",
    downloadName: "Walshwade_K_ICT_NetOps_CV.pdf",
    envUrlKey: "PRIVATE_CV_ICT_URL",
  },
  "demo-reporting": {
    id: "demo-reporting",
    label: "Automated Telemetry & Compliance Reporting Platform — Private Demo",
    kind: "demo",
  },
  "demo-fintech": {
    id: "demo-fintech",
    label: "Offline-Resilient Wholesale POS & Mobile Money Ledger — Private Demo",
    kind: "demo",
  },
  "demo-ai-gateway": {
    id: "demo-ai-gateway",
    label: "Zero-Trust AI Code-Review Gateway — Private Demo",
    kind: "demo",
  },
  "demo-netops": {
    id: "demo-netops",
    label: "Agentless Network & Endpoint Operations — Private Demo",
    kind: "demo",
  },
  "demo-cms": {
    id: "demo-cms",
    label: "Database-Backed Content Management Platform — Private Demo",
    kind: "demo",
  },
};
