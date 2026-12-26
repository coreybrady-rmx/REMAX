export type DocumentAccessInput = {
  document: {
    visibility: string;
    approval: string;
    project_id: string | null;
  };
  project:
    | {
        id: string;
        visibility: string;
        approval: string;
      }
    | undefined;
  session: {
    sub: string;
    role: string;
  } | null;
  hasGrant: boolean;
};

/** Investors can download a project document only after it is approved. */
export function documentDownloadAllowed(input: DocumentAccessInput): boolean {
  if (!input.document.project_id || !input.project) return false;
  const published =
    input.document.visibility === "public" &&
    input.document.approval === "approved" &&
    input.project.visibility === "public" &&
    input.project.approval === "approved";
  if (published) return true;
  if (!input.session) return false;
  if (input.session.role === "admin") return true;
  return input.document.approval === "approved" && input.hasGrant;
}

export function investorListedDocuments<T extends { approval: string }>(documents: T[]): T[] {
  return documents.filter((document) => document.approval === "approved");
}
