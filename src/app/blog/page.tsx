import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calendar, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { EDITORIAL_BLOG_POSTS } from '@/data/editorial-content';
import { BreadcrumbListJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'KalaFrame Journal — Framing Guides, Interior Tips & Collector Stories',
  description:
    'Explore gallery wall blueprints, museum acrylic care guides, and automotive collector framing ideas from the KalaFrame workshop.',
};

export default async function BlogIndexPage() {
  let posts = EDITORIAL_BLOG_POSTS;

  try {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });
      if (data && data.length > 0) {
        posts = data;
      }
    }
  } catch {
    // Use editorial fallback posts
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <BreadcrumbListJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Journal', url: '/blog' },
        ]}
      />

      <header className="max-w-2xl space-y-3">
        <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#B45309]">
          KalaFrame Journal
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#141413]">
          Stories, Framing Guides &amp; Interior Craft
        </h1>
        <p className="text-base text-[#5C5A55]">
          Practical advice on building gallery walls in Indian homes, preserving
          archival prints, and styling automotive collector pieces.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {posts.map((post) => (
          <article
            key={post.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E6E0D4] bg-white p-6 shadow-xs hover:border-[#B45309]/50 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(post.tags ?? []).slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#FAF8F5] border border-[#E6E0D4] px-2.5 py-0.5 text-[11px] font-medium text-[#5C5A55]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <h2 className="text-xl font-bold text-[#141413] leading-snug">
                <Link
                  href={`/blog/${post.slug}`}
                  className="hover:text-[#B45309] transition-colors"
                >
                  {post.title}
                </Link>
              </h2>

              <p className="text-sm text-[#5C5A55] leading-relaxed">
                {post.excerpt}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-[#E6E0D4] flex items-center justify-between text-xs text-[#5C5A55]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {post.author_name}
                </span>
                {post.published_at && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(post.published_at).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                )}
              </div>

              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1 font-semibold text-[#B45309] hover:underline"
              >
                Read
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
