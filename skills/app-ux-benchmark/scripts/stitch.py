"""Call Google Stitch's MCP endpoint over JSON-RPC (works even when the Stitch MCP tools
did not load into the session).

The API key comes from $STITCH_API_KEY, else from a "stitch" MCP server entry in
~/.claude*.json (headers.X-Goog-Api-Key). It is never printed.

  python3 -I stitch.py tools                               list tool names and arguments
  python3 -I stitch.py call <tool> '<json args>'           any tool, prints the JSON result
  python3 -I stitch.py gen <projectId> <promptsDir> <outDir> [designSystem] [MOBILE|DESKTOP|TABLET]
        one screen per prompts/*.txt -> outDir/<name>.json (skips ones already generated)
  python3 -I stitch.py fetch <outDir> <finalDir>           downloads each screen's PNG + HTML
"""
import base64, glob, json, os, subprocess, sys, time

URL = 'https://stitch.googleapis.com/mcp'


def api_key():
    if os.environ.get('STITCH_API_KEY'):
        return os.environ['STITCH_API_KEY']
    for cfg in glob.glob(os.path.expanduser('~/.claude*.json')) + glob.glob(os.path.expanduser('~/.claude*/.claude.json')):
        try:
            data = json.load(open(cfg))
        except Exception:
            continue
        servers = [data.get('mcpServers', {})] + [p.get('mcpServers', {}) for p in data.get('projects', {}).values()]
        for s in servers:
            for name, conf in s.items():
                if 'stitch' in name.lower():
                    key = (conf.get('headers') or {}).get('X-Goog-Api-Key')
                    if key:
                        return key
    sys.exit('No Stitch key: set STITCH_API_KEY or add the stitch MCP server (claude mcp add).')


def call(tool, args, method='tools/call'):
    body = json.dumps({'jsonrpc': '2.0', 'id': 1, 'method': method,
                       'params': {'name': tool, 'arguments': args} if tool else {}})
    # Key goes in via a curl config on stdin so it never appears in the process list.
    cfg = f'header = "X-Goog-Api-Key: {api_key()}"\n'
    r = subprocess.run(['curl', '-sS', '--max-time', '600', URL, '-K', '-',
                        '-H', 'Content-Type: application/json',
                        '-H', 'Accept: application/json, text/event-stream', '--data-binary', body],
                       input=cfg, capture_output=True, text=True)
    out = r.stdout
    if out.lstrip().startswith(('event:', 'data:')):
        out = [l[5:] for l in out.splitlines() if l.startswith('data:')][-1]
    return json.loads(out)


def files_of(obj, found=None):
    """Every screenshot / html file resource name inside a generate result."""
    found = [] if found is None else found
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in ('screenshot', 'htmlCode', 'html_code') and isinstance(v, dict) and v.get('name'):
                found.append(('png' if k == 'screenshot' else 'html', v['name']))
            else:
                files_of(v, found)
    elif isinstance(obj, list):
        for v in obj:
            files_of(v, found)
    return found


def main():
    cmd, a = sys.argv[1], sys.argv[2:]
    if cmd == 'tools':
        for t in call(None, None, 'tools/list')['result']['tools']:
            print(t['name'], list(t.get('inputSchema', {}).get('properties', {})))
    elif cmd == 'call':
        print(json.dumps(call(a[0], json.loads(a[1])), indent=1)[:20000])
    elif cmd == 'gen':
        project, prompts, out = a[:3]
        ds = a[3] if len(a) > 3 and a[3] else None
        device = a[4] if len(a) > 4 else 'MOBILE'
        os.makedirs(out, exist_ok=True)
        for p in sorted(glob.glob(os.path.join(prompts, '*.txt'))):
            name = os.path.basename(p)[:-4]
            dest = os.path.join(out, name + '.json')
            if os.path.exists(dest):
                continue
            args = {'projectId': project, 'deviceType': device, 'prompt': open(p).read()}
            if ds:
                args['designSystem'] = ds
            t = time.time()
            r = call('generate_screen_from_text', args)
            json.dump(r, open(dest, 'w'), indent=1)
            print(name, 'error' if 'error' in r else 'ok', int(time.time() - t), 's', flush=True)
    elif cmd == 'fetch':
        out, final = a[:2]
        os.makedirs(final, exist_ok=True)
        for f in sorted(glob.glob(os.path.join(out, '*.json'))):
            name = os.path.basename(f)[:-5]
            for kind, res in files_of(json.load(open(f))):
                dest = os.path.join(final, f'{name}.{kind}')
                r = call('download_file', {'name': res})['result']
                body = r.get('structuredContent') or json.loads(r['content'][0]['text'])
                # The response shape has changed over time: html/image, or dataString.
                if kind == 'png':
                    open(dest, 'wb').write(base64.b64decode(body.get('image') or body['dataString']))
                else:
                    open(dest, 'w').write(body.get('html') or body['dataString'])
                print('saved', dest, flush=True)
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
