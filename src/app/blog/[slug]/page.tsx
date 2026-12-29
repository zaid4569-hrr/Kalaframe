import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { EDITORIAL_BLOG_POSTS } from '@/data/editorial-content';
import { ArticleJsonLd, BreadcrumbListJsonLd } from '@/components/seo/JsonLd';

async function getPostBySlug(slug: string) {
  try {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (data) return data;
    }
  } catch {
    // Fallback below
  }
  return EDITORIAL_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Article Not Found' };

  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || undefined,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const paragraphs = post.content.split('\n\n').filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-8">
      <BreadcrumbListJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Journal', url: '/blog' },
          { name: post.title, url: `/blog/${post.slug}` },
        ]}
      />
      <ArticleJsonLd
        title={post.title}
        description={post.seo_description || post.excerpt || post.title}
        slug={post.slug}
        authorName={post.author_name}
        publishedAt={post.published_at || post.created_at}
        imageUrl={post.cover_image_url}
      />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C5A55] hover:text-[#141413]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Journal
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(post.tags ?? []).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#FEF3C7] px-3 py-0.5 text-xs font-medium text-[#B45309]"
            >
              #{tag}
            </span>
          ))}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#141413] leading-tight">
          {post.title}
        </h1>
        <div className="flex items-center gap-4 text-sm text-[#5C5A55]">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4" />
            {post.author_name}
          </span>
          {post.published_at && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(post.published_at).toLocaleDateString('en-IN', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          )}
        </div>
      </header>

      <div className="rounded-2xl border border-[#E6E0D4] bg-white p-6 sm:p-10 space-y-5 text-base leading-relaxed text-[#2C2B29]">
        {post.excerpt && (
          <p className="text-lg font-medium text-[#141413] border-l-4 border-[#B45309] pl-4">
            {post.excerpt}
          </p>
        )}
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <div className="rounded-2xl bg-[#141413] text-[#FAF8F5] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Ready to frame your own memory?</h2>
          <p className="text-sm text-[#FAF8F5]/75">
            Upload your photo and preview live Indian teak &amp; brass frames.
          </p>
        </div>
        <Link
          href="/customize"
          className="shrink-0 rounded-lg bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#92400E] transition-colors text-center"
        >
          Open Frame Studio
        </Link>
      </div>
    </article>
  );
}
