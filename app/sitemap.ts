import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://mesc-website.vercel.app";

// 공개 정적 경로 (/admin, /api 제외)
const STATIC_PATHS = [
  "",
  "/notices",
  "/resources",
  "/calendar",
  "/check-fee",
  "/community",
  "/courses",
  "/members",
  "/department-info",
  "/apply",
  "/library",
  "/privacy",
  "/terms",
];

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  // 동적 경로 — DB 접근 실패해도 사이트맵 생성이 깨지지 않도록 방어
  const dynamicEntries: MetadataRoute.Sitemap = [];

  try {
    const notices = await prisma.notice.findMany({
      select: { id: true, updatedAt: true },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    for (const n of notices) {
      dynamicEntries.push({
        url: `${BASE_URL}/notices/${n.id}`,
        lastModified: n.updatedAt ?? now,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  } catch (e) {
    console.error("[sitemap] 동적 경로 조회 실패", e);
    // 무시: 정적 경로만으로 사이트맵 반환
  }

  try {
    // 공개된 캠페인만 (비공개는 노출하지 않는다)
    const campaigns = await prisma.campaign.findMany({
      where: { enabled: true },
      select: { slug: true, updatedAt: true },
      take: 200,
    });
    for (const c of campaigns) {
      dynamicEntries.push({
        url: `${BASE_URL}/apply/${encodeURIComponent(c.slug)}`,
        lastModified: c.updatedAt ?? now,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  } catch (e) {
    console.error("[sitemap] 동적 경로 조회 실패", e);
    // 무시
  }

  try {
    const courses = await prisma.course.findMany({
      select: { code: true },
      take: 500,
    });
    for (const c of courses) {
      dynamicEntries.push({
        url: `${BASE_URL}/courses/${encodeURIComponent(c.code)}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  } catch (e) {
    console.error("[sitemap] 동적 경로 조회 실패", e);
    // 무시
  }

  return [...staticEntries, ...dynamicEntries];
}
