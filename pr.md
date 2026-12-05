# Pull Request

## Title
Improve Passing IN/Out documents and transaction management

## Summary

- Accept JPEG, PNG, GIF, WebP, and PDF attachments for handover and passing papers, with a 5MB per-file limit.
- Store new attachment bytes and content types in MySQL, and provide authenticated endpoints for retrieving documents. Keep compatibility with older disk-backed attachments that are still available.
- Open a selected movement's complete details and attachments in a scrollable modal, keeping the movement list in place. Support closing the modal with Escape or an outside click.
- Allow admins and store managers to delete an individual movement after confirmation. Enforce permissions in the API and refresh the list and result count after deletion.
- Update the Passing IN/Out API documentation for document retrieval and movement deletion.

## Verification

- [x] Server TypeScript build passes.
- [x] Passing IN/Out inline JavaScript parses successfully.
- [x] OpenAPI JSON parses successfully.
- [x] `git diff --check` passes.

## Test Plan

- [ ] Start the server and verify the database migration adds the document columns.
- [ ] Upload an image and a PDF, then verify both can be fetched and previewed from the movement list and details modal.
- [ ] Verify an existing disk-backed document still opens when its file is present.
- [ ] Verify the details modal closes with Escape and an outside click, and remains usable on a narrow viewport.
- [ ] Verify admins and store managers can delete a movement, while other roles are denied by the API.
- [ ] Verify deleting a movement removes it from the list, search results, and count.

## Generated Files

The IDE refreshed 19 tracked ZIP snapshots under `.trae-html-share-packages/apps/client/`. Review whether these generated archives should be included with the application changes.
