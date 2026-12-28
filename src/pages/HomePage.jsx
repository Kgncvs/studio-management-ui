// Genel bakış: sıradaki ders, sayılar, ders programı, doluluk ve tahsilat.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import useStudioNow from '../hooks/useStudioNow.js';
import { dateLabel, money, studioDate } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getCollectionReport, getOccupancyReport } from '../services/report.service.js';
import { getTodaySessions } from '../services/session.service.js';
import { durationLabel, periodLabel, shortDate } from '../utils/dates.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import { toMinutes } from '../components/DayBoard.jsx';
import FightCard from '../components/FightCard.jsx';
import OccupancyTable from '../components/OccupancyTable.jsx';
import SchedulePanel from '../components/SchedulePanel.jsx';
import StatCard from '../components/StatCard.jsx';
import TrendTable from '../components/TrendTable.jsx';
import Icon from '../components/Icon.jsx';

// Sayfa başlığını ve sıradaki ders özetini hazırlar.
function describeDay({ data: sessions, error }, now) {
  if (error) return { title: 'Bugün', message: 'Ders bilgisi alınamadı' };
  if (!sessions) return { title: 'Bugün', message: 'Yükleniyor…' };
  if (!sessions.length) return { title: 'Bugün ders yok', message: 'Bugün için ders planlanmadı' };
  const ordered = [...sessions].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
  const next = ordered.find((session) => toMinutes(session.time) >= now);
  // Günün bütün dersleri başladıysa afişte en son başlayan ders kalır.
  return {
    title: `Bugün ${sessions.length} ders var`,
    label: next ? 'Sıradaki ders' : 'Son başlayan ders',
    detail: next && (toMinutes(next.time) === now ? 'Şimdi başlıyor' : `${durationLabel(toMinutes(next.time) - now)} sonra`),
    session: next || ordered.at(-1),
  };
}

export default function HomePage() {
  // null: form kapalı, {}: yeni oturum, { id }: düzenleme.
  const [editing, setEditing] = useState(null);
  const summary = useResource(getDashboardSummary);
  const today = studioDate();
  // Gece yarısı gün değişince bugünün dersleri yeniden istenir.
  const loadToday = useCallback((options) => getTodaySessions(options), [today]);
  const sessions = useResource(loadToday);
  const loadCollection = useCallback((options) => getCollectionReport(today, options), [today]);
  const collection = useResource(loadCollection);
  // today değişince yeni haftaya geçilmiş olabilir; doluluk da yeniden istenir.
  const loadOccupancy = useCallback((options) => getOccupancyReport({}, options), [today]);
  const occupancy = useResource(loadOccupancy);
  // Herkese açık demo bu iki raporu 404 ile kapatır; o zaman bölümler gösterilmez.
  const isClosed = (resource) => resource.error?.status === 404;
  const refresh = () => [summary, sessions, collection, occupancy].forEach((resource) => resource.reload());
  const now = useStudioNow();
  const day = describeDay(sessions, now);

  const count = (key) => summary.data?.[key] ?? (summary.error ? '–' : '…');

  return <>
    <PageHeading title={day.title} description={dateLabel(today)}>
      <a className="button secondary" href="#members/new"><Icon name="member-add" size={18} /> Yeni üye</a>
      <button className="button primary" type="button" onClick={() => setEditing({})}><Icon name="plus" size={18} /> Yeni oturum</button>
    </PageHeading>

    <section aria-label="Kulüp özeti">
      <FightCard label={day.label} detail={day.detail} session={day.session} message={day.message} onOpen={setEditing} />
      <div className="stats stats-strip">
        <StatCard label="Üye" value={count('members')} href="#members" icon="members" />
        <StatCard label="Salon" value={count('rooms')} href="#rooms" icon="rooms" />
        <StatCard label="Eğitmen" value={count('trainers')} href="#trainers" icon="trainers" />
        {!isClosed(collection) && <StatCard label="Bekleyen aidat" value={collection.data?.pending.count ?? (collection.error ? '–' : '…')} detail={collection.data && money(collection.data.pending.total)} href="#dues" icon="dues" />}
      </div>
      <ErrorMessage error={summary.error} retry={summary.reload} />
    </section>

    <SchedulePanel editing={editing} onEdit={setEditing} onChanged={refresh} />

    <div className="dues-grid">
      {!isClosed(occupancy) && <section className="panel" aria-labelledby="occupancy-title">
        <div className="panel-heading"><h2 id="occupancy-title">Bu haftanın doluluğu</h2><a className="text-button" href="#reports">Ayrıntı</a></div>
        <Resource resource={occupancy}>
          {(data) => <>
            <p className="panel-figure"><strong>%{data.total.rate}</strong> <span>{shortDate(data.start)} – {shortDate(data.end)}, {data.total.seated}/{data.total.capacity} yer dolu</span></p>
            <OccupancyTable caption="Salonlara göre doluluk" rows={data.rooms} />
          </>}
        </Resource>
      </section>}
      {!isClosed(collection) && <section className="panel" aria-labelledby="collection-title">
        <div className="panel-heading"><h2 id="collection-title">Tahsilat</h2><a className="text-button" href="#reports">Raporu aç</a></div>
        <Resource resource={collection}>
          {(data) => <>
            <p className="panel-figure"><strong>{money(data.month.total)}</strong> <span>{periodLabel(data.month.start.slice(0, 7))}, {data.month.count} ödeme</span></p>
            {/* Tahsilat olmayan aylar burada yer kaplamaz; altı ayın tamamı Raporlar sayfasındadır. */}
            <TrendTable trend={data.trend.filter((row) => row.total > 0)} />
          </>}
        </Resource>
      </section>}
    </div>
  </>;
}
