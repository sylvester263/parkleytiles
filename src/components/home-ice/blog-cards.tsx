import { Link } from "react-router-dom"
import { ArrowRightIcon } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { StorageImage } from "@/components/shared/storage-image"
import { useBlogPosts } from "@/hooks/use-blog-posts"
import { SectionHeader } from "./three-up"

/** "Tile Guides & Ideas": the three latest published posts from the shared blog, as big 3-up cards. */
export function BlogCards() {
  const { posts, isLoading } = useBlogPosts()
  const latest = posts.slice(0, 3)
  if (!isLoading && latest.length === 0) return null

  return (
    <section className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader title="Tile Guides & Ideas" intro="Practical advice on choosing, laying and caring for clay tiles." viewAllTo="/blog" viewAllLabel="All guides" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-border">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <div className="space-y-2 p-5">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-5 w-4/5" />
                  </div>
                </div>
              ))
            : latest.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-white outline-none transition-shadow hover:shadow-[0_14px_30px_rgb(15_40_80/0.12)] focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <div className="overflow-hidden bg-secondary">
                    {post.cover_image_url ? (
                      <StorageImage src={post.cover_image_url} alt="" width={480} height={300} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    ) : (
                      <div className="aspect-[16/10] w-full bg-gradient-to-br from-secondary to-ice" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[0.7rem] font-bold tracking-[0.14em] text-primary uppercase">{post.category || "Guides"}</p>
                    <h3 className="mt-2 line-clamp-2 text-[1.05rem] leading-snug font-semibold text-ink group-hover:text-primary">{post.title}</h3>
                    <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary">
                      Read more <ArrowRightIcon className="size-4" />
                    </span>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  )
}
