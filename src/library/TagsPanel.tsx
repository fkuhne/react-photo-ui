// From PhotoMatch's app/src/TagsPanel.tsx at its commit 342e5af (plan step 5.2, record 0014): its types from the library's own, the controls from beside it.
// The photographer's tags (plan step 2.55, record 0042): those of the photos selected, or of the
// one shown in the large view, each with an × to take it off them; one on only some of them,
// "3 of 5", which a click adds to all; and a field that adds tags, completing from the folder's.
// Typed as Lightroom Classic has them typed: commas between tags, `>` or `|` between levels.
import { useMemo, type Ref } from "react";
import type { PhotoEntry } from "./types";
import { PanelSection } from "./SidePanel";
import { Field } from "../Field";
import { Tags } from "../Tags";

interface EditorProps {
  /** The photos it acts on. */
  photos: PhotoEntry[];
  /** Every tag of the folder, for completing. */
  folderTags: string[];
  onAdd: (tags: string[]) => void;
  onRemove: (tag: string) => void;
  inputRef?: Ref<HTMLInputElement>;
  /** Esc in the field, as the large view's box closes on it. */
  onEscape?: () => void;
}

export function TagsEditor({ photos, folderTags, onAdd, onRemove, inputRef, onEscape }: EditorProps) {
  const counts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const photo of photos) for (const tag of photo.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    return [...counts].sort(([a], [b]) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, [photos]);
  if (!photos.length) return <p className="muted small">Select photos to tag them.</p>;
  const n = photos.length;
  // The design system's chips (plan step 2.91, record 0074): a tag on some of the photos adds itself
  // to all on a click. The field keeps the system's suggestions, its datalist: the design system's
  // field that suggests, here, held the app up while photos were moved, in two runs of the
  // self-check, the cause not found.
  return (
    <div className="tags-editor" data-check="tags-editor">
      {counts.length > 0 && (
        <Tags
          aria-label="The photos' tags"
          className="tag-chips"
          items={counts.map(([tag, count]) => {
            const partial = count < n;
            return {
              id: tag,
              label: tag,
              name: (
                <>
                  <span className="tag-name">{tag}</span>
                  {partial && <span className="tag-share">{`${count} of ${n}`}</span>}
                </>
              ),
              title: partial ? `On ${count} of ${n} photos: click to add it to all` : tag,
              acts: partial,
              className: partial ? "partial" : undefined,
              data: { "data-tag": tag, "data-check": `tag-${tag}` },
              removeData: { "data-check": `tag-remove-${tag}` },
            };
          })}
          onAction={(tag) => onAdd([tag])}
          onRemove={(tag) => onRemove(tag)}
          removeLabel={(item) => `Remove ${item.label}`}
        />
      )}
      <Field
        ref={inputRef}
        className="tag-input"
        data-check="tag-input"
        list="folder-tags"
        aria-label="Add tags"
        placeholder={n > 1 ? `Add tags to ${n} photos` : "Add tags"}
        title="Commas between tags; > between levels, as Travel > Portugal"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            const tags = e.currentTarget.value.split(",").map((tag) => tag.trim()).filter(Boolean);
            if (tags.length) onAdd(tags);
            e.currentTarget.value = "";
          } else if (e.key === "Escape") {
            e.currentTarget.blur();
            onEscape?.();
          }
          e.stopPropagation();
        }}
      />
      <datalist id="folder-tags">
        {folderTags.map((tag) => (
          <option key={tag} value={tag} />
        ))}
      </datalist>
    </div>
  );
}

/** The Tags section of the side panel. */
export function TagsSection(props: EditorProps & { open: boolean; onToggle: () => void }) {
  const { open, onToggle, ...editor } = props;
  const n = editor.photos.length;
  return (
    <PanelSection
      name="Tags"
      className="tags-section"
      open={open}
      onToggle={onToggle}
      summary={!open && n > 0 ? <p className="muted small panel-summary">{n === 1 ? "1 photo selected" : `${n} photos selected`}</p> : undefined}
    >
      <TagsEditor {...editor} />
    </PanelSection>
  );
}
