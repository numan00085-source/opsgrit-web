import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import { getAllPosts, getPost, getRelated, getTakeaways } from "@/lib/posts";
import { SITE } from "@/lib/site";
import { formatDate } from "@/components/PostCard";
import TableOfContents from "@/components/TableOfContents";
import NewsletterCard from "@/components/NewsletterCard";
import AdUnit from "@/components/AdUnit";
import SponsorAd from "@/components/SponsorAd";
import { adsenseClient, getSettings } from "@/lib/settings";
import ReadingProgress from "@/components/ReadingProgress";
import ShareBar from "@/components/ShareBar";
import { RaciEmbed, ToolCard, Download, PartnerCard } from "@/components/MdxParts";

function SponsoredLink(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const external = typeof props.href === "string" && /^https?:\/\//i.test(props.href);
  // eslint-disable-next-line jsx-a11y/anchor-has-content
  return external ? <a {...props} rel="sponsored noopener noreferrer" target="_blank" /> : <a {...props} />;
}

// Affiliate links (tracking links such as ?partner=) are marked sponsored so search engines know there is a commercial relationship.
function ArticleLink(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const affiliate = typeof props.href === "string" && /^https?:\/\/(www\.)?jotform\.com\/[^?#]*\?partner=/i.test(props.href);
  // eslint-disable-next-line jsx-a11y/anchor-has-content
  return affiliate ? <a {...props} rel="sponsored noopener noreferrer" target="_blank" /> : <a {...props} />;
}

// Wide tables scroll inside their own box, so a phone never has to scroll the whole page sideways.
function ScrollTable(props: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="my-8 overflow-x-auto rounded-xl border border-cream-300 bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500" role="region" aria-label="Table" tabIndex={0}>
      <table {...props} className="!my-0 w-full min-w-[34rem] text-[15px] [&_td]:!px-4 [&_td]:!py-3 [&_th]:!px-4 [&_th]:!py-3" />
    </div>
  );
}

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.seoTitle,
    description: post.metaDescription,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.metaDescription,
      publishedTime: post.date,
      authors: [post.author],
      images: post.coverImage ? [post.coverImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.metaDescription,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = getRelated(post, 4);
  const takeaways = getTakeaways(post.content);
  const topicSlug = post.category.toLowerCase().replace(/\s+/g, "-");
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      { "@type": "ListItem", position: 2, name: post.category, item: `${SITE.url}/topics/${topicSlug}` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${SITE.url}/blog/${post.slug}` },
    ],
  };

  const faqLd = post.faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updated,
    author: { "@type": "Person", name: post.author, url: `${SITE.url}/about#sam`, image: `${SITE.url}/images/sam-avatar.webp` },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    mainEntityOfPage: `${SITE.url}/blog/${post.slug}`,
    image: post.coverImage
      ? post.coverImage.startsWith("/")
        ? `${SITE.url}${post.coverImage}`
        : post.coverImage
      : undefined,
  };

  return (
    <div className="container-page py-12">
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />}
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-500">
        <Link href="/" className="hover:text-gold-700">Home</Link> / <Link href={`/topics/${topicSlug}`} className="hover:text-gold-700">{post.category}</Link>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="min-w-0">
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/topics/${topicSlug}`} className="chip">{post.category}</Link>
              <span className="chip" aria-label={`Read time ${post.readTime}`}>⏱ {post.readTime}</span>
            </div>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">{post.title}</h1>
            {post.excerpt && <p className="mt-5 text-xl leading-relaxed text-ink-600">{post.excerpt}</p>}
            <p className="mt-6 text-sm text-ink-500">
              By <Link href="/about#sam" className="font-medium text-ink-800 underline decoration-gold-500 underline-offset-2">{post.author}</Link> · Published {formatDate(post.date)}
              {post.updated !== post.date && <> · Updated {formatDate(post.updated)}</>}
            </p>
            <p className="mt-1 text-xs text-ink-500">
              AI-assisted research and drafting, automated editorial review and publisher spot-checks.{" "}
              <Link href="/editorial-policy" className="underline underline-offset-2">How we make articles</Link>
            </p>
          </header>

          {post.affiliate && !post.sponsored && (
            <aside aria-label="Affiliate disclosure" className="mt-6 rounded-xl border border-cream-300 bg-white/70 p-4 text-sm leading-relaxed text-ink-600">
              <strong className="text-ink-800">Affiliate disclosure:</strong> this article contains an affiliate link to {post.affiliate}. If you sign up through it, OpsGrit may earn a commission at no extra cost to you. Our{" "}
              <Link href="/affiliate-disclosure" className="font-semibold underline decoration-gold-500 underline-offset-2">disclosure</Link> explains how we handle this.
            </aside>
          )}

          {post.sponsored && (
            <aside
              aria-label="Sponsored content notice"
              className="mt-8 rounded-xl border border-gold-400/60 bg-gold-100/60 p-4 text-sm leading-relaxed text-ink-700"
            >
              <strong className="text-ink-900">Sponsored content.</strong>{" "}
              {post.sponsor ? `This article was sponsored by ${post.sponsor}. ` : "This article was sponsored. "}
              Sponsors do not influence our independent coverage. <a className="font-semibold underline decoration-gold-500 underline-offset-2" href="/advertise">Learn more</a>.
            </aside>
          )}

          {post.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImage}
              alt={`Illustration for ${post.title}`}
              width={1600}
              height={900}
              fetchPriority="high"
              className="mt-10 aspect-[16/9] w-full rounded-2xl border border-cream-300 object-cover shadow-[0_18px_40px_-24px_rgba(122,91,16,0.5)]"
            />
          )}

          {post.shortAnswer && (
            <aside aria-label="Short answer" className="mt-10 rounded-2xl border-l-4 border-gold-500 bg-white/70 p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-700">Short answer</p>
              <p className="mt-2 text-[17px] leading-relaxed text-ink-900">{post.shortAnswer}</p>
            </aside>
          )}

          {takeaways.length > 0 && (
            <aside aria-label="In short" className="mt-10 rounded-2xl border border-gold-400/50 bg-gold-100/50 p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-700">In short</p>
              <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-800">
                {takeaways.map((t) => (
                  <li key={t} className="flex gap-3"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" /><span>{t}</span></li>
                ))}
              </ul>
            </aside>
          )}

          <SponsorAd placement="article-top" seed={post.slug} />

          <div id="article-body" className="prose prose-lg mt-10 max-w-none prose-a:underline-offset-4 prose-pre:bg-ink-900 prose-code:before:content-none prose-code:after:content-none prose-img:rounded-xl">
            <MDXRemote
              source={post.content}
              components={post.sponsored ? { table: ScrollTable, a: SponsoredLink, RaciEmbed, ToolCard, Download, PartnerCard } : { table: ScrollTable, a: ArticleLink, RaciEmbed, ToolCard, Download, PartnerCard }}
              options={{
                mdxOptions: {
                  remarkPlugins: [remarkGfm],
                  rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { behavior: "wrap" }]],
                },
              }}
            />
          </div>

          {post.faq.length > 0 && (
            <section id="faq" aria-labelledby="faq-heading" className="mt-14">
              <h2 id="faq-heading" className="text-2xl font-extrabold text-ink-900">Frequently asked questions</h2>
              <div className="mt-5 divide-y divide-cream-300 rounded-2xl border border-cream-300 bg-white/70">
                {post.faq.map((f) => (
                  <div key={f.q} className="p-5">
                    <h3 className="text-base font-bold text-ink-900">{f.q}</h3>
                    <p className="mt-2 leading-relaxed text-ink-700">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <ShareBar url={`${SITE.url}/blog/${post.slug}`} title={post.title} />

          <SponsorAd placement="article-end" seed={post.slug} />

          <AdUnit client={adsenseClient()} slot={getSettings().adsense.slotArticle} />

          <aside
            aria-label="About the author"
            className="card mt-14 flex gap-4 p-6"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sam-avatar.webp" alt="Default profile picture for Sam, the OpsGrit byline" width={56} height={56} className="h-14 w-14 shrink-0 rounded-full border border-cream-300 object-cover" />
            <div>
              <p className="font-semibold text-ink-900"><Link href="/about#sam" className="hover:underline">{post.author}</Link>, OpsGrit</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">
                Sam is the editorial byline of OpsGrit. Articles are researched from primary sources and drafted with AI assistance, checked by our
                automated editorial review before publication and spot-checked by the publisher from time to time. We do not claim professional credentials for the byline. Prices and features change, so check the vendor before
                you buy. See our <Link className="font-semibold underline decoration-gold-500 underline-offset-2" href="/editorial-policy">editorial policy</Link>{" "}
                or <Link className="font-semibold underline decoration-gold-500 underline-offset-2" href="/contact">report an error</Link>.
              </p>
            </div>
          </aside>
        </article>

        <div className="hidden lg:block">
          <div className="sticky top-24">
            <TableOfContents headings={post.headings} />
            <SponsorAd placement="sidebar" seed={post.slug} />
            <AdUnit client={adsenseClient()} slot={getSettings().adsense.slotSidebar} className="!my-6" />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related">
          <h2 id="related" className="text-xl font-extrabold text-ink-900">Keep reading</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/blog/${r.slug}`}
                  className="card group flex h-full items-center gap-4 p-4"
                >
                  {r.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.coverImage} alt="" loading="lazy" width={160} height={90} className="hidden aspect-[16/9] w-32 shrink-0 rounded-lg object-cover sm:block" />
                  )}
                  <span>
                    <span className="text-xs text-ink-500">{r.category} · {r.readTime}</span>
                    <span className="mt-1 block font-semibold leading-snug text-ink-900 group-hover:text-gold-700">{r.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-16">
        <NewsletterCard />
      </div>
    </div>
  );
}
