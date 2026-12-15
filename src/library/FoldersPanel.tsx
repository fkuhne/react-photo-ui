// From PhotoMatch's app/src/FoldersPanel.tsx at its commit 342e5af (plan step 5.2, record 0014): its folders' type from the library's own, and the app's reading of a folder's subfolders, `loadSubfolders`, and its key for Open Folder…, `openKey`, given by the app.
// The Library panel, once the Folders panel (plan step 2.66, record 0052; step 2.99, record 0090):
// the photographer's photo folders, then Sort and Filters under them, each folder
// File → Open Folder… opened, with its subfolders under it, read as they're opened, and how many
// photos each holds. A click, or Enter, opens a folder as File → Open Folder… does; the arrows move
// between folders without opening any, ← and → close and open one, as W3C's tree pattern has it.
// A click leaves the keys with the photos, and Enter gives them back, so P still picks. The folders
// added and their subfolders open by themselves, so that three levels show, packages as the Photos
// library left closed; one closed stays closed while the app runs (plan step 2.84, record 0067).
// Its rows are drawn by the design system's tree rows (plan step 2.91); its behaviour is its own.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { FolderNode } from "./types";
import { Button } from "../Button";
import { Icon } from "../Icon";

type Children = FolderNode[] | "loading" | "failed";

interface Row {
  node: FolderNode;
  level: number;
  parent: string | null;
}

/** How long a folder stays under a drag before it opens, in milliseconds (my number, unchecked). */
const SPRING_MS = 800;
/** The levels that open by themselves, the folders added being the first: two, so three show. */
const OPEN_LEVELS = 2;

export function FoldersPanel(props: {
  id: string;
  side: "left" | "right";
  roots: FolderNode[];
  /** From the folder added that holds the folder open, down to it: opened, the last highlighted. */
  chain: string[];
  counts: Record<string, number>;
  onOpen: (path: string) => void;
  onAdd: () => void;
  onMenu: (folder: FolderNode, added: boolean) => void;
  /** A folder's subfolders, read by the app, each time the folder opens. */
  loadSubfolders: (path: string) => Promise<FolderNode[]>;
  /** The key for File → Open Folder…, shown on the + button, such as "⌘O". */
  openKey?: string;
  /** The folder photos are dragged over (plan step 2.71): lit up, and opened after a moment, so a
   * drag can reach a subfolder, as Finder's folders spring open. */
  dropTarget?: string | null;
  /** The panel's element, for the Filters' ticks held in place (heldInPlace.ts). */
  asideRef?: (element: HTMLElement | null) => void;
  /** What sits under the folders: Sort and Filters, once a folder is open (plan step 2.99). */
  sections?: ReactNode;
}) {
  const { id, side, roots, chain, counts, onOpen, onAdd, onMenu, loadSubfolders, openKey, dropTarget = null, asideRef, sections } = props;
  const open = chain.length ? chain[chain.length - 1] : null;
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [children, setChildren] = useState<Map<string, Children>>(() => new Map());
  const [focused, setFocused] = useState<string | null>(null);

  /** Reads a folder's subfolders, again when `fresh`, as another app may have added one. */
  const read = (path: string, fresh = false) => {
    if (!fresh && Array.isArray(children.get(path))) return;
    setChildren((c) => new Map(c).set(path, c.get(path) && Array.isArray(c.get(path)) ? c.get(path)! : "loading"));
    loadSubfolders(path)
      .then((found) => setChildren((c) => new Map(c).set(path, found)))
      .catch(() => setChildren((c) => new Map(c).set(path, "failed")));
  };
  const expand = (path: string, fresh = false) => {
    setExpanded((e) => new Set(e).add(path));
    read(path, fresh);
  };
  const collapse = (path: string) =>
    setExpanded((e) => {
      const next = new Set(e);
      next.delete(path);
      return next;
    });

  // A folder held under a drag for a moment opens, to show its subfolders, read again if it was
  // open already, as one opened by itself is (plan step 2.84), so that the drag reaches a folder
  // made since.
  useEffect(() => {
    if (!dropTarget) return;
    const timer = window.setTimeout(() => expand(dropTarget, true), SPRING_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropTarget]);

  // The folders added and their subfolders, down to OPEN_LEVELS, opened by themselves once each, as
  // their subfolders are read: at each launch, and when a folder is added or a subfolder appears.
  // Not a package, which the system shows as one file, nor a folder missing.
  const opened = useRef(new Set<string>());
  useEffect(() => {
    const walk = (nodes: FolderNode[], level: number) => {
      for (const node of nodes) {
        if (level > OPEN_LEVELS || !node.hasSubfolders || node.package || node.missing) continue;
        if (!opened.current.has(node.path)) {
          opened.current.add(node.path);
          expand(node.path);
        }
        const found = children.get(node.path);
        if (expanded.has(node.path) && Array.isArray(found)) walk(found, level + 1);
      }
    };
    walk(roots, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roots, children, expanded]);

  // A folder opened: the folders above it opened, their subfolders read again, and it in focus.
  const chainKey = chain.join("\n");
  useEffect(() => {
    for (const path of chain.slice(0, -1)) expand(path, true);
    if (open) setFocused(open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chainKey]);

  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (nodes: FolderNode[], level: number, parent: string | null) => {
      for (const node of nodes) {
        out.push({ node, level, parent });
        const found = children.get(node.path);
        if (expanded.has(node.path) && Array.isArray(found)) walk(found, level + 1, node.path);
      }
    };
    walk(roots, 1, null);
    return out;
  }, [roots, children, expanded]);

  // The folder Tab reaches: the one last moved to, else the folder open, else the first.
  const tabStop = rows.some((r) => r.node.path === focused) ? focused : rows.some((r) => r.node.path === open) ? open : (rows[0]?.node.path ?? null);

  const choose = (node: FolderNode) => {
    setFocused(node.path);
    if (node.path !== open) onOpen(node.path);
  };
  const toggle = (node: FolderNode) => (expanded.has(node.path) ? collapse(node.path) : expand(node.path));

  const focusRow = (tree: HTMLElement, path: string) => {
    setFocused(path);
    tree.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)?.focus();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const tree = event.currentTarget;
    const at = rows.findIndex((r) => r.node.path === (document.activeElement as HTMLElement | null)?.dataset.path);
    if (at < 0) return;
    const row = rows[at];
    const path = row.node.path;
    const go = (index: number) => rows[index] && focusRow(tree, rows[index].node.path);
    if (event.key === "ArrowDown") go(at + 1);
    else if (event.key === "ArrowUp") go(at - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(rows.length - 1);
    else if (event.key === "ArrowRight") {
      if (row.node.hasSubfolders && !expanded.has(path)) expand(path);
      else if (rows[at + 1]?.parent === path) go(at + 1);
    } else if (event.key === "ArrowLeft") {
      if (expanded.has(path)) collapse(path);
      else if (row.parent) go(rows.findIndex((r) => r.node.path === row.parent));
    } else if (event.key === "Enter") {
      choose(row.node);
      (document.activeElement as HTMLElement | null)?.blur();
    } else if (event.key === "Escape") (document.activeElement as HTMLElement | null)?.blur();
    else return;
    // The photos don't move with the panel's keys; the others, P among them, reach them.
    event.preventDefault();
    event.stopPropagation();
  };

  // A click keeps the keys with the photos: the row doesn't take focus.
  const keepFocus = (event: MouseEvent) => event.preventDefault();

  const item = (node: FolderNode, level: number, parent: string | null) => {
    const isOpen = expanded.has(node.path);
    const found = children.get(node.path);
    const count = counts[node.path];
    return (
      <li
        key={node.path}
        role="treeitem"
        aria-level={level}
        aria-expanded={node.hasSubfolders ? isOpen : undefined}
        aria-selected={node.path === open}
        tabIndex={node.path === tabStop ? 0 : -1}
        data-path={node.path}
        onFocus={(e) => {
          if (e.target === e.currentTarget) setFocused(node.path);
        }}
      >
        <div
          className={`pu-tree-row folder-row${node.path === open ? " open" : ""}${node.missing ? " missing" : ""}${node.path === dropTarget ? " drop-target" : ""}`}
          data-current={node.path === open || undefined}
          data-quiet={node.missing || undefined}
          data-drop-target={node.path === dropTarget || undefined}
          data-drop-folder={node.missing ? undefined : node.path}
          style={{ paddingLeft: `calc(${(level - 1) * 14 + 4}px * var(--pu-text-scale, 1))` }}
          title={node.missing ? `Not found: ${node.path}` : node.path}
          data-check="folder-row"
          onMouseDown={keepFocus}
          onClick={() => choose(node)}
          onContextMenu={(e) => {
            e.preventDefault();
            onMenu(node, parent === null);
          }}
        >
          <span
            className={`pu-tree-twisty folder-twisty${isOpen ? " open" : ""}`}
            data-open={isOpen || undefined}
            data-check="folder-twisty"
            onClick={(e) => {
              e.stopPropagation();
              if (node.hasSubfolders) toggle(node);
            }}
          >
            {node.hasSubfolders && (
              <svg className="chevron" width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2.5 4.5h9L7 10.5z" />
              </svg>
            )}
          </span>
          <Icon name={isOpen ? "folder-open" : "folder"} className="pu-tree-icon folder-icon" />
          <span className="pu-tree-name folder-name">{node.name}</span>
          <span className="pu-tree-count folder-count">{node.missing ? "Not found" : count ? count.toLocaleString() : ""}</span>
        </div>
        {isOpen && node.hasSubfolders && (
          <ul role="group">
            {Array.isArray(found) ? (
              found.map((child) => item(child, level + 1, node.path))
            ) : (
              <li role="none" className="folder-note" style={{ paddingLeft: `calc(${level * 14 + 22}px * var(--pu-text-scale, 1))` }}>
                {found === "failed" ? "Can't be read" : "…"}
              </li>
            )}
          </ul>
        )}
      </li>
    );
  };

  return (
    <aside id={id} ref={asideRef} className={`folders-panel at-${side}`} aria-label="Library panel">
      <header className="folders-head">
        <h2>Folders</h2>
        <Button variant="quiet" icon="plus" className="folders-add" title={openKey ? `Open Folder… (${openKey})` : "Open Folder…"} aria-label="Open Folder…" data-check="folders-add" onPress={() => onAdd()} />
      </header>
      {roots.length ? (
        <ul className="folders-tree" role="tree" aria-label="Folders" onKeyDown={onKeyDown}>
          {roots.map((root) => item(root, 1, null))}
        </ul>
      ) : (
        <p className="folders-empty">
          <Button variant="quiet" onPress={() => onAdd()}>
            Open Folder…
          </Button>
        </p>
      )}
      {sections && <div className="library-sections">{sections}</div>}
    </aside>
  );
}
