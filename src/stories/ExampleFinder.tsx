import React, { useState } from "react";

import { ArrowUpRight } from "lucide-react";

import { recipes } from "../../.storybook/recipes";

const groups = Array.from(new Set(recipes.map((item) => item.name)));

export function ExampleFinder() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = recipes.filter(
    ({ name, id, title, code }) =>
      (!category || category === name) &&
      terms.every((term) =>
        [title, name, id, code].join(" ").toLowerCase().includes(term),
      ),
  );
  return (
    <div className="sb-unstyled finder">
      <div className="finder-tools">
        <input
          type="search"
          aria-label="Search examples"
          placeholder="Search examples or API names"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          aria-label="Filter by topic"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">All topics</option>
          {groups.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </div>
      <div role="status">
        {matches.length} of {recipes.length} examples
        {(query || category) && (
          <button
            onClick={() => {
              setCategory("");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {groups.map((group) => {
        const entries = matches.filter((item) => item.name === group);
        if (!entries.length) return null;
        return (
          <section key={group}>
            <h2>{group}</h2>
            {entries.map(({ id, title }) => (
              <a target="_top" key={id} href={`./?path=/story/${id}`}>
                {title}
                <ArrowUpRight size={16} aria-hidden />
              </a>
            ))}
          </section>
        );
      })}
    </div>
  );
}
