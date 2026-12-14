"use client";

import * as React from "react";
import { CheckCircle, GitCommit, Tag } from "@neume-icons/react";
import { Timeline, TimelineItem } from "@/registry/consort/components/timeline";
import { Textarea } from "@/registry/consort/components/textarea";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Button } from "@/registry/consort/ui/button";
import { Chip } from "@/registry/consort/ui/chip";

const ago = (minutes: number) => new Date(Date.now() - minutes * 60 * 1000);

type Event = { id: string; author: string; text: string; time: Date };

/** The activity of an issue. A comment posted below rises in at the end of the thread. */
export function TimelineDemo() {
  // The moments are fixed once, so they don't drift as the demo renders again.
  const [start] = React.useState(() => ({
    opened: ago(3 * 24 * 60),
    labelled: ago(2 * 24 * 60 + 5 * 60),
    commented: ago(26 * 60),
    commit: ago(3 * 60),
    closed: ago(42),
  }));
  const [comments, setComments] = React.useState<Event[]>([]);
  const [draft, setDraft] = React.useState("");

  const post = () => {
    const text = draft.trim();
    if (!text) return;
    setComments((all) => [
      ...all,
      { id: crypto.randomUUID(), author: "You", text, time: new Date() },
    ]);
    setDraft("");
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <Timeline aria-label="Activity">
        <TimelineItem
          key="opened"
          avatar={<Avatar name="Léa Martin" size="sm" />}
          title={
            <>
              <b>Léa Martin</b> opened the issue
            </>
          }
          time={start.opened}
        />
        <TimelineItem
          key="labelled"
          icon={<Tag />}
          title={
            <>
              <b>Sam Okafor</b> added{" "}
              <Chip size="sm" className="align-middle">
                Bug
              </Chip>
            </>
          }
          time={start.labelled}
        />
        <TimelineItem
          key="commented"
          avatar={<Avatar name="Sam Okafor" size="sm" />}
          title={
            <>
              <b>Sam Okafor</b> commented
            </>
          }
          time={start.commented}
        >
          <p className="rounded-consort-lg border border-consort-border px-3 py-2 text-consort-fg">
            It happens when the list is empty: the scroll area measures nothing and never recovers.
            I have a fix.
          </p>
        </TimelineItem>
        <TimelineItem
          key="commit"
          icon={<GitCommit />}
          title={
            <>
              <b>Sam Okafor</b> pushed <span className="font-mono text-xs">a3f9c2e</span>
            </>
          }
          time={start.commit}
        />
        <TimelineItem
          key="closed"
          icon={<CheckCircle />}
          tone="positive"
          title={
            <>
              <b>Léa Martin</b> closed the issue as done
            </>
          }
          time={start.closed}
        />
        {comments.map((comment) => (
          <TimelineItem
            key={comment.id}
            avatar={<Avatar name={comment.author} size="sm" />}
            title={
              <>
                <b>{comment.author}</b> commented
              </>
            }
            time={comment.time}
          >
            <p className="rounded-consort-lg border border-consort-border px-3 py-2 whitespace-pre-wrap text-consort-fg">
              {comment.text}
            </p>
          </TimelineItem>
        ))}
      </Timeline>
      <Textarea
        aria-label="Comment"
        placeholder="Leave a comment"
        rows={2}
        maxRows={6}
        resizable={false}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) post();
        }}
        footer={
          <Button size="sm" className="ms-auto" disabled={!draft.trim()} onClick={post}>
            Comment
          </Button>
        }
      />
    </div>
  );
}
