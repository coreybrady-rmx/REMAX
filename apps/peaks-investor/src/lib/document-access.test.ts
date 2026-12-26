import assert from "node:assert/strict";
import test from "node:test";
import { documentDownloadAllowed, investorListedDocuments } from "./document-access.ts";

const privateProject = {
  id: "project-1",
  visibility: "private",
  approval: "draft",
};

const draftDocument = {
  visibility: "private",
  approval: "draft",
  project_id: "project-1",
};

test("a newly uploaded draft stays hidden from the assigned investor", () => {
  assert.equal(
    documentDownloadAllowed({
      document: draftDocument,
      project: privateProject,
      session: { sub: "investor-1", role: "investor" },
      hasGrant: true,
    }),
    false,
  );
});

test("an approved private document is available to the assigned investor", () => {
  assert.equal(
    documentDownloadAllowed({
      document: { ...draftDocument, approval: "approved" },
      project: privateProject,
      session: { sub: "investor-1", role: "investor" },
      hasGrant: true,
    }),
    true,
  );
});

test("an approved private document stays hidden from an investor without a grant", () => {
  assert.equal(
    documentDownloadAllowed({
      document: { ...draftDocument, approval: "approved" },
      project: privateProject,
      session: { sub: "investor-2", role: "investor" },
      hasGrant: false,
    }),
    false,
  );
});

test("the investor dashboard lists only approved documents", () => {
  const listed = investorListedDocuments([
    { id: "draft", approval: "draft" },
    { id: "ready", approval: "approved" },
  ]);
  assert.deepEqual(
    listed.map((document) => document.id),
    ["ready"],
  );
});
