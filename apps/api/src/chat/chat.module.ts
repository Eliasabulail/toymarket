import { BadRequestException, Body, Controller, Module, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { ChatRequestSchema } from "@toymarket/shared";
import { Public } from "../auth/auth.module";
import { CatalogModule } from "../catalog/catalog.module";
import { AgentService } from "./agent.service";

@Controller()
export class ChatController {
  constructor(private readonly agent: AgentService) {}

  /** POST /chat/stream — AI Gift Finder across all toy sellers, SSE events:
   *  token | products | cart | done | error. Optional shopSlug scopes it. */
  @Public()
  @Post("chat/stream")
  async stream(@Body() body: unknown, @Req() req: Request, @Res() res: Response) {
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();
    // Stop generating (and burning AI quota) once the client disconnects.
    let closed = false;
    req.on("close", () => {
      closed = true;
    });
    for await (const event of this.agent.stream(parsed.data)) {
      if (closed) break;
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
    if (!closed) res.end();
  }
}

@Module({
  imports: [CatalogModule],
  controllers: [ChatController],
  providers: [AgentService],
  exports: [AgentService],
})
export class ChatModule {}
