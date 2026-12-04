import { displayModel, pickDisplayedFitment } from "@/lib/catalog-runtime";
import { ProductImage } from "@/components/product-image";
import { ProductTagBadges } from "@/components/product-tag-badges";
import { OutOfStockBadge } from "@/components/out-of-stock-badge";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { toast } from "sonner";
import { DemoBanner } from "@/components/demo-banner";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { useCart } from "@/lib/cart";
import { categoryName, loadProduct, loadRelated, quoteMessage, waLink } from "@/lib/catalog";
import { displayYears, yearsFromTitle, primaryOeLine, splitOe } from "@/lib/part-display";
import { breadcrumbJsonLd, pageDescription, pageTitle, productJsonLd } from "@/lib/seo";
import { priceOrQuoteLabel } from "@/lib/prices";
import { packUnitPriceLabel } from "@/lib/pack-price";
import { isWorkshopPackSku } from "@/lib/display-taxonomy";
import { DeliveryLeadTimes } from "@/components/delivery-lead-times";
import { bootAdminOverlay } from "@/lib/admin/boot-overlay";
import { useCatalogOverlayRev } from "@/components/catalog-overlay-sync";
import { overlayImage } from "@/lib/admin/public-overlay";
import { samsonixModelLabel } from "@/lib/samsonix-products";
import { parentCategoryOf } from "@/lib/accessory-categories";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ params }) => {
    await bootAdminOverlay();
    const product = await loadProduct(params.id);
    if (!product) throw notFound();
    const related = await loadRelated(product);
    return { product, related };
  },
  pendingComponent: () => (
    <div className="mx-auto max-w-[1180px] px-5 py-16 text-center text-muted">טוען מוצר…</div>
  ),
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) return { meta: [{ title: pageTitle("מוצר לא נמצא") }] };
    return {
      meta: [
        { title: pageTitle(product.name) },
        { name: "description", content: pageDescription(product.description || product.name) },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  useCatalogOverlayRev();
  const add = useCart((s) => s.add);
  const image = overlayImage(product.sku) || product.image;
  const cat = categoryName(product.category) || "קטגוריה";
  const shownFitment = pickDisplayedFitment(product);
  const years = displayYears("", shownFitment.yearFrom, shownFitment.yearTo);
  const titleYears = yearsFromTitle(product.name);
  const conflictingYears =
    titleYears &&
    shownFitment.yearFrom &&
    (titleYears.from !== shownFitment.yearFrom || titleYears.to !== shownFitment.yearTo);
  const oeLine = primaryOeLine(product.oe);
  const extraAfter = splitOe(product.oe).aftermarket.length;

  return (
    <div className="mx-auto max-w-[1180px] px-5 pt-7 pb-16">
      <JsonLd data={productJsonLd(product)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "ראשי", path: "/" },
          ...(parentCategoryOf(product.category) && categoryName(parentCategoryOf(product.category))
            ? [
                {
                  name: categoryName(parentCategoryOf(product.category))!,
                  path: `/results?category=${parentCategoryOf(product.category)}`,
                },
              ]
            : []),
          { name: cat, path: `/results?category=${product.category}` },
          { name: product.name, path: `/product/${product.id}` },
        ])}
      />
      <DemoBanner />
      <nav className="mb-3 text-sm text-muted">
        <Link to="/" className="hover:text-fg">
          ראשי
        </Link>
        <span className="mx-1.5">/</span>
        {parentCategoryOf(product.category) && categoryName(parentCategoryOf(product.category)) ? (
          <>
            <Link
              to="/results"
              search={{ category: parentCategoryOf(product.category) }}
              className="hover:text-fg"
            >
              {categoryName(parentCategoryOf(product.category))}
            </Link>
            <span className="mx-1.5">/</span>
          </>
        ) : null}
        <Link to="/results" search={{ category: product.category }} className="hover:text-fg">
          {cat}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-fg-soft">{product.sku}</span>
      </nav>
      <div className="grid grid-cols-1 gap-7 rounded-xl border border-line bg-card p-5 md:grid-cols-[1.1fr_0.9fr] md:p-6">
        <div
          data-product-photo
          className="relative grid aspect-[4/5] max-h-[300px] w-full place-items-center rounded-lg border border-line bg-white"
        >
          <ProductTagBadges sku={product.sku} />
          <OutOfStockBadge sku={product.sku} />
          <ProductImage
            src={image}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-contain p-3"
          />
        </div>
        <div>
          <span className="inline-block rounded-full bg-ok/12 px-2 py-0.5 text-[11px] font-bold text-ok">
            {product.condition}
          </span>
          <h1 className="mt-2 mb-2 text-[28px] leading-snug">{product.name}</h1>
          <div className="mb-4 flex items-baseline gap-2">
            <span className="text-lg font-bold text-accent-warm tabular-nums">
              {priceOrQuoteLabel(product.sku)}
            </span>
            {packUnitPriceLabel(product.sku, product.name) ? (
              <span className="mr-2 text-xs text-muted tabular-nums">
                {packUnitPriceLabel(product.sku, product.name)}
              </span>
            ) : null}
          </div>
          <dl className="mb-4 grid grid-cols-[7.5rem_1fr] gap-x-2.5 gap-y-2 text-sm">
            <dt className="text-muted">מק״ט חנות</dt>
            <dd className="font-semibold">{product.sku}</dd>
            {oeLine ? (
              <>
                <dt className="text-muted">מספרי יצרן</dt>
                <dd className="font-semibold">
                  {oeLine}
                  {extraAfter ? (
                    <span className="mt-1 block text-xs font-normal text-muted">
                      יש גם מספרי חליפיים אצל הספק — נאשר לפי הרכב, לא לפי הרשימה הארוכה.
                    </span>
                  ) : null}
                </dd>
              </>
            ) : null}
            {product.side ? (
              <>
                <dt className="text-muted">צד</dt>
                <dd className="font-semibold">{product.side}</dd>
              </>
            ) : null}
            {shownFitment.make ? (
              <>
                <dt className="text-muted">יצרן</dt>
                <dd className="font-semibold">{shownFitment.make}</dd>
              </>
            ) : null}
            {shownFitment.model ? (
              <>
                <dt className="text-muted">דגם</dt>
                <dd className="font-semibold">{displayModel(shownFitment.make, shownFitment.model) || shownFitment.model}</dd>
              </>
            ) : null}
            {years ? (
              <>
                <dt className="text-muted">שנים</dt>
                <dd className="font-semibold">{years}</dd>
              </>
            ) : product.vehicleFitment ? (
              <>
                <dt className="text-muted">התאמה לרכב</dt>
                <dd className="font-semibold">{product.vehicleFitment}</dd>
              </>
            ) : samsonixModelLabel(product.sku) ? (
              <>
                <dt className="text-muted">דגם</dt>
                <dd className="font-semibold">
                  {samsonixModelLabel(product.sku)!.replace(/^סמסוניקס · דגם /, "")}
                </dd>
              </>
            ) : (
              <>
                <dt className="text-muted">רכב</dt>
                <dd className="font-semibold">יש לאשר לפי מספר רכב</dd>
              </>
            )}
          </dl>
          {conflictingYears ? (
            <p
              className="mb-4 rounded-md border border-line bg-elevated px-3 py-2.5 text-sm"
              role="note"
            >
              שנות הכותרת שונות מנתוני ההתאמה של הספק. אין לראות בכך אישור התאמה; חובה לבדוק לפי VIN
              ומק״ט יצרן.
            </p>
          ) : null}
          <p className="mb-4 leading-relaxed text-fg-soft">{product.description}</p>
          <DeliveryLeadTimes className="mb-4 rounded-md border border-line bg-elevated px-3 py-2.5 text-sm text-fg-soft space-y-1" />
          {samsonixModelLabel(product.sku) ? null : (
          <p className="mb-4 rounded-md border border-line bg-elevated px-3 py-2.5 text-sm text-muted">
            לפני התקנה יש לאשר התאמה לפי מספר רכב או מק״ט יצרן. חלק חליפי אינו בהכרח מקורי.{" "}
            <Link
              to="/legal/$slug"
              params={{ slug: "shipping" }}
              className="text-accent-hot underline"
            >
              אחריות והתאמה
            </Link>
          </p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            {isWorkshopPackSku(product.sku) ? null : (
            <Button
              className="flex-1"
              onClick={() => {
                add(product.id, 1);
                toast.success("נוסף לרשימת הצעת מחיר", { description: product.name });
              }}
            >
              הוסף להצעה
            </Button>
            )}
            <a
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-semibold text-fg hover:bg-accent-hot"
              target="_blank"
              rel="noreferrer"
              href={waLink(quoteMessage(product))}
              onClick={(e) => {
                e.currentTarget.href = waLink(quoteMessage(product));
              }}
            >
              <WhatsAppIcon className="size-4" />
              {isWorkshopPackSku(product.sku) ? "בירור מחיר בוואטסאפ" : "לבירור מלאי"}
            </a>
          </div>
        </div>
      </div>
      {related.length ? (
        <>
          <div className="mt-7 mb-4">
            <h2 className="text-[26px] tracking-tight">
              {product.make || product.model ? "חלקים נוספים לאותו רכב" : "חלקים דומים"}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
