import Link from 'next/link'
import manifest from '@/data/december-blog-manifest.json'
import { publicPath } from '@/lib/publicPath'

const FEATURED = {
  english: [1, 3, 9],
  math: [11, 15, 16],
  tests: [19, 20, 21],
} as const

export function DecemberLearningGuides({ locale, group }: { locale: string; group: keyof typeof FEATURED }) {
  const ids: readonly number[] = FEATURED[group]
  const posts = manifest.filter((post) => ids.includes(post.id))
  const title = { english: 'High-school reading and writing guides', math: 'Practice before choosing your next Math review', tests: 'Build a useful SAT practice plan' }[group]
  return (
    <section className="bg-slate-50 px-5 py-12 md:px-12" aria-label={title}>
      <div className="mx-auto max-w-6xl">
        <h2 className="text-2xl font-bold text-[#1F396D]">{title}</h2>
        <p className="mt-3 max-w-3xl text-slate-600">Use original examples, explained practice, and free printable tools. No signup is needed to read or download.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.slug} href={publicPath(`/growwise-blogs/${post.slug}`, locale)} className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-[#C44B0A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F396D]">
              <h3 className="text-lg font-bold text-[#1F396D]">{post.headline}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{post.dek}</p>
              <span className="mt-4 inline-block text-sm font-bold text-[#A83E05]">Read the guide and use the resource →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
