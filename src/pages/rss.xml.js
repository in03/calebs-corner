import rss from '@astrojs/rss';
import { getPosts } from '../posts';
export async function GET(context) {
  const posts = await getPosts();
  return rss({
    title: 'Caleb Trevatt', description: "Things I'm learning, building and overthinking.", site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: `/writing/${p.id}/` })),
  });
}
