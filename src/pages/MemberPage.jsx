// Bir üyenin derslerini, gelecek oturumlarını ve aidatlarını tek sayfada özetler.
import { useCallback } from 'react';
import { dateLabel, money } from '../api.js';
import { getMemberSummary } from '../services/member.service.js';
import { periodLabel } from '../utils/dates.js';
import { phoneLabel } from '../utils/phone.js';
import useResource from '../hooks/useResource.js';
import { EmptyState, PageHeading, Resource } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import DueBadge from '../components/DueBadge.jsx';
import Icon from '../components/Icon.jsx';
import LessonDot from '../components/LessonDot.jsx';
import StatCard from '../components/StatCard.jsx';

export default function MemberPage({ memberId }) {
  // Dört ayrı istek yerine API'nin hazırladığı tek özet kullanılır.
  const loadSummary = useCallback((options) => getMemberSummary(memberId, options), [memberId]);
  const summary = useResource(loadSummary);

  return (
    <>
      <PageHeading title={summary.data?.name || 'Üye Profili'} description={`Üye no #${memberId}`}>
        <a className="button secondary" href="#members"><Icon name="back" size={17} />Üyeler</a>
        <a className="button secondary" href={`#member-lessons/${memberId}`}><Icon name="lessons" size={17} />Derslerini düzenle</a>
        <a className="button primary" href={`#dues/${memberId}`}><Icon name="dues" size={17} />Aidatını düzenle</a>
      </PageHeading>
      <Resource resource={summary}>
        {(data) => (
          <>
            <section className="panel profile" aria-label="Kayıtlı dersler">
              <Avatar name={data.name} large />
              <div>
                <h2>Kayıtlı ders türleri</h2>
                {data.lessons.length ? (
                  <ul className="selection-summary">
                    {data.lessons.map((lesson) => <li key={lesson.id} className="lesson-tag"><LessonDot lesson={lesson.name} />{lesson.name}</li>)}
                  </ul>
                ) : <p className="muted">Henüz ders kaydı yok.</p>}
                <p className="muted">
                  Yoklama: {data.attendanceTotal
                    ? <><strong>{data.attendedCount}/{data.attendanceTotal}</strong> derse geldi (%{Math.round((data.attendedCount * 100) / data.attendanceTotal)})</>
                    : 'henüz alınmadı'}
                </p>
                <p className="muted">
                  Telefon: {data.phone ? <a href={`tel:${data.phone}`}>{phoneLabel(data.phone)}</a> : 'yazılmamış'}
                  {', üyelik başlangıcı: '}{data.joinedOn ? dateLabel(data.joinedOn) : 'yazılmamış'}
                </p>
              </div>
            </section>
            <section className="stats stats-three" aria-label="Aidat özeti">
              <StatCard icon="dues" label="Aylık aidat" value={money(data.monthlyFee)} />
              <StatCard icon="check" label="Ödenen toplam" value={money(data.paidTotal)} />
              <StatCard icon="calendar" label="Bekleyen toplam" value={money(data.pendingTotal)} detail={`${data.pendingCount} kayıt`} />
            </section>
            <div className="dues-grid">
              <section className="panel" aria-labelledby="upcoming-title">
                <div className="panel-heading"><h2 id="upcoming-title">Bugün ve sonraki oturumlar</h2></div>
                {data.upcomingSessions.length ? (
                  <ul className="people">
                    {data.upcomingSessions.map((session) => (
                      <li key={session.sessionId}>
                        <a className="person cell-name" href={`#registrations/${session.sessionId}`}>
                          <span>
                            <span className="lesson-tag"><LessonDot lesson={session.lesson} />{session.lesson}</span>
                            <small className="muted">{dateLabel(session.date)}, {session.time}, {session.room}</small>
                          </span>
                        </a>
                        {session.isWaiting ? <span className="badge unpaid">Beklemede</span> : <span className="badge paid">Yeri var</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState icon="calendar" title="Planlanmış oturum yok" text="Ders Kayıtları sayfasından bir oturuma kaydedin.">
                    <a className="button secondary" href="#registrations">Ders Kayıtları</a>
                  </EmptyState>
                )}
              </section>
              <section className="panel" aria-labelledby="dues-title">
                <div className="panel-heading"><h2 id="dues-title">Aidat geçmişi</h2></div>
                {data.dues.length ? (
                  <ul className="people">
                    {data.dues.map((due) => (
                      <li key={due.period}>
                        <span className="cell-name">
                          {periodLabel(due.period)}
                          {due.paidOn && <small className="muted">Ödeme: {dateLabel(due.paidOn)}</small>}
                        </span>
                        <strong className="cell-fee">{money(due.amount)}</strong>
                        <DueBadge isPaid={due.isPaid} />
                      </li>
                    ))}
                  </ul>
                ) : <EmptyState icon="dues" title="Aidat kaydı yok" text="İlk kaydı Aidatını düzenle düğmesiyle oluşturun." />}
              </section>
            </div>
          </>
        )}
      </Resource>
    </>
  );
}
