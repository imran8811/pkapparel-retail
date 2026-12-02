import { Container } from "@/components/layout/container";
import { specValue, type Product } from "@/lib/shop";

/** Description, details and size guide of a product (the parts that don't change with the colour). */
export function ProductDetails({ product }: { product: Product }) {
  const paragraphs = product.description.split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean);
  const chart = product.size_chart;

  if (paragraphs.length === 0 && product.specs.length === 0 && !chart) return null;

  return (
    <section className="border-t border-border py-14 sm:py-16">
      <Container className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="grid min-w-0 content-start gap-12 lg:col-span-7">
          {paragraphs.length > 0 ? (
            <div>
              <h2 className="text-2xl font-bold tracking-tight">About this product</h2>
              <div className="mt-4 grid gap-4 leading-relaxed text-foreground/85">
                {paragraphs.map((text, index) => (
                  <p key={index} className="whitespace-pre-line">
                    {text}
                  </p>
                ))}
              </div>
            </div>
          ) : null}

          {chart ? (
            <div id="size-guide" className="scroll-mt-24">
              <h2 className="text-2xl font-bold tracking-tight">Size guide</h2>
              <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-white">
                <table className="w-full min-w-[28rem] text-sm">
                  <caption className="px-4 pt-3 pb-1 text-left text-xs text-muted-foreground">
                    {chart.name}, in {chart.unit === "in" ? "inches" : "centimetres"}
                    {chart.note ? `. ${chart.note}` : ""}
                  </caption>
                  <thead className="bg-cotton-100 text-left">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-medium">
                        Size
                      </th>
                      {chart.measurements.map((name) => (
                        <th key={name} scope="col" className="px-4 py-2.5 font-medium whitespace-nowrap">
                          {name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {chart.rows.map((row) => (
                      <tr key={row.size} className="border-t border-border">
                        <th scope="row" className="px-4 py-2 text-left font-mono font-medium">
                          {row.size}
                        </th>
                        {row.values.map((value, index) => (
                          <td key={index} className="px-4 py-2 tabular-nums">
                            {value || "–"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>

        {product.specs.length > 0 ? (
          <aside className="min-w-0 lg:col-span-5">
            <h2 className="text-2xl font-bold tracking-tight">Details</h2>
            <dl className="mt-4 divide-y divide-border rounded-2xl border border-border bg-white">
              {product.specs.map((spec) => (
                <div key={spec.key} className="grid grid-cols-[8.5rem_1fr] gap-4 px-4 py-3 text-sm">
                  <dt className="text-muted-foreground">{spec.label}</dt>
                  <dd>{specValue(spec.key, spec.value)}</dd>
                </div>
              ))}
            </dl>
          </aside>
        ) : null}
      </Container>
    </section>
  );
}
