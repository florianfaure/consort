"use client";

import * as React from "react";
import {
  SortableHandle,
  SortableItem,
  SortableList,
} from "@/registry/consort/components/sortable-list";

const TRACKS = [
  ["Night Drive", "Pale Lights", "3:42"],
  ["Paper Moons", "Oda", "4:05"],
  ["Low Tide", "Marin", "2:58"],
  ["Static Bloom", "Pale Lights", "3:31"],
  ["Ferris", "Kinto", "4:47"],
  ["Glasshouse", "Oda", "3:12"],
  ["North of Here", "Marin", "5:01"],
  ["Soft Machines", "Kinto", "3:55"],
  ["Lantern", "Pale Lights", "2:44"],
  ["After Hours", "Oda", "4:19"],
  ["Driftwood", "Marin", "3:27"],
  ["Halcyon", "Kinto", "4:02"],
].map(([title, artist, length]) => ({
  id: title.toLowerCase().replace(/\W+/g, "-"),
  title,
  artist,
  length,
}));

/** A fade where the list goes on past its box, to say it scrolls. */
const FADE = "2.5rem";

/**
 * A queue longer than its box: held near an edge, a track scrolls the list. The list fades out
 * at an edge while there is more past it, and not while a track is dragged there.
 */
export default function SortableListPlaylist() {
  const [tracks, setTracks] = React.useState(TRACKS);
  const [more, setMore] = React.useState({ above: false, below: true });
  return (
    // The list scrolls, so it clips on every side: it reaches 2rem past its rows each side,
    // as far as the lifted row's shadow, and the negative margin keeps the rows in place.
    <div className="w-full max-w-sm">
      <SortableList
        aria-label="Up next"
        value={tracks}
        onValueChange={setTracks}
        getItemId={(track) => track.id}
        onScroll={(event) => {
          const list = event.currentTarget;
          const above = list.scrollTop > 1;
          const below = list.scrollTop + list.clientHeight < list.scrollHeight - 1;
          if (above !== more.above || below !== more.below) setMore({ above, below });
        }}
        style={
          {
            "--fade-top": more.above ? FADE : "0px",
            "--fade-bottom": more.below ? FADE : "0px",
          } as React.CSSProperties
        }
        className={
          "-mx-8 max-h-80 overflow-y-auto overscroll-y-contain px-8 py-2 " +
          "[mask-image:linear-gradient(to_bottom,transparent,#000_var(--fade-top),#000_calc(100%-var(--fade-bottom)),transparent)] " +
          "has-data-dragging:[mask-image:none]"
        }
      >
        {tracks.map((track, index) => (
          <SortableItem key={track.id} id={track.id} label={track.title} className="gap-2">
            <SortableHandle />
            <span className="w-4 text-end font-mono text-xs text-consort-fg-muted tabular-nums">
              {index + 1}
            </span>
            <span className="ms-1 flex min-w-0 flex-col">
              <span className="truncate font-medium">{track.title}</span>
              <span className="truncate text-xs text-consort-fg-muted">{track.artist}</span>
            </span>
            <span className="ms-auto font-mono text-xs text-consort-fg-muted tabular-nums">
              {track.length}
            </span>
          </SortableItem>
        ))}
      </SortableList>
    </div>
  );
}
