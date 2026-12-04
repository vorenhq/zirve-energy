// Tüm metin ve marka verisi tek yerde. ZİRVE hayali bir markadır.

export interface Flavor {
  name: string;
  desc: string;
  /** etiket zemin rengi */
  can: string;
  /** etiket yazı rengi */
  hi: string;
  /** sahne ışığı / vurgu */
  glow: string;
  /** arka plan koyu tonu */
  deep: string;
}

export const FLAVORS: Flavor[] = [
  { name: 'Çift Liçi', desc: 'Egzotik bir patlama. Yoğun liçi tadı seni bir anda Uzak Doğu’nun tropik pazarlarına götürür.', can: '#5a3cf0', hi: '#ffffff', glow: '#8c7bff', deep: '#3a22b8' },
  { name: 'Vişne Gece', desc: 'Önce ekşi, sonra tatlı. Dalından yeni koparılmış vişnenin karanlık, derin tonu.', can: '#d4143f', hi: '#ffffff', glow: '#ff3d6e', deep: '#8a0a2a' },
  { name: 'Mango Güneşi', desc: 'Olgun mango ve bir tutam kayısı. Kutuda saklanmış bir yaz akşamı.', can: '#ff8a00', hi: '#fff6e8', glow: '#ffb23f', deep: '#a84a00' },
  { name: 'Kivi Salatalık', desc: 'Serin, yeşil ve çıtır. Antrenmandan sonra en çok aranan tat.', can: '#14b85a', hi: '#ffffff', glow: '#4cf08f', deep: '#0a6e35' },
  { name: 'Buzul Mersin', desc: 'Yaban mersini ve hafif nane. Ağzında kar tanesi gibi erir.', can: '#1f6bff', hi: '#ffffff', glow: '#4fb0ff', deep: '#0c3ca8' },
];

export type IconKey = 'leaf' | 'drop' | 'bolt' | 'plant';

export const ICONS: Record<IconKey, string> = {
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" aria-hidden="true" class="size-5"><path d="M12 22V9M12 13c-4 0-7-3-7-8 4 0 7 3 7 8zm0 2c4 0 7-3 7-8-4 0-7 3-7 8z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" aria-hidden="true" class="size-5"><path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M10 15a2 2 0 0 0 2 2"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" aria-hidden="true" class="size-5"><circle cx="12" cy="12" r="9"/><path d="M13 6l-4 7h4l-2 5 5-8h-4z"/></svg>',
  plant: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" aria-hidden="true" class="size-5"><path d="M12 21v-8M12 13C9 13 5 11 4 6c4 0 7 2 8 7zm0 0c3 0 7-2 8-7-4 0-7 2-8 7zM6 18h12"/></svg>',
};

export interface Feature {
  ic: IconKey;
  /** üstü çizili etiket: "× 11 g şeker" */
  no: string;
  /** başlık, iki satır */
  t: [string, string];
  d: string;
}

export const FEATURES: Feature[] = [
  { ic: 'leaf', no: '11 g şeker', t: ['Daha az', 'şeker'], d: 'Klasik enerji içeceklerinden çok daha az şeker. Sadece kamış şekeri, bitkisel kökeni ve damakta bıraktığı tat için.' },
  { ic: 'drop', no: 'Yapay aroma', t: ['Doğal', 'aromalar'], d: 'Tadın gücü ve zenginliği için meyve ve bitkilerden elde edilen doğal aromaları tek tek seçtik.' },
  { ic: 'bolt', no: 'Sentetik kafein', t: ['Kahveden', 'kafein'], d: 'Enerjin kahve çekirdeği ve guaranadan geliyor. Laboratuvarda üretilmiş kafein yok.' },
  { ic: 'plant', no: 'Aspartam', t: ['Bitkisel', 'tatlandırıcı'], d: 'Tatlılığın geri kalanı stevyadan. Aspartam, sukraloz ya da asesülfam K kullanmıyoruz.' },
];

export const FAQ: [string, string][] = [
  ['ZİRVE’yi diğer enerji içeceklerinden ayıran ne?', 'Daha az şeker, doğal aromalar, kahve çekirdeğinden gelen kafein ve bitkisel tatlandırıcı. Etikette okuyamayacağın bir şey yok.'],
  ['ZİRVE gazlı bir içecek mi?', 'Evet. Ağızdaki serinliği artırmak için belirgin bir köpürme seçtik.'],
  ['Şeker ve kalori miktarı ne kadar?', '100 ml’de 4 g şeker ve 17 kcal bulunur. Şekeri kamış şekeri ve stevya ile dengeledik.'],
  ['Hangi vitaminleri içeriyor?', 'Her kutuda enerji metabolizmasına katkı sağlayan niasin (B3), B6 ve biyotin (B8) vardır.'],
  ['Yapay renklendirici var mı?', 'Hayır. Renklerimizi renk veren gıdalardan elde ediyoruz.'],
  ['Herkes tüketebilir mi?', 'Kafein oranı yüksek olduğu için (32 mg/100 ml) çocuklara, hamile ve emziren kadınlara önerilmez.'],
  ['Nasıl saklamalıyım?', 'Açmadan önce oda sıcaklığında, ışıktan uzak saklayın. En iyisi soğuk içmek. Açtıktan sonra buzdolabında tutup bir gün içinde tüketin.'],
];
