import { makeRouteHandler } from '@keystatic/next/route-handler';
import config, { adminEnabled } from '../../../../../keystatic.config';

const handlers = makeRouteHandler({ config });
const closed = () => new Response('Not found', { status: 404 });

export const GET = adminEnabled ? handlers.GET : closed;
export const POST = adminEnabled ? handlers.POST : closed;
