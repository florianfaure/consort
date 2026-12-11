"use client";

import * as React from "react";
import {
  FileDropzone,
  FileDropzoneDescription,
  FileDropzoneTitle,
  FileItem,
  FileList,
  type FileRejection,
} from "@/registry/consort/components/file-upload";
import type { PlaygroundState } from "@/registry/examples/types";

type Upload = {
  id: string;
  name: string;
  size: number;
  progress?: number;
  error?: string;
  thumbnail?: string;
};

const MAX_SIZE = 5_000_000;
const REASONS = {
  type: "Only images and PDFs. Export it as one of them.",
  size: "Over 5 MB. Choose a smaller file.",
};

const INITIAL: Upload[] = [
  { id: "brief", name: "brief.pdf", size: 1_240_000 },
  {
    id: "harbor",
    name: "harbor.png",
    size: 3_800_000,
    progress: 38,
    thumbnail: "/covers/harbor.svg",
  },
];

/** The uploads are pretend: each file fills at its own pace, then shows its size. */
export function FileUploadDemo({ state }: { state: PlaygroundState }) {
  const multiple = state.multiple === "on";
  const [uploads, setUploads] = React.useState<Upload[]>(multiple ? INITIAL : INITIAL.slice(0, 1));
  const next = React.useRef(0);

  // Each upload under way moves on a little, every 300 ms.
  const uploading = uploads.some((upload) => upload.progress !== undefined);
  React.useEffect(() => {
    if (!uploading) return;
    const tick = window.setInterval(() => {
      setUploads((current) =>
        current.map((upload) => {
          if (upload.progress === undefined) return upload;
          const progress = upload.progress + 4 + Math.random() * 12;
          return { ...upload, progress: progress >= 100 ? undefined : progress };
        }),
      );
    }, 300);
    return () => window.clearInterval(tick);
  }, [uploading]);

  const add = (accepted: File[], rejected: FileRejection[]) => {
    const added: Upload[] = [
      ...accepted.map((file) => ({
        id: `file-${next.current++}`,
        name: file.name,
        size: file.size,
        progress: 0,
        thumbnail: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      })),
      ...rejected.map(({ file, reason }) => ({
        id: `file-${next.current++}`,
        name: file.name,
        size: file.size,
        error: REASONS[reason],
      })),
    ];
    // One file at a time: the new one takes the place of the last.
    setUploads((current) => (multiple ? [...current, ...added] : added.slice(0, 1)));
  };

  const remove = (upload: Upload) => {
    if (upload.thumbnail?.startsWith("blob:")) URL.revokeObjectURL(upload.thumbnail);
    setUploads((current) => current.filter((item) => item.id !== upload.id));
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <FileDropzone
        accept="image/*,.pdf"
        multiple={multiple}
        maxSize={MAX_SIZE}
        disabled={state.state === "disabled"}
        onFiles={add}
      >
        <FileDropzoneTitle>
          {multiple ? "Choose files or drag them here" : "Choose a file or drag it here"}
        </FileDropzoneTitle>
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
            onRemove={() => remove(upload)}
          />
        ))}
      </FileList>
    </div>
  );
}
