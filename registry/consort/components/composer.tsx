"use client";

import * as React from "react";
import {
  ChevronDown,
  Close,
  File as FileIcon,
  Globe,
  Mic,
  Paperclip,
  Pause,
  Play,
  Record,
  Reply,
  Send,
  Smile,
  StopSolid,
  Trash,
} from "@neume-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/consort/components/dropdown-menu";
import { EmojiPicker } from "@/registry/consort/components/emoji-picker";
import { formatBytes } from "@/registry/consort/components/file-upload";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/consort/components/popover";
import { Textarea } from "@/registry/consort/components/textarea";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { Button, buttonVariants } from "@/registry/consort/ui/button";
import { Chip, ChipRemove } from "@/registry/consort/ui/chip";
import { FieldButton } from "@/registry/consort/ui/field-button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

const CALM = { duration: 0.15 };
/** While someone types, `onTyping` is called at most this often, in ms. */
const TYPING_EVERY = 2000;
/** How long a word about the microphone stays up, in ms: "Microphone not allowed". */
const NOTICE_FOR = 2400;

/** What a message being answered shows above the field. */
export type ComposerReply = { author: string; text: string };

export type ComposerMessage = {
  /** The text, trimmed. Empty when only files are sent. */
  text: string;
  /** The files attached, a voice recording included. */
  files: File[];
};

type Attachment = {
  id: number;
  file: File;
  /** An object URL, for a picture's preview or a recording's playback. */
  url?: string;
  /** A recording's length, in seconds. */
  duration?: number;
};

/** What the Composer's parts reach: its text, its field, and its recorder. */
type ComposerApi = {
  disabled: boolean;
  textarea: React.RefObject<HTMLTextAreaElement | null>;
  /** The text now, even before the next render. */
  read: () => string;
  /** Sets the text, and the caret where given. */
  write: (next: string, caret?: number) => void;
  recording: boolean;
  /** Starts recording from the microphone. Rejects when it can't be opened. */
  record: () => Promise<void>;
};

const ComposerContext = React.createContext<ComposerApi | null>(null);

function useComposer(part: string) {
  const context = React.useContext(ComposerContext);
  if (!context) throw new Error(`${part} must be inside a Composer.`);
  return context;
}

export interface ComposerProps extends Omit<
  React.ComponentProps<"form">,
  "onSubmit" | "onChange" | "defaultValue"
> {
  /** The text, to control it. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the message when it is sent: by Enter, or the send button. It then empties. */
  onSend: (message: ComposerMessage) => void;
  placeholder?: string;
  /** The message being answered, shown above the text with a cross to drop it. */
  replyTo?: ComposerReply | null;
  onCancelReply?: () => void;
  /** The files that can be attached, as for an `<input type="file">`: `"image/*,.pdf"`. */
  accept?: string;
  /** Called while someone types, every two seconds at most: to tell the others. */
  onTyping?: () => void;
  /**
   * An answer is being written, by an assistant: the send button becomes a stop button, and
   * Escape stops too. The text can still be written meanwhile.
   */
  busy?: boolean;
  /** Called to stop the answer being written: by the stop button, or Escape. */
  onStop?: () => void;
  /** The emoji button. On by default; an assistant's field usually goes without. */
  emoji?: boolean;
  /** More buttons after the paperclip, on the left: a model, a tool. */
  tools?: React.ReactNode;
  /**
   * More on the right, before the send button: `ComposerContextMeter`, `ComposerDictation`,
   * `ComposerRecorder`, `ComposerModel`.
   */
  actions?: React.ReactNode;
  disabled?: boolean;
  /** Names the field for assistive tech. "Message" by default. */
  "aria-label"?: string;
}

/**
 * The field a message is written in, under a conversation or an assistant. It grows with the
 * text; Enter sends, Shift and Enter starts a new line (with a finger, Enter starts a line and
 * the button sends).
 *
 * Files come by the paperclip, a paste or a drop, and wait above the text, pictures as small
 * previews, recordings with a play button; an emoji goes in where the caret is. The message
 * being answered shows above, with a cross to drop it.
 *
 * For an assistant, its parts add a model to pick, dictation, a voice recording and how much of
 * the context is used, and `busy` turns sending into stopping. Built on the Textarea.
 */
export function Composer({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSend,
  placeholder = "Write a message",
  replyTo,
  onCancelReply,
  accept,
  onTyping,
  busy = false,
  onStop,
  emoji = true,
  tools,
  actions,
  disabled = false,
  "aria-label": label = "Message",
  className,
  ...props
}: ComposerProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [own, setOwn] = React.useState(defaultValue);
  const value = valueProp ?? own;
  const [files, setFiles] = React.useState<Attachment[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const [picking, setPicking] = React.useState(false);
  const textarea = React.useRef<HTMLTextAreaElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const nextId = React.useRef(0);
  const lastTyping = React.useRef(0);
  const sendable = !disabled && !busy && (value.trim() !== "" || files.length > 0);

  // The text as last written, for parts that write several times between renders.
  const latest = React.useRef(value);
  React.useLayoutEffect(() => {
    latest.current = value;
  });

  const setValue = React.useCallback(
    (next: string) => {
      latest.current = next;
      if (valueProp === undefined) setOwn(next);
      onValueChange?.(next);
    },
    [valueProp, onValueChange],
  );

  // The previews are object URLs: let them go with their files.
  const urls = React.useRef(new Set<string>());
  React.useEffect(() => {
    const held = urls.current;
    return () => held.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const attach = React.useCallback((list: File[], duration?: number) => {
    if (!list.length) return;
    setFiles((current) => [
      ...current,
      ...list.map((file) => {
        const shown = file.type.startsWith("image/") || file.type.startsWith("audio/");
        const url = shown ? URL.createObjectURL(file) : undefined;
        if (url) urls.current.add(url);
        return { id: nextId.current++, file, url, duration };
      }),
    ]);
  }, []);

  const add = (list: FileList | File[]) =>
    attach(Array.from(list).filter((file) => matches(file, accept)));

  const remove = (id: number) => {
    setFiles((current) => {
      const gone = current.find((item) => item.id === id);
      if (gone?.url) {
        URL.revokeObjectURL(gone.url);
        urls.current.delete(gone.url);
      }
      return current.filter((item) => item.id !== id);
    });
    textarea.current?.focus();
  };

  const send = () => {
    if (!sendable) return;
    onSend({ text: value.trim(), files: files.map((item) => item.file) });
    setValue("");
    // The previews go with the files: whoever shows the message makes its own.
    files.forEach((item) => item.url && URL.revokeObjectURL(item.url));
    urls.current.clear();
    setFiles([]);
    textarea.current?.focus();
  };

  /** An emoji where the caret is, replacing what is selected. */
  const insert = (emojiChar: string) => {
    const element = textarea.current;
    const start = element?.selectionStart ?? value.length;
    const end = element?.selectionEnd ?? value.length;
    setValue(value.slice(0, start) + emojiChar + value.slice(end));
    setPicking(false);
    requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(start + emojiChar.length, start + emojiChar.length);
    });
  };

  const typing = () => {
    const now = Date.now();
    if (!onTyping || now - lastTyping.current < TYPING_EVERY) return;
    lastTyping.current = now;
    onTyping();
  };

  // A voice recording: the field gives way to its waveform until it is kept or thrown away.
  const [recording, setRecording] = React.useState<Recording | null>(null);
  const session = React.useRef<{ recording: Recording; keep: boolean } | null>(null);

  const record = React.useCallback(async () => {
    if (session.current || disabled) return;
    const mic = await openMic(readSettings().microphone);
    const media = new MediaRecorder(mic.stream);
    const chunks: Blob[] = [];
    const current: Recording = { mic, media, started: Date.now() };
    session.current = { recording: current, keep: true };
    media.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    media.onstop = () => {
      mic.close();
      const kept = session.current?.keep && chunks.length > 0;
      session.current = null;
      setRecording(null);
      if (kept) {
        const type = media.mimeType || chunks[0].type;
        const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        // Its length is counted here: a recorded file often doesn't say it.
        attach(
          [new File(chunks, `Voice message.${extension}`, { type })],
          (Date.now() - current.started) / 1000,
        );
      }
      textarea.current?.focus();
    };
    media.start();
    setRecording(current);
  }, [disabled, attach]);

  const stopRecording = (keep: boolean) => {
    if (!session.current) return;
    session.current.keep = keep;
    session.current.recording.media.stop();
  };

  // Leaving mid-recording lets the microphone go.
  React.useEffect(
    () => () => {
      if (!session.current) return;
      session.current.keep = false;
      session.current.recording.media.stop();
      session.current.recording.mic.close();
    },
    [],
  );

  const api = React.useMemo<ComposerApi>(
    () => ({
      disabled,
      textarea,
      read: () => latest.current,
      write: (next, caret) => {
        setValue(next);
        if (caret === undefined) return;
        requestAnimationFrame(() => textarea.current?.setSelectionRange(caret, caret));
      },
      recording: recording !== null,
      record,
    }),
    [disabled, setValue, recording, record],
  );

  const header =
    replyTo || files.length ? (
      <AnimatePresence initial={false}>
        {replyTo && (
          <motion.div
            key="reply"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduceMotion ? CALM : REVEAL.enter}
            className="overflow-hidden"
          >
            <div
              data-slot="composer-reply"
              className="flex items-center gap-2 rounded-consort-md bg-consort-bg-muted py-1 ps-3 pe-1"
            >
              <Reply size={16} className="shrink-0 text-consort-fg-subtle" />
              <div className="min-w-0 flex-1 text-xs leading-4">
                <p className="font-medium text-consort-fg">Replying to {replyTo.author}</p>
                <p className="truncate text-consort-fg-muted">{replyTo.text}</p>
              </div>
              {onCancelReply && (
                <Tooltip label="Cancel reply">
                  <FieldButton
                    aria-label="Cancel reply"
                    onClick={() => {
                      onCancelReply();
                      textarea.current?.focus();
                    }}
                  >
                    <Close />
                  </FieldButton>
                </Tooltip>
              )}
            </div>
          </motion.div>
        )}
        {files.length > 0 && (
          <motion.ul
            key="files"
            aria-label="Attached files"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduceMotion ? CALM : REVEAL.enter}
            className="flex flex-wrap items-center gap-2 overflow-hidden px-1 pt-1"
          >
            <AnimatePresence initial={false} mode="popLayout">
              {files.map((item) => (
                <motion.li
                  key={item.id}
                  layout={!reduceMotion}
                  initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
                  animate={reduceMotion ? { opacity: 1 } : reveal.shown}
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: CALM }
                      : { ...reveal.gone, transition: REVEAL.exit }
                  }
                  transition={reduceMotion ? CALM : REVEAL.enter}
                  className="flex"
                >
                  {item.url && item.file.type.startsWith("image/") ? (
                    // Drawn by hand: a picture's preview, its cross in the corner.
                    <span className="group/file relative size-14 overflow-hidden rounded-consort-md bg-consort-bg-muted shadow-[0_0_0_1px_var(--consort-border)]">
                      <img src={item.url} alt={item.file.name} className="size-full object-cover" />
                      <span className="absolute end-0.5 top-0.5 flex rounded-consort-sm bg-consort-bg/90">
                        <Tooltip label={`Remove ${item.file.name}`}>
                          <FieldButton
                            size="sm"
                            aria-label={`Remove ${item.file.name}`}
                            onClick={() => remove(item.id)}
                          >
                            <Close />
                          </FieldButton>
                        </Tooltip>
                      </span>
                    </span>
                  ) : item.url && item.file.type.startsWith("audio/") ? (
                    <Recorded
                      url={item.url}
                      name={item.file.name}
                      duration={item.duration}
                      onRemove={() => remove(item.id)}
                    />
                  ) : (
                    <Chip>
                      <FileIcon size={12} className="shrink-0 text-consort-fg-subtle" />
                      <span>{item.file.name}</span>
                      <span className="shrink-0 text-consort-fg-subtle">
                        {formatBytes(item.file.size)}
                      </span>
                      <ChipRemove
                        label={`Remove ${item.file.name}`}
                        onClick={() => remove(item.id)}
                      />
                    </Chip>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </AnimatePresence>
    ) : undefined;

  return (
    <ComposerContext.Provider value={api}>
      <form
        data-slot="composer"
        data-busy={busy || undefined}
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        onDragEnter={(event) => {
          if (!disabled && event.dataTransfer.types.includes("Files")) setDragging(true);
        }}
        onDragOver={(event) => {
          if (!dragging) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false);
        }}
        onDrop={(event) => {
          if (!dragging) return;
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
          textarea.current?.focus();
        }}
        className={cn("relative w-full", className)}
        {...props}
      >
        <Textarea
          ref={textarea}
          aria-label={label}
          placeholder={placeholder}
          rows={1}
          maxRows={8}
          resizable={false}
          disabled={disabled}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (event.target.value) typing();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && busy && onStop) {
              event.preventDefault();
              onStop();
              return;
            }
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            // A finger's keyboard has no Shift and Enter: there, Enter starts a line.
            if (window.matchMedia("(pointer: coarse)").matches) return;
            event.preventDefault();
            send();
          }}
          onPaste={(event) => {
            if (!event.clipboardData.files.length) return;
            event.preventDefault();
            add(event.clipboardData.files);
          }}
          header={header}
          footer={
            <>
              <input
                ref={input}
                type="file"
                multiple
                accept={accept}
                hidden
                tabIndex={-1}
                onChange={(event) => {
                  if (event.target.files) add(event.target.files);
                  event.target.value = "";
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                icon={<Paperclip />}
                label="Attach files"
                disabled={disabled}
                onClick={() => input.current?.click()}
              />
              {emoji && (
                <Popover open={picking} onOpenChange={setPicking}>
                  <Tooltip label="Add an emoji">
                    <PopoverTrigger
                      aria-label="Add an emoji"
                      disabled={disabled}
                      className={buttonVariants({ variant: "ghost", size: "sm", icon: true })}
                    >
                      <PixelGlow strength={0.11} />
                      <Smile size={16} />
                    </PopoverTrigger>
                  </Tooltip>
                  <PopoverContent side="top" align="start" className="w-auto p-0">
                    <EmojiPicker onSelect={insert} />
                  </PopoverContent>
                </Popover>
              )}
              {tools}
              <div className="ms-auto flex min-w-0 items-center gap-1">
                {actions}
                <AnimatePresence initial={false} mode="popLayout">
                  {busy && onStop ? (
                    <motion.span
                      key="stop"
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                      transition={reduceMotion ? CALM : REVEAL.enter}
                      className="flex"
                    >
                      <Button
                        variant="primary"
                        size="sm"
                        icon={<StopSolid />}
                        label="Stop"
                        shortcut="Esc"
                        onClick={() => {
                          onStop();
                          textarea.current?.focus();
                        }}
                      />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="send"
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                      transition={reduceMotion ? CALM : REVEAL.enter}
                      className="flex"
                    >
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        icon={<Send />}
                        label="Send"
                        shortcut="↵"
                        disabled={!sendable}
                      />
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </>
          }
        />
        <AnimatePresence>
          {recording && (
            <RecordingPanel
              key="recording"
              recording={recording}
              reduceMotion={reduceMotion}
              onDone={() => stopRecording(true)}
              onDiscard={() => stopRecording(false)}
            />
          )}
        </AnimatePresence>
        {dragging && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid place-items-center rounded-consort-lg bg-consort-bg/90 text-sm font-medium text-consort-fg shadow-[inset_0_0_0_2px_var(--consort-ring)]"
          >
            Drop to attach
          </div>
        )}
      </form>
    </ComposerContext.Provider>
  );
}

/** Whether a file is one `accept` lets in, as the file input would. */
function matches(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept.split(",").some((rule) => {
    const type = rule.trim().toLowerCase();
    if (type.startsWith(".")) return name.endsWith(type);
    if (type.endsWith("/*")) return file.type.startsWith(type.slice(0, -1));
    return file.type === type;
  });
}

/** "0:07", "1:12". */
function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/* -------------------------------------------------------------------------------------------- */
/* The microphone                                                                                */
/* -------------------------------------------------------------------------------------------- */

type Mic = {
  stream: MediaStream;
  /** How loud it is now, from 0 to 1. */
  level: () => number;
  close: () => void;
};

/**
 * The microphone chosen, or the default one if it is gone, with a reading of how loud it is.
 * Rejects when it is refused or missing.
 */
async function openMic(deviceId: string): Promise<Mic> {
  const ask = (audio: MediaTrackConstraints | true) =>
    navigator.mediaDevices.getUserMedia({ audio });
  const stream = await (deviceId ? ask({ deviceId: { exact: deviceId } }) : ask(true)).catch(
    (error: DOMException) => {
      if (deviceId && (error.name === "OverconstrainedError" || error.name === "NotFoundError"))
        return ask(true);
      throw error;
    },
  );
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  return {
    stream,
    level: () => {
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
      // Speech sits low on the scale: lifted, so a voice fills the bars.
      return Math.min(1, Math.sqrt(sum / samples.length) * 5);
    },
    close: () => {
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
    },
  };
}

/** Says why the microphone couldn't be opened, for a moment, in a tooltip. */
function micNotice(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "not-allowed" || name === "service-not-allowed")
    return "Microphone not allowed";
  if (name === "NotFoundError" || name === "audio-capture") return "No microphone found";
  return "Microphone unavailable";
}

function useNotice() {
  const [notice, setNotice] = React.useState<string | null>(null);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const show = React.useCallback((text: string) => {
    setNotice(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), NOTICE_FOR);
  }, []);
  return [notice, show] as const;
}

/* Dictation settings, shared by every Composer of the site and kept between visits. */

type DictationMode = "press" | "hold";
type DictationSettings = {
  /** A BCP 47 tag; empty for the browser's own language. */
  language: string;
  mode: DictationMode;
  /** A device id; empty for the default microphone. */
  microphone: string;
};

const SETTINGS_KEY = "consort:dictation";
const DEFAULT_SETTINGS: DictationSettings = { language: "", mode: "press", microphone: "" };
let settings: DictationSettings | null = null;
const listeners = new Set<() => void>();

function readSettings() {
  if (settings) return settings;
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
    settings = {
      language: typeof stored.language === "string" ? stored.language : "",
      mode: stored.mode === "hold" ? "hold" : "press",
      microphone: typeof stored.microphone === "string" ? stored.microphone : "",
    };
  } catch {
    settings = DEFAULT_SETTINGS;
  }
  return settings;
}
function writeSettings(change: Partial<DictationSettings>) {
  settings = { ...readSettings(), ...change };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage full or blocked: the settings last for the visit.
  }
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function useSettings() {
  return React.useSyncExternalStore(subscribe, readSettings, () => DEFAULT_SETTINGS);
}

/* -------------------------------------------------------------------------------------------- */
/* Dictation                                                                                     */
/* -------------------------------------------------------------------------------------------- */

/** The few members of the Web Speech API used here: TypeScript's DOM types leave it out. */
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: (track?: MediaStreamTrack) => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionClass = new () => Recognition;

function recognitionClass(): RecognitionClass | undefined {
  if (typeof window === "undefined") return undefined;
  const speech = window as unknown as {
    SpeechRecognition?: RecognitionClass;
    webkitSpeechRecognition?: RecognitionClass;
  };
  return speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
}

const never = () => () => {};

/** Languages dictation offers by default: the browser's own, then a dozen common ones. */
const LANGUAGES = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "fr-FR", label: "Français" },
  { value: "de-DE", label: "Deutsch" },
  { value: "es-ES", label: "Español" },
  { value: "it-IT", label: "Italiano" },
  { value: "pt-BR", label: "Português (Brasil)" },
  { value: "nl-NL", label: "Nederlands" },
  { value: "ja-JP", label: "日本語" },
  { value: "ko-KR", label: "한국어" },
  { value: "zh-CN", label: "中文（简体）" },
  { value: "hi-IN", label: "हिन्दी" },
];

/** How much of the level each bar shows, so they don't move as one. */
const BAR_WEIGHTS = [0.7, 1.15, 0.9, 0.6];

type Microphone = { id: string; label: string };

type DictationSession = {
  recognition: Recognition;
  mic?: Mic;
  frame: number;
  /** Listening: the recognition was started, after the microphone opened. */
  started: boolean;
  /** Asked to stop, perhaps before it started. */
  stopped: boolean;
};

export interface ComposerDictationProps {
  /** The languages offered in its settings, after "Automatic". A dozen common ones by default. */
  languages?: { value: string; label: string }[];
}

/**
 * A microphone that writes what is said into the field, where the caret is, as it is said. A
 * press starts it and another stops it, or, set to "Hold to talk", it listens while held. While
 * it listens, its bars follow the voice; Escape stops it.
 *
 * Beside it, its settings: the language, how it starts, and which microphone. They are kept
 * between visits. It uses the browser's speech recognition, and doesn't show where there is none.
 */
export function ComposerDictation({ languages = LANGUAGES }: ComposerDictationProps) {
  const composer = useComposer("ComposerDictation");
  const supported = React.useSyncExternalStore(
    never,
    () => !!recognitionClass(),
    () => false,
  );
  const { language, mode, microphone } = useSettings();
  const [listening, setListening] = React.useState(false);
  const [notice, notify] = useNotice();
  const [microphones, setMicrophones] = React.useState<Microphone[]>([]);
  const bars = React.useRef<(HTMLSpanElement | null)[]>([]);
  const session = React.useRef<DictationSession | null>(null);
  const hold = mode === "hold";

  const finish = React.useCallback(() => {
    const current = session.current;
    if (!current) return;
    session.current = null;
    cancelAnimationFrame(current.frame);
    current.mic?.close();
    setListening(false);
  }, []);

  const stop = React.useCallback(() => {
    const current = session.current;
    if (!current || current.stopped) return;
    current.stopped = true;
    // The last words arrive, then it ends.
    if (current.started) current.recognition.stop();
    else finish();
    composer.textarea.current?.focus();
  }, [finish, composer.textarea]);

  const start = async () => {
    const Recognition = recognitionClass();
    if (session.current || composer.disabled || !Recognition) return;
    const recognition = new Recognition();
    recognition.lang = language || navigator.language;
    recognition.continuous = true;
    recognition.interimResults = true;

    // What is said goes where the caret was, replacing what was selected, set apart by spaces.
    const element = composer.textarea.current;
    const text = composer.read();
    const from = element?.selectionStart ?? text.length;
    const to = element?.selectionEnd ?? text.length;
    const before = text.slice(0, from);
    const after = text.slice(to);
    const lead = before && !/\s$/.test(before) ? " " : "";
    const trail = after && !/^\s/.test(after) ? " " : "";
    recognition.onresult = (event) => {
      let said = "";
      for (let index = 0; index < event.results.length; index++)
        said += event.results[index][0].transcript;
      said = said.replace(/\s+/g, " ").trim();
      const middle = said ? lead + said : "";
      composer.write(before + middle + (said ? trail : "") + after, (before + middle).length);
    };
    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") return;
      notify(event.error === "network" ? "Dictation needs a connection" : micNotice(event.error));
    };
    recognition.onend = finish;

    const current: DictationSession = { recognition, frame: 0, started: false, stopped: false };
    session.current = current;
    setListening(true);

    // The bars read the chosen microphone, which is given to the recognition where it takes one.
    try {
      current.mic = await openMic(microphone);
    } catch (error) {
      notify(micNotice(error));
      finish();
      return;
    }
    if (current.stopped || session.current !== current) {
      current.mic.close();
      return;
    }
    try {
      recognition.start(current.mic.stream.getAudioTracks()[0]);
    } catch {
      recognition.start();
    }
    current.started = true;
    const mic = current.mic;
    const loop = () => {
      const level = mic.level();
      bars.current.forEach((bar, index) => {
        if (bar) bar.style.scale = `1 ${0.3 + Math.min(1, level * BAR_WEIGHTS[index]) * 0.7}`;
      });
      current.frame = requestAnimationFrame(loop);
    };
    loop();
  };

  // Escape stops it, wherever the focus is; leaving stops it at once.
  React.useEffect(() => {
    if (!listening) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listening, stop]);
  React.useEffect(
    () => () => {
      session.current?.recognition.abort();
      if (session.current) session.current.mic?.close();
    },
    [],
  );

  const listMicrophones = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      setMicrophones(
        devices
          // Until the microphone is allowed, the browser keeps their ids and names to itself.
          .filter(
            (device) =>
              device.kind === "audioinput" && device.deviceId && device.deviceId !== "default",
          )
          .map((device, index) => ({
            id: device.deviceId,
            label: device.label || `Microphone ${index + 1}`,
          })),
      );
    } catch {
      setMicrophones([]);
    }
  };

  if (!supported) return null;

  const languageName =
    languages.find((item) => item.value === language)?.label ?? (language || "Automatic");
  const micName = microphones.find((item) => item.id === microphone)?.label ?? "Default";
  const label = listening ? "Stop dictation" : hold ? "Hold to dictate" : "Dictate";

  return (
    <div data-slot="composer-dictation" className="flex items-center">
      <Tooltip
        label={notice ?? label}
        shortcut={listening ? "Esc" : undefined}
        forceVisible={!!notice}
      >
        <Button
          variant="ghost"
          size="sm"
          tooltip={false}
          label={label}
          aria-pressed={listening}
          disabled={composer.disabled || composer.recording}
          icon={
            listening ? (
              <span aria-hidden className="flex h-4 items-center gap-[2px]">
                {BAR_WEIGHTS.map((_, index) => (
                  <span
                    key={index}
                    ref={(node) => {
                      bars.current[index] = node;
                    }}
                    className="h-3.5 w-[3px] origin-center scale-y-30 rounded-full bg-current transition-[scale] duration-75 motion-reduce:transition-none"
                  />
                ))}
              </span>
            ) : (
              <Mic />
            )
          }
          className={cn(
            "rounded-e-consort-xs",
            hold && "touch-none select-none [-webkit-touch-callout:none]",
            listening && "bg-consort-negative/10 text-consort-fg-negative",
          )}
          onClick={() => {
            if (hold) return;
            if (listening) stop();
            else void start();
          }}
          onPointerDown={(event) => {
            if (!hold || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            void start();
          }}
          onPointerUp={() => hold && stop()}
          onPointerCancel={() => hold && stop()}
          onKeyDown={(event) => {
            if (!hold || (event.key !== " " && event.key !== "Enter")) return;
            event.preventDefault();
            if (!event.repeat) void start();
          }}
          onKeyUp={(event) => {
            if (!hold || (event.key !== " " && event.key !== "Enter")) return;
            event.preventDefault();
            stop();
          }}
          onContextMenu={(event) => hold && event.preventDefault()}
        />
      </Tooltip>
      <DropdownMenu onOpenChange={(open) => open && void listMicrophones()}>
        <Tooltip label="Dictation settings">
          <DropdownMenuTrigger
            aria-label="Dictation settings"
            disabled={composer.disabled}
            // A narrow half of a split button, beside the microphone.
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              icon: true,
              className: "w-5 rounded-s-consort-xs text-consort-fg-muted",
            })}
          >
            <PixelGlow strength={0.11} />
            <ChevronDown size={16} />
          </DropdownMenuTrigger>
        </Tooltip>
        <DropdownMenuContent side="top" align="end" className="w-60">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Dictation</DropdownMenuLabel>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger icon={<Globe />} description={languageName}>
                Language
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="max-h-72 w-52">
                <DropdownMenuRadioGroup
                  value={language}
                  onValueChange={(value: string) => writeSettings({ language: value })}
                >
                  <DropdownMenuRadioItem value="" description="The browser's language">
                    Automatic
                  </DropdownMenuRadioItem>
                  {languages.map((item) => (
                    <DropdownMenuRadioItem key={item.value} value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger icon={<Mic />} description={micName}>
                Microphone
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-60">
                <DropdownMenuRadioGroup
                  value={microphone}
                  onValueChange={(value: string) => writeSettings({ microphone: value })}
                >
                  <DropdownMenuRadioItem
                    value=""
                    description={
                      microphones.length ? undefined : "Others show once the microphone is allowed"
                    }
                  >
                    Default
                  </DropdownMenuRadioItem>
                  {microphones.map((item) => (
                    <DropdownMenuRadioItem key={item.id} value={item.id}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup
            value={mode}
            onValueChange={(value: DictationMode) => writeSettings({ mode: value })}
          >
            <DropdownMenuLabel>Start</DropdownMenuLabel>
            <DropdownMenuRadioItem value="press" description="Press once to start, again to stop">
              Press to talk
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="hold" description="Listens while the button is held">
              Hold to talk
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Voice recording                                                                               */
/* -------------------------------------------------------------------------------------------- */

type Recording = { mic: Mic; media: MediaRecorder; started: number };

/** How many bars the waveform keeps, and how often a new one comes in, in ms. */
const WAVE_BARS = 56;
const WAVE_EVERY = 70;

/**
 * A button that records the voice, from the microphone chosen in the dictation settings. While
 * it records, the field gives way to the waveform, the time, a bin to throw it away and a button
 * to keep it; kept, it waits above the text with the files, to be played back or sent.
 */
export function ComposerRecorder() {
  const composer = useComposer("ComposerRecorder");
  const supported = React.useSyncExternalStore(
    never,
    () => typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices,
    () => false,
  );
  const [notice, notify] = useNotice();
  if (!supported) return null;
  return (
    <Tooltip label={notice ?? "Record a voice message"} forceVisible={!!notice}>
      <Button
        variant="ghost"
        size="sm"
        tooltip={false}
        icon={<Record />}
        label="Record a voice message"
        disabled={composer.disabled || composer.recording}
        onClick={() => composer.record().catch((error) => notify(micNotice(error)))}
      />
    </Tooltip>
  );
}

/** The recording under way, over the field: what it hears, scrolling in from the right. */
function RecordingPanel({
  recording,
  reduceMotion,
  onDone,
  onDiscard,
}: {
  recording: Recording;
  reduceMotion: boolean;
  onDone: () => void;
  onDiscard: () => void;
}) {
  const [wave, setWave] = React.useState<number[]>([]);
  // The focus comes to the stop button, so Enter keeps the recording at once.
  const done = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => done.current?.focus(), []);
  const [elapsed, setElapsed] = React.useState(0);
  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setWave((current) => [...current, recording.mic.level()].slice(-WAVE_BARS));
      setElapsed((Date.now() - recording.started) / 1000);
    }, WAVE_EVERY);
    return () => window.clearInterval(timer);
  }, [recording]);

  return (
    <motion.div
      data-slot="composer-recording"
      role="group"
      aria-label="Recording a voice message"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: REVEAL.exit }}
      transition={reduceMotion ? CALM : REVEAL.enter}
      // Over the field: the time where the text was, the waveform in the bar, and the stop
      // button where the send button was.
      className="absolute inset-0 z-10 flex flex-col justify-between rounded-consort-lg bg-consort-bg p-[3px] shadow-[inset_0_0_0_1px_var(--consort-border-strong)]"
    >
      <span className="flex h-5 items-center gap-2 px-[13px] pt-[7px] text-sm leading-5 text-consort-fg box-content">
        <span
          aria-hidden
          className="size-2 rounded-full bg-consort-negative motion-safe:animate-pulse"
        />
        <span>Recording</span>
        <span
          role="timer"
          aria-label={clock(elapsed)}
          className="text-consort-fg-muted tabular-nums"
        >
          {clock(elapsed)}
        </span>
      </span>
      <span className="flex items-center gap-1">
        <Button variant="ghost" size="sm" icon={<Trash />} label="Discard" onClick={onDiscard} />
        <span
          aria-hidden
          className="flex h-8 min-w-0 flex-1 items-center justify-end gap-[2px] overflow-hidden px-2"
        >
          {wave.map((level, index) => (
            <span
              key={index - wave.length}
              className="w-[3px] shrink-0 rounded-full bg-consort-fg-muted"
              style={{ height: `${Math.max(3, level * 28)}px` }}
            />
          ))}
        </span>
        <Button
          ref={done}
          variant="primary"
          size="sm"
          icon={<StopSolid />}
          label="Stop and attach"
          onClick={onDone}
        />
      </span>
    </motion.div>
  );
}

/** A recording waiting to be sent: a press plays it back, its time counting as it plays. */
function Recorded({
  url,
  name,
  duration,
  onRemove,
}: {
  url: string;
  name: string;
  duration?: number;
  onRemove: () => void;
}) {
  const audio = React.useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [at, setAt] = React.useState(0);
  const title = name.replace(/\.[^.]+$/, "");
  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (element.paused) void element.play();
    else element.pause();
  };
  return (
    <Chip className="ps-0">
      {/* A voice message just recorded: there is nothing to caption it with. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audio}
        src={url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setAt(0)}
        onTimeUpdate={(event) => setAt(event.currentTarget.currentTime)}
      />
      <Tooltip label={playing ? `Pause ${title}` : `Play ${title}`}>
        <FieldButton
          size="sm"
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          onClick={toggle}
          className="me-0.5 rounded-e-[3px]"
        >
          {playing ? <Pause /> : <Play />}
        </FieldButton>
      </Tooltip>
      <span>{title}</span>
      {duration !== undefined && (
        <span className="shrink-0 text-consort-fg-subtle tabular-nums">
          {clock(playing || at > 0 ? at : duration)}
        </span>
      )}
      <ChipRemove label={`Remove ${title}`} onClick={onRemove} />
    </Chip>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Model and context                                                                             */
/* -------------------------------------------------------------------------------------------- */

export type ComposerModelOption = {
  value: string;
  /** Its name, on the button and in the menu: "Large". */
  label: string;
  /** A line under it in the menu: "For the hardest problems". */
  description?: string;
};

export interface ComposerModelProps {
  models: ComposerModelOption[];
  value: string;
  onValueChange: (value: string) => void;
  /** More in the menu, under the models: a checkbox item for extended thinking, a link. */
  children?: React.ReactNode;
}

/**
 * The model an assistant answers with: its name on a quiet button, and a menu of the others
 * with a line on each. More options can follow them in the menu.
 */
export function ComposerModel({ models, value, onValueChange, children }: ComposerModelProps) {
  const composer = useComposer("ComposerModel");
  const current = models.find((model) => model.value === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Model: ${current?.label ?? value}`}
        disabled={composer.disabled}
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "min-w-0 gap-1 pe-2 text-consort-fg-muted hover:text-consort-fg",
        })}
      >
        <PixelGlow strength={0.11} />
        <span className="truncate">{current?.label ?? value}</span>
        <ChevronDown size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" className="w-64">
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {models.map((model) => (
            <DropdownMenuRadioItem
              key={model.value}
              value={model.value}
              description={model.description}
            >
              {model.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {children != null && (
          <>
            <DropdownMenuSeparator />
            {children}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** "48.2k", "200k", "1.2M". */
function tokens(count: number) {
  if (count >= 1_000_000) return `${+(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${+(count / 1_000).toFixed(1)}k`;
  return String(count);
}

export interface ComposerContextMeterProps {
  /** The tokens the conversation takes up. */
  used: number;
  /** The most the model holds. */
  limit: number;
}

/**
 * How much of the model's context the conversation takes up: a small ring that fills, amber
 * from 80 %, red from 95 %, and the counts in its tooltip.
 */
export function ComposerContextMeter({ used, limit }: ComposerContextMeterProps) {
  const share = limit > 0 ? Math.min(used / limit, 1) : 0;
  const percent = Math.round(share * 100);
  const label = `${percent}% of context used · ${tokens(used)} of ${tokens(limit)} tokens`;
  const radius = 6;
  const length = 2 * Math.PI * radius;
  return (
    <Tooltip label={label}>
      <span
        role="meter"
        aria-label="Context used"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={label}
        // Reached by the keyboard, for its tooltip.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        data-slot="composer-context-meter"
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-consort-md text-consort-fg-muted",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          share >= 0.8 && "text-consort-fg-warning",
          share >= 0.95 && "text-consort-fg-negative",
        )}
      >
        <svg viewBox="0 0 16 16" className="size-4 -rotate-90" aria-hidden>
          <circle
            cx="8"
            cy="8"
            r={radius}
            fill="none"
            strokeWidth="2"
            className="stroke-consort-border"
          />
          <circle
            cx="8"
            cy="8"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - share)}
            className="transition-[stroke-dashoffset] duration-500 ease-consort-out motion-reduce:transition-none"
          />
        </svg>
      </span>
    </Tooltip>
  );
}
