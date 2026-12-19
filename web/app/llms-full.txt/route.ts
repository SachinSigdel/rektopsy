import { llmsFullTxt } from "@/lib/llms";

// /llms-full.txt (llmstxt.org), built at deploy time from the blog data.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsFullTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
