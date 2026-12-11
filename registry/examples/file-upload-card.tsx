"use client";

import * as React from "react";
import {
  FileDropzone,
  FileDropzoneDescription,
  FileDropzoneTitle,
  FileItem,
  FileList,
} from "@/registry/consort/components/file-upload";
import { Button } from "@/registry/consort/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";

type Chosen = { name: string; size: number; error?: string };

/**
 * One file at a time, in a Card: the dropzone gives way to the file once it is chosen, and the
 * import waits for a file it can read.
 */
export default function FileUploadCard() {
  const [file, setFile] = React.useState<Chosen | null>(null);

  return (
    <Card render={<section />} aria-labelledby="import-title" className="w-full max-w-md">
      <CardHeader>
        <CardTitle id="import-title">Import contacts</CardTitle>
        <CardDescription>A CSV file with a name and an email on each line.</CardDescription>
      </CardHeader>
      <CardContent>
        {file ? (
          <FileList aria-label="File to import">
            <FileItem
              name={file.name}
              size={file.size}
              error={file.error}
              onRemove={() => setFile(null)}
            />
          </FileList>
        ) : (
          <FileDropzone
            accept=".csv,text/csv"
            maxSize={10_000_000}
            onFiles={([accepted], [rejected]) => {
              if (accepted) setFile({ name: accepted.name, size: accepted.size });
              else if (rejected)
                setFile({
                  name: rejected.file.name,
                  size: rejected.file.size,
                  error:
                    rejected.reason === "size"
                      ? "Over 10 MB. Split it into smaller files."
                      : "Not a CSV file. Export your contacts as CSV.",
                });
            }}
            className="py-6"
          >
            <FileDropzoneTitle>Choose a CSV file or drag it here</FileDropzoneTitle>
            <FileDropzoneDescription>Up to 10 MB.</FileDropzoneDescription>
          </FileDropzone>
        )}
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="ghost" onClick={() => setFile(null)}>
          Cancel
        </Button>
        <Button variant="primary" disabled={!file || !!file.error}>
          Import
        </Button>
      </CardFooter>
    </Card>
  );
}
