# streamlivepro (JavaScript client and command line tool)

Official, zero-dependency client for the [StreamLive Pro](https://streamlivepro.io) REST API. Node.js 18 or later.

Free forever plan, no credit card, no trial clock: 3 Shorts as a gift plus a free plan that renews monthly. API keys come with every plan, the free plan too.

## Command line

```bash
export SLP_API_KEY=...        # StreamLive Pro app: Settings > Connected apps and API
npx streamlivepro me
npx streamlivepro connections
npx streamlivepro upload talk.mp4
npx streamlivepro shorts --clip clip_...
npx streamlivepro post --clip clip_... --to dest_a,dest_b --title "Studio tour" --at 2026-12-24T18:00:00+02:00
```

## Library

```js
import { StreamLivePro } from 'streamlivepro';

const slp = new StreamLivePro();            // reads SLP_API_KEY
const { connections } = await slp.connections();
const upload = await slp.uploadFile('talk.mp4');
const job = await slp.makeShorts({ clip_id: upload.clip_id, translate_to: ['en', 'es'] });
await slp.createPost({ clip_id: upload.clip_id, destination_ids: ['dest_...'], title: 'Studio tour', publish_at: '2026-12-24T18:00:00+02:00' });
```

Errors throw `StreamLiveProError` with `status`, `code`, `requestId` and `docUrl`. Writes get an `Idempotency-Key` automatically, so a retry never does the work twice.

Anything not wrapped yet: `slp.request(method, path, { body, query })` with any path of the [OpenAPI description](https://streamlivepro.io/openapi.json).

License: MIT.
