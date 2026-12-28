// Tahsilat, doluluk ve eğitmen kazancı raporlarını API’den alır; toplamları arayüz değil API hesaplar.
import { request } from '../api.js';

// Tarih verilmezse API bu haftanın doluluğunu döndürür.
export function getOccupancyReport({ date, endDate } = {}, options) {
  const query = new URLSearchParams();
  if (date) query.set('date', date);
  if (endDate) query.set('endDate', endDate);
  return request(`/api/reports/getOccupancyReport${query.size ? `?${query}` : ''}`, options);
}

// Verilen tarihin haftası, ayı ve o aya kadar olan altı ay döner.
export function getCollectionReport(date, options) {
  return request(`/api/reports/getCollectionReport?date=${date}`, options);
}

// period "2026-12" biçimindedir; o ayın biten derslerine göre kazanç döner.
export function getTrainerEarnings(period, options) {
  return request(`/api/reports/getTrainerEarnings?period=${period}`, options);
}
