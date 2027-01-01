"""Build the static timetable for the current Taiwan calendar day."""
import json
import re
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
from urllib.request import urlopen

host = 'https://ods.railway.gov.tw'
resources = host + '/tra-ods-web/ods/download/dataResource/'


def download(url):
    with urlopen(url, timeout=45) as response:
        return response.read().decode('utf-8-sig')


def minutes(clock):
    h, m, _ = map(int, clock.split(':'))
    return h * 60 + m


def build(date, stations, data):
    names = {s['stationCode']: s['stationName'] for s in stations}
    trains = []
    for train in data['TrainInfos']:
        if any(term in (train['Note'] or '') for term in ['不單售', '專車', '包車', '團體專用']):
            continue
        stops = []
        for stop in sorted(train['TimeInfos'], key=lambda s: int(s['Order'])):
            name = names[stop['Station']]
            if name in ['臺北-環島', '樹林調車場', '潮州基地', '南方小站']:
                continue
            stops.append([name, minutes(stop['ARRTime']), minutes(stop['DEPTime'])])
        if len(stops) > 1:
            trains.append([train['Train'], stops])
    if len(trains) < 500:
        raise ValueError('Incomplete schedule')
    Path('schedule.json').write_text(json.dumps(
        dict(date=date, trains=trains, counties={s['stationName']:s['stationAddrTw'][:3] for s in stations}, coords={s['stationName']: list(map(float,s['gps'].split())) for s in stations if s['gps']}), ensure_ascii=False, separators=(',', ':')))


if __name__ == '__main__':
    today = datetime.now(ZoneInfo('Asia/Taipei')).date()
    listing = download(resources + 'railway_schedule/JSON/list')
    link = re.search(r'href="(/[^"]+)">' + today.strftime('%Y%m%d') + r'\.json', listing)
    stations = json.loads(download(resources + '0518b833e8964d53bfea3f7691aea0ee'))
    build(today.isoformat(), stations, json.loads(download(host + link[1])))
