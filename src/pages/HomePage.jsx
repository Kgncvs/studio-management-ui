// Genel bakış sayılarını ve bugünkü programı ayrı servislerden alır.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import useStudioNow from '../hooks/useStudioNow.js';
import { dateLabel, money, studioDate } from '../api.js';
import { getRooms } from '../services/catalog.service.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getCollectionReport, getOccupancyReport } from '../services/report.service.js';
import { getTodaySessions } from '../services/session.service.js';
import { durationLabel, periodLabel, shortDate } from '../utils/dates.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import DayBoard, { toMinutes } from '../components/DayBoard.jsx';
import FightCard from '../components/FightCard.jsx';
import OccupancyTable from '../components/OccupancyTable.jsx';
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
  const [selectedRoom, setSelectedRoom] = useState('');
  const summary = useResource(getDashboardSummary);
  const today = studioDate();
  // Gece yarısı gün değişince bugünün dersleri yeniden istenir.
  const loadToday = useCallback((options) => getTodaySessions(options), [today]);
  const sessions = useResource(loadToday);
  const roomList = useResource(getRooms);
  const loadCollection = useCallback((options) => getCollectionReport(today, options), [today]);
  const collection = useResource(loadCollection);
  // today değişince yeni haftaya geçilmiş olabilir; doluluk da yeniden istenir.
  const loadOccupancy = useCallback((options) => getOccupancyReport({}, options), [today]);
  const occupancy = useResource(loadOccupancy);
  // Herkese açık demo bu iki raporu 404 ile kapatır; o zaman bölümler gösterilmez.
  const isClosed = (resource) => resource.error?.status === 404;
  const refresh = () => [summary, sessions, roomList, collection, occupancy].forEach((resource) => resource.reload());
  const now = useStudioNow();
  const day = describeDay(sessions, now);

  const count = (key) => summary.data?.[key] ?? (summary.error ? '–' : '…');

  // Salon listesi alınamazsa (örneğin herkese açık demoda) yalnızca dersi olan salonlar gösterilir.
  const rooms = [...new Set([...(roomList.data || []).map((room) => room.name), ...(sessions.data || []).map((session) => session.room)])];
  const room = rooms.includes(selectedRoom) ? selectedRoom : '';

  return <>
    <PageHeading title={day.title} description={dateLabel(today)}>
      <a className="button secondary" href="#members/new"><Icon name="member-add" size={18} /> Yeni üye</a>
      <a className="button primary" href="#sessions/new"><Icon name="plus" size={18} /> Yeni oturum</a>
    </PageHeading>

    <section aria-label="Kulüp özeti">
      <FightCard label={day.label} detail={day.detail} session={day.session} message={day.message} />
      <div className="stats">
        <StatCard label="Üye" value={count('members')} href="#members" icon="members" />
        <StatCard label="Salon" value={count('rooms')} href="#rooms" icon="rooms" />
        <StatCard label="Eğitmen" value={count('trainers')} href="#trainers" icon="trainers" />
        {!isClosed(collection) && <StatCard label="Bekleyen aidat" value={collection.data?.pending.count ?? (collection.error ? '–' : '…')} detail={collection.data && money(collection.data.pending.total)} href="#dues" icon="dues" />}
      </div>
      <ErrorMessage error={summary.error} retry={summary.reload} />
    </section>

    <section className="panel" aria-labelledby="today-title">
      <div className="panel-heading">
        <h2 id="today-title">Salonlar</h2>
        <div className="panel-tools">
          {/* Salon filtresi yüklenmiş listeyi kullanır; yeniden istek göndermez. */}
          <label className="field field-inline">
            <span className="sr-only">Salona göre filtrele</span>
            <select value={room} onChange={(event) => setSelectedRoom(event.target.value)}>
              <option value="">Tüm salonlar</option>
              {rooms.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <button className="icon-button" type="button" aria-label="Genel bakışı yenile" title="Yenile" onClick={refresh}><Icon name="refresh" size={19} /></button>
        </div>
      </div>
      <Resource resource={sessions} emptyIcon="calendar" emptyTitle="Bugün ders yok" empty="Yeni oturum ekleyebilir veya tüm programı açabilirsiniz."
        emptyAction={<a className="button secondary" href="#sessions/new"><Icon name="plus" size={18} /> Yeni oturum</a>}>
        {(data) => <DayBoard showNow
          sessions={room ? data.filter((session) => session.room === room) : data}
          rooms={room ? [room] : rooms} />}
      </Resource>
      <div className="panel-footnote">
        <p>Kartın yeri dersin başlangıç saatini gösterir (Türkiye saati). Ders süresi kayıtlı değildir.</p>
        <a className="text-button" href="#sessions">Tüm programı aç</a>
      </div>
      {!isClosed(roomList) && <ErrorMessage error={roomList.error} retry={roomList.reload} />}
    </section>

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
            <TrendTable trend={data.trend} />
          </>}
        </Resource>
      </section>}
    </div>
  </>;
}
