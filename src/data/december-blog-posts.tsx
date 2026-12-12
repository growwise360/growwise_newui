import type { EditorialBlogPost } from './editorial-blog-posts'
import manifest from './december-blog-manifest.json'
import bodies from './december-blog-bodies.json'
import { MarkdownBlogBody } from '@/components/blogs/MarkdownBlogBody'

const markdownBySlug: Record<string, string> = bodies

/** The generated JSON bundle keeps every article available in serverless builds. */
export const DECEMBER_BLOG_POSTS: readonly EditorialBlogPost[] = manifest.map((post) => ({
  ...post,
  assessmentHref: post.assessmentHref === false ? false : String(post.assessmentHref),
  assessmentLabel: post.group === 'english' ? 'Request an English assessment' : 'Request a math assessment',
  body: <MarkdownBlogBody markdown={markdownBySlug[post.slug]} />,
}))
