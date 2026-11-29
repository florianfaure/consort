import { highlight } from "@/app/_site/highlight";
import { CodeFrame } from "@/app/_site/code-frame";

export async function CodeBlock({
  code,
  lang = "tsx",
  className,
}: {
  code: string;
  lang?: string;
  className?: string;
}) {
  const html = await highlight(code, lang);
  return <CodeFrame html={html} code={code.trimEnd()} className={className} />;
}
