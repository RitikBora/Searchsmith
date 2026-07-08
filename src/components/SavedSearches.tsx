"use client";

import type { SavedSearch } from "@/lib/savedSearches";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export interface SavedSearchesProps {
  searches: SavedSearch[];
  onLoad: (search: SavedSearch) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export function SavedSearches({
  searches,
  onLoad,
  onDelete,
  onTogglePin,
}: SavedSearchesProps) {
  if (searches.length === 0) {
    return (
      <p className="text-[var(--text-xs)] text-[var(--text-muted)]">No saved searches yet.</p>
    );
  }

  // the list is already newest-first by construction; only pull pinned
  // entries to the front, keeping everything else in place (stable sort)
  const sorted = [...searches].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-3">
      {sorted.map((s) => (
        <Card key={s.id} interactive padding="18px">
          <button
            type="button"
            onClick={() => onLoad(s)}
            className="block w-full text-left"
          >
            <div className="mb-[var(--space-2)] flex items-center gap-[var(--space-2)]">
              <span
                className="truncate font-[var(--weight-semibold)] text-[15px] text-[var(--ink-900)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {s.name}
              </span>
              {s.pinned && (
                <Badge tone="accent" size="sm">
                  Pinned
                </Badge>
              )}
            </div>
            <div className="truncate font-[family-name:var(--font-mono)] text-[12.5px] text-[var(--text-muted)]">
              {s.rawText || "—"}
            </div>
          </button>
          <div className="mt-[var(--space-3)] flex items-center gap-[var(--space-2)]" style={{ borderTop: "1px solid var(--border-default)", paddingTop: "var(--space-3)" }}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTogglePin(s.id)}
              iconLeft={<Icon name="bookmark" size={13} />}
            >
              {s.pinned ? "Unpin" : "Pin"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(s.id)}
              iconLeft={<Icon name="x" size={13} />}
              style={{ color: "var(--danger)" }}
            >
              Delete
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
