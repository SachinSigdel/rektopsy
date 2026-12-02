// Structured data for search engines. `<` is escaped so a string can never close
// the script tag (Next's JSON-LD guide).
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
