// Haftalık ve aylık tahsilatı bekleyen aidatlardan ayrı gösterir. Toplamlar API'den hazır gelir.
import { useCallback, useState } from 'react';
import { money, studioDate } from '../api.js';
import { downloadCsv } from '../utils/csv.js';
import { durationLabel, periodLabel, shiftDate, shortDate, weekDays } from '../utils/dates.js';
import { getCollectionReport, getOccupancyReport, getTrainerEarnings } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { EmptyState, PageHeading, RefreshButton, Resource } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import OccupancyTable from '../components/OccupancyTable.jsx';
import StatCard from '../components/StatCard.jsx';
import TrendTable from '../components/TrendTable.jsx';

// Seçilen haftanın doluluğunu salona ve ders türüne göre gösterir.
function Occupancy({ monday }) {
  const load = useCallback((options) => getOccupancyReport({ date: monday, endDate: shiftDate(monday, 6) }, options), [monday]);
  const occupancy = useResource(load);
  return (
    <section className="panel" aria-labelledby="occupancy-title">
      <h2 id="occupancy-title">Haftalık doluluk</h2>
      <Resource resource={occupancy}>
        {(data) => (
          <>
            <p className="panel-figure">
              <strong>%{data.total.rate}</strong>{' '}
              <span>{shortDate(data.start)} – {shortDate(data.end)}, {data.total.sessions} ders, {data.total.seated}/{data.total.capacity} yer dolu{data.total.waiting > 0 && `, ${data.total.waiting} bekliyor`}</span>
            </p>
            <div className="dues-grid">
              <div><h3>Salonlar</h3><OccupancyTable caption="Salonlara göre doluluk" rows={data.rooms} /></div>
              <div><h3>Ders türleri</h3><OccupancyTable caption="Ders türlerine göre doluluk" rows={data.lessons} /></div>
            </div>
          </>
        )}
      </Resource>
    </section>
  );
}

// Eğitmenlerin seçilen aydaki kazancı; tutarı arayüz değil API hesaplar.
function TrainerEarnings({ period }) {
  const load = useCallback((options) => getTrainerEarnings(period, options), [period]);
  const earnings = useResource(load);
  return (
    <section className="panel" aria-labelledby="earnings-title">
      <h2 id="earnings-title">{periodLabel(period)} eğitmen kazancı</h2>
      <Resource resource={earnings}>
        {(data) => (
          <>
            <p className="panel-figure"><strong>{money(data.total)}</strong>{' '}<span>Yalnızca biten dersler sayılır. Şimdiki saatlik ücret kullanılır.</span></p>
            {data.trainers.length ? (
              <table className="money-table">
                <caption className="sr-only">Eğitmenlere göre kazanç</caption>
                <thead>
                  <tr>
                    <th scope="col">Eğitmen</th>
                    <th scope="col">Ders</th>
                    <th scope="col" className="cell-amount">Kazanç</th>
                  </tr>
                </thead>
                <tbody>
                  {data.trainers.map((row) => (
                    <tr key={row.trainerId}>
                      <td className="cell-name">{row.name} <span className="cell-no">saati {money(row.hourlyFee)}</span></td>
                      <td className="cell-period">{row.sessions ? `${row.sessions} ders, ${durationLabel(row.minutes)}` : 'Ders yok'}</td>
                      <td className="cell-amount">{money(row.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <EmptyState icon="trainers" title="Eğitmen yok" text="Eğitmenler sayfasından ilk kaydı ekleyin." />}
          </>
        )}
      </Resource>
    </section>
  );
}

function DueRows({ caption, rows, showPaidOn }) {
  return (
    <table className="money-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Üye</th>
          <th scope="col">Dönem</th>
          {showPaidOn && <th scope="col">Ödeme</th>}
          <th scope="col" className="cell-amount">Tutar</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={`${row.memberId}:${row.period}`}>
            <td className="cell-name">{row.memberName} <span className="cell-no">#{row.memberId}</span></td>
            <td className="cell-period">{periodLabel(row.period)}</td>
            {showPaidOn && <td className="cell-paid">{shortDate(row.paidOn)}</td>}
            <td className="cell-amount">{money(row.amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Ekrandaki raporun aynısını Excel'in açabildiği dosyaya yazar; toplamlar yeniden hesaplanmaz.
function exportReport(report) {
  const toRow = (row) => [row.memberName, row.memberId, row.period, row.paidOn || '', row.amount];
  downloadCsv(`tahsilat-raporu-${report.date}.csv`, [
    ['Tahsilat raporu', report.date],
    [],
    ['Özet', 'Başlangıç', 'Bitiş', 'Kayıt', 'Tutar (TL)'],
    ['Haftalık tahsilat', report.week.start, report.week.end, report.week.count, report.week.total],
    ['Aylık tahsilat', report.month.start, report.month.end, report.month.count, report.month.total],
    ['Bekleyen aidat', '', '', report.pending.count, report.pending.total],
    [],
    ['Ayın tahsilatları'],
    ['Üye', 'Üye no', 'Dönem', 'Ödeme tarihi', 'Tutar (TL)'],
    ...report.payments.map(toRow),
    [],
    ['Bekleyen aidatlar'],
    ['Üye', 'Üye no', 'Dönem', 'Ödeme tarihi', 'Tutar (TL)'],
    ...report.pendingDues.map(toRow),
  ]);
}

export default function ReportsPage() {
  const [date, setDate] = useState(studioDate());
  const loadReport = useCallback((options) => getCollectionReport(date, options), [date]);
  const report = useResource(loadReport);
  // Yenile düğmesi bu sayıyı artırır; doluluk bölümü baştan açılıp verisini yeniden ister.
  const [revision, setRevision] = useState(0);

  return (
    <>
      <PageHeading title="Raporlar" description="Tahsil edilen tutar, ödeme tarihine göre hesaplanır. Bekleyen aidat tahsilata girmez.">
        <RefreshButton onClick={() => { report.reload(); setRevision((v) => v + 1); }} />
        <button className="button secondary" disabled={!report.data} onClick={() => window.print()}>
          <Icon name="print" size={17} />
          Yazdır veya PDF
        </button>
        <button className="button primary" disabled={!report.data} onClick={() => exportReport(report.data)}>
          <Icon name="download" size={17} />
          Excel için indir
        </button>
      </PageHeading>
      <section className="filters" aria-label="Rapor tarihi">
        <label className="field">
          <span>Rapor tarihi</span>
          <input type="date" value={date} min="2000-01-01" max="2100-12-31" onChange={(event) => { if (event.target.value) setDate(event.target.value); }} />
        </label>
      </section>
      <Resource resource={report}>
        {(data) => (
          <>
            <section className="stats stats-three" aria-label="Tahsilat özeti">
              <StatCard icon="calendar" label="Haftalık tahsilat" value={money(data.week.total)} detail={`${shortDate(data.week.start)} – ${shortDate(data.week.end)}, ${data.week.count} ödeme`} />
              <StatCard icon="reports" label="Aylık tahsilat" value={money(data.month.total)} detail={`${periodLabel(data.month.start.slice(0, 7))}, ${data.month.count} ödeme`} />
              <StatCard icon="dues" label="Bekleyen aidat" value={money(data.pending.total)} detail={`Tüm dönemler, ${data.pending.count} kayıt. Tahsilata dahil değil.`} />
            </section>
            <section className="panel">
              <div className="panel-heading"><h2>Son altı ayın tahsilatı</h2></div>
              <TrendTable trend={data.trend} />
            </section>
            <Occupancy key={revision} monday={weekDays(date)[0]} />
            <TrainerEarnings key={`earnings-${revision}`} period={date.slice(0, 7)} />
            <div className="dues-grid">
              <section className="panel">
                <div className="panel-heading"><h2>{periodLabel(data.month.start.slice(0, 7))} tahsilatları</h2></div>
                {data.payments.length
                  ? <DueRows caption="Ayın tahsilatları" rows={data.payments} showPaidOn />
                  : <EmptyState icon="dues" title="Bu ay tahsilat yok" text="Aidat ödendi olarak işaretlenince burada görünür." />}
              </section>
              <section className="panel">
                <div className="panel-heading"><h2>Bekleyen aidatlar</h2></div>
                {data.pendingDues.length
                  ? <DueRows caption="Bekleyen aidatlar" rows={data.pendingDues} />
                  : <EmptyState icon="check" title="Bekleyen aidat yok" text="Kayıtlı tüm aidatlar ödenmiş." />}
              </section>
            </div>
          </>
        )}
      </Resource>
    </>
  );
}
