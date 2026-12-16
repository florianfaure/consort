"use client";

import * as React from "react";
import {
  AlertCircleSolid,
  Close,
  CloudUpload,
  File as FileIcon,
  FileCode,
  FileImage,
  FileText,
  FileZip,
  Refresh,
} from "@neume-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Progress } from "@/registry/consort/components/progress";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { FieldButton } from "@/registry/consort/ui/field-button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The icons' size in the tiles, in px: Neume draws each size on its own grid. */
const ICON_SIZE = 20;
/** The dashes of the dropzone's edge, in px: pixel squares, 4 on and 4 off. */
const DASH = 4;
/** One step of the dashes marching while a file is over the zone, in ms. */
const MARCH_MS = 400;
/** The items gliding into the place of one that leaves. */
const GLIDE = { type: "spring", bounce: 0, duration: 0.3 } as const;

/** A file the dropzone turned down: not of a type it accepts, or larger than `maxSize`. */
export type FileRejection = { file: File; reason: "type" | "size" };

/**
 * Whether a file matches an `accept` list, as the file input reads it: extensions (`.pdf`), MIME
 * types (`image/png`) and families (`image/*`). Over the zone, a file shows its type but not its
 * name: what can't be told yet passes.
 */
function accepts(accept: string | undefined, type: string, name?: string) {
  if (!accept) return true;
  if (!type && name === undefined) return true;
  return accept.split(",").some((token) => {
    const rule = token.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return name === undefined || name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return type.toLowerCase().startsWith(rule.slice(0, -1));
    return type.toLowerCase() === rule;
  });
}

const hasFiles = (event: React.DragEvent) => event.dataTransfer.types.includes("Files");

export interface FileDropzoneProps extends Omit<
  React.ComponentProps<"div">,
  "onDrop" | "onDragEnter" | "onDragOver" | "onDragLeave"
> {
  /** The files it takes, as the file input's `accept`: `".pdf,image/*"`. Others are turned down. */
  accept?: string;
  /** Takes several files at once. Without it, only the first file dropped is taken. */
  multiple?: boolean;
  /** The largest file it takes, in bytes. Larger ones are turned down. */
  maxSize?: number;
  /** Takes no files, and dims. */
  disabled?: boolean;
  /**
   * Called with the files dropped or chosen: those it takes, and those it turned down with the
   * reason, so you can say why.
   */
  onFiles?: (accepted: File[], rejected: FileRejection[]) => void;
  /** A Neume icon in the tile, drawn at 20 px. A cloud with an arrow by default. */
  icon?: React.ReactElement;
}

/**
 * A place to drop files, or to press to choose them. Under the pointer it tints, with pixels
 * around the cursor; when a file is dragged over, the pixels follow it, the dashes of its edge
 * march in the ink, and the tile rises to meet it. A file it won't take turns the edge negative
 * before it is dropped, when its type tells.
 *
 * Its content says what to do: a `FileDropzoneTitle` and a `FileDropzoneDescription` under the
 * tile. Show the files below it in a `FileList`.
 */
export function FileDropzone({
  accept,
  multiple = false,
  maxSize,
  disabled = false,
  onFiles,
  icon = <CloudUpload />,
  className,
  children,
  onClick,
  onKeyDown,
  ...props
}: FileDropzoneProps) {
  const zone = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const edge = React.useRef<SVGRectElement>(null);
  // Entering a child fires a dragenter before the dragleave of its parent: count them.
  const depth = React.useRef(0);
  const [drag, setDrag] = React.useState<"none" | "accept" | "reject">("none");
  const reduceMotion = useReducedMotion();

  // The dashes march while a file it takes is over the zone.
  React.useEffect(() => {
    if (drag !== "accept" || reduceMotion || !edge.current) return;
    const march = edge.current.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -DASH * 2 }], {
      duration: MARCH_MS,
      iterations: Infinity,
    });
    return () => march.cancel();
  }, [drag, reduceMotion]);

  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const files = Array.from(list).slice(0, multiple ? undefined : 1);
    const accepted: File[] = [];
    const rejected: FileRejection[] = [];
    for (const file of files) {
      if (!accepts(accept, file.type, file.name)) rejected.push({ file, reason: "type" });
      else if (maxSize != null && file.size > maxSize) rejected.push({ file, reason: "size" });
      else accepted.push(file);
    }
    if (accepted.length || rejected.length) onFiles?.(accepted, rejected);
  };

  // A drag fires no pointer events: the PixelGlow is handed the dragged file's place instead.
  const glow = (type: "pointermove" | "pointerleave", event?: React.DragEvent) =>
    zone.current?.dispatchEvent(
      new PointerEvent(type, {
        clientX: event?.clientX,
        clientY: event?.clientY,
        pointerType: "mouse",
      }),
    );

  const leave = () => {
    depth.current = 0;
    setDrag("none");
    glow("pointerleave");
  };

  return (
    <>
      <div
        ref={zone}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        data-slot="file-dropzone"
        data-dragging={drag !== "none" ? "" : undefined}
        data-reject={drag === "reject" ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onClick={(event) => {
          onClick?.(event);
          if (!disabled && !event.defaultPrevented) input.current?.click();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (disabled || event.defaultPrevented) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            input.current?.click();
          }
        }}
        onDragEnter={(event) => {
          if (disabled || !hasFiles(event)) return;
          event.preventDefault();
          depth.current += 1;
          const items = Array.from(event.dataTransfer.items).filter((item) => item.kind === "file");
          // Turned down only when none of the files can be taken.
          const taken = items.length === 0 || items.some((item) => accepts(accept, item.type));
          setDrag(taken ? "accept" : "reject");
        }}
        onDragOver={(event) => {
          if (disabled || !hasFiles(event)) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
          glow("pointermove", event);
        }}
        onDragLeave={() => {
          if (depth.current === 0) return;
          depth.current -= 1;
          if (depth.current === 0) leave();
        }}
        onDrop={(event) => {
          if (disabled || !hasFiles(event)) return;
          event.preventDefault();
          leave();
          take(event.dataTransfer.files);
        }}
        className={cn(
          "group/dropzone relative isolate flex cursor-consort-pointer flex-col items-center rounded-consort-lg px-6 py-8 text-center text-sm text-consort-fg-muted select-none",
          "transition-colors duration-150 ease-consort-out",
          "hover:bg-consort-bg-subtle data-dragging:bg-consort-bg-muted",
          "data-reject:bg-consort-negative/5",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <PixelGlow strength={0.11} />
        {/* Drawn rather than a dashed border, so the dashes are square pixels and can march. */}
        <svg
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 size-full overflow-visible transition-colors duration-150",
            "text-[color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_50%)]",
            "group-hover/dropzone:text-consort-fg-subtle group-data-dragging/dropzone:text-consort-fg",
            "group-data-reject/dropzone:text-consort-fg-negative",
          )}
        >
          <rect
            ref={edge}
            x="0.5"
            y="0.5"
            fill="none"
            stroke="currentColor"
            strokeDasharray={`${DASH} ${DASH}`}
            style={{
              width: "calc(100% - 1px)",
              height: "calc(100% - 1px)",
              rx: "calc(var(--consort-radius-lg) - 0.5px)",
            }}
          />
        </svg>
        <span
          aria-hidden
          data-slot="file-dropzone-icon"
          className={cn(
            "mb-4 grid size-11 shrink-0 place-items-center rounded-consort-lg bg-consort-bg-muted text-consort-fg-muted",
            "transition-[translate,color,background-color] duration-300 ease-consort-out",
            // Rising to meet the file, as a sheet lifts off a pile.
            "group-data-dragging/dropzone:-translate-y-1 group-data-dragging/dropzone:text-consort-fg",
            // The zone takes the muted fill under a file: the tile steps a shade darker to stay.
            "group-data-dragging/dropzone:bg-[color-mix(in_oklch,var(--consort-bg-muted),var(--consort-fg)_6%)]",
            "group-data-reject/dropzone:translate-y-0 group-data-reject/dropzone:text-consort-fg-negative",
            "motion-reduce:translate-y-0!",
          )}
        >
          {React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })}
        </span>
        {children}
      </div>
      {/* Outside the zone, so the click it receives doesn't bubble back to it. */}
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
        className="hidden"
        onChange={(event) => {
          take(event.currentTarget.files);
          // Emptied, so the same file can be chosen again.
          event.currentTarget.value = "";
        }}
      />
    </>
  );
}

/** What to do, in a few words: "Choose files or drag them here". */
export function FileDropzoneTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="file-dropzone-title"
      className={cn("font-medium text-consort-fg", className)}
      {...props}
    />
  );
}

/** What it takes: the types, the largest size. */
export function FileDropzoneDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="file-dropzone-description"
      className={cn("mt-1 text-xs text-pretty text-consort-fg-muted", className)}
      {...props}
    />
  );
}

/** A file's size in the units people read: bytes, kB, MB or GB, by thousands. */
export function formatBytes(bytes: number) {
  if (bytes < 1000) return `${bytes} B`;
  const units = ["kB", "MB", "GB", "TB"];
  let value = bytes / 1000;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

/** The files, one under the other. One that leaves lets the others glide into its place. */
export function FileList({ className, children, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul data-slot="file-list" className={cn("relative flex flex-col gap-2", className)} {...props}>
      <AnimatePresence initial={false} mode="popLayout">
        {/* Keyed, so items written one by one, without keys, are told apart as they leave. */}
        {React.Children.toArray(children)}
      </AnimatePresence>
    </ul>
  );
}

/** The icon for a file, from its extension. */
function FileTypeIcon({ name }: { name: string }) {
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  if (/^(png|jpe?g|gif|webp|avif|svg|heic|bmp)$/.test(extension))
    return <FileImage size={ICON_SIZE} />;
  if (/^(zip|rar|7z|tar|gz)$/.test(extension)) return <FileZip size={ICON_SIZE} />;
  if (/^(js|jsx|ts|tsx|json|html|css|py|rb|go|rs|sh)$/.test(extension))
    return <FileCode size={ICON_SIZE} />;
  if (/^(pdf|txt|md|doc|docx|rtf|csv|xls|xlsx)$/.test(extension))
    return <FileText size={ICON_SIZE} />;
  return <FileIcon size={ICON_SIZE} />;
}

export interface FileItemProps extends Omit<
  React.ComponentProps<"li">,
  | "children"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
> {
  /** The file's name. Its extension picks the icon. */
  name: string;
  /** The file's size in bytes, shown once it is up. */
  size?: number;
  /**
   * How far its upload is, from 0 to 100: a bar and its value replace the size until it reaches
   * 100. `null` says it is under way without saying how far.
   */
  progress?: number | null;
  /** What went wrong, and how to put it right, in place of the size. */
  error?: React.ReactNode;
  /** A picture of the file, such as an image's object URL, in place of the icon. */
  thumbnail?: string;
  /** Shows a button that removes the file, or cancels its upload. */
  onRemove?: () => void;
  /** With an error, shows a button that tries again. */
  onRetry?: () => void;
}

/**
 * One file: an icon or a picture of it, its name, and under it its size, its upload's progress,
 * or what went wrong. It rises in with Consort's reveal and leaves still rising.
 */
export function FileItem({
  name,
  size,
  progress,
  error,
  thumbnail,
  onRemove,
  onRetry,
  className,
  ...props
}: FileItemProps) {
  const reduceMotion = useReducedMotion();
  const state =
    error != null
      ? "error"
      : progress === null || (progress !== undefined && progress < 100)
        ? "uploading"
        : "done";

  return (
    <motion.li
      layout="position"
      data-slot="file-item"
      data-state={state}
      initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
      animate={
        reduceMotion
          ? { opacity: 1, transition: { duration: 0.15 } }
          : { ...reveal.shown, transition: REVEAL.enter }
      }
      exit={
        reduceMotion
          ? { opacity: 0, transition: { duration: 0.1 } }
          : { ...reveal.gone, transition: REVEAL.exit }
      }
      transition={{ layout: reduceMotion ? { duration: 0 } : GLIDE }}
      className={cn(
        "flex items-center gap-3 rounded-consort-md bg-consort-bg p-2.5 pe-2 text-sm",
        "shadow-[0_0_0_1px_var(--consort-border)]",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        data-slot="file-item-icon"
        className={cn(
          "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-consort-sm bg-consort-bg-muted text-consort-fg-muted",
          state === "error" && "bg-consort-negative/10 text-consort-fg-negative",
          // A faint inner edge, so a light picture keeps its shape.
          thumbnail &&
            "after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_oklch(0_0_0/0.08)] dark:after:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]",
        )}
      >
        {thumbnail ? (
          <img src={thumbnail} alt="" className="size-full object-cover" />
        ) : (
          <FileTypeIcon name={name} />
        )}
      </span>

      <div className="min-w-0 flex-1">
        {state === "uploading" ? (
          // The name and the value across from it, the bar under them: the Progress's own layout.
          <Progress
            label={name}
            value={progress ?? null}
            aria-label={`Uploading ${name}`}
            className="gap-2.5"
          />
        ) : (
          <>
            <p className="truncate font-medium text-consort-fg">{name}</p>
            {state === "error" ? (
              <p
                role="alert"
                className="mt-0.5 flex items-start gap-1.5 text-xs leading-4 text-consort-fg-negative"
              >
                {/* Level with the first line: 12 px in a 16 px line. */}
                <AlertCircleSolid size={12} aria-hidden className="mt-0.5 shrink-0" />
                <span className="min-w-0">{error}</span>
              </p>
            ) : (
              size != null && (
                <p className="mt-0.5 font-consort-accent text-xs leading-4 text-consort-fg-muted tabular-nums">
                  {formatBytes(size)}
                </p>
              )
            )}
          </>
        )}
      </div>

      {(onRemove || (onRetry && state === "error")) && (
        <div className="flex shrink-0 items-center">
          {onRetry && state === "error" && (
            <FieldButton aria-label={`Retry ${name}`} onClick={onRetry}>
              <Refresh />
            </FieldButton>
          )}
          {onRemove && (
            <FieldButton
              aria-label={state === "uploading" ? `Cancel ${name}` : `Remove ${name}`}
              onClick={onRemove}
            >
              <Close />
            </FieldButton>
          )}
        </div>
      )}
    </motion.li>
  );
}
