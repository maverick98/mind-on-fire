"""Download the immutable, licensed public teaching baseline."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib, json, re, urllib.request

ROOT = Path(__file__).resolve().parents[1]
PIN = '99f47d6e9a3546c14c43af99c7a58fa6bd130548'
FILES = {
 'core': 'codex-rs/core/src/lib.rs',
 'loop': 'codex-rs/core/src/codex.rs',
 'thread': 'codex-rs/core/src/thread_manager.rs',
 'client': 'codex-rs/core/src/client.rs',
 'prompt': 'codex-rs/core/src/client_common.rs',
 'instructions': 'codex-rs/core/src/project_doc.rs',
 'history': 'codex-rs/core/src/context_manager/history.rs',
 'compact': 'codex-rs/core/src/compact.rs',
 'remote': 'codex-rs/core/src/compact_remote.rs',
 'registry': 'codex-rs/core/src/tools/registry.rs',
 'router': 'codex-rs/core/src/tools/router.rs',
 'parallel': 'codex-rs/core/src/tools/parallel.rs',
 'spec': 'codex-rs/core/src/tools/spec.rs',
 'exec': 'codex-rs/core/src/exec.rs',
 'unified': 'codex-rs/core/src/unified_exec/mod.rs',
 'policy': 'codex-rs/core/src/exec_policy.rs',
 'sandbox': 'codex-rs/core/src/sandboxing/mod.rs',
 'windows': 'codex-rs/core/src/windows_sandbox.rs',
 'patch': 'codex-rs/core/src/apply_patch.rs',
 'patchlib': 'codex-rs/apply-patch/src/lib.rs',
 'rollout': 'codex-rs/core/src/rollout/recorder.rs',
 'mcp': 'codex-rs/core/src/mcp_connection_manager.rs',
 'skills': 'codex-rs/core/src/skills/loader.rs',
 'agent': 'codex-rs/core/src/agent/control.rs',
 'protocol': 'codex-rs/protocol/src/protocol.rs',
 'server': 'codex-rs/app-server/src/codex_message_processor.rs',
 'message': 'codex-rs/app-server/src/message_processor.rs',
 'appdocs': 'codex-rs/app-server/README.md',
 'tests': 'codex-rs/core/tests/suite/approvals.rs',
 'license': 'LICENSE',
}

def download(url, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(url, timeout=60) as response:
        data = response.read()
    target.write_bytes(data)
    return data

def source(item):
    key, path = item
    url = f'https://raw.githubusercontent.com/openai/codex/{PIN}/{path}'
    try:
        data = download(url, ROOT / 'sources' / path)
        lines = data.decode('utf-8').splitlines()
        symbols = []
        for i, line in enumerate(lines, 1):
            hit = re.search(r'\b(?:fn|struct|enum|trait)\s+(\w+)', line)
            if hit:
                symbols.append({'name': hit.group(1), 'line': i})
        return key, {'path': path, 'url': f'https://github.com/openai/codex/blob/{PIN}/{path}',
                     'sha256': hashlib.sha256(data).hexdigest(), 'lines': len(lines), 'symbols': symbols}
    except Exception as exc:
        return key, {'path': path, 'error': str(exc)}

if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=6) as pool:
        records = dict(pool.map(source, FILES.items()))
    (ROOT / 'sources' / 'manifest.json').write_text(json.dumps({'commit': PIN, 'files': records}, indent=2), encoding='utf-8')
    for key, item in records.items():
        print(key, item.get('lines', item.get('error')))
    print('Math assets are maintained separately by build/fetch_math.py.')
