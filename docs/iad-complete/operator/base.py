"""Reads the MakeHuman data: base body, morph targets, clothes. MIT License."""
import json,gzip,re,numpy as np
import os
# folders with the open data, see README.md
A=os.environ['MPFB_DATA'].rstrip('/')+'/';H=os.environ['MAKEHUMAN_DATA'].rstrip('/')+'/'
def obj(p):
    v=[];vt=[];F=[];g=''
    for l in open(p):
        s=l.split()
        if not s: continue
        if s[0]=='v': v.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': vt.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f': F.append((g,[tuple(int(x) if x else 0 for x in t.split('/'))[:2] for t in s[1:]]))
    return np.array(v),np.array(vt),F
def target(n):
    i=[];d=[]
    for l in gzip.open(A+'targets/'+n+'.target.gz','rt'):
        s=l.split()
        if len(s)==4 and s[0]!='#': i.append(int(s[0]));d.append([float(x) for x in s[1:]])
    return np.array(i),np.array(d)
def add(V,n,k):
    if k:
        i,d=target(n)
        if len(i): V[i]+=d*k
        else: print("empty",n)
def clo(n):
    d=json.load(open(H+f'proxies/{n}.json'));f=d['faces'];o=0;T=[]
    while o<len(f):
        t=f[o];o+=1;q=4 if t&1 else 3;v=f[o:o+q];o+=q
        if t&2:o+=1
        uv=None
        if t&8:uv=f[o:o+q];o+=q
        if t&16:o+=1
        if t&32:o+=q
        if t&64:o+=1
        if t&128:o+=q
        T.append((v,uv))
    return d,T
