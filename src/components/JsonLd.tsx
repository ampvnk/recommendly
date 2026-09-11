/**
 * Structured data block.
 *
 * `<` is escaped because a value containing "</script>" would otherwise close
 * the tag early and let page data become markup.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  )
}
