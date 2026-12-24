export function FormFeedback({ state }: { state: { error?: string; success?: string } }) {
  return (
    <>
      {state.error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">{state.error}</p>}
      {state.success && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">{state.success}</p>}
    </>
  );
}
