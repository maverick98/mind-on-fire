from pathlib import Path
import urllib.request
root=Path(__file__).resolve().parents[1]/'shared/vendor/mathjax'
root.mkdir(parents=True,exist_ok=True)
for name in ['es5/tex-svg-full.js','LICENSE']:
    url='https://raw.githubusercontent.com/mathjax/MathJax/3.2.2/'+name
    with urllib.request.urlopen(url,timeout=45) as response:
        data=response.read()
    (root/Path(name).name).write_bytes(data)
    print(Path(name).name,len(data),flush=True)
