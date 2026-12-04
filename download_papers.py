#!/usr/bin/env python3
"""Fetch only explicitly indexed public PDF URLs. No paywall bypass or credentials."""
import csv, pathlib, urllib.request, subprocess, shutil, tempfile, re, concurrent.futures
ROOT = pathlib.Path(__file__).resolve().parent
INDEX = ROOT / 'research/paper-index.csv'
ROWS = list(csv.DictReader(INDEX.open(encoding='utf-8-sig')))

def words(s): return set(re.findall(r'[a-z0-9]{3,}', s.lower())) - {'the','and','for','with','into','from','using','through','based'}

def fetch(row):
    dest = ROOT / row['Suggested PDF path']
    url = row['Direct PDF URL']
    if dest.exists(): return row['ID'], 'Existing PDF; check manually', str(dest.relative_to(ROOT))
    if not url: return row['ID'], 'Manual retrieval required', row['Verification source']
    temp = None
    try:
        req = urllib.request.Request(url, headers={'User-Agent':'HaptiGraph research PDF collector/1.0'})
        with urllib.request.urlopen(req,timeout=35) as resp:
            b = resp.read(50*1024*1024 + 1)
        if not b.startswith(b'%PDF-') or b'%%EOF' not in b[-4096:] or len(b)>50*1024*1024:
            raise ValueError('Not a complete PDF, or exceeds size limit')
        dest.parent.mkdir(parents=True,exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=dest.parent,suffix='.pdf',delete=False) as f:
            f.write(b);temp=pathlib.Path(f.name)
        # Validate likely title on the first two pages if Poppler is installed.
        if shutil.which('pdftotext'):
            text=subprocess.check_output(['pdftotext','-f','1','-l','2',str(temp),'-'],stderr=subprocess.DEVNULL,timeout=15).decode('utf-8','replace')
            want=words(row['Verified title']); found=words(text)
            if len(want & found)/max(1,len(want)) < .75: raise ValueError('Title check failed; retrieve manually')
            status='Downloaded; preliminary title match; review before citing'
        else:
            status='Downloaded valid PDF signature; title NOT checked; review manually'
        temp.replace(dest);temp=None
        return row['ID'],status,str(dest.relative_to(ROOT))
    except Exception as e:
        return row['ID'],'Download failed: '+str(e),url
    finally:
        if temp is not None:temp.unlink(missing_ok=True)

if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        results=list(pool.map(fetch,ROWS))
    for i,s,p in results:print(f'{i}: {s}')
    byid={i:(s,p) for i,s,p in results}
    # Preserve web-check fields and update download status only; report separately for audit.
    for row in ROWS:row['Full text status']=byid[row['ID']][0]
    with INDEX.open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(ROWS[0]));writer.writeheader();writer.writerows(ROWS)
    with (ROOT/'research/download-report.csv').open('w',newline='',encoding='utf-8-sig') as f:
        writer=csv.writer(f);writer.writerow(['ID','Status','Path or URL']);writer.writerows(results)
    print('Updated paper-index.csv and download-report.csv. Markdown lists retain original web-check snapshot.')
