// The title of the Community pages. Lower than PageHeader, so the forum and the
// chat start high on the screen.
export function CommunityHeader({
  title,
  intro,
}: {
  title: string;
  intro: string;
}) {
  return (
    <div className="border-b border-border-soft bg-surface-alt">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9">
        <h1 className="text-3xl tracking-tight text-ink sm:text-5xl">
          {title}
        </h1>
        <p className="mt-2 text-ink-soft sm:text-lg">{intro}</p>
      </div>
    </div>
  );
}
