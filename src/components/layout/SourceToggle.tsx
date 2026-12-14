import { useTranslation } from "react-i18next";
import { useSource } from "../../hooks/useSource";
import { SOURCES } from "../../lib/sources";

export function SourceToggle() {
  const { t } = useTranslation();
  const { source, setSource } = useSource();

  return (
    <div
      role="radiogroup"
      aria-label={t("source.label")}
      className="inline-flex h-10 items-center gap-0.5 rounded-lg border border-border bg-surface-2 p-0.5"
    >
      {SOURCES.map((option) => {
        const active = option.id === source;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={option.label}
            title={option.label}
            onClick={() => setSource(option.id)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
              active ? "bg-accent/25 ring-1 ring-accent" : "opacity-50 hover:opacity-100"
            }`}
          >
            <img
              src={option.icon}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 rounded-[5px]"
              draggable={false}
            />
          </button>
        );
      })}
    </div>
  );
}
