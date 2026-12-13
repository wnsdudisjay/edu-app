#!/usr/bin/env python3
"""Read the math app's learning records from Firebase (read-only) and print a progress summary.

Needs two environment variables for the read-only report account (made by Jay in the Firebase console):
  EDUAPP_READER_EMAIL     e.g. claude-reader@example.com
  EDUAPP_READER_PASSWORD
The Firestore rules (firestore.rules) let that account read users/*/apps/* and nothing else.

Usage:
  python3 tools/read_progress.py              # markdown summary
  python3 tools/read_progress.py --json       # summary as JSON
  python3 tools/read_progress.py --raw        # the whole saved state (JSON)
  python3 tools/read_progress.py --file x.json  # summarise a saved state / backup code instead of Firebase
Standard library only.
"""
import base64, json, os, re, sys, urllib.request, urllib.error
from collections import Counter
from datetime import date, timedelta

API_KEY = 'AIzaSyAAQMDHV0fCFi7KYWND3IgQ_cE4opldc0Y'   # public web key (security is in the rules)
PROJECT = 'edu-app-d3535'
APP = 'math'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def post(url, body, token=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', **({'Authorization': 'Bearer ' + token} if token else {})})
    try:
        with urllib.request.urlopen(req, timeout=30) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f'HTTP {e.code} from {url.split("?")[0]}: {e.read().decode()[:400]}')

def fetch_states():
    email, pw = os.environ.get('EDUAPP_READER_EMAIL'), os.environ.get('EDUAPP_READER_PASSWORD')
    if not email or not pw: sys.exit('Set EDUAPP_READER_EMAIL and EDUAPP_READER_PASSWORD (cloud environment variables).')
    tok = post(f'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={API_KEY}', {'email': email, 'password': pw, 'returnSecureToken': True})['idToken']
    rows = post(f'https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents:runQuery',
                {'structuredQuery': {'from': [{'collectionId': 'apps', 'allDescendants': True}]}}, tok)
    out = []
    for r in rows:
        d = r.get('document')
        if not d or not d['name'].endswith('/apps/' + APP): continue
        f = d.get('fields', {})
        out.append({'path': d['name'].split('/documents/')[1], 'updated': d.get('updateTime'), 'state': json.loads(f['json']['stringValue'])})
    return out

def skill_names():
    try: src = open(os.path.join(ROOT, 'math', 'js', 'app.js'), encoding='utf-8').read()
    except OSError: return {}
    return {m.group(1): (m.group(2), m.group(3)) for m in re.finditer(r"\['([a-z]_[a-z_]+)', '([a-z]+)', '([^']+)'", src)}

LV = ['시작 전', '시도함', '익숙함', '능숙함', '마스터']  # same as LV in math/js/app.js
ERR = {'concept': '개념을 몰랐어요', 'strat': '방법을 못 찾았어요', 'calc': '계산 실수', 'read': '문제를 잘못 읽었어요', 'cond': '조건을 놓쳤어요'}

def summarise(S, days=14):
    names, today = skill_names(), date.today()
    keys = [(today - timedelta(days=i)).isoformat() for i in range(days)]
    rows = []
    for k in keys:
        d = (S.get('days') or {}).get(k)
        if not d or not (d.get('n') or d.get('mode')): continue
        rows.append({'date': k, 'mode': d.get('mode'), 'min': round((d.get('sec') or 0) / 60), 'problems': d.get('n', 0), 'correct': d.get('c', 0),
                     'hints': d.get('hints', 0), 'done': bool(d.get('done')), 'extra': bool(d.get('ext')), 'errors': d.get('err') or {}, 'wrong_checks': d.get('ckBad', 0), 'game_sec': d.get('game', 0)})
    errs = Counter()
    for r in rows: errs.update(r['errors'])
    skills = []
    for sid, s in (S.get('skills') or {}).items():
        area, name = names.get(sid, ('', sid))
        skills.append({'id': sid, 'area': area, 'name': name, 'level': s.get('lv', 0), 'level_name': LV[min(4, max(0, s.get('lv', 0)))], 'difficulty': s.get('d'),
                       'attempts': s.get('n', 0), 'correct': s.get('c', 0), 'acc': round(100 * s.get('c', 0) / s['n']) if s.get('n') else None, 'last': s.get('last', '')})
    skills.sort(key=lambda x: (x['level'], x['acc'] if x['acc'] is not None else 101))
    due = [r for r in S.get('reviews') or [] if (r.get('due') or '') <= today.isoformat()]
    notes = sorted(S.get('notes') or [], key=lambda x: x.get('id', ''), reverse=True)[:10]
    return {'learner': S.get('learner'), 'saved_at': S.get('upd'), 'coins': S.get('coins'), 'streak': S.get('streak'),
            'recent_days': rows, 'error_types_recent': {ERR.get(k, k): v for k, v in errs.most_common()},
            'skills': skills, 'reviews_open': len(S.get('reviews') or []), 'reviews_due': len(due),
            'review_skills': Counter(r.get('sk') for r in S.get('reviews') or []).most_common(),
            'think_notes_recent': [{'date': n.get('d'), 'skill': names.get(n.get('sk'), ('', n.get('sk')))[1], 'idea': n.get('txt'), 'rate': n.get('rate'), 'rate_auto': bool(n.get('auto')), 'keywords': n.get('kw'), 'voice': bool(n.get('voice')), 'chips': n.get('sb'), 'strategy': n.get('strat'), 'solved': n.get('ok')} for n in notes],
            'voice_notes_recent': [{'date': v.get('d'), 'skill': names.get(v.get('sk'), ('', v.get('sk')))[1], 'text': v.get('txt'), 'spoken': v.get('spoke'), 'keywords_hit': v.get('hit'), 'keywords_missed': v.get('miss'), 'solved': v.get('ok')} for v in (S.get('voice') or [])[:14]],
            'week_focus': (S.get('week') or {}).get('focus'), 'game': {'stage': (S.get('biz') or {}).get('ph'), 'money': round((S.get('biz') or {}).get('money', 0)), 'rep': (S.get('biz') or {}).get('rep')}}

def markdown(x):
    out = [f"# {x['learner']} 학습 현황", f"코인 {x['coins']} · 연속 {(x['streak'] or {}).get('n', 0)}일 (최고 {(x['streak'] or {}).get('best', 0)}) · 복습 대기 {x['reviews_due']}/{x['reviews_open']}", '',
           '## 최근 학습', '| 날짜 | 모드 | 분 | 문제 | 정답 | 힌트 | 완료 | 검산 잘못 고름 |', '|---|---|---|---|---|---|---|---|']
    out += [f"| {r['date']} | {r['mode']} | {r['min']} | {r['problems']} | {r['correct']} | {r['hints']} | {'O' if r['done'] else ''} | {r['wrong_checks']} |" for r in x['recent_days']] or ['| 없음 | | | | | | | |']
    out += ['', '## 틀린 이유 (최근)', ', '.join(f'{k} {v}' for k, v in x['error_types_recent'].items()) or '없음', '', '## 단원 (약한 순)', '| 단원 | 숙련도 | 난이도 | 시도 | 정답률 | 마지막 |', '|---|---|---|---|---|---|']
    out += [f"| {s['name']} | {s['level_name']} | L{s['difficulty']} | {s['attempts']} | {'' if s['acc'] is None else str(s['acc']) + '%'} | {s['last']} |" for s in x['skills']]
    out += ['', '## 최근 생각 노트'] + [f"- {n['date']} {n['skill']}: {n['idea']} ({('칩 ' + str(n['chips']['ok']) + '/' + str(n['chips']['of']) + (', 직접 쓴 칸 ' + str(n['chips']['typedOk']) + '/' + str(n['chips']['typed']) if n['chips']['typed'] else '')) if n.get('chips') else ('핵심어 ' + '/'.join(map(str, n['keywords'])) if n['keywords'] else '자기평가 ' + str(n['rate']))}, {'맞힘' if n['solved'] else '틀림'})" for n in x['think_notes_recent']]
    out += ['', '## 말로 설명하기 (하루 1문제)'] + [f"- {v['date']} {v['skill']} ({'말함' if v['spoken'] else '입력'}, 핵심어 {len(v['keywords_hit'] or [])}/{len(v['keywords_hit'] or []) + len(v['keywords_missed'] or [])}{', 빠짐: ' + ', '.join(v['keywords_missed']) if v['keywords_missed'] else ''}): {v['text']}" for v in x['voice_notes_recent']] or ['- 아직 없음']
    return '\n'.join(out)

def main(a):
    if '--file' in a:
        t = open(a[a.index('--file') + 1], encoding='utf-8').read().strip()
        try: S = json.loads(t)
        except ValueError: S = json.loads(base64.b64decode(re.sub(r'\s+', '', t)).decode('utf-8'))
        states = [{'path': 'file', 'state': S}]
    else: states = fetch_states()
    if not states: sys.exit('No math app records found (has a device signed in to sync yet?).')
    for st in states:
        if '--raw' in a: print(json.dumps(st['state'], ensure_ascii=False, indent=1)); continue
        x = summarise(st['state']); x['path'] = st['path']
        print(json.dumps(x, ensure_ascii=False, indent=1) if '--json' in a else markdown(x))

if __name__ == '__main__': main(sys.argv[1:])
