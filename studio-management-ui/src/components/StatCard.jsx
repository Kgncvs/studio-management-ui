export default function StatCard({ label, value }) {
  return (
    <article>
      <strong>{value}</strong>
      <p>{label}</p>
    </article>
  );
}

/* 
fonksiyon parametersindeki süslü parantezler prop nesnesinden label ve value alanlarını alır 
retrun içindeki süsülü parantezlerin işi farklıdır javascript 
değerini jsx içine yerleştirir value sözlüğünü prantezsiz yazarsak ekranda sayı yerine value metni görünür
article kartı kapsayıcını strong sayının p ise açıklamaının bulunduğu tagıdır 
bir önceki kaaartımızda özel class adları varsa bu tanıma taşıyın 
*/
