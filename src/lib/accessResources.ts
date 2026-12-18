export type ResourceId =
  | "cv-swe"
  | "cv-ict"
  | "contact-direct"
  | "demo-reporting"
  | "demo-fintech"
  | "demo-ai-gateway"
  | "demo-netops"
  | "demo-cms"
  | "cert-opswat-icip"
  | "cert-cisco-networking"
  | "cert-cisco-hw"
  | "cert-icta"
  | "cert-isc2-d3"
  | "cert-isc2-d2"
  | "cert-gads"
  | "cert-365-excel";

export interface ResourceSpec {
  id: ResourceId;
  label: string;
  kind: "cv" | "cert" | "demo" | "contact";
  pdfFilename?: string;
  badgeFilename?: string;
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
  "contact-direct": {
    id: "contact-direct",
    label: "Direct Recruiter Contact & Email",
    kind: "contact",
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
  "cert-opswat-icip": {
    id: "cert-opswat-icip",
    label: "OPSWAT ICIP Certificate & Verification",
    kind: "cert",
    badgeFilename: "opswat-icip.webp",
    downloadName: "OPSWAT_ICIP_Certificate.webp",
  },
  "cert-cisco-networking": {
    id: "cert-cisco-networking",
    label: "Cisco Networking Basics Badge & Verification",
    kind: "cert",
    badgeFilename: "cisco-networking-basics.webp",
    downloadName: "Cisco_Networking_Basics_Badge.webp",
  },
  "cert-cisco-hw": {
    id: "cert-cisco-hw",
    label: "Cisco Computer Hardware Basics Certificate",
    kind: "cert",
    badgeFilename: "cisco-hw-basics.webp",
    downloadName: "Cisco_Computer_Hardware_Basics.webp",
  },
  "cert-icta": {
    id: "cert-icta",
    label: "ICT Authority Registered ICT Graduate Certificate",
    kind: "cert",
    badgeFilename: "icta-registered.webp",
    downloadName: "ICTA_Registration_Certificate.webp",
  },
  "cert-isc2-d3": {
    id: "cert-isc2-d3",
    label: "ISC2 CC Domain 3 (Access Control) Certificate",
    kind: "cert",
    badgeFilename: "isc2-cc-domain3.webp",
    downloadName: "ISC2_CC_Domain3_Certificate.webp",
  },
  "cert-isc2-d2": {
    id: "cert-isc2-d2",
    label: "ISC2 CC Domain 2 (Incident Response & BCDR) Certificate",
    kind: "cert",
    badgeFilename: "isc2-cc-domain2.webp",
    downloadName: "ISC2_CC_Domain2_Certificate.webp",
  },
  "cert-gads": {
    id: "cert-gads",
    label: "Google Cloud Computing (GADS) Certificate",
    kind: "cert",
    badgeFilename: "google-gads-cloud.webp",
    downloadName: "Google_Cloud_GADS_Certificate.webp",
  },
  "cert-365-excel": {
    id: "cert-365-excel",
    label: "365 DataScience Introduction to Excel Certificate",
    kind: "cert",
    badgeFilename: "365-excel-data.webp",
    downloadName: "365_DataScience_Excel_Certificate.webp",
  },
};
