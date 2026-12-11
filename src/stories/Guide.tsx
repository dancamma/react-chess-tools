import React, { useState } from "react";

import { Source } from "@storybook/addon-docs/blocks";
import { ArrowUpRight, CodeXml, RefreshCw } from "lucide-react";

interface ExampleProps {
  source: string;
  story: string;
  children: React.ReactNode;
}

export function Example({ source, story, children }: ExampleProps) {
  const [reset, setReset] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <section className="example sb-unstyled" aria-label="Interactive example">
      <div className="example-tools">
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          <CodeXml size={16} />
          {open ? "Hide code" : "Show code"}
        </button>
        <button onClick={() => setReset((n) => n + 1)}>
          <RefreshCw size={14} />
          Restart
        </button>
        <a target="_top" href={`./?path=/story/${story}`}>
          Open story
          <ArrowUpRight size={15} />
        </a>
      </div>
      {open && <Source code={source} language="tsx" />}
      <div className="example-live" key={reset}>
        {children}
      </div>
    </section>
  );
}

interface ReferenceProps {
  rows: [string, string, string][];
  headings?: [string, string, string];
}

export function Reference({
  rows,
  headings = ["Property", "Type", "Usage"],
}: ReferenceProps) {
  return (
    <table className="sb-unstyled api">
      <thead>
        <tr>
          {headings.map((heading) => (
            <th key={heading} scope="col">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, type, usage]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>
              <code>{type}</code>
            </td>
            <td>{usage}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
