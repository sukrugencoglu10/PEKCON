/**
 * KVKK Aydınlatma Metni ve Çerez Politikası içerikleri (TR + EN).
 *
 * TASLAK: Yayına almadan önce
 *  1) Aşağıdaki LEGAL_INFO içindeki köşeli parantezli alanları doldurun,
 *  2) Metinleri bir hukukçuya kontrol ettirin,
 *  3) GTM'de Consent Mode'u kendiliğinden tanımayan etiketlere (ör. Clarity)
 *     "Ek izin gerektir" ayarı yapın; aksi halde Çerez Politikası'ndaki
 *     "yalnızca onayınızla" ifadesi o etiketler için doğru olmaz.
 *     Onay altyapısı: lib/consent.ts, banner: components/widgets/CookieConsent.tsx
 *
 * Metinler sitenin bugünkü veri akışına göre yazıldı (Aralık 2026):
 * teklif formu → Resend e-posta, Google Sheets, HubSpot, Turso analiz veritabanı,
 * Meta Conversions API, Google Ads gelişmiş dönüşümler; yarım form → Google Sheets;
 * GTM (GA4, Google Ads), Meta Pixel, Microsoft Clarity, Tawk.to, A/B test çerezleri.
 * Bu akış değişirse metinleri de güncelleyin.
 */

export const LEGAL_INFO = {
  companyLegalName: '[ŞİRKET TAM UNVANI]',
  mersisNo: '[MERSİS NO]',
  address: 'Dap Vadi, Merkez Mah. Seçkin Sok. No: 2-4A İç Kapı: 172, Z Ofis, 34406 Kağıthane / İstanbul',
  email: 'info@pekcon.com',
  kepAddress: '[KEP ADRESİ]',
  phone: '+90 (212) 297 97 58',
  lastUpdated: { tr: '[GG.AA.YYYY]', en: '[DD.MM.YYYY]' },
} as const;

export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] };

export interface LegalSection {
  heading: string;
  blocks: LegalBlock[];
}

export interface LegalDoc {
  metaTitle: string;
  metaDescription: string;
  title: string;
  updatedLabel: string;
  intro: string;
  sections: LegalSection[];
}

const L = LEGAL_INFO;

// ─── KVKK AYDINLATMA METNİ ───────────────────────────────────────────────────

const privacyTr: LegalDoc = {
  metaTitle: 'KVKK Aydınlatma Metni | PEKCON',
  metaDescription:
    'PEKCON web sitesi üzerinden işlenen kişisel verilere ilişkin 6698 sayılı KVKK kapsamındaki aydınlatma metni.',
  title: 'Kişisel Verilerin Korunması Aydınlatma Metni',
  updatedLabel: 'Son güncelleme',
  intro:
    `Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") madde 10 ve Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca, pekcon.com web sitesini ziyaret eden ve bizimle iletişime geçen kişileri bilgilendirmek amacıyla hazırlanmıştır.`,
  sections: [
    {
      heading: '1. Veri Sorumlusu',
      blocks: [
        {
          type: 'p',
          text: `Kişisel verileriniz, veri sorumlusu sıfatıyla ${L.companyLegalName} ("PEKCON") tarafından işlenmektedir.`,
        },
        {
          type: 'list',
          items: [
            `Adres: ${L.address}`,
            `E-posta: ${L.email}`,
            `Telefon: ${L.phone}`,
            `MERSİS No: ${L.mersisNo}`,
          ],
        },
      ],
    },
    {
      heading: '2. İşlenen Kişisel Veriler',
      blocks: [
        {
          type: 'list',
          items: [
            'Kimlik: ad, soyad.',
            'İletişim: telefon numarası, e-posta adresi.',
            'Müşteri işlem: firma adı, talep edilen konteyner tipi ve adedi, teslim bölgesi, mesaj/not içeriği, teklif ve satış süreci yazışmaları.',
            'İşlem güvenliği: IP adresi, tarayıcı ve cihaz bilgisi (user agent), işlem tarih ve saati.',
            'Pazarlama: reklam tıklama kimlikleri (gclid, fbclid vb.), kampanya parametreleri (UTM), geldiğiniz önceki site, ziyaret ettiğiniz sayfalar, çerez ve benzeri teknolojilerle elde edilen kimlik ve etkileşim bilgileri.',
          ],
        },
        {
          type: 'p',
          text: 'Teklif formuna telefon numaranızı yazıp formu göndermeden sayfadan ayrılmanız halinde, size geri dönüş yapabilmemiz amacıyla yazdığınız telefon numarası, ad soyad ve konteyner tercihleriniz kaydedilmektedir.',
        },
      ],
    },
    {
      heading: '3. Kişisel Verilerin İşlenme Amaçları',
      blocks: [
        {
          type: 'list',
          items: [
            'Teklif ve bilgi taleplerinizi almak, değerlendirmek ve size dönüş yapmak,',
            'Satış, sözleşme ve teslimat süreçlerini yürütmek,',
            'Müşteri ilişkilerini yönetmek, talep ve şikayetleri sonuçlandırmak,',
            'Web sitesinin güvenliğini sağlamak, kötüye kullanımı ve spam başvuruları önlemek,',
            'Web sitesinin kullanımını analiz etmek ve kullanıcı deneyimini iyileştirmek,',
            'Reklam ve pazarlama faaliyetlerinin etkinliğini ölçmek,',
            'Mevzuattan doğan yükümlülükleri yerine getirmek ve yetkili kurumların taleplerini karşılamak.',
          ],
        },
      ],
    },
    {
      heading: '4. Hukuki Sebepler ve Toplama Yöntemi',
      blocks: [
        {
          type: 'p',
          text: 'Kişisel verileriniz; web sitemizdeki teklif formu, iletişim bağlantıları (telefon, WhatsApp, e-posta), canlı destek aracı ile çerezler ve benzeri teknolojiler aracılığıyla, kısmen veya tamamen otomatik yollarla toplanmaktadır. Verileriniz KVKK madde 5 kapsamında aşağıdaki hukuki sebeplere dayanılarak işlenir:',
        },
        {
          type: 'list',
          items: [
            'Bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması (md. 5/2-c): teklif talebinizin alınması ve yanıtlanması, satış süreci.',
            'Hukuki yükümlülüğün yerine getirilmesi (md. 5/2-ç): ticari ve vergisel kayıtların tutulması.',
            'Bir hakkın tesisi, kullanılması veya korunması (md. 5/2-e).',
            'Temel hak ve özgürlüklerinize zarar vermemek kaydıyla meşru menfaatimiz (md. 5/2-f): site güvenliği, spam önleme, gönderilmemiş teklif formlarında geri dönüş.',
            'Açık rızanız (md. 5/1): zorunlu olmayan analiz ve pazarlama çerezleri, reklam ölçümü ve yurt dışına aktarım gerektiren işlemler (aşağıdaki 5. bölüm).',
          ],
        },
      ],
    },
    {
      heading: '5. Kişisel Verilerin Aktarılması',
      blocks: [
        {
          type: 'p',
          text: 'Kişisel verileriniz, yukarıdaki amaçlarla sınırlı olarak ve KVKK madde 8 ve 9’a uygun şekilde, hizmet aldığımız aşağıdaki tedarikçilere aktarılabilmektedir. Bu tedarikçilerin bir kısmının sunucuları yurt dışında (ağırlıklı olarak ABD ve Avrupa Birliği) bulunmaktadır.',
        },
        {
          type: 'table',
          head: ['Alıcı', 'Amaç'],
          rows: [
            ['Vercel Inc.', 'Web sitesinin barındırılması'],
            ['Resend', 'Teklif talebinin e-posta ile ekibimize iletilmesi'],
            ['Google LLC / Google Ireland', 'Teklif kayıtlarının tutulması (Google Workspace), site analizi (Google Analytics), reklam ölçümü (Google Ads, gelişmiş dönüşümler)'],
            ['HubSpot Inc.', 'Müşteri ilişkileri yönetimi (CRM)'],
            ['Turso (ChiselStrike Inc.)', 'Site içi ziyaret ve dönüşüm istatistiklerinin tutulması'],
            ['Meta Platforms Ireland Ltd.', 'Reklam ölçümü (Meta Pixel ve Conversions API)'],
            ['Microsoft Corporation', 'Site kullanım analizi (Microsoft Clarity)'],
            ['tawk.to inc.', 'Canlı destek hizmeti'],
            ['Yetkili kamu kurum ve kuruluşları', 'Talep halinde ve mevzuatın gerektirdiği ölçüde'],
          ],
        },
        {
          type: 'p',
          text: 'Çerez panelinde pazarlama çerezlerine onay vermeniz halinde, teklif formunda paylaştığınız e-posta adresi ve telefon numarası, reklamlarımızın etkinliğini ölçmek amacıyla tek yönlü şifrelenerek (hash) Google ve Meta ile paylaşılabilir. Yurt dışına aktarımlar, KVKK madde 9’da öngörülen güvencelere (standart sözleşmeler vb.) veya açık rızanıza dayanılarak gerçekleştirilir.',
        },
      ],
    },
    {
      heading: '6. Saklama Süresi',
      blocks: [
        {
          type: 'p',
          text: 'Kişisel verileriniz, işlenme amacının gerektirdiği süre ve ilgili mevzuatta öngörülen zamanaşımı süreleri boyunca saklanır; bu sürelerin sonunda silinir, yok edilir veya anonim hale getirilir.',
        },
        {
          type: 'list',
          items: [
            'Satışa dönüşmeyen teklif talepleri: [SÜRE, ör. 2 yıl]',
            'Satışa dönüşen müşteri kayıtları: ilgili mevzuat gereği [SÜRE, ör. 10 yıl]',
            'Gönderilmemiş (yarım) form kayıtları: [SÜRE, ör. 6 ay]',
            'Çerez verileri: Çerez Politikası’nda belirtilen süreler',
          ],
        },
      ],
    },
    {
      heading: '7. KVKK Madde 11 Kapsamındaki Haklarınız',
      blocks: [
        {
          type: 'p',
          text: 'Veri sorumlusuna başvurarak aşağıdaki haklarınızı kullanabilirsiniz:',
        },
        {
          type: 'list',
          items: [
            'Kişisel verilerinizin işlenip işlenmediğini öğrenme,',
            'İşlenmişse buna ilişkin bilgi talep etme,',
            'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,',
            'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,',
            'Eksik veya yanlış işlenmişse düzeltilmesini isteme,',
            'KVKK madde 7’deki şartlar çerçevesinde silinmesini veya yok edilmesini isteme,',
            'Düzeltme, silme ve yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme,',
            'Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonucun ortaya çıkmasına itiraz etme,',
            'Kanuna aykırı işleme nedeniyle zarara uğramanız halinde zararın giderilmesini talep etme.',
          ],
        },
      ],
    },
    {
      heading: '8. Başvuru Yöntemi',
      blocks: [
        {
          type: 'p',
          text: `Haklarınıza ilişkin taleplerinizi, Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ’e uygun olarak; ${L.address} adresine yazılı olarak, ${L.kepAddress} KEP adresine veya sistemimizde kayıtlı e-posta adresinizden ${L.email} adresine iletebilirsiniz. Başvurunuz, niteliğine göre en geç 30 gün içinde ücretsiz olarak sonuçlandırılır; işlemin ayrıca bir maliyet gerektirmesi halinde Kurul tarafından belirlenen tarifedeki ücret alınabilir.`,
        },
      ],
    },
  ],
};

const privacyEn: LegalDoc = {
  metaTitle: 'Privacy Notice | PEKCON',
  metaDescription:
    'Privacy notice on personal data processed through the PEKCON website under the Turkish Personal Data Protection Law No. 6698 (KVKK).',
  title: 'Privacy Notice',
  updatedLabel: 'Last updated',
  intro:
    'This notice is provided under Article 10 of the Turkish Personal Data Protection Law No. 6698 ("KVKK") to inform visitors of pekcon.com and people who contact us about how their personal data is processed.',
  sections: [
    {
      heading: '1. Data Controller',
      blocks: [
        {
          type: 'p',
          text: `Your personal data is processed by ${L.companyLegalName} ("PEKCON") as the data controller.`,
        },
        {
          type: 'list',
          items: [
            `Address: ${L.address}`,
            `Email: ${L.email}`,
            `Phone: ${L.phone}`,
            `MERSIS No: ${L.mersisNo}`,
          ],
        },
      ],
    },
    {
      heading: '2. Personal Data We Process',
      blocks: [
        {
          type: 'list',
          items: [
            'Identity: first and last name.',
            'Contact: phone number, email address.',
            'Customer transaction: company name, requested container type and quantity, delivery region, message/notes, quote and sales correspondence.',
            'Transaction security: IP address, browser and device information (user agent), date and time of the request.',
            'Marketing: ad click identifiers (gclid, fbclid, etc.), campaign parameters (UTM), referring site, pages visited, identifiers and interaction data collected through cookies and similar technologies.',
          ],
        },
        {
          type: 'p',
          text: 'If you enter your phone number in the quote form and leave the page without submitting it, the phone number, name and container preferences you entered are saved so that we can get back to you.',
        },
      ],
    },
    {
      heading: '3. Purposes of Processing',
      blocks: [
        {
          type: 'list',
          items: [
            'Receiving, evaluating and responding to your quote and information requests,',
            'Carrying out sales, contract and delivery processes,',
            'Managing customer relations and resolving requests and complaints,',
            'Keeping the website secure and preventing abuse and spam submissions,',
            'Analysing website usage and improving the user experience,',
            'Measuring the effectiveness of advertising and marketing activities,',
            'Complying with legal obligations and requests from competent authorities.',
          ],
        },
      ],
    },
    {
      heading: '4. Legal Grounds and Collection Method',
      blocks: [
        {
          type: 'p',
          text: 'Your personal data is collected, partly or fully by automated means, through the quote form on our website, contact links (phone, WhatsApp, email), the live chat tool, and cookies and similar technologies. It is processed under Article 5 of the KVKK on the following legal grounds:',
        },
        {
          type: 'list',
          items: [
            'Necessity for the conclusion or performance of a contract (Art. 5/2-c): receiving and answering your quote request, the sales process.',
            'Compliance with a legal obligation (Art. 5/2-ç): keeping commercial and tax records.',
            'Establishment, exercise or protection of a right (Art. 5/2-e).',
            'Our legitimate interests, provided they do not harm your fundamental rights and freedoms (Art. 5/2-f): website security, spam prevention, following up on unsubmitted quote forms.',
            'Your explicit consent (Art. 5/1): non-essential analytics and marketing cookies, ad measurement and transfers abroad that require consent (see Section 5).',
          ],
        },
      ],
    },
    {
      heading: '5. Transfer of Personal Data',
      blocks: [
        {
          type: 'p',
          text: 'Your personal data may be transferred, limited to the purposes above and in line with Articles 8 and 9 of the KVKK, to the following service providers. Some of them store data on servers outside Türkiye (mainly in the USA and the European Union).',
        },
        {
          type: 'table',
          head: ['Recipient', 'Purpose'],
          rows: [
            ['Vercel Inc.', 'Website hosting'],
            ['Resend', 'Forwarding quote requests to our team by email'],
            ['Google LLC / Google Ireland', 'Storing quote records (Google Workspace), website analytics (Google Analytics), ad measurement (Google Ads, enhanced conversions)'],
            ['HubSpot Inc.', 'Customer relationship management (CRM)'],
            ['Turso (ChiselStrike Inc.)', 'Storing on-site visit and conversion statistics'],
            ['Meta Platforms Ireland Ltd.', 'Ad measurement (Meta Pixel and Conversions API)'],
            ['Microsoft Corporation', 'Website usage analytics (Microsoft Clarity)'],
            ['tawk.to inc.', 'Live chat support'],
            ['Competent public authorities', 'Upon request and as required by law'],
          ],
        },
        {
          type: 'p',
          text: 'If you consent to marketing cookies in the cookie panel, the email address and phone number you share in the quote form may be shared with Google and Meta in a one-way encrypted (hashed) form to measure the effectiveness of our ads. Transfers abroad rely on the safeguards set out in Article 9 of the KVKK (such as standard contracts) or on your explicit consent.',
        },
      ],
    },
    {
      heading: '6. Retention Period',
      blocks: [
        {
          type: 'p',
          text: 'Your personal data is kept for as long as the purpose of processing requires and for the limitation periods set by law, after which it is deleted, destroyed or anonymised.',
        },
        {
          type: 'list',
          items: [
            'Quote requests that did not result in a sale: [PERIOD, e.g. 2 years]',
            'Customer records of completed sales: as required by law [PERIOD, e.g. 10 years]',
            'Unsubmitted (partial) form records: [PERIOD, e.g. 6 months]',
            'Cookie data: the periods stated in the Cookie Policy',
          ],
        },
      ],
    },
    {
      heading: '7. Your Rights Under Article 11 of the KVKK',
      blocks: [
        {
          type: 'p',
          text: 'By applying to the data controller, you may:',
        },
        {
          type: 'list',
          items: [
            'Learn whether your personal data is processed,',
            'Request information about the processing,',
            'Learn the purpose of processing and whether data is used accordingly,',
            'Know the third parties in Türkiye or abroad to whom data is transferred,',
            'Request correction of incomplete or inaccurate data,',
            'Request deletion or destruction of data under the conditions of Article 7 of the KVKK,',
            'Request that corrections, deletions and destructions be notified to the third parties to whom data was transferred,',
            'Object to a result against you arising exclusively from automated analysis,',
            'Claim compensation for damages arising from unlawful processing.',
          ],
        },
      ],
    },
    {
      heading: '8. How to Apply',
      blocks: [
        {
          type: 'p',
          text: `You can send your requests in writing to ${L.address}, to our registered electronic mail (KEP) address ${L.kepAddress}, or from the email address registered with us to ${L.email}. Requests are concluded free of charge within 30 days at the latest, depending on their nature; if the action requires an additional cost, the fee set by the Personal Data Protection Board may be charged.`,
        },
      ],
    },
  ],
};

// ─── ÇEREZ POLİTİKASI ────────────────────────────────────────────────────────

const cookiesTr: LegalDoc = {
  metaTitle: 'Çerez Politikası | PEKCON',
  metaDescription: 'PEKCON web sitesinde kullanılan çerezler ve benzeri teknolojiler hakkında bilgi.',
  title: 'Çerez Politikası',
  updatedLabel: 'Son güncelleme',
  intro:
    `Bu politika, ${L.companyLegalName} ("PEKCON") tarafından işletilen pekcon.com web sitesinde kullanılan çerezler ve benzeri teknolojiler (yerel depolama, piksel vb.) hakkında sizi bilgilendirmek amacıyla hazırlanmıştır. Çerezler aracılığıyla işlenen kişisel verilere ilişkin ayrıntılar için KVKK Aydınlatma Metni’ni inceleyebilirsiniz.`,
  sections: [
    {
      heading: '1. Çerez Nedir?',
      blocks: [
        {
          type: 'p',
          text: 'Çerezler, ziyaret ettiğiniz web sitesi tarafından tarayıcınıza kaydedilen küçük metin dosyalarıdır. Benzer amaçla tarayıcının yerel depolama (localStorage / sessionStorage) alanı ve izleme pikselleri de kullanılabilir. Bu politikada hepsi birlikte "çerez" olarak anılmaktadır.',
        },
      ],
    },
    {
      heading: '2. Kullandığımız Çerez Türleri',
      blocks: [
        {
          type: 'list',
          items: [
            'Zorunlu ve işlevsel çerezler: sitenin çalışması, tercihlerinizin (ör. kapattığınız bir pencere) hatırlanması ve size tutarlı bir sayfa görünümü sunulması için kullanılır. Açık rızaya tabi değildir.',
            'Analiz çerezleri: sitenin nasıl kullanıldığını anlamamıza ve iyileştirmemize yardımcı olur. Yalnızca açık rızanızla kullanılır.',
            'Pazarlama çerezleri: reklamlarımızın etkinliğini ölçmek ve size ilgili reklamlar gösterilmesi için kullanılır. Yalnızca açık rızanızla kullanılır.',
          ],
        },
      ],
    },
    {
      heading: '3. Çerez Listesi',
      blocks: [
        {
          type: 'table',
          head: ['Ad', 'Sağlayıcı', 'Tür', 'Amaç', 'Süre'],
          rows: [
            ['pekcon_consent', 'PEKCON (yerel depolama)', 'Zorunlu', 'Çerez tercihlerinizin hatırlanması', 'Kalıcı (silinene kadar)'],
            ['ab_uid, ab_sticky_bar', 'PEKCON', 'İşlevsel', 'Ziyaretçiye her ziyarette aynı sayfa düzeninin gösterilmesi', '90 gün'],
            ['stickyBarDismissed, pekcon_exit_shown, pekcon_exit_dismissed', 'PEKCON (yerel depolama)', 'İşlevsel', 'Kapattığınız pencere ve çubukların tekrar gösterilmemesi', 'Oturum / 24 saat / kalıcı'],
            ['pv_session_id, pv_sent', 'PEKCON (yerel depolama)', 'Pazarlama', 'Reklam ve kampanyalardan gelen ziyaretlerin sayılması', 'Oturum'],
            ['site_tracking_data', 'PEKCON (yerel depolama)', 'Pazarlama', 'Geldiğiniz reklam veya kampanya bilgisinin teklif talebiyle ilişkilendirilmesi', 'Kalıcı (silinene kadar)'],
            ['_ga, _ga_*', 'Google Analytics', 'Analiz', 'Ziyaret ve sayfa istatistikleri', '2 yıl'],
            ['_gcl_au, _gcl_aw', 'Google Ads', 'Pazarlama', 'Reklam tıklamalarının ve dönüşümlerin ölçülmesi', '90 gün'],
            ['_fbp, _fbc', 'Meta', 'Pazarlama', 'Meta reklamlarının ölçülmesi', '90 gün'],
            ['_clck, _clsk, CLID', 'Microsoft Clarity', 'Analiz', 'Sayfa etkileşimlerinin (tıklama, kaydırma) analizi', '1 gün – 1 yıl'],
            ['twk_*, TawkConnectionTime', 'tawk.to', 'İşlevsel', 'Canlı destek görüşmesinin sürdürülmesi', 'Oturum – 6 ay'],
          ],
        },
        {
          type: 'p',
          text: 'Üçüncü taraf çerezlerinin adları ve süreleri ilgili sağlayıcılar tarafından değiştirilebilir. Güncel bilgi için sağlayıcıların kendi gizlilik politikalarını inceleyebilirsiniz.',
        },
      ],
    },
    {
      heading: '4. Çerez Tercihlerinizi Yönetme',
      blocks: [
        {
          type: 'p',
          text: 'Siteyi ilk ziyaretinizde gösterilen çerez panelinden analiz ve pazarlama çerezlerine onay verebilir veya reddedebilirsiniz. Tercihinizi istediğiniz zaman sayfanın en altındaki "Çerez Tercihleri" bağlantısından değiştirebilirsiniz.',
        },
        {
          type: 'p',
          text: 'Ayrıca tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz. Zorunlu çerezlerin engellenmesi halinde sitenin bazı bölümleri düzgün çalışmayabilir.',
        },
      ],
    },
    {
      heading: '5. İletişim',
      blocks: [
        {
          type: 'p',
          text: `Çerez kullanımımıza ilişkin sorularınız ve KVKK kapsamındaki talepleriniz için ${L.email} adresinden bize ulaşabilirsiniz.`,
        },
      ],
    },
  ],
};

const cookiesEn: LegalDoc = {
  metaTitle: 'Cookie Policy | PEKCON',
  metaDescription: 'Information about cookies and similar technologies used on the PEKCON website.',
  title: 'Cookie Policy',
  updatedLabel: 'Last updated',
  intro:
    `This policy explains the cookies and similar technologies (local storage, pixels, etc.) used on pekcon.com, operated by ${L.companyLegalName} ("PEKCON"). For details on personal data processed through cookies, please see our Privacy Notice.`,
  sections: [
    {
      heading: '1. What Are Cookies?',
      blocks: [
        {
          type: 'p',
          text: 'Cookies are small text files that a website stores in your browser. The browser’s local storage (localStorage / sessionStorage) and tracking pixels may be used for similar purposes. In this policy, all of these are referred to as "cookies".',
        },
      ],
    },
    {
      heading: '2. Types of Cookies We Use',
      blocks: [
        {
          type: 'list',
          items: [
            'Essential and functional cookies: needed for the site to work, to remember your choices (e.g. a window you closed) and to show you a consistent page layout. They do not require consent.',
            'Analytics cookies: help us understand and improve how the site is used. Used only with your consent.',
            'Marketing cookies: used to measure the effectiveness of our ads and to show you relevant ads. Used only with your consent.',
          ],
        },
      ],
    },
    {
      heading: '3. Cookie List',
      blocks: [
        {
          type: 'table',
          head: ['Name', 'Provider', 'Type', 'Purpose', 'Duration'],
          rows: [
            ['pekcon_consent', 'PEKCON (local storage)', 'Essential', 'Remembering your cookie preferences', 'Persistent (until cleared)'],
            ['ab_uid, ab_sticky_bar', 'PEKCON', 'Functional', 'Showing the same page layout on every visit', '90 days'],
            ['stickyBarDismissed, pekcon_exit_shown, pekcon_exit_dismissed', 'PEKCON (local storage)', 'Functional', 'Not showing again windows and bars you closed', 'Session / 24 hours / persistent'],
            ['pv_session_id, pv_sent', 'PEKCON (local storage)', 'Marketing', 'Counting visits from ads and campaigns', 'Session'],
            ['site_tracking_data', 'PEKCON (local storage)', 'Marketing', 'Linking the ad or campaign you came from to your quote request', 'Persistent (until cleared)'],
            ['_ga, _ga_*', 'Google Analytics', 'Analytics', 'Visit and page statistics', '2 years'],
            ['_gcl_au, _gcl_aw', 'Google Ads', 'Marketing', 'Measuring ad clicks and conversions', '90 days'],
            ['_fbp, _fbc', 'Meta', 'Marketing', 'Measuring Meta ads', '90 days'],
            ['_clck, _clsk, CLID', 'Microsoft Clarity', 'Analytics', 'Analysing page interactions (clicks, scrolling)', '1 day – 1 year'],
            ['twk_*, TawkConnectionTime', 'tawk.to', 'Functional', 'Keeping a live chat session running', 'Session – 6 months'],
          ],
        },
        {
          type: 'p',
          text: 'Third-party cookie names and durations may be changed by the providers. Please refer to their own privacy policies for up-to-date information.',
        },
      ],
    },
    {
      heading: '4. Managing Your Cookie Preferences',
      blocks: [
        {
          type: 'p',
          text: 'You can accept or reject analytics and marketing cookies in the cookie panel shown on your first visit. You can change your choice at any time via the "Cookie Preferences" link at the bottom of every page.',
        },
        {
          type: 'p',
          text: 'You can also delete or block cookies in your browser settings. Blocking essential cookies may prevent parts of the site from working properly.',
        },
      ],
    },
    {
      heading: '5. Contact',
      blocks: [
        {
          type: 'p',
          text: `For questions about our use of cookies and requests under the KVKK, contact us at ${L.email}.`,
        },
      ],
    },
  ],
};

export const LEGAL_DOCS = {
  privacy: { tr: privacyTr, en: privacyEn },
  cookies: { tr: cookiesTr, en: cookiesEn },
} as const;

/** Sayfa yolları (EN yolları next.config.ts rewrites ile TR klasörlerine bağlanır). */
export const LEGAL_PATHS = {
  privacy: { tr: '/tr/kvkk-aydinlatma-metni', en: '/en/privacy-notice' },
  cookies: { tr: '/tr/cerez-politikasi', en: '/en/cookie-policy' },
} as const;
