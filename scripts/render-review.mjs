const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const year = (value, precision) => (precision === 'Около' ? 'около ' : '') + value;

function rail(label, date, kind, low, high, accent) {
  const x = value => high === low ? 50 : 100 * (value - low) / (high - low);
  let title = 'Записи нет', mark = '';
  if (date) {
    title = year(date.start, date.start_precision);
    if (date.end !== undefined) title += ' — ' + year(date.end, date.end_precision);
    if (kind === 'window') title = 'Окно датировки · ' + title;
    const width = date.end === undefined ? 0 : x(date.end) - x(date.start);
    mark = '<i class="' + kind + '" style="left:' + x(date.start) + '%;width:' + width + '%"></i>';
  }
  return '<div class="rail ' + accent + '"><span>' + label + '</span><strong>' + title +
    '</strong><div class="axis" aria-hidden="true">' + mark + '</div></div>';
}

function section(subject, change) {
  const claim = subject.claims.find(c => c.id === change.id);
  const values = subject.claims.flatMap(c => [c.start, c.end ?? c.start]);
  const low = Math.min(...values, change.after.start);
  const high = Math.max(...values, change.after.end ?? change.after.start);
  const check = change.type === 'verify_evidence';
  const evidence = check ? 'Нужна повторная проверка датировки по источнику.' :
    '<a rel="noreferrer" href="' + escape(claim.source.url) + '">Источник ↗</a> · ' + escape(claim.source.originalDate);
  const kind = claim.role === 'construction_hiatus' ? 'pause' : claim.kind;
  return '<article><small>' + (check ? 'Проверить дату' : 'Новая запись') + '</small><h2>' +
    escape(subject.label) + '</h2><p>' + escape(claim.label) + '</p>' +
    rail('Сейчас', change.before, kind, low, high, '') +
    rail('Предложение', change.after, kind, low, high, 'new') +
    '<footer>' + low + '<span>' + high + '</span></footer><p class="note">' + evidence + '</p></article>';
}

export function renderReview(draft, report) {
  const cards = report.changes.map(c => section(draft.subjects.find(s => s.id === c.subject_id), c)).join('');
  return `<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">
<title>CONTINUUM · Сверка хронологии</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:32px 20px;max-width:680px;background:#0a0b0c;color:#eeeae3;font:16px/1.5 system-ui}
header{letter-spacing:.18em;font-size:13px}h1,h2{font:normal clamp(25px,5vw,36px)/1.2 Georgia,serif;margin:14px 0 6px}
h2{font-size:25px}p{margin:4px 0 24px}article{padding:24px 0;border-top:1px solid #474842}
.note,footer,.rail,small{font-size:14px;color:#b9b8af}a,.new,small{color:#e1c49c}
strong{font-weight:500;float:right}.axis{position:relative;clear:both;margin:16px 6px 22px;background:#41433f;height:1px}
i{position:absolute;background:currentColor;height:5px;top:-2px;min-width:2px}
.event{height:10px;min-width:10px;top:-5px;transform:translateX(-50%) rotate(45deg)}
.window,.pause{height:8px;top:-4px;background:transparent;border:1px dashed}
.pause{border:0;background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 6px)}
footer{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums;margin:-8px 0 22px}
</style><header>CONTINUUM</header><h1>Сверка хронологии</h1>
<p class="note">Объектов: ${report.subjects} · Записей: ${report.original_claims} → ${report.proposed_claims}<br>
${report.status === 'blocked' ? 'Публикация заблокирована до проверки источников.' :
    report.status === 'pending' ? 'Предпросмотр. Изменения ещё не опубликованы.' : 'Изменений нет.'}</p>${cards}</html>`;
}
