import { connectDB } from "@/lib/db";
import { Post } from "@/models";
import { plain } from "@/lib/utils";
import { PageHero, PostCard, EmptyState } from "@/components/site/ui";

import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/data";
import { JsonLd, SeoText } from "@/components/site/ui";
import { breadcrumbs, event as eventLd } from "@/lib/schema";

export const generateMetadata = () => pageMeta("blog", "/blog", "Blog");

export default async function BlogPage() {
  await connectDB();
  const s = await getSettings();
  const posts = plain(await Post.find({ published: true }).sort({ createdAt: -1 }).select("-content").lean());
  return (
    <>
      <JsonLd data={[breadcrumbs(s, [["Blog", "/blog"]])]} />
      <PageHero eyebrow="Blog" title="Insights, guides & career tips" text="Practical articles on skills, freelancing and building a career in tech." />
      <section className="section">
        <div className="container-x">
          {posts.length ? (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <PostCard key={p._id} p={p} />)}</div>
          ) : (
            <EmptyState title="No articles yet" text="New articles are coming soon." />
          )}
        </div>
      </section>
      <SeoText text={s.seoText_blog} />
    </>
  );
}
