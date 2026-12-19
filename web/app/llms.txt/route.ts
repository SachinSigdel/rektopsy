import { llmsTxt } from "@/lib/llms";

// /llms.txt (llmstxt.org), built at deploy time from the blog data.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
