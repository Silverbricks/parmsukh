import { goneResponse } from "@/lib/retired";

// The Emergency Services section was removed (2026-12-12): every old address under it answers 410 Gone.
export const GET = () => goneResponse("GET");
export const HEAD = () => goneResponse("HEAD");
