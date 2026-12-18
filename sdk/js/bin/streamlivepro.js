#!/usr/bin/env node
// streamlivepro: command line tool for the StreamLive Pro API. Reads the key from SLP_API_KEY.
import { StreamLivePro, StreamLiveProError } from '../index.js';

const HELP = `streamlivepro <command> [options]

  me                         account, plan and usage
  connections                connected channels and their destination ids (dest_...)
  readiness                  can this account go live now, and what to fix first
  posts [--status s]         list posts
  post --clip clip_... --to dest_a,dest_b --title "..." [--text "..."] [--at 2026-12-24T18:00:00+02:00]
                             publish now, or schedule with --at
  upload <file.mp4>          upload a video in parts; prints its clip_id
  shorts --clip clip_...     ask for Shorts with captions from an uploaded video
  shorts-job <shj_...>       status of a Shorts job
  help-search <words>        search the help center

  Set SLP_API_KEY first (StreamLive Pro app: Settings > Connected apps and API).
  Every plan has API keys, the free plan too. Docs: https://streamlivepro.io/developers/api?lang=en`;

function flags(args) {
  const o = { _: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) { o[args[i].slice(2)] = args[i + 1]; i++; } else o._.push(args[i]);
  }
  return o;
}
const need = (v, name) => { if (!v) { console.error(`missing ${name}\n\n${HELP}`); process.exit(2); } return v; };

const [cmd, ...rest] = process.argv.slice(2);
if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') { console.log(HELP); process.exit(0); }
const f = flags(rest);
try {
  const slp = new StreamLivePro();
  let out;
  switch (cmd) {
    case 'me': out = await slp.account(); break;
    case 'connections': out = await slp.connections(); break;
    case 'readiness': out = await slp.readiness(); break;
    case 'posts': out = await slp.listPosts({ status: f.status }); break;
    case 'post': out = await slp.createPost({ clip_id: need(f.clip, '--clip'), destination_ids: need(f.to, '--to').split(','), title: need(f.title, '--title'),
      description: f.text, publish_at: f.at }); break;
    case 'upload': out = await slp.uploadFile(need(f._[0], '<file>')); break;
    case 'shorts': out = await slp.makeShorts({ clip_id: need(f.clip, '--clip'), translate_to: f.translate ? f.translate.split(',') : undefined }); break;
    case 'shorts-job': out = await slp.getShortsJob(need(f._[0], '<job id>')); break;
    case 'help-search': out = await slp.searchHelp(need(f._.join(' '), '<words>')); break;
    default: console.error(`unknown command: ${cmd}\n\n${HELP}`); process.exit(2);
  }
  console.log(JSON.stringify(out, null, 2));
} catch (e) {
  console.error(e instanceof StreamLiveProError ? `${e.message}${e.docUrl ? `\n${e.docUrl}` : ''}` : e.message);
  process.exit(1);
}
