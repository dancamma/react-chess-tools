import React, { useEffect, useRef, useState } from "react";

import {
  GameHistoryHttpError,
  streamGames,
  type GameProvider,
} from "@react-chess-tools/react-chess-history";

export default function History() {
  const request = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [file, setFile] = useState<{ href: string; name: string }>();

  useEffect(() => () => request.current?.abort(), []);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.href);
    },
    [file],
  );

  async function prepare(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const provider = data.get("provider") as GameProvider;
    const username = String(data.get("username")).trim();
    const limit = data.get("limit") ? Number(data.get("limit")) : undefined;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFile(undefined);
    setStatus("Connecting…");
    const parts: string[] = [];
    let missing = 0;
    try {
      for await (const game of streamGames({
        provider,
        username,
        limit,
        signal: controller.signal,
      })) {
        if (game.pgn) parts.push(game.pgn.trim() + "\n\n");
        else missing++;
        setStatus(`Read ${parts.length + missing} games…`);
      }
      if (parts.length) {
        const blob = new Blob(parts, { type: "application/x-chess-pgn" });
        setFile({
          href: URL.createObjectURL(blob),
          name: `${username}-${provider}.pgn`,
        });
      }
      setStatus(`${parts.length} games ready. ${missing} without PGN.`);
    } catch (error) {
      if (controller.signal.aborted) setStatus("Download cancelled.");
      else if (error instanceof GameHistoryHttpError && error.status === 429)
        setStatus("Rate limited. Wait at least a minute before trying again.");
      else
        setStatus(
          "Could not load games. Check the username and network access.",
        );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={prepare}
      onChange={() => {
        setFile(undefined);
        setStatus("");
      }}
    >
      <fieldset disabled={busy}>
        <label>
          Platform
          <select name="provider">
            <option value="chess.com">Chess.com</option>
            <option value="lichess">Lichess</option>
          </select>
        </label>
        <label>
          Username
          <input
            name="username"
            required
            pattern="[a-zA-Z0-9_\-]+"
            autoComplete="off"
          />
        </label>
        <label>
          Most recent games
          <input name="limit" type="number" min="1" placeholder="All games" />
        </label>
      </fieldset>
      {busy ? (
        <button type="button" onClick={() => request.current?.abort()}>
          Cancel
        </button>
      ) : (
        <button type="submit">Prepare PGN</button>
      )}
      <p role="status">{status}</p>
      {file && (
        <a href={file.href} download={file.name}>
          Download {file.name}
        </a>
      )}
    </form>
  );
}
