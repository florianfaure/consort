import { FileItem, FileList } from "@/registry/consort/components/file-upload";

/** Every state of a file: waiting, under way, up, and failed with a way to try again. */
export default function FileUploadStates() {
  return (
    <FileList aria-label="Files" className="w-full max-w-md">
      <FileItem name="assets.zip" progress={null} onRemove={() => {}} />
      <FileItem name="interview.mp4" progress={42} onRemove={() => {}} />
      <FileItem name="report.pdf" size={2_480_000} onRemove={() => {}} />
      <FileItem name="dune.png" size={860_000} thumbnail="/covers/dune.svg" onRemove={() => {}} />
      <FileItem
        name="budget.xlsx"
        error="The connection dropped. Try again."
        onRetry={() => {}}
        onRemove={() => {}}
      />
    </FileList>
  );
}
