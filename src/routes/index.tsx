import { createFileRoute } from "@tanstack/react-router";
import { Planner } from "@/components/planner/Planner";

const TITLE = "Pharma Distribution Planner · Interactive learning prototype";
const DESCRIPTION =
  "Interactive demo with fully synthetic data: assign city demand to regional hubs and explore distance, safety stock and illustrative cost proxies. Rebuilt in 2026 from SRH Hamburg coursework.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Planner />;
}
