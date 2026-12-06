import { ChartCard } from "@/components/charts/chart-card";
import { RankingList } from "@/components/charts/ranking-list";
import { fetchTop10, fetchWrittenStories } from "@/lib/api/public";

const profileHref = (username: string) => `/hitchhikers/${encodeURIComponent(username)}`;

/** Hall of fame (most km) and the most prolific storytellers, side by side. */
export async function Leaderboards() {
  const [top, writers] = await Promise.all([fetchTop10(), fetchWrittenStories()]);
  const distance = [...(top ?? [])].sort((a, b) => b.total_distance - a.total_distance).slice(0, 10);
  const stories = [...(writers ?? [])].sort((a, b) => b.stories - a.stories).slice(0, 10);
  if (!distance.length && !stories.length) return null;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <ChartCard title="Hall of fame" description="Most kilometres by thumb">
        <RankingList
          rows={distance.map((u) => ({ label: u.username, value: u.total_distance, href: profileHref(u.username) }))}
          unit="km"
        />
      </ChartCard>
      <ChartCard title="Storytellers" description="Most rides written up as stories">
        <RankingList
          rows={stories.map((u) => ({ label: u.username, value: u.stories, href: profileHref(u.username) }))}
          unit="stories"
        />
      </ChartCard>
    </div>
  );
}
