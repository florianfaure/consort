import type { Playground } from "@/registry/examples/types";

export const fileUploadPlayground: Playground = {
  knobs: [
    {
      key: "multiple",
      label: "Multiple",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
      ],
    },
    {
      key: "state",
      label: "State",
      options: [
        { value: "default", label: "Default" },
        { value: "disabled", label: "Disabled" },
      ],
    },
  ],
  defaults: { multiple: "on", state: "default" },
  code(state) {
    const multiple = state.multiple === "on";
    const props = [
      `accept="image/*,.pdf"`,
      multiple && "multiple",
      "maxSize={5_000_000}",
      state.state === "disabled" && "disabled",
      "onFiles={(accepted, rejected) => upload(accepted, rejected)}",
    ].filter(Boolean);
    return `import {
  FileDropzone,
  FileDropzoneDescription,
  FileDropzoneTitle,
  FileItem,
  FileList,
} from "@/components/file-upload";

<FileDropzone
  ${props.join("\n  ")}
>
  <FileDropzoneTitle>${multiple ? "Choose files or drag them here" : "Choose a file or drag it here"}</FileDropzoneTitle>
  <FileDropzoneDescription>Images or PDFs, up to 5 MB each.</FileDropzoneDescription>
</FileDropzone>
<FileList aria-label="Uploaded files">
  {uploads.map((upload) => (
    <FileItem
      key={upload.id}
      name={upload.name}
      size={upload.size}
      progress={upload.progress}
      error={upload.error}
      thumbnail={upload.thumbnail}
      onRemove={() => remove(upload.id)}
    />
  ))}
</FileList>`;
  },
};
