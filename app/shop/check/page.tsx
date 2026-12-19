import { redirect } from "next/navigation";

// 옛 주소 유지 (2026-09-08 안내 메일 링크). 해당 캠페인은 끝났으므로 이벤트 목록으로 보낸다.
export default function ShopCheckRedirect() {
  redirect("/apply");
}
