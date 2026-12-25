import { site } from "@/content/site";

/** Static markup for the chapter menu and the toast. Both stay hidden for now. */
export default function CommandPalette() {
  const { labels } = site;

  return (
    <>
      <div className="palette" hidden>
        <div className="palette-box" role="dialog" aria-modal="true" aria-label={labels.paletteAria}>
          <input
            className="palette-input"
            type="text"
            placeholder={labels.palettePlaceholder}
            aria-label={labels.paletteInputAria}
            autoComplete="off"
            spellCheck={false}
          />
          <ul className="palette-list" role="listbox" />
          <p className="palette-hint">{labels.paletteHint}</p>
        </div>
      </div>
      <div className="toast" role="status" aria-live="polite" />
    </>
  );
}
