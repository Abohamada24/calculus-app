"""each hang case in its own process with a hard subprocess timeout (cannot hang the test itself)"""
import subprocess, sys, json
CASES = ['(x+1)^5000','sin(x)^100000','x^1000000','x**99999999','integral (x+1)^5000 dx','d/dx sin(x)^100000','limit x^1000000 as x->0','(x+y)^1048576','9^9^9','factorial(99999999)']
bad = 0
for q in CASES:
    code = "import sys,json;sys.path.insert(0,'app/src/main/python');import api;r=json.loads(api.run('smart',sys.argv[1],'','','')); print(r['ok'])"
    try:
        o = subprocess.run([sys.executable,'-c',code,q],capture_output=True,text=True,timeout=6)
        ok = o.stdout.strip()=='False'
    except subprocess.TimeoutExpired: ok = False
    print('PASS' if ok else 'FAIL', q); bad += (not ok)
print('hang_proc fails:', bad); sys.exit(bad)
