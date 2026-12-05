export default function Loading() {
  return (
    <main className="min-h-dvh bg-canvas">
      <div className="mx-auto w-full max-w-[1280px] px-6 py-10 sm:py-14">
        <div className="h-10 w-28 rounded-[8px] border border-hairline bg-surface-1" />

        <div className="mt-8 space-y-3">
          <div className="h-4 w-24 rounded-[4px] border border-hairline bg-surface-1" />
          <div className="h-9 w-80 max-w-full rounded-[6px] border border-hairline bg-surface-1" />
          <div className="h-4 w-[520px] max-w-full rounded-[4px] border border-hairline bg-surface-1" />
          <div className="h-4 w-[440px] max-w-full rounded-[4px] border border-hairline bg-surface-1" />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="h-32 rounded-[12px] border border-hairline bg-surface-1" />
          <div className="h-32 rounded-[12px] border border-hairline bg-surface-1" />
          <div className="h-32 rounded-[12px] border border-hairline bg-surface-1" />
        </div>

        <div className="mt-8 h-48 rounded-[16px] border border-hairline bg-surface-1" />
      </div>
    </main>
  );
}
