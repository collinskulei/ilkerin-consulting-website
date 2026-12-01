/** One-line confirmation after a redirect (?saved=1 / ?deleted=1). */
export function SavedNotice({ params }: { params: Record<string, string | string[] | undefined> }) {
  const message = params.saved ? "Saved. The website is updated." : params.deleted ? "Deleted." : null;
  if (!message) return null;
  return (
    <p role="status" className="mb-6 rounded-lg border border-green-700/25 bg-green-50 p-3.5 text-sm text-green-900">
      {message}
    </p>
  );
}

export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
